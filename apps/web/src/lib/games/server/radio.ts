import { error } from '@sveltejs/kit'
import { prisma } from '$lib/server/db'
import type { Input } from './common'

type Notify = () => void
const runtime = globalThis as typeof globalThis & {
  __blackWhaleGameListeners?: Map<string, Set<Notify>>
}
const listeners = (runtime.__blackWhaleGameListeners ??= new Map())
export function notify(code: string) {
  for (const signal of listeners.get(code) ?? []) signal()
}
export async function signal(code: string, input: Input) {
  if (
    ['request', 'invite', 'accept', 'remove', 'block'].includes(String(input.action)) ||
    (input.action === 'post' && !input.room)
  ) {
    if (typeof input.peer === 'string') notify(input.peer.trim().toLowerCase())
  }
  if (['post', 'offer', 'claim'].includes(String(input.action)) && typeof input.room === 'string') {
    const members = await prisma.gameMember.findMany({
      where: { roomId: input.room.trim() },
      select: { code: true },
    })
    for (const member of members) if (member.code !== code) notify(member.code)
  }
}

// Push invalidations only. Each subsequent refresh goes through session, block and privacy checks.
export function stream(code: string, request: Request) {
  const group = listeners.get(code) ?? new Set<Notify>()
  if (group.size >= 6) error(429)
  listeners.set(code, group)
  let dispose = () => {}
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      const encoder = new TextEncoder()
      let ended = false
      const send = (text: string) => {
        if (!ended) controller.enqueue(encoder.encode(text + '\n\n'))
      }
      const invalidate = () => send('data: refresh')
      group.add(invalidate)
      const keepalive = setInterval(() => send(': ping'), 20000)
      const lifetime = setTimeout(() => dispose(), 180000)
      dispose = () => {
        if (ended) return
        ended = true
        clearInterval(keepalive)
        clearTimeout(lifetime)
        group.delete(invalidate)
        if (!group.size) listeners.delete(code)
        request.signal.removeEventListener('abort', dispose)
        try {
          controller.close()
        } catch {
          /* Already cancelled by the browser. */
        }
      }
      request.signal.addEventListener('abort', dispose, { once: true })
      send('retry: 3000')
      if (request.signal.aborted) dispose()
    },
    cancel() {
      dispose()
    },
  })
  return new Response(body, {
    headers: {
      'content-type': 'text/event-stream',
      'cache-control': 'private, no-store, no-transform',
      'x-accel-buffering': 'no',
      vary: 'Cookie',
    },
  })
}
