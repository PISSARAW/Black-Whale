import { theoryEditionFor } from '$lib/i18n/theoryPath'
import { isArabicWalk, isPortugueseWalk, isSpanishWalk } from '$lib/i18n/tour/path'
import { error, type Handle, type HandleServerError } from '@sveltejs/kit'
import { blocksPlayableRoute } from '$lib/server/playable-route-limit'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { rateLimit } from '$lib/server/rateLimit'
import { cachePolicyFor } from '$lib/server/httpCache'
import { resolveCanonPublication } from '$lib/server/canon-publication'
import { describeError, errorReference, log } from '$lib/server/log'
import { LOCALE_TAGS, parsePathname } from '$lib/i18n/config'

// Simulation branches are created and mutated by unauthenticated visitors and
// persist rows. These actions used to be throttled by the API; they are served
// in-process now, so the budget has to be enforced here.
const WRITE_RATE_LIMITED_PATHS = new Set(['/simulations'])
const WRITE_LIMIT = 10
const WRITE_WINDOW_MS = 60_000

const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
] as const
const AI_REFERRERS = [
  'chatgpt.com',
  'perplexity.ai',
  'claude.ai',
  'gemini.google.com',
  'copilot.microsoft.com',
  'grok.com',
  'chat.mistral.ai',
  'chat.deepseek.com',
] as const

const COMMUNITY_REFERRERS = [
  'reddit.com',
  'youtube.com',
  'github.com',
  'fandom.com',
  'tiktok.com',
  't.me',
  'telegram.org',
  'x.com',
  't.co',
  'discord.com',
  'facebook.com',
  'instagram.com',
  'youtu.be',
]

interface DiscoverySource {
  sourceType: 'crawler' | 'referral' | 'community'
  source: string
}

function referral(request: Request): DiscoverySource | undefined {
  const value = request.headers.get('referer')
  if (!value) return
  try {
    const { hostname, protocol } = new URL(value)
    if (protocol !== 'https:' && protocol !== 'http:') return
    const matches = (domain: string) => hostname === domain || hostname.endsWith('.' + domain)
    const ai = AI_REFERRERS.find(matches)
    if (ai) return { sourceType: 'referral', source: ai }
    const source = COMMUNITY_REFERRERS.find(matches)
    if (
      source &&
      request.method === 'GET' &&
      request.headers.get('sec-fetch-dest') === 'document'
    ) {
      return { sourceType: 'community', source }
    }
  } catch {
    // Ignore malformed referrers.
  }
}

export function discoverySources(request: Request): DiscoverySource[] {
  const sources: DiscoverySource[] = []
  const userAgent = request.headers.get('user-agent') ?? ''
  for (const crawler of AI_CRAWLERS) {
    if (userAgent.toLowerCase().includes(crawler.toLowerCase())) {
      sources.push({ sourceType: 'crawler', source: crawler })
    }
  }
  const source = referral(request)
  if (source) sources.push(source)
  return sources
}

function framePolicy(route: string | null) {
  return route === '/tiktok/profile' ? 'SAMEORIGIN' : 'DENY'
}

function stampLanguage(response: Response, path: string) {
  const edition = theoryEditionFor(path)
  if (edition === 'ru' || edition === 'ja' || edition === 'id')
    response.headers.set('content-language', edition)
  if (isPortugueseWalk(path) || theoryEditionFor(path) === 'pt-br')
    response.headers.set('content-language', 'pt-BR')
  if (isSpanishWalk(path) || theoryEditionFor(path) === 'es')
    response.headers.set('content-language', 'es')
  if (isArabicWalk(path) || edition === 'ar') response.headers.set('content-language', 'ar')
}

