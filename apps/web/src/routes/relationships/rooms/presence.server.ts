import type { Role, Peer } from '../studio/document'

type Session = Peer & { seen: number }
type Presence = { client?: string; selection?: string }
const live = new Map<string, Map<string, Session>>()
const expiry = 8000
let sequence = 0

export function forget(room: string) {
  live.delete(room)
}
function prune(now: number) {
  for (const [room, sessions] of live) {
    for (const [id, p] of sessions) if (now - p.seen > expiry) sessions.delete(id)
    if (!sessions.size) forget(room)
  }
}
function selected(role: Role, id?: string) {
  if (role === 'viewer' || typeof id !== 'string') return
  return /^[-a-zA-Z0-9]{1,60}$/.test(id) ? id : undefined
}
// Session identifiers and selections are never written into a board snapshot.
export function presence(room: string, role: Role, request: Presence): Peer[] {
  const { client, selection } = request
  if (typeof client !== 'string' || !/^[a-f0-9-]{36}$/.test(client)) return []
  const now = Date.now()
  prune(now)
  const sessions = live.get(room) ?? new Map<string, Session>()
  if (!sessions.has(client) && sessions.size >= 64) return []
  const slot = sessions.get(client)?.slot ?? ++sequence
  sessions.set(client, { seen: now, slot, role, selection: selected(role, selection) })
  live.set(room, sessions)
  return [...sessions.values()]
    .filter((p) => p.slot !== slot)
    .map(({ role, slot, selection }) => ({ role, slot, selection }))
}
