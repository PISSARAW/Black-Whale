import { json, error, type RequestHandler } from '@sveltejs/kit'
import { rateLimit } from '$lib/server/rateLimit'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { exchange, type RequestData } from './store.server'
export const POST: RequestHandler = async ({ request, cookies, getClientAddress, url }) => {
  if (
    request.headers.get('origin') !== url.origin ||
    !request.headers.get('content-type')?.startsWith('application/json')
  )
    error(403, 'Invalid origin')
  const body = await request.text()
  if (Buffer.byteLength(body) > 480000) error(413, 'Board too large')
  const req = parse(body)
  const create = req.action === 'create'
  if (!rateLimit('factions:' + create + ':' + getClientAddress(), create ? 8 : 300, 60000).allowed)
    error(429, 'Try later')
  const result = exchange(req, readSpoilerLimit(cookies) ?? Number.MAX_SAFE_INTEGER)
  return json(result, { headers: { 'cache-control': 'private, no-store' } })
}
function parse(body: string) {
  let req: RequestData
  try {
    req = JSON.parse(body)
  } catch {
    error(400, 'Invalid request')
  }
  if (!req || typeof req.action !== 'string') error(400, 'Invalid request')
  return req
}
