import { error, type RequestHandler } from '@sveltejs/kit'
import { rateLimit } from '$lib/server/rateLimit'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { exchange } from '../store.server'
import { point, subscribe } from '../live.server'
function validateRequest(request: Request, url: URL) {
  if (
    request.headers.get('origin') !== url.origin ||
    !request.headers.get('content-type')?.startsWith('application/json')
  )
    error(403, 'Invalid origin')
}
export const POST: RequestHandler = async ({ request, url, cookies, getClientAddress }) => {
  validateRequest(request, url)
  const body = await request.text()
  if (body.length > 1400) error(413, 'Packet too large')
  const data = decode(body)
  if (data.session) {
    if (!rateLimit('faction-pointer:' + getClientAddress(), 6000, 60000).allowed)
      error(429, 'Slow down')
    point(data.session, data)
    return new Response(null, { status: 204 })
  }
  if (!rateLimit('faction-live:' + getClientAddress(), 90, 60000).allowed) error(429, 'Slow down')
  const result = exchange(
    { action: 'pull', room: data.room, key: data.key },
    readSpoilerLimit(cookies) ?? Number.MAX_SAFE_INTEGER,
  )
  if (!('role' in result) || !result.role) error(403, 'No access')
  return subscribe(data.room, result.role, request.signal)
}
function decode(body: string) {
  try {
    const value = JSON.parse(body)
    if (value && typeof value === 'object') return value
  } catch {
    /* Invalid JSON. */
  }
  error(400, 'Invalid packet')
}
