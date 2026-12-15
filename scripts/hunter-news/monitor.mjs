const hour = 3600000
const day = 24 * hour
const handle = 'Un4v5s8bgsVk9Xp'
const validId = (id) => typeof id === 'string' && /^[1-9]\d{0,19}$/.test(id)
const iso = (ms) => new Date(ms).toISOString()
const fields = 'author_id,created_at,withheld,referenced_tweets,edit_history_tweet_ids'
export function credentials(env, now) {
  const expiry = Date.parse(env.HUNTER_NEWS_APPROVED_UNTIL)
  const notice = new URL(env.HUNTER_NEWS_NOTICE)
  if (notice.protocol !== 'https:' || notice.username || notice.password)
    throw Error('Missing privacy notice')
  if (!(expiry > now) || !validId(env.TOGASHI_X_ID) || !env.X_BEARER_TOKEN)
    throw Error('Disabled or expired')
  if (!/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(env.HUNTER_NEWS_CONTACT))
    throw Error('Missing contact')
  return {
    expiry,
    author: env.TOGASHI_X_ID,
    contact: env.HUNTER_NEWS_CONTACT,
    notice: notice.href,
    token: env.X_BEARER_TOKEN,
  }
}
export function client(config, send = fetch) {
  return async (path, params) => {
    const url = new URL('https://api.x.com/2/' + path)
    url.search = new URLSearchParams(params).toString()
    const res = await send(url, {
      headers: { Authorization: 'Bearer ' + config.token },
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    })
    if (!res.ok) throw Error('X API ' + res.status)
    return res.json()
  }
}
function allowed(post, author) {
  if (!validId(post?.id) || post.author_id !== author || post.withheld) return false
  if (
    post.referenced_posts?.length ||
    post.referenced_tweets?.length ||
    !Number.isFinite(Date.parse(post.created_at))
  )
    return false
  return (post.edit_history_tweet_ids ?? post.edit_history_post_ids)?.at(-1) === post.id
}
async function timeline(ctx, start) {
  const params = {
    start_time: iso(start),
    exclude: 'replies,retweets',
    max_results: '100',
    'tweet.fields': fields,
  }
  const posts = []
  for (let page = 0; page < 3; page++) {
    const answer = await ctx.api('users/' + ctx.config.author + '/tweets', params)
    if (answer.errors?.length || !Number.isInteger(answer.meta?.result_count))
      throw Error('Incomplete timeline')
    for (const p of answer.data ?? []) {
      if (allowed(p, ctx.config.author) && Date.parse(p.created_at) >= start)
        posts.push({ id: p.id, created: iso(Date.parse(p.created_at)) })
    }
    if (!answer.meta.next_token) return posts
    params.pagination_token = answer.meta.next_token
  }
  throw Error('Timeline overflow')
}
async function available(ctx, items) {
  if (!items.length) return []
  const answer = await ctx.api('tweets', {
    ids: items.map((i) => i.id).join(','),
    'tweet.fields': fields,
  })
  if (!Array.isArray(answer.data) && !answer.errors?.length) throw Error('Missing lookup')
  const ids = new Set(
    (answer.data ?? []).filter((p) => allowed(p, ctx.config.author)).map((p) => p.id),
  )
  return items.filter((i) => ids.has(i.id))
}
function live(item, now) {
  const ttl = item.kind ? 7 * day : day
  return Date.parse(item.created) > now - ttl && Date.parse(item.created) <= now
}
export async function poll(ctx, state) {
  const { config, now } = ctx
  const user = await ctx.api('users/' + config.author, { 'user.fields': 'protected,withheld' })
  if (
    user.data?.id !== config.author ||
    user.data.username !== handle ||
    user.data.protected !== false ||
    user.data.withheld
  )
    throw Error('Unavailable account')
  // Establish a prospective baseline. A missed poll catches up at most one day.
  const start = Math.max(now - day, state.cursor ?? now)
  const incoming = now - start >= hour / 2 ? await timeline(ctx, start) : []
  const retained = state.items.filter((i) => live(i, now))
  const checked = await available(ctx, retained)
  const known = new Set(retained.map((i) => i.id))
  const additions = incoming.filter((p) => !known.has(p.id) && live(p, now) && known.add(p.id))
  const items = [...additions, ...checked].slice(0, 100)
  return {
    cursor: incoming.length || now - start >= hour / 2 ? now : start,
    items,
    contact: config.contact,
    notice: config.notice,
    expires: Math.min(config.expiry, now + 2 * hour),
  }
}
export async function approve(ctx, state, decision) {
  if (!['manuscript', 'publication', 'illustration'].includes(decision.kind))
    throw Error('Unknown category')
  if (!(state.expires > ctx.now)) throw Error('Refresh first')
  const item = state.items.find((i) => i.id === decision.id)
  if (!item || item.kind || !live(item, ctx.now)) throw Error('No current candidate')
  if (!(await available(ctx, [item])).length) throw Error('Source unavailable')
  return {
    ...state,
    items: state.items.map((i) =>
      i === item ? { ...i, kind: decision.kind, published: iso(ctx.now) } : i,
    ),
  }
}
