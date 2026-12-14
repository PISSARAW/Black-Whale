export type Config = Record<string, string | undefined>
export type Candidate = {
  key: string
  platform: string
  author: string
  url: string
  title: string
  published: string
}
type Job = { platform: string; read: () => Promise<Candidate[]> }
type Row = Record<string, unknown>
const object = (value: unknown): Row => (value && typeof value === 'object' ? (value as Row) : {})
const str = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
function rows(value: unknown) {
  if (!Array.isArray(value)) throw new Error('Invalid response')
  return value.slice(0, 100).map(object)
}

async function request(url: string, init: RequestInit) {
  const res = await fetch(url, { ...init, redirect: 'error', signal: AbortSignal.timeout(12000) })
  if (!res.ok) throw new Error('Provider failed')
  return res.json() as Promise<unknown>
}
function search(endpoint: string, params: Record<string, string>, headers: Record<string, string>) {
  return request(endpoint + '?' + new URLSearchParams(params), { headers }).then(object)
}

function entry(
  platform: string,
  id: string,
  data: { author: unknown; date: string | number; url: string; title?: unknown },
): Candidate[] {
  const author = str(data.author)
  const date = new Date(data.date)
  if (
    !author ||
    author === '[deleted]' ||
    !Number.isFinite(date.valueOf()) ||
    date.valueOf() > Date.now()
  )
    return []
  const days = platform === 'Reddit' ? 1 : 28
  if (date.valueOf() < Date.now() - days * 86400000) return []
  const published = date.toISOString().slice(0, 10)
  return [
    {
      platform,
      key: platform + ':' + id,
      author: author.slice(0, 150),
      published,
      url: data.url,
      title: str(data.title).slice(0, 250),
    },
  ]
}

async function youtube(key: string) {
  const result = await search(
    'https://youtube.googleapis.com/youtube/v3/search',
    {
      part: 'snippet',
      type: 'video',
      order: 'date',
      maxResults: '25',
      q: 'Hunter x Hunter succession theory|théorie|考察',
    },
    { 'X-Goog-Api-Key': key },
  )
  return rows(result.items).flatMap((row) => {
    const id = str(object(row.id).videoId)
    const s = object(row.snippet)
    if (!/^[\w-]{11}$/.test(id)) return []
    return entry('YouTube', id, {
      author: s.channelTitle,
      title: s.title,
      date: str(s.publishedAt),
      url: 'https://www.youtube.com/watch?v=' + id,
    })
  })
}

async function reddit(env: Config) {
  const agent = env.THEORY_REDDIT_AGENT!
  const basic = Buffer.from(env.THEORY_REDDIT_ID + ':' + env.THEORY_REDDIT_SECRET).toString(
    'base64',
  )
  const auth = object(
    await request('https://www.reddit.com/api/v1/access_token', {
      method: 'POST',
      headers: { Authorization: 'Basic ' + basic, 'User-Agent': agent },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: env.THEORY_REDDIT_REFRESH!,
      }),
    }),
  )
  const token = str(auth.access_token)
  if (!token) throw new Error('Missing token')
  const result = await search(
    'https://oauth.reddit.com/r/HunterXHunter/search',
    {
      restrict_sr: 'true',
      sort: 'new',
      limit: '25',
      q: '(theory OR theories OR théorie) AND (succession OR Kakin OR "Black Whale" OR Kurapika OR Morena)',
    },
    { Authorization: 'Bearer ' + token, 'User-Agent': agent },
  )
  return rows(object(result.data).children).flatMap((row) => {
    const post = object(row.data),
      id = str(post.id)
    if (!/^[a-z0-9]+$/.test(id) || typeof post.created_utc !== 'number' || post.removed_by_category)
      return []
    return entry('Reddit', id, {
      author: post.author,
      title: post.title,
      date: post.created_utc * 1000,
      url: 'https://www.reddit.com/r/HunterXHunter/comments/' + id + '/',
    })
  })
}

async function twitter(token: string) {
  const result = await search(
    'https://api.x.com/2/tweets/search/recent',
    {
      query:
        '(HxH OR "Hunter x Hunter") (succession OR Kakin OR "Black Whale") (theory OR théorie OR 考察) -is:retweet',
      max_results: '25',
      'tweet.fields': 'created_at,author_id',
      expansions: 'author_id',
      'user.fields': 'username',
    },
    { Authorization: 'Bearer ' + token },
  )
  if (object(result.meta).result_count === 0) return []
  const users = new Map(
    rows(object(result.includes).users).map((user) => [str(user.id), str(user.username)]),
  )
  return rows(result.data).flatMap((row) => {
    const id = str(row.id),
      author = users.get(str(row.author_id))
    if (!/^\d+$/.test(id) || !author || !/^\w+$/.test(author)) return []
    return entry('X', id, {
      author,
      date: str(row.created_at),
      url: 'https://x.com/' + author + '/status/' + id,
    })
  })
}

async function discord(token: string, channel: string) {
  if (!/^\d{15,20}$/.test(channel)) throw new Error('Invalid channel')
  const headers = { Authorization: 'Bot ' + token }
  const endpoint = 'https://discord.com/api/v10/channels/' + channel
  const guild = str(object(await request(endpoint, { headers })).guild_id)
  if (!/^\d{15,20}$/.test(guild)) throw new Error('Server channel required')
  return rows(await request(endpoint + '/messages?limit=100', { headers })).flatMap((row) => {
    const id = str(row.id),
      author = object(row.author)
    if (row.channel_id !== channel || author.bot || row.webhook_id || !/^\d+$/.test(id)) return []
    if (!/^!theory\s+\S/i.test(str(row.content))) return []
    return entry('Discord', id, {
      author: author.username,
      date: str(row.timestamp),
      url: 'https://discord.com/channels/' + guild + '/' + channel + '/' + id,
    })
  })
}

export function providers(env: Config): Job[] {
  const jobs: Job[] = []
  const {
    THEORY_YOUTUBE_KEY: key,
    THEORY_X_TOKEN: x,
    THEORY_DISCORD_TOKEN: bot,
    THEORY_DISCORD_CHANNEL: channel,
  } = env
  if (key) jobs.push({ platform: 'YouTube', read: () => youtube(key) })
  if (x) jobs.push({ platform: 'X', read: () => twitter(x) })
  if (bot && channel) jobs.push({ platform: 'Discord', read: () => discord(bot, channel) })
  if (['ID', 'SECRET', 'REFRESH', 'AGENT'].every((field) => env['THEORY_REDDIT_' + field]))
    jobs.push({ platform: 'Reddit', read: () => reddit(env) })
  return jobs
}
