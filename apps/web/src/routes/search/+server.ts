import { validNavigation } from '$lib/search/navigation'
import { search } from '$lib/server/searchService'
import { json, type RequestHandler } from '@sveltejs/kit'
import { DEFAULT_LOCALE, isLocale } from '$lib/i18n/config'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { rateLimit } from '$lib/server/rateLimit'

const headers = { 'cache-control': 'private, no-store', vary: 'Cookie' }

export const POST: RequestHandler = async ({ request, cookies, getClientAddress }) => {
  const body = await request.json().catch(() => null)
  if (typeof body?.query !== 'string' || !body.query.trim() || body.query.length > 160) {
    return json({ error: 'rejected' }, { status: 400, headers })
  }
  const literal = body.semantic === false
  const verdict = rateLimit(
    `site:${literal ? 'suggest' : 'search'}:${getClientAddress()}`,
    literal ? 90 : 20,
    60_000,
  )
  if (!verdict.allowed) {
    return json(
      { error: 'busy' },
      { status: 429, headers: { ...headers, 'retry-after': String(verdict.retryAfterSeconds) } },
    )
  }
  return json(
    await search({
      query: body.query.trim(),
      nav: validNavigation(body.nav),
      locale: isLocale(body.locale) ? body.locale : DEFAULT_LOCALE,
      cap: readSpoilerLimit(cookies),
      semantic: body.semantic !== false,
    }),
    { headers },
  )
}
