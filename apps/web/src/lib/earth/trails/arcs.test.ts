import { it, expect, vi } from 'vitest'
import { render } from 'svelte/server'
import { catalogue } from '../catalogue.server'
import { bundle } from '../journey/bundle.server'
import { explorable } from '../exploration.server'
import { trails } from './index.server'
import { selection, permalink } from './navigation'
import Stories from '../history/Stories.svelte'
import { focus, ticker } from './map'
import type { Viewer } from '../viewer'
vi.mock('$app/stores', () => ({
  page: {
    subscribe(fn: (v: unknown) => void) {
      fn({ url: new URL('https://example.org/earth'), data: { locale: 'en' }, params: {} })
      return () => {}
    },
  },
}))
function edition(cap: number | null, fr = true) {
  const base = catalogue(cap, fr),
    journey = bundle(base, cap)
  const atlas = explorable(base, journey)
  return { atlas, journey, paths: trails({ atlas, journey, cap }) }
}
it.each([true, false])('renders guided arcs with localized instructions fr=%s', (fr) => {
  const { atlas, journey, paths } = edition(null, fr)
  expect(paths.filter((p) => !p.work)).toHaveLength(49)
  const arcs = paths.filter((t) => t.category === 'arc')
  expect(arcs.filter((p) => !p.work)).toHaveLength(9)
  for (const route of arcs) {
    const actor = paths.indexOf(route)
    expect(route.stops.every((s) => s.note)).toBe(true)
    const page = render(Stories, {
      props: {
        atlas,
        journey: { ...journey, start: { actor, step: 0 } },
        paths,
        viewer: undefined,
        active: true,
        cap: null,
      },
      context: new Map([['earth-evidence', { fr, refs: {} }]]),
    }).body
    expect(page).toContain(fr ? 'Arcs guidés' : 'Guided arcs')
    expect(page).toContain('trail=' + route.key)
    if (route.work) {
      expect(page).toContain(route.stops[0]!.reference!)
      expect(page).not.toContain('Ch. 0')
      expect(page).toContain(fr ? 'Œuvre' : 'Work')
    }
    for (const [step] of route.stops.entries())
      expect(selection(paths, new URLSearchParams(permalink(route, step, null)))).toEqual({
        actor,
        step,
      })
  }
})
it('checks every reading limit and rejects withheld scenes', () => {
  for (let cap = 1; cap <= 420; cap++) {
    const { journey, atlas, paths } = edition(cap)
    const pins = new Set(atlas.pins.map((p) => p.id)),
      events = new Set(journey.history?.map((r) => r.id))
    const stops = paths.flatMap((t) => t.stops)
    expect(
      stops.every((s) => s.ch <= cap && pins.has(s.id) && (!s.event || events.has(s.event))),
      String(cap),
    ).toBe(true)
    if (cap < 359) expect(paths.some((t) => t.key === 'arc-succession')).toBe(false)
  }
}, 30000)
it('keeps projected destinations separate from actual boarding', () => {
  const route = edition(null).paths.find((t) => t.key === 'arc-expedition')!
  expect(route.stops.find((s) => s.id === 'he-115')?.kind).toBe('stop')
  expect(route.stops.slice(-4).every((s) => s.kind === 'planned')).toBe(true)
})
it('follows ship time instead of the default position for a guided scene', () => {
  const { atlas, journey, paths } = edition(null)
  const route = paths.find((t) => t.key === 'arc-succession')!
  const step = route.stops.findIndex((s) => s.event === 'ch-359-ship-departs')
  const scene = journey.history!.find((r) => r.id === route.stops[step]!.event)!
  const viewer = { choose: vi.fn(), show: vi.fn(), synchronize: vi.fn(), flyTo: vi.fn() }
  focus(viewer as unknown as Viewer, atlas, { route, step, scene })
  expect(viewer.synchronize).toHaveBeenCalledWith(expect.objectContaining({ hours: 0 }))
  expect(viewer.flyTo).toHaveBeenCalledOnce()
})
it('cancels the next automatic jump when paused or unmounted', () => {
  vi.useFakeTimers()
  vi.stubGlobal('window', globalThis)
  try {
    const next = vi.fn(),
      request = { running: true, step: 0, next }
    const handle = ticker({ isConnected: true } as HTMLElement, request)
    handle.update({ ...request, running: false })
    vi.advanceTimersByTime(8000)
    expect(next).not.toHaveBeenCalled()
    handle.update(request)
    vi.advanceTimersByTime(8000)
    expect(next).toHaveBeenCalledOnce()
    handle.update(request)
    handle.destroy()
    vi.advanceTimersByTime(8000)
    expect(next).toHaveBeenCalledOnce()
  } finally {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  }
})

it.each([true, false])('offers a return to the ship during a narrative flashback fr=%s', (fr) => {
  const { atlas, journey, paths } = edition(397, fr)
  const actor = paths.findIndex((r) => r.key === 'chrollo')
  const step = paths[actor]!.stops.findIndex((s) => s.kind === 'memory')
  const page = render(Stories, {
    props: {
      atlas,
      journey: { ...journey, start: { actor, step } },
      paths,
      viewer: undefined,
      active: true,
      cap: 397,
    },
    context: new Map([['earth-evidence', { fr, refs: {} }]]),
  }).body
  expect(page).toContain(
    fr ? 'Revenir à la dernière position observée' : 'Return to the last observed position',
  )
  expect(page).toContain('Black Whale')
})
it.each([true, false])('renders only disclosed memories and reports coverage fr=%s', (fr) => {
  function panel(cap: number) {
    const { atlas, journey, paths } = edition(cap, fr)
    const actor = paths.findIndex((p) => p.key === 'morena')
    return render(Stories, {
      props: {
        atlas,
        journey: { ...journey, start: { actor, step: 0 } },
        paths,
        viewer: undefined,
        active: true,
        cap,
      },
      context: new Map([['earth-evidence', { fr, refs: {} }]]),
    }).body
  }
  const early = panel(407),
    late = panel(408)
  expect(early).toContain(fr ? 'Avant le Black Whale' : 'Before the Black Whale')
  expect(early).not.toContain('Ch. 408')
  expect(late).toContain('Ch. 408')
  expect(late).toContain(fr ? 'Cohérence du parcours' : 'Journey checks')
  expect(late).toContain(fr ? 'Le réseau de transport est incomplet' : 'No complete travel network')
})
