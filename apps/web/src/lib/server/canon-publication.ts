import type { Locale } from '$lib/i18n/config'
import { prisma } from '$lib/server/db'
import { cachePolicyFor } from '$lib/server/httpCache'
import { log, describeError } from '@black-whale/archive/server/log'
import { withTimelineGeneration } from '$lib/server/timeline'

const UNAVAILABLE: Record<Locale, string> = {
  en: 'The archive is updating. Please try again shortly.',
  fr: 'Les archives sont en cours de mise à jour. Réessayez dans quelques instants.',
}

const REVALIDATE = 'public, no-cache, must-revalidate'

async function publishedGeneration(revision: string) {
  try {
    const publication = await prisma.canonPublication.findUnique({
      where: { id: 'canon' },
      select: { revision: true, publishedAt: true },
    })
    return publication?.revision === revision ? publication.publishedAt?.getTime() : undefined
  } catch (error) {
    log.error('canon publication unavailable', describeError(error))
    return undefined
  }
}

function publicationUnavailable(locale: Locale) {
  return new Response(UNAVAILABLE[locale], {
    status: 503,
    headers: {
      'cache-control': 'no-store',
      'content-language': locale,
      'retry-after': '5',
    },
  })
}

function canServeWithoutCanon(path: string) {
  return path === '/health' || path.startsWith('/fighting/pvp/api/')
}

function revalidatePublicResponse(response: Response) {
  const policy = response.headers.get('cache-control')
  if (policy && /(?:^|,)\s*(?:private|no-store)\b/i.test(policy)) return
  response.headers.set('cache-control', REVALIDATE)
  const vary = response.headers
    .get('vary')
    ?.split(',')
    .map((field) => field.trim().toLowerCase())
  if (!vary?.some((field) => field === 'cookie' || field === '*')) {
    response.headers.append('vary', 'Cookie')
  }
}

export async function resolveCanonPublication(
  request: { locale: Locale; path: string; method: string },
  resolve: () => Response | Promise<Response>,
) {
  const revision = process.env.CANON_REVISION
  if (!revision || canServeWithoutCanon(request.path)) return resolve()

  const generation = await publishedGeneration(revision)
  if (generation === undefined) return publicationUnavailable(request.locale)
  const response = await withTimelineGeneration(generation, resolve)
  if ((await publishedGeneration(revision)) !== generation) {
    void response.body?.cancel().catch(() => undefined)
    return publicationUnavailable(request.locale)
  }

  response.headers.set('x-black-whale-canon-revision', revision)
  if (cachePolicyFor(request).cacheControl !== 'no-store') revalidatePublicResponse(response)
  return response
}
