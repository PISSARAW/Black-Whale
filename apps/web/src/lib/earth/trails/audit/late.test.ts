import { it, expect, vi } from 'vitest'
import { edition } from '../../validation/edition'
import { project, lastObserved } from '../chronology'
import { visits } from '../visits'
import { focus } from '../map'
import type { Viewer } from '../../viewer'
const full = edition(420)
function route(key: string, cap = 420) {
  return (cap === 420 ? full : edition(cap)).journey.trails.find((r) => r.key === key)!
}
const sites = (key: string, cap = 420) =>
  project(route(key, cap), 'physical')
    .stops.filter((s) => s.ch >= 186)
    .map((s) => Number(s.id.slice(3)))
it('separates the NGL retreat and the underground lake from Kite and Gon', () => {
  expect(sites('kite')).toEqual([82, 89, 84, 92])
  expect(sites('gon').slice(0, 7)).toEqual([82, 89, 84, 92, 89, 133, 88])
  expect(sites('gon')).not.toContain(146)
  expect(sites('killua').slice(6, 11)).toEqual([88, 146, 147, 98, 100])
})
it('counts two palace visits and one test site for Meruem', () => {
  const path = route('meruem')
  expect(
    visits(
      path,
      path.stops.find((s) => s.id === 'he-098')!,
    ).map((g) => g[0]?.sourceChapter),
  ).toEqual([216, 304])
  expect(sites('meruem').slice(-2)).toEqual([102, 98])
  expect(sites('netero').at(-1)).toBe(102)
})
it('does not send Chrollo with the detachment to Zazan', () => {
  expect(sites('troupe', 225)).toContain(162)
  expect(sites('chrollo')).not.toContain(162)
})
it('separates the hospital transfer and the World Tree ascent', () => {
  expect(sites('killua').slice(-5)).toEqual([36, 43, 106, 107, 105])
  expect(sites('gon', 339).slice(-3)).toEqual([105, 104, 108])
})
it('only Gon returns to Mito at chapter 345', () => {
  expect(sites('gon', 344).at(-1)).toBe(108)
  expect(sites('gon', 345).slice(-2)).toEqual([14, 16])
  expect(sites('ging')).not.toContain(14)
})
it('holds the false Hisoka report until the later reveal', () => {
  const has = (cap: number) =>
    route('arc-succession', cap).stops.some((s) => s.event?.startsWith('ch-392-'))
  expect(has(404)).toBe(false)
  expect(has(405)).toBe(true)
  expect(route('hisoka', 404).stops.some((s) => s.id === 'he-115')).toBe(false)
})
it('does not count the finale as a separate visit or the prediction as a second fight', () => {
  const path = route('hisoka')
  expect(
    visits(
      path,
      path.stops.find((s) => s.visit)!,
    )[2]?.map((s) => s.ch),
  ).toEqual([351, 356])
  expect(path.stops.filter((s) => s.ch === 420).map((s) => s.event)).toEqual([
    'ch-420-tserriednich-encounters-hisoka-in-the-vip-casino',
  ])
})
it('keeps the active ship position while the camera shows Morena’s childhood', () => {
  const path = route('arc-succession')
  const step = path.stops.findIndex((s) => s.event?.startsWith('ch-408-'))
  const scene = full.journey.history!.find((m) => m.id === path.stops[step]!.event)!
  expect(scene).toBeDefined()
  expect(lastObserved(path, step)?.id).toBe('he-115')
  const viewer = { choose: vi.fn(), show: vi.fn(), flyTo: vi.fn(), synchronize: vi.fn() }
  focus(viewer as unknown as Viewer, full.atlas, { route: path, step, scene })
  expect(viewer.choose).toHaveBeenCalledWith(expect.objectContaining({ id: 'he-008' }))
  expect(viewer.flyTo).not.toHaveBeenCalled()
})
it('keeps contexts, proposed destinations and memories out of the physical replay', () => {
  expect(sites('beyond')).toEqual([115])
  expect(sites('arc-expedition')).toEqual([114, 115])
  expect(sites('chrollo').slice(-2)).toEqual([115, 115])
  expect(route('biscuit').stops.at(-1)?.event).toContain('room-1013')
})
it('resolves every late source in both editions without leaking a later chapter', () => {
  const en = edition(420, false)
  for (const path of full.journey.trails) {
    const translated = en.journey.trails.find((t) => t.key === path.key)!
    for (const [i, s] of path.stops.entries()) {
      if (s.ch < 186) continue
      expect(s.sourceChapter ?? 0).toBeLessThanOrEqual(s.ch)
      expect(translated.stops[i]?.id).toBe(s.id)
      expect(translated.stops[i]?.event).toBe(s.event)
      if (s.event)
        expect(full.journey.history!.find((m) => m.id === s.event)?.chapter).toBeLessThanOrEqual(
          s.ch,
        )
    }
  }
})
