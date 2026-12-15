import type { RequestHandler } from './$types'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { atlasResponse } from '../atlas'

export const GET: RequestHandler = ({ url, cookies }) =>
  atlasResponse(url.pathname, readSpoilerLimit(cookies))
