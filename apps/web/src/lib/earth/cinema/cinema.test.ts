import { it, expect, vi } from 'vitest'
import { render } from 'svelte/server'
import { get } from 'svelte/store'
import { catalogue } from '../catalogue.server'
import { bundle } from '../journey/bundle.server'
import { explorable } from '../exploration.server'
import { settings } from '../life/settings'
import { region } from '../nature/region'
import { timeline, type Options } from './shot'
import { crossing } from './voyage'
import { session } from './session'
import { record } from './capture'
import Studio from './Studio.svelte'
import Planner from '../geo/Planner.svelte'
import type { Viewer } from '../viewer'
vi.mock('$app/stores', () => ({
  page: {
    subscribe(fn: (v: unknown) => void) {
      fn({ url: new URL('https://example.org/earth'), data: { locale: 'en' }, params: {} })
      return () => {}
    },
  },
}))
const config: Options = {
  style: 'flight',
  zoom: 10,
  duration: 12,
  hold: 0.5,
  labels: false,
  journeys: true,
  rough: true,
  coordinates: false,
}
function view(cap: number | null, fr = true) {
  const a = catalogue(cap, fr),
    journey = bundle(a, cap)
  return { atlas: explorable(a, journey), journey }
}
const atlas = view(null).atlas
const ids = ['he-047', 'he-067', 'he-076']
it.each(['orbit', 'approach', 'tour', 'voyage', 'flight'] as const)(
  'scrubs %s without losing the camera',
  (style) => {
    const at = timeline(atlas, ids, { ...config, style })!
    expect(at(0)).toEqual(at(-2))
    expect(at(12)).toEqual(at(40))
    for (let t = 0; t <= 12; t += 0.25) {
      const f = at(t)
      expect(Number.isFinite(f.pose.x + f.pose.y + f.pose.zoom)).toBe(true)
      expect(f.labels).toBe(false)
      expect(f.pose.flat).toBe(false)
      expect(f.pose.zoom).toBeGreaterThanOrEqual(1)
    }
  },
)
it('holds at both ends of a tour and closes an orbit', () => {
  const tour = timeline(atlas, ids, { ...config, style: 'tour' })!
  expect(tour(0.5)).toEqual(tour(0))
  expect(tour(11.5)).toEqual(tour(12))
  const orbit = timeline(atlas, ids, { ...config, style: 'orbit' })!
  expect(orbit(0).pose.x).toBeCloseTo(orbit(12).pose.x)
  expect(orbit(0).pose.y).toBeCloseTo(orbit(12).pose.y)
})
it('gates ship footage and hidden locations', () => {
  const early = view(358).atlas
  expect(crossing(early)).toBeUndefined()
  expect(timeline(early, [], { ...config, style: 'voyage' })).toBeUndefined()
  expect(timeline(view(39).atlas, ids, config)).toBeUndefined()
  expect(timeline(atlas, ids, { ...config, duration: NaN })).toBeUndefined()
  expect(timeline(atlas, [], { ...config, style: 'voyage' })!(6).overlay?.rough).toBe(true)
})
it.each([true, false])('renders both tools within a limited edition fr=%s', (fr) => {
  const { atlas, journey } = view(39, fr)
  const viewer = { canvas: { width: 800, height: 500 }, sketch: vi.fn() } as unknown as Viewer
  const ui = render(Studio, { props: { atlas, journey, viewer } }).body
  expect(ui).toContain(fr ? 'Studio cinématique' : 'Cinema studio')
  expect(ui).not.toContain('Black Whale')
  expect(render(Planner, { props: { atlas, viewer } }).body).toContain(
    fr ? 'Mesures et itinéraires' : 'Measure and plan',
  )
})
it('restores camera and weather after closing', () => {
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
  try {
    const before = get(settings(region(atlas))),
      direct = vi.fn()
    const cut = session(atlas, { direct } as unknown as Viewer, 'night')
    expect(region(atlas).night).toBe(true)
    cut.close()
    expect(direct).toHaveBeenCalledWith()
    expect(get(settings(region(atlas)))).toEqual(before)
  } finally {
    vi.unstubAllGlobals()
  }
})
it('closes capture tracks even if the encoder fails', () => {
  const stop = vi.fn(),
    canvas = {
      captureStream: () => ({ getTracks: () => [{ stop }] }),
    } as unknown as HTMLCanvasElement
  class Disabled {
    static isTypeSupported() {
      return true
    }
    constructor() {
      throw Error('encoder')
    }
  }
  vi.stubGlobal('MediaRecorder', Disabled)
  try {
    expect(() => record(canvas, vi.fn())).toThrow('encoder')
    expect(stop).toHaveBeenCalledOnce()
  } finally {
    vi.unstubAllGlobals()
  }
})

it.each([true, false])('completes or discards a silent clip, canceled=%s', (cancel) => {
  const stop = vi.fn(),
    done = vi.fn()
  const canvas = {
    captureStream: () => ({ getTracks: () => [{ stop }] }),
  } as unknown as HTMLCanvasElement
  class Encoder {
    static isTypeSupported(mime: string) {
      return mime === 'video/mp4'
    }
    state = 'inactive'
    ondataavailable?: (e: { data: Blob }) => void
    onstop?: () => void
    start() {
      this.state = 'recording'
    }
    stop() {
      this.state = 'inactive'
      this.ondataavailable?.({ data: new Blob(['mock']) })
      this.onstop?.()
    }
  }
  vi.stubGlobal('MediaRecorder', Encoder)
  try {
    const finish = record(canvas, done)
    finish(cancel)
    expect(stop).toHaveBeenCalled()
    if (cancel) expect(done).not.toHaveBeenCalled()
    else {
      const clip = done.mock.calls[0]![0]
      expect(clip.extension).toBe('mp4')
      URL.revokeObjectURL(clip.url)
    }
  } finally {
    vi.unstubAllGlobals()
  }
})

it('waits for the first encoded frame before closing a short capture', () => {
  const close = vi.fn()
  const done = vi.fn()
  const canvas = {
    captureStream: () => ({ getTracks: () => [{ stop: close }] }),
  } as unknown as HTMLCanvasElement
  class DelayedEncoder {
    static isTypeSupported() {
      return true
    }
    state = 'recording'
    ondataavailable?: (e: { data: Blob }) => void
    onstop?: () => void
    start() {}
    requestData() {
      this.ondataavailable?.({ data: new Blob() })
      setTimeout(() => this.ondataavailable?.({ data: new Blob(['frame']) }), 200)
    }
    stop() {
      this.state = 'inactive'
      this.onstop?.()
    }
  }
  vi.useFakeTimers()
  vi.stubGlobal('MediaRecorder', DelayedEncoder)
  try {
    record(canvas, done)()
    expect(close).not.toHaveBeenCalled()
    vi.advanceTimersByTime(2500)
    expect(close).toHaveBeenCalledOnce()
    expect(done).toHaveBeenCalledOnce()
    const clip = done.mock.calls[0]![0]
    expect(clip.extension).toBe('webm')
    URL.revokeObjectURL(clip.url)
  } finally {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  }
})
