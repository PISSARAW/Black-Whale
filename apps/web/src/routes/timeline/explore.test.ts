import { timeWindow, windowsFor } from './timeWindows'
import { clockLabel, precision } from './clock'
import { highlights, synchronous } from './railHighlights'
import { describe, it, expect } from 'vitest'
import type { Scene } from './navigation'
import { dayChanges, daysOf, elapsed, intervals, minuteOfDay } from './timeScale'
import { closestMark, maxLevel, voyageScale } from './voyageScale'
import { compareTracks, peopleIn, orderedScenes, plotTracks } from './tracks'
import { adjacentPeriod, nearestScene, sharedKey, viewQuery } from './viewState'
import { neighboringShared, parallelRows } from './parallelRows'

function event(id: string, day: number, hours: number | null = null) {
  return {
    id,
    title: id,
    ordinal: Number(id),
    occurredAtLabel: 'Day ' + day,
    occurredAtHours: hours,
    occurredAtEarliest: hours,
    occurredAtLatest: hours,
    occurredAtBasis: hours === null ? 'bracketed' : 'stated',
    art: { participants: [], cast: [] },
  } as unknown as Scene['event']
}
const make = (event: Scene['event']) => ({ event, chapter: { number: 360 } }) as Scene
const one = event('1', 1, 0)
const late = event('8', 10, 215.5)
const other = event('9', 10, 215.75)
const unknown = event('10', 10)
const approximate = { ...other, occurredAtBasis: 'derived', occurredAtLabel: '≈ Day 10 · 11:45' }
const period = { ...event('4', 2), occurredAtLabel: 'Day 2 – Day 3' }
const list = [one, period, late, other, unknown].map(make)
describe('scale of the voyage', () => {
  it('restores the full date when the story jumps back or crosses an uncertain day', () => {
    expect([...dayChanges([late, other, one, period, unknown].map(make))]).toEqual(['8', '1', '10'])
  })
  it('retains the day 12 time windows without fabricating a minute or a shared time', () => {
    const bounded = {
      ...event('12', 12),
      occurredAtEarliest: 266.25,
      occurredAtLatest: 266 + 35 / 60,
    }
    const early = { ...event('13', 12), occurredAtEarliest: 252, occurredAtLatest: 260 }
    const after = { ...event('14', 12), occurredAtEarliest: 266 + 55 / 60, occurredAtLatest: 276 }
    const rows = [early, bounded, { ...bounded, id: '15' }, after].map(make)
    const day = voyageScale(rows, make(bounded), { level: 1, locale: 'fr' })
    expect(day.cells).toHaveLength(24)
    expect(day.cells.every((c) => c.count === 0)).toBe(true)
    expect(timeWindow(bounded)).toEqual({ start: 855, end: 875 })
    expect(day.marks[day.current]!.width).toBeCloseTo((100 * 20) / 1440)
    expect(windowsFor(day.marks, 'fr').map((w) => [w.label, w.group.length])).toEqual([
      ['Avant 08:00', 1],
      ['14:15 – 14:35', 2],
      ['Après 14:55', 1],
    ])
    expect(precision(bounded)).toBe('range')
    expect(clockLabel(bounded, 'en', 'short')).toBe('14:15 – 14:35')
    expect(maxLevel(bounded)).toBe(2)
    expect(maxLevel(early)).toBe(1)
    expect(synchronous(day.marks).size).toBe(0)
    expect(timeWindow({ ...early, occurredAtLatest: 276 })).toBeUndefined()
    const lanes = new Map(rows.map(({ event }, index) => [event.id, [index]]))
    expect(parallelRows(rows, lanes).map((r) => r.index)).toEqual([1, 2, 2, 3])
  })
  it('marks a day range without placing it on either day', () => {
    expect(daysOf(period)).toEqual([2, 3])
    expect(daysOf({ ...period, occurredAtLabel: 'Jour 2 – Jour 3' })).toEqual([2, 3])
    expect(maxLevel(period)).toBe(0)
    const scale = voyageScale(list, make(period), { level: 0, locale: 'fr' })
    expect(scale.cells).toHaveLength(10)
    expect(scale.cells[1]?.count).toBe(0)
    expect(scale.marks[scale.current]?.width).toBe(20)
    expect(closestMark(scale.marks, 20).scene.event.id).toBe('4')
  })
  it('keeps unspecified clocks separate, respects noon departure and zooms only into known times', () => {
    expect(minuteOfDay(one)).toBe(720)
    expect(minuteOfDay(unknown)).toBeNull()
    expect(maxLevel(unknown)).toBe(1)
    expect(maxLevel(late)).toBe(2)
    const day = voyageScale(list, make(unknown), { level: 1, locale: 'en' })
    expect(day.cells.at(-1)).toMatchObject({ extra: true, count: 1 })
    expect(day.marks).toHaveLength(3)
    const hour = voyageScale(list, make(late), { level: 2, locale: 'en' })
    expect(hour.marks.map((m) => m.position)).toEqual([50, 75])
  })
  it('preserves uncertainty and never infers an exact interval from an estimate or a time range', () => {
    expect(elapsed(late, other, 'fr')).toBe('15 min plus tard')
    expect(elapsed(late, approximate, 'fr')).toBe('')
    expect(elapsed({ ...late, occurredAtLatest: 215.6 }, other, 'fr')).toBe('')
    expect(elapsed(period, late, 'fr')).toBe('7 à 8 jours plus tard')
    expect(elapsed(event('2', 2), late, 'en')).toBe('8 days later')
    expect(intervals(list, 'story', 'fr').size).toBe(0)
    expect(intervals(list, 'chronological', 'fr').get('9')).toBe('15 min plus tard')
  })
})
function cast(id: string, occupants: string[]) {
  const row = event(id, Number(id) > 5 ? 12 : 1)
  row.art!.participants = occupants.map((id) => ({ id, name: id }))
  return row
}
const chapters = [
  {
    number: 359,
    events: [cast('1', ['a', 'b']), cast('2', ['c']), cast('3', ['d']), cast('4', ['d'])],
  },
  { number: 411, events: [cast('6', ['a']), cast('7', ['c', 'd']), cast('8', ['a', 'b', 'c'])] },
] as Scene['chapter'][]
const people = peopleIn(chapters).sort((a, b) => a.id.localeCompare(b.id))
const scenes = orderedScenes(chapters, 'story')
describe('comparison navigation', () => {
  it('retains the nearest matching scene on the same day and traverses shared scenes', () => {
    const { lanes } = compareTracks(chapters, people)
    const choices = neighboringShared(scenes, scenes[4], lanes)
    expect(choices.map((s) => s?.event.id)).toEqual(['1', '7'])
    expect(nearestScene([scenes[0]!, scenes[6]!], scenes[4], 'chronological')?.event.id).toBe('8')
    expect(adjacentPeriod(scenes, scenes[1]!, 'chronological').next?.event.id).toBe('6')
  })
  it('counts shared scenes per chosen pair without dropping other people on the same stop', () => {
    const result = compareTracks(chapters, people, 'a,b')
    expect(result.shared).toBe(2)
    const plot = plotTracks(people, result, 'a,b')
    expect(plot.tracks.map((p) => p.id)).toEqual(['a', 'b', 'c'])
    const duo = plotTracks(people, compareTracks(chapters, people, 'c,d'), 'c,d')
    expect(duo.comparison.lanes.get('7')).toEqual([0, 1])
    expect(duo.tracks.map((p) => p.id)).toEqual(['c', 'd'])
    expect(duo.tracks[0]?.color).toBe(plot.tracks[2]?.color)
    expect(result.lanes.get('8')).toEqual([0, 1, 2])
    expect(result.pairs.find((p) => p.key === 'c,d')?.count).toBe(1)
    expect(sharedKey('a,x', people)).toBe('')
    expect(sharedKey('b,a', people)).toBe('a,b')
    expect(viewQuery({ tracks: people, shared: 'a,b', order: 'story' })).toEqual({
      compare: 'a,b,c,d',
      shared: 'a,b',
      order: 'story',
    })
  })
  it('only packs disjoint solo scenes in the same documented band', () => {
    const { lanes } = compareTracks(chapters, people)
    const rows = parallelRows(scenes, lanes)
    expect(rows.map((r) => r.index)).toEqual([1, 2, 2, 3, 4, 5, 6])
    expect(rows[1]).toMatchObject({ compact: true, timed: false })
    expect(
      parallelRows([make({ ...one, id: '2' }), make({ ...one, id: '3' })], lanes)[1],
    ).toMatchObject({ compact: true, timed: true })
    expect(
      parallelRows([make({ ...late, id: '2' }), make({ ...approximate, id: '3' })], lanes)[1]
        ?.compact,
    ).toBe(false)
  })
})

describe('illustrated timeline', () => {
  it('only links simultaneous scenes with an explicitly stated instant', () => {
    const peer = { ...one, id: 'peer' }
    const estimate = { ...one, id: 'estimated', occurredAtBasis: 'derived' }
    const range = { ...one, id: 'range', occurredAtLatest: 1 }
    const { marks } = voyageScale([one, peer, estimate, range, unknown].map(make), make(one), {
      level: 0,
      locale: 'fr',
    })
    expect([...synchronous(marks).keys()]).toEqual(['1', 'peer'])
  })

  it('keeps illustrated landmarks legible at the edges of a phone screen', () => {
    const frame = (position: number, scale: string, room: string) => ({
      scene: make({ ...one, art: { ...one.art!, scale, room } } as Scene['event']),
      width: 0,
      position,
      estimated: false,
      landmark: true,
    })
    const frames = highlights(
      [
        frame(0, 'major', 'near'),
        frame(4, 'landmark', 'start'),
        frame(46, 'major', 'start'),
        frame(100, 'major', 'end'),
      ],
      320,
    )
    expect(frames.map((f) => [f.src, f.center])).toEqual([
      ['start', 26],
      ['end', 294],
    ])
  })
})
