import { expect, it, vi } from 'vitest'
import { observeFightSize } from './fightSceneResize'

it('coalesces resize notifications and cancels pending WebGL writes on unmount', () => {
  let notify!: () => void
  let paint!: () => void
  const fit = vi.fn()
  const cancel = vi.fn()
  const disconnect = vi.fn()
  class Observer {
    constructor(callback: () => void) {
      notify = callback
    }
    observe = vi.fn()
    disconnect = disconnect
  }
  const schedule = vi.fn((run: () => void) => {
    paint = run
    return 17
  })
  vi.stubGlobal('ResizeObserver', Observer)
  vi.stubGlobal('requestAnimationFrame', schedule)
  vi.stubGlobal('cancelAnimationFrame', cancel)
  try {
    const stop = observeFightSize({} as Element, fit)
    notify()
    notify()
    expect(schedule).toHaveBeenCalledOnce()
    expect(fit).not.toHaveBeenCalled()
    paint()
    expect(fit).toHaveBeenCalledOnce()
    notify()
    expect(schedule).toHaveBeenCalledTimes(2)
    stop()
    expect(disconnect).toHaveBeenCalledOnce()
    expect(cancel).toHaveBeenCalledWith(17)
  } finally {
    vi.unstubAllGlobals()
  }
})
