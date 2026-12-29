import { randomUUID } from 'node:crypto'
import { error, json, type RequestHandler } from '@sveltejs/kit'
import { rateLimit } from '$lib/server/rateLimit'
import { privateHeaders } from '$lib/server/community/reader'
import { account } from '../posts.server'
import type { Guest } from '../scene/guests'

// The lounge is ephemeral. Only consenting visitors in this server instance
// exchange in-world coordinates. The account ID never goes to another browser.
const live = new Map<string, { guest: Guest; until: number }>()
let reap: ReturnType<typeof setTimeout> | undefined
function expire() {
  for (const [id, p] of live) if (p.until <= Date.now()) live.delete(id)
}
function schedule() {
  if (!reap)
    reap = setTimeout(() => {
      reap = undefined
      expire()
      if (live.size) schedule()
    }, 5000)
}

function coordinate(v: unknown) {
  if (typeof v !== 'number' || !Number.isFinite(v) || Math.abs(v) > 8) error(400)
  return v
}
export const POST: RequestHandler = async (event) => {
  if (event.request.headers.get('origin') !== event.url.origin) error(403)
  if (!rateLimit('lounge:' + event.getClientAddress(), 180, 60000).allowed) error(429)
  const user = await account(event.cookies)
  if (!user) error(401)
  const data = await event.request.json().catch(() => null)
  if (!data || typeof data !== 'object') error(400)
  expire()
  if (data.leave === true) {
    live.delete(user.id)
    return json([], { headers: privateHeaders })
  }
  const x = coordinate(data.x),
    z = coordinate(data.z),
    heading = coordinate(data.heading)
  if (Math.hypot(x, z) > 8) error(400)
  const id = live.get(user.id)?.guest.id ?? randomUUID()
  const guest = { x, z, heading, id, alias: user.alias }
  live.set(user.id, { guest, until: Date.now() + 8500 })
  schedule()
  const others = [...live.values()].map((v) => v.guest).filter((p) => p.id !== id)
  return json(others.slice(0, 6), { headers: privateHeaders })
}
