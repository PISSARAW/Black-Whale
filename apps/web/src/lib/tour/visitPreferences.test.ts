import { afterEach, describe, expect, it, vi } from 'vitest'
import { readPreferences, VisitPreferences } from './visitPreferences.svelte'
import { VisitLens } from './visitLens.svelte'

describe('visit styles', () => {
  it('lets an explicit arrow choice outlive a change of mode', () => {
    const prefs = new VisitPreferences()
    expect(prefs.guides).toBe(true)
    prefs.mode = 'museum'
    expect(prefs.guides).toBe(false)
    prefs.arrows = true
    prefs.mode = 'minimal'
    expect(prefs.guides).toBe(true)
    prefs.arrows = false
    prefs.mode = 'street'
    expect(prefs.guides).toBe(false)
  })
  it('rejects invalid saved modes and recovers when storage is disabled', () => {
    expect(readPreferences({ getItem: () => '{' })).toBeNull()
    expect(readPreferences({ getItem: () => '{"mode":"abc"}' })).toBeNull()
    expect(
      readPreferences({
        getItem: () => {
          throw new Error()
        },
      }),
    ).toBeNull()
    expect(
      readPreferences({ getItem: () => '{"mode":"street","arrows":false,"labels":false}' }),
    ).toEqual({ mode: 'street', arrows: false, labels: false, autoHide: true })
  })
  it('restores preferences without persisting the temporary map, idle or camera state', () => {
    const store = new Map()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key),
      setItem: (key: string, data: string) => store.set(key, data),
    })
    try {
      const a = new VisitPreferences()
      a.restore()
      a.mode = 'museum'
      a.autoHide = false
      a.arrows = true
      a.split = true
      a.save()
      const b = new VisitPreferences()
      b.restore()
      expect([b.mode, b.autoHide, b.arrows, b.split]).toEqual(['museum', false, true, false])
    } finally {
      vi.unstubAllGlobals()
    }
  })
})

describe('automatic controls', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })
  it('keeps controls during a press and while reading, then restores them on input', () => {
    vi.useFakeTimers()
    const host = { querySelector: vi.fn() }
    const doc = Object.assign(new EventTarget(), { querySelector: vi.fn() })
    vi.stubGlobal('document', doc)
    const prefs = new VisitPreferences()
    const stop = prefs.watchIdle(host as unknown as HTMLElement)
    doc.dispatchEvent(new Event('pointerdown'))
    vi.advanceTimersByTime(6000)
    expect(prefs.idle).toBe(false)
    doc.dispatchEvent(new Event('pointerup'))
    host.querySelector.mockReturnValue(true)
    vi.advanceTimersByTime(5000)
    expect(prefs.idle).toBe(false)
    host.querySelector.mockReturnValue(null)
    vi.advanceTimersByTime(1500)
    expect(prefs.idle).toBe(true)
    doc.dispatchEvent(new Event('keydown'))
    expect(prefs.idle).toBe(false)
    stop?.()
    vi.advanceTimersByTime(6000)
    expect(prefs.idle).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })
})

describe('camera controls', () => {
  afterEach(() => {
    vi.useRealTimers()
  })
  it('keeps browser zoom and caps the visitor lens', () => {
    const lens = new VisitLens()
    const wheel = { ctrlKey: true, deltaY: -150, deltaMode: 0, preventDefault: vi.fn() }
    lens.wheel(wheel as unknown as WheelEvent)
    expect(lens.zoom).toBe(1)
    expect(wheel.preventDefault).not.toHaveBeenCalled()
    lens.wheel({ ...wheel, ctrlKey: false } as unknown as WheelEvent)
    expect(lens.field(70, 0.016, false)).toBeLessThan(70)
    lens.scale(40)
    expect(lens.zoom).toBe(3.5)
    lens.scale(Number.NaN)
    expect(lens.zoom).toBe(3.5)
    lens.scale(0.1)
    expect(lens.field(70, 0.016, true)).toBe(70)
  })
  it('replaces an interrupted transition and cancels pending arrivals on teardown', () => {
    vi.useFakeTimers()
    const lens = new VisitLens()
    const a = vi.fn(),
      b = vi.fn()
    lens.travel(a, false)
    expect(lens.dimming).toBe(true)
    lens.travel(b, false)
    vi.advanceTimersByTime(160)
    expect(b).toHaveBeenCalledOnce()
    expect(lens.dimming).toBe(false)
    lens.travel(a, false)
    lens.dispose()
    vi.runAllTimers()
    expect(a).not.toHaveBeenCalled()
    lens.travel(a, true)
    expect(a).toHaveBeenCalledOnce()
    expect(lens.dimming).toBe(false)
  })
})
