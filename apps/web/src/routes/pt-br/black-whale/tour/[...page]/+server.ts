import type { RequestHandler } from './$types'
import { response } from '$lib/server/portugueseAtlas/render'
import { readSpoilerLimit } from '$lib/server/spoiler'
export const GET: RequestHandler = ({ cookies, url }) =>
  response(
    url.pathname.replace(/\/$/, ''),
    readSpoilerLimit(cookies),
    Number(url.searchParams.get('t')),
  )
