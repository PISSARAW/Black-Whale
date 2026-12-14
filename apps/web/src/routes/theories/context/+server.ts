import { json, type RequestHandler } from '@sveltejs/kit'
import { parseSpoilerChapter, readSpoilerLimit } from '$lib/server/spoiler'
import { theoryContext } from '$lib/server/theoryContext'
import { rateLimit } from '$lib/server/rateLimit'

const headers = { 'cache-control': 'private, no-store', vary: 'Cookie', 'x-robots-tag': 'noindex' }

export const GET: RequestHandler = async ({ url, cookies, getClientAddress }) => {
  const params = url.searchParams
  const chapter = parseSpoilerChapter(params.get('chapter'))
  const actors = params.getAll('actor')
  if (
    !chapter ||
    params.getAll('chapter').length !== 1 ||
    !actors.length ||
    actors.length > 12 ||
    actors.some((id) => !/^[a-z0-9-]{1,100}$/.test(id))
  ) {
    return json({ error: 'invalid_query' }, { status: 400, headers })
  }
  const verdict = rateLimit('theory:' + getClientAddress(), 30, 60_000)
  if (!verdict.allowed)
    return json(
      { error: 'busy' },
      {
        status: 429,
        headers: { ...headers, 'retry-after': String(verdict.retryAfterSeconds) },
      },
    )
  const result = await theoryContext({ chapter, actors }, readSpoilerLimit(cookies))
  return result
    ? json(result, { headers })
    : json({ error: 'unavailable' }, { status: 404, headers })
}
