import { describe, expect, it } from 'vitest'
import {
  interpolate,
  neutral,
  subjects,
  type Actor,
  type Shot,
  type Frame,
  type TimelineItem,
} from './model'
import { maxShots, parseShots, readRig } from './cuts'
import { Player } from './player.svelte'
import { causesFor, tracesFor } from './causes'
import { feeds } from './feeds'
import { theShip } from '$lib/tour/blueprint'
import { movePreview } from './branch'

const allow = {
  events: new Set(['start', 'end']),
  actors: new Set(['a', 'b']),
  observers: new Set(['me']),
}
const shot: Shot = {
  event: 'start',
  mode: 'scene',
  camera: 'free',
  subjects: ['a'],
  rig: neutral(),
  observer: 'canon',
  duration: 2,
}
function entry(id: string, sourceId: string): TimelineItem {
  return {
    chapter: { number: 359 },
    event: { id, sourceId, title: id, summary: '', locationId: 'first' },
  }
}
const entries = [
  entry('start', 'ch-359-woody-is-found-dead'),
  entry('end', 'ch-360-kurapika-interrogates-the-detail'),
]
function player(query = '') {
  return new Player(entries, { query: new URLSearchParams(query), allow, index: 0, scope: '359' })
}
function person(id: string, locationId: string): Actor {
  return {
    entityId: id,
    name: id,
    locationId,
    locationLabel: locationId,
    precision: 'EXACT_ROOM',
    certainty: 'CONFIRMED',
    tierId: 't1',
    active: true,
    shown: {
      id: 'avatar-' + id,
      kind: 'avatar',
      spaceId: locationId,
      tierId: 't1',
      at: [0, 0],
      y: 0,
      size: 0.42,
      colour: 0,
      stage: 0,
      hidden: false,
    },
  }
}
const actors = [person('a', 'first'), person('b', 'first'), person('c', 'second')]
const room = { id: 'second', name: 'Room 2', slug: 'second', type: 'ROOM' }
const frame: Frame = {
  id: 'start',
  chapter: 359,
  title: 'start',
  hour: 12,
  actors,
  subjective: false,
  nen: null,
  source: '',
}

