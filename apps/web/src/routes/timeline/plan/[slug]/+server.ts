import { json, type RequestHandler } from '@sveltejs/kit'
import { readSpoilerLimit, parseSpoilerChapter } from '$lib/server/spoiler'
import { prisma } from '$lib/server/db'
import { shipAtlas } from '$lib/server/shipRoutes'

// Fetch a cutaway only when a comparison resolves to one place. Apply the
// reader's chapter limit before asking Ship for any geometry.
export const GET: RequestHandler = async ({ cookies, params, url }) => {
  const cap = readSpoilerLimit(cookies)
  const through = parseSpoilerChapter(url.searchParams.get('through'))
  const limit = through === undefined ? cap : Math.min(cap ?? through, through)
  const slug = params.slug
  const headers = { 'cache-control': 'private, no-store' }
  if (!slug?.startsWith('tier-')) return json([], { headers })
  const place = await prisma.location.findFirst({
    where: {
      slug,
      ...(limit === undefined
        ? {}
        : { firstVisibleEvent: { chapter: { number: { lte: limit } } } }),
    },
    select: { slug: true },
  })
  if (!place) return json([], { headers })
  const rooms = shipAtlas([place], limit).places.filter((p) => p.location === slug && p.shape)
  return json(rooms, { headers })
}
