import type { RequestHandler } from './$types'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { mediaResponse } from './render'

export const GET: RequestHandler = ({ cookies }) => mediaResponse(readSpoilerLimit(cookies))
