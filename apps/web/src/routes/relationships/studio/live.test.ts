import { expect, it, vi } from 'vitest'
import type { Editor } from './editor.svelte'
import { observeBoardPage } from './live'

it('releases the board stream on pagehide and only rejoins on a cached page restore', () => {
  const events = new EventTarget()
  const access = { room: 'board', role: 'editor' }
  const live = { start: vi.fn(), stop: vi.fn() }
  const edit = { active: { access }, status: 'ready', live }
  const show = () => events.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true }))
  vi.stubGlobal('window', events)
  try {
    const cleanup = observeBoardPage(edit as unknown as Editor)
    events.dispatchEvent(new Event('pageshow'))
    expect(live.start).not.toHaveBeenCalled()
    events.dispatchEvent(new Event('pagehide'))
    expect(live.stop).toHaveBeenCalledOnce()
    show()
    expect(live.start).toHaveBeenCalledWith(access)
    edit.status = 'denied'
    show()
    expect(live.start).toHaveBeenCalledOnce()
    cleanup()
    events.dispatchEvent(new Event('pagehide'))
    expect(live.stop).toHaveBeenCalledOnce()
  } finally {
    vi.unstubAllGlobals()
  }
})
