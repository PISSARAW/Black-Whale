import { randomUUID } from 'node:crypto'
import { error } from '@sveltejs/kit'
import type { Peer, Role, Frame } from '../studio/document'
import type { Point } from '../model'
import { validFrame } from '../studio/scenes'

type Channel = {
  key: string
  room: string
  peer: Peer
  send: (value: unknown) => void
  close: () => void
}
type Packet = { cursor?: Point; selection?: string; frame?: Frame }
const channels = new Map<string, Channel>()
const rooms = new Map<string, Set<Channel>>()
const encoder = new TextEncoder()
let slot = 0
function announce(room: string) {
  const members = rooms.get(room)
  if (!members) return
  const peers = [...members].map((c) => c.peer)
  for (const c of members) c.send({ peers })
}
export function notify(room: string, rev?: number) {
  const members = rooms.get(room)
  if (!members) return
  for (const c of [...members]) {
    if (rev !== undefined) c.send({ rev })
    else {
      c.send({ revoked: true })
      c.close()
    }
  }
}
function connect(
  room: string,
  role: Role,
  controller: ReadableStreamDefaultController<Uint8Array>,
) {
  const members = rooms.get(room) ?? new Set<Channel>()
  const key = randomUUID()
  const peer = { slot: ++slot, role }
  const channel: Channel = { key, room, peer, send, close }
  const heartbeat = setInterval(() => send({ ping: true }), 12000)
  function close() {
    if (!channels.delete(key)) return
    clearInterval(heartbeat)
    members.delete(channel)
    try {
      controller.close()
    } catch {
      /* Already cancelled by the adapter. */
    }
    if (!members.size) rooms.delete(room)
    else announce(room)
  }
  function send(packet: unknown) {
    if ((controller.desiredSize ?? 0) < -12) return close()
    try {
      controller.enqueue(encoder.encode(JSON.stringify(packet) + '\n'))
    } catch {
      close()
    }
  }
  members.add(channel)
  rooms.set(room, members)
  channels.set(key, channel)
  send({ key, slot: peer.slot })
  announce(room)
  return close
}
export function subscribe(room: string, role: Role, signal: AbortSignal) {
  if ((rooms.get(room)?.size ?? 0) >= 64) error(429, 'Room full')
  let close: () => void
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      close = connect(room, role, controller)
      signal.addEventListener('abort', close, { once: true })
      if (signal.aborted) close()
    },
    cancel() {
      close()
    },
  })
  return new Response(body, {
    headers: {
      'Content-Type': 'application/x-ndjson',
      'Cache-Control': 'private, no-store, no-transform',
      'X-Accel-Buffering': 'no',
    },
  })
}
function cursor(p?: Point) {
  if (!p || ![p.x, p.y].every((v) => Number.isFinite(v) && Math.abs(v) < 1e7)) return
  return { x: p.x, y: p.y }
}
function frame(p?: Frame) {
  if (!p || !validFrame(p)) return
  return { x: p.x, y: p.y, w: p.w, h: p.h }
}
export function point(key: string, data: Packet) {
  const c = channels.get(key)
  if (!c || c.peer.role === 'viewer') error(403, 'Session expired')
  const v = data.selection
  c.peer.selection = typeof v === 'string' && /^[-a-zA-Z0-9]{1,60}$/.test(v) ? v : undefined
  c.peer.cursor = cursor(data.cursor)
  c.peer.frame = frame(data.frame)
  for (const member of rooms.get(c.room) ?? []) if (member !== c) member.send({ peer: c.peer })
}