describe('shared reconstruction cuts', () => {
  it('rejects unknown observers, events and subjects without losing permitted shots', () => {
    const raw = JSON.stringify([
      null,
      shot,
      { ...shot, event: 'outside' },
      { ...shot, observer: 'other' },
      { ...shot, subjects: ['a', 'outside'] },
    ])
    expect(parseShots(raw, allow)).toEqual([shot])
    expect(parseShots('not JSON', allow)).toEqual([])
    expect(parseShots(' '.repeat(48001), allow)).toEqual([])
  })
  it('bounds time, angles, unique subjects and number of shots', () => {
    const row = {
      ...shot,
      duration: 90,
      subjects: ['b', 'b', 'a'],
      end: { scale: -1, pitch: 1000 },
      camera: 'invalid',
    }
    const result = parseShots(JSON.stringify(Array(30).fill(row)), allow)
    expect(result).toHaveLength(maxShots)
    expect(result[0]).toMatchObject({
      duration: 30,
      subjects: ['b', 'a'],
      camera: 'director',
      end: { scale: 0.35, pitch: 1.3 },
    })
    expect(readRig({ yaw: NaN, x: Infinity })).toEqual(neutral())
  })
  it('interpolates a travelling shot in either direction and stays within the endpoints', () => {
    const end = { ...neutral(), scale: 3, x: 10 }
    expect(interpolate(neutral(), end, 0.5)).toEqual({ ...neutral(), scale: 2, x: 5 })
    expect(interpolate(neutral(), end, -1)).toEqual(neutral())
    expect(interpolate(neutral(), end, 1.1)).toEqual(end)
  })
})
describe('shared playback clock', () => {
  it('scrubs across unequal shots in edit order and pauses at the requested time', () => {
    const p = player()
    p.shots = [{ ...shot, event: 'end', duration: 6 }, shot]
    p.openShot(0, true)
    expect(p.ruler).toEqual({ length: 8, marks: [{ i: 0 }, { i: 6 }] })
    p.seek(3)
    expect([p.take, p.index, p.progress, p.running]).toEqual([0, 1, 0.5, false])
    p.seek(7)
    expect([p.take, p.index, p.progress]).toEqual([1, 0, 0.5])
    p.step(-1)
    expect(p.take).toBe(0)
    p.seek(8)
    expect(p.progress).toBe(1)
  })
  it('pauses time while a projection is pending and wraps a reversed range', () => {
    const p = player('reverse=1&loop=1&rate=4')
    p.toggle()
    expect(p.mode).toBe('scene')
    p.tick(100, false)
    p.tick(200, false)
    expect(p.progress).toBeCloseTo(0.9)
    p.tick(600, true)
    p.tick(2000, false)
    expect(p.progress).toBeCloseTo(0.9)
    p.progress = 0.05
    p.tick(2100, false)
    expect([p.index, p.progress, p.running]).toEqual([1, 1, true])
  })
  it('plays montage order independently of chronological order and stops at its end', () => {
    const p = player()
    p.shots = [{ ...shot, event: 'end' }, shot]
    p.openShot(0, true)
    expect(p.index).toBe(1)
    for (let t = 10; t <= 4510; t += 100) p.tick(t, false)
    expect([p.index, p.take, p.running]).toEqual([0, 1, false])
  })
  it('uses the same blocking for two different camera targets in one room', () => {
    const p = player('view=multi&views=2&cast=b,a')
    const id = Array.from(theShip().spaces.keys())[0]
    const views = feeds(p, { ...frame, actors: [person('a', id), person('b', id)] })
    expect(views.map((view) => view.actor?.entityId)).toEqual(['b', 'a'])
    expect(views[0].crew.map((actor) => actor.entityId)).toEqual(['b', 'a'])
    expect(views[0].crew).toBe(views[1].crew)
  })
  it('retains the slot of an absent subject and prioritizes distinct locations', () => {
    expect(subjects(actors, ['away'], 3)).toEqual(['away', 'a', 'c'])
    expect(subjects(actors, [], 3)).toEqual(['a', 'c', 'b'])
  })
})
describe('canonical evidence and alternatives', () => {
  it('exposes an explanation only when both events are in the reading window', () => {
    expect(causesFor(entries.slice(0, 1), 0, true)).toEqual([])
    expect(causesFor(entries, 0, true)).toEqual([
      { index: 1, reason: expect.stringContaining('Woody') },
    ])
    expect(causesFor(entries, 1, false)).toEqual([
      { index: 0, reason: expect.stringContaining('Woody') },
    ])
  })
  it('keeps co-location separate from causality and distinguishes shared cast', () => {
    const list = [entries[0], entry('unrelated', 'different')]
    expect(causesFor(list, 0, true)).toEqual([])
    expect(tracesFor(list, 0, [])).toEqual([{ index: 1, sameCast: false }])
    expect(
      tracesFor(
        list,
        0,
        list.map(({ event }) => ({ eventId: event.id, bodyId: 'a' })),
      ),
    ).toEqual([{ index: 1, sameCast: true }])
  })
  it('reports the change in company without moving the canonical character', () => {
    const result = movePreview(frame, actors[0], room)
    expect(result).toMatchObject({
      left: ['b'],
      joined: ['c'],
      changes: [{ axis: 'location', subjectId: 'a', status: 'changed' }],
    })
    expect(actors[0].locationId).toBe('first')
    expect(movePreview({ ...frame, subjective: true }, actors[0], room)).toBeNull()
    expect(movePreview(frame, { ...actors[0], shown: null }, room)).toBeNull()
    expect(movePreview(frame, actors[2], room)).toBeNull()
  })
})
