import type { Peer, Frame, Access } from './document'
import type { Point } from '../model'
import type { Editor } from './editor.svelte'
type EventData = {
  key?: string
  slot?: number
  revoked?: boolean
  rev?: number
  peers?: Peer[]
  peer?: Peer
}
const endpoint = '/relationships/rooms/live'
function post(body: unknown, signal: AbortSignal) {
  return fetch(endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  })
}
async function read(response: Response, callback: (event: EventData) => void) {
  if (!response.ok || !response.body) return
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  let buffer = ''
  while (true) {
    const chunk = await reader.read()
    if (chunk.done) break
    buffer += chunk.value
    const lines = buffer.split('\n')
    buffer = lines.pop()!
    for (const line of lines) if (line) callback(JSON.parse(line))
  }
}
export class Live {
  private abort?: AbortController
  private slot?: number
  private token?: string
  private cursor?: Point
  private view?: Frame
  private changed = false
  private sending = false
  private last = ''
  private timer?: ReturnType<typeof setInterval>
  private retry?: ReturnType<typeof setTimeout>
  private edit: Editor
  constructor(edit: Editor) {
    this.edit = edit
  }
  get connected() {
    return !!this.token
  }
  track(cursor?: Point) {
    this.cursor = cursor
    this.changed = true
  }
  frame(view: Frame) {
    this.view = view
    this.changed = true
  }
  stop() {
    this.abort?.abort()
    this.token = undefined
    this.cursor = undefined
    this.view = undefined
    clearInterval(this.timer)
    clearTimeout(this.retry)
  }
  start(access?: Access) {
    this.stop()
    if (!access) return
    this.abort = new AbortController()
    void this.listen(access, this.abort.signal)
    if (access.role !== 'viewer') this.timer = setInterval(() => void this.flush(), 85)
  }
  private async listen(access: Access, signal: AbortSignal) {
    try {
      const response = await post({ room: access.room, key: access.key }, signal)
      if (!signal.aborted)
        await read(response, (msg) => {
          if (!signal.aborted) this.receive(msg)
        })
    } catch {
      /* Regular pulls continue when streaming is unavailable. */
    }
    if (signal.aborted) return
    this.token = undefined
    this.retry = setTimeout(() => void this.listen(access, signal), 5000)
  }
  private receive(msg: EventData) {
    if (msg.revoked) {
      this.edit.status = 'denied'
      this.edit.peers = []
      this.stop()
      return
    }
    if (msg.key) {
      this.token = msg.key
      this.slot = msg.slot
      this.changed = true
      void this.edit.sync()
    }
    if (msg.peers) this.edit.peers = msg.peers.filter((p) => p.slot !== this.slot)
    if (msg.peer)
      this.edit.peers = this.edit.peers.map((p) => (p.slot === msg.peer!.slot ? msg.peer! : p))
    if (msg.rev) this.edit.wake(msg.rev)
  }
  private async flush() {
    if (!this.token || !this.abort || this.sending || document.hidden) return
    const selection = this.edit.selected[0] ?? ''
    if (!this.changed && this.last === selection) return
    this.last = selection
    this.sending = true
    this.changed = false
    try {
      await post(
        { session: this.token, selection, cursor: this.cursor, frame: this.view },
        this.abort.signal,
      )
    } catch {
      /* Best effort only. */
    } finally {
      this.sending = false
    }
  }
}

// A browser may cache the document without unmounting the Svelte component.
// Release its streaming request while away and rejoin on a history restore.
export function observeBoardPage(edit: Editor) {
  function leave() {
    edit.live.stop()
  }
  function restore(event: PageTransitionEvent) {
    if (!event.persisted || !edit.active?.access || edit.status === 'denied') return
    edit.live.start(edit.active.access)
  }
  window.addEventListener('pagehide', leave)
  window.addEventListener('pageshow', restore)
  return () => {
    window.removeEventListener('pagehide', leave)
    window.removeEventListener('pageshow', restore)
  }
}
