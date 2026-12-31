import { expect, it } from 'vitest'
import {
  returnToTimeline,
  timelineContext,
  timelineEvent,
  withTimeline,
} from '$lib/reading/timelineLinks'
import { clockLabel, clockNote, precision } from './clock'
import { chapterScale } from './chapterScale'
import { journeyStops } from './journeyStops'
import { railGroups, visibleLabel } from './railGroups'
import type { Scene } from './navigation'
import type { Mark } from './voyageScale'
import { voyageScale } from './voyageScale'

function scene(id: string, time: number | null, label: string) {
  return {
    event: {
      id,
      occurredAtHours: time,
      occurredAtEarliest: time,
      occurredAtLatest: time,
      occurredAtLabel: label,
      occurredAtBasis: time === null ? 'bracketed' : 'stated',
    },
    chapter: { number: 359 },
  } as Scene
}
const first = scene('1', 0, 'Day 1 · Sunday · 12:00')
const second = scene('2', 0.25, 'Day 1 · Sunday · 12:15-12:30')
const third = scene('3', null, 'Day 2 – Day 3')
const fourth = scene('4', 265.833, '≈ Day 12 · 13:50')

it('never loses the estimate in a compact clock or doubles its marker at full length', () => {
  const derived = { ...fourth.event, occurredAtBasis: 'derived' }
  expect(clockLabel(derived, 'en')).toBe('≈ Day 12 · 13:50')
  expect(clockLabel(derived, 'fr', 'short')).toBe('≈ 13:50')
  expect(clockLabel({ ...derived, occurredAtLabel: 'Day 12 · 13:50' }, 'en')).toBe(
    '≈ Day 12 · 13:50',
  )
  expect(precision(derived)).toBe('derived')
  expect(precision(first.event)).toBe('stated')
  expect(precision({ ...second.event, occurredAtLatest: 0.5 })).toBe('range')
  expect(precision(third.event)).toBe('span')
  expect(precision(scene('6', null, 'Day 1').event)).toBe('day')
  expect(precision(scene('6', null, '').event)).toBe('unknown')
  expect(clockNote({ ...first.event, occurredAtSource: 'community' }, 'fr')).toContain('communauté')
})
it('restores a comparison on its scene, drops unrecognized parameters and never navigates to a supplied URL', () => {
  const context = timelineContext(
    '?compare=a,b&shared=all&order=story&redirect=https://example.com',
    'scene-1',
  )
  const params = new URLSearchParams('tier=tier-1' + context)
  expect(returnToTimeline(params, 'scene-1')).toBe(
    '/timeline?compare=a%2Cb&shared=all&order=story#event-scene-1',
  )
  expect(returnToTimeline(params, 'scene-2')).toBe('/timeline#event-scene-2')
  expect(timelineContext('?unexpected=secret', 'scene-1')).toBe('')
})
it('keeps the original scene and filters through a visit without copying unrelated parameters', () => {
  const scene = new URL(timelineEvent('abc', ''), 'https://example.test')
  const map = new URL(withTimeline('/ship?eventId=123', scene), scene)
  expect(withTimeline('/tour?eventId=123', map)).toBe('/tour?eventId=123&from=timeline')
  map.searchParams.set('timeline', 'scene=abc&q=Tea+%26+coffee&other=2')
  const visit = new URL(withTimeline('/fr/tour?eventId=123', map), map)
  const back = new URL(withTimeline('/fr/ship?eventId=123', visit), visit)
  expect(back.href).not.toContain('other')
  expect(returnToTimeline(back.searchParams, 'abc')).toBe('/timeline?q=Tea+%26+coffee#event-abc')
  expect(withTimeline('/ship', new URL('https://example.test/tour'))).toBe('/ship')
})
it('preserves place, follow and text searches, even with special characters', () => {
  for (const search of ['?follow=kurapika&filter=place%3Aroom-1014', '?q=Nen+%26+Oito']) {
    const encoded = timelineContext(search, 'event')
    const url = returnToTimeline(new URLSearchParams(encoded), 'event')
    expect(url).toBe('/timeline' + search + '#event-event')
  }
})
it('groups visually close stops on narrow screens while retaining each keyboard stop', () => {
  const marks = [1, 4, 8, 11].map((position) => ({
    position,
    scene: first,
    landmark: position === 4,
  })) as Mark[]
  const phone = railGroups(marks, 190, 1)
  expect(phone.length).toBeLessThan(railGroups(marks, 1200, 1).length)
  expect(phone[0]?.landmark).toBe(true)
  expect(phone.flatMap((group) => group.marks)).toEqual(marks)
  expect(visibleLabel(20, 56, 192)).toBe(true)
  expect(visibleLabel(55, 56, 192)).toBe(true)
})
it('uses the entire crossing without creating future scenes', () => {
  const { marks, cells } = voyageScale([first, second, third], first, {
    level: 0,
    crossing: true,
    locale: 'fr',
  })
  expect(cells).toHaveLength(56)
  expect(cells.at(-1)).toMatchObject({ label: 'J56', count: 0 })
  expect(marks).toHaveLength(3)
  expect(marks.every((m) => m.position <= (3 / 56) * 100)).toBe(true)
})
it('never reports a future room as the last documented place', () => {
  const room = {
    ...second,
    event: { ...second.event, place: { name: '1014', slug: 'tier-1-room-1014' } },
  }
  const list = [first, room, third, fourth]
  const lanes = new Map([
    ['1', [1]],
    ['2', [0, 1]],
    ['3', [0]],
    ['4', [0, 1]],
  ])
  const before = journeyStops(list, lanes, 0)(0)
  expect(before.place).toBeUndefined()
  expect(before.latest).toBeUndefined()
  expect(before.next).toBe(room)
  const during = journeyStops(list, lanes, 2)(0)
  expect(during.previous).toBe(room)
  expect(during.place).toBe(room)
  expect(during.latest).toBe(third)
  expect(during.next).toBe(fourth)
  expect(during.meeting).toBe(fourth)
  expect(during.number).toBe(2)
  expect(journeyStops(list, lanes, 3)(0).meeting).toBeUndefined()
})

it('keeps publication order available on the same rail as voyage time', () => {
  const later = { ...second, chapter: { ...second.chapter, number: 410 } }
  const scale = chapterScale([later, first], later)
  expect(scale.cells.map((c) => c.label)).toEqual(['359', '410'])
  expect(scale.marks[scale.current]?.scene).toBe(later)
  expect(scale.current).toBe(1)
})