function applyReferrerPolicy(headers: Headers) {
  if (!headers.has('referrer-policy'))
    headers.set('referrer-policy', 'strict-origin-when-cross-origin')
}
export const handle: Handle = async ({ event, resolve }) => {
  // The locale prefix is not part of the route, so the budget has to be keyed
  // on the stripped path — otherwise `/fr/simulations` would sidestep it.
  const { locale, path } = parsePathname(event.url.pathname)

  if (event.request.method === 'POST' && WRITE_RATE_LIMITED_PATHS.has(path)) {
    const verdict = rateLimit(event.getClientAddress(), WRITE_LIMIT, WRITE_WINDOW_MS)
    if (!verdict.allowed) {
      throw error(429, `Too many requests. Try again in ${verdict.retryAfterSeconds}s.`)
    }
  }

  if (await blocksPlayableRoute(path.replace(/\/$/, ''), readSpoilerLimit(event.cookies))) {
    return new Response(
      locale === 'fr'
        ? 'Expérience indisponible avec votre limite de lecture.'
        : 'Experience unavailable at your reading limit.',
      {
        status: 404,
        headers: { 'cache-control': 'private, no-store', 'content-language': locale },
      },
    )
  }

  const response = await resolveCanonPublication(
    { locale, path, method: event.request.method },
    () =>
      resolve(event, {
        transformPageChunk: ({ html }) =>
          isArabicWalk(event.url.pathname) || theoryEditionFor(event.url.pathname) === 'ar'
            ? html.replace('lang="%lang%"', 'lang="ar" dir="rtl"')
            : html.replace(
                '%lang%',
                isPortugueseWalk(event.url.pathname) ||
                  theoryEditionFor(event.url.pathname) === 'pt-br'
                  ? 'pt-BR'
                  : isSpanishWalk(event.url.pathname) ||
                      theoryEditionFor(event.url.pathname) === 'es'
                    ? 'es'
                    : (theoryEditionFor(event.url.pathname) ?? LOCALE_TAGS[locale].html),
              ),
      }),
  )
  stampLanguage(response, event.url.pathname)
  for (const discovery of discoverySources(event.request)) {
    log.info('discovery visit', {
      ...discovery,
      method: event.request.method,
      path,
      locale,
      status: response.status,
    })
  }
  // Cacheability, decided once for the whole app. A route that already said
  // something for itself keeps it: `/sitemap.xml` and `/robots.txt` know their
  // own lifetimes, and `/health` must never be stored at all.
  if (!response.headers.has('cache-control')) {
    const policy = cachePolicyFor({ method: event.request.method, path })
    response.headers.set('cache-control', policy.cacheControl)
    // The reader's spoiler cap travels in a cookie, so it has to be part of
    // any shared cache's key or a capped reader could be served someone
    // else's canon. See `lib/server/httpCache.ts`.
    if (policy.vary) response.headers.append('vary', policy.vary)
  }
  // Set here as well as at the proxy, so the guarantees still hold in a
  // deployment that terminates TLS somewhere other than the bundled Caddy.
  response.headers.set('x-content-type-options', 'nosniff')
  response.headers.set('x-frame-options', framePolicy(event.route.id))
  applyReferrerPolicy(response.headers)
  response.headers.set('permissions-policy', 'camera=(), microphone=(), geolocation=()')
  if (process.env.NODE_ENV === 'production') {
    response.headers.set('strict-transport-security', 'max-age=31536000; includeSubDomains')
  }
  return response
}

/**
 * Every unhandled failure in a load or an endpoint passes here. Without it a
 * 500 was a line of prose in the container log and a blank page for the
 * visitor, with nothing linking the two.
 *
 * The reference is the link: it is written to the log line and shown on the
 * error page, so a reported failure can be found without asking the reader to
 * retrace their steps.
 */
export const handleError: HandleServerError = ({ error: thrown, event, status, message }) => {
  const reference = errorReference()

  log.error('request failed', {
    reference,
    status,
    method: event.request.method,
    // The path, never the query: it carries whatever the visitor typed.
    path: event.url.pathname,
    ...describeError(thrown),
  })

  // What SvelteKit puts in `$page.error`. It reaches the browser, so it says
  // only what the reader needs to report it.
  return { message, reference }
}
