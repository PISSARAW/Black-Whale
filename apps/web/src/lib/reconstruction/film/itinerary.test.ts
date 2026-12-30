import { ripple, extendTrip } from './cascade'
import { allowedSpaces, drawing, occupants, parent, neighbours } from './chart'
import { patrol } from './routine'
import { describe, expect, it } from 'vitest'
import { theShip } from '$lib/tour/blueprint'
import { mainSceneSpace } from '../sceneEntry'
import { passages, planTrip, stopAt, simulate, elapsed, type Policy } from './itinerary'
import { followTrack, makeTrack, sample } from './crossing'
import { part } from './acting'
import { neutral, type Actor, type Frame } from './model'
import { movePreview } from './branch'
import { feeds } from './feeds'
import { Player } from './player.svelte'
import { marks, offset } from './blocking'
import { buildRoom } from './room'
import { twoShot } from './staging'

const ship = theShip()
const suite = (n: number) => 'tier-1-royal-residential-sector-room-' + n
const start = mainSceneSpace(ship, suite(1010))!
const goal = mainSceneSpace(ship, suite(1014))!
const policy: Policy = { pace: 'normal', blocked: '', companion: '' }
const search = { ship, start, goal, policy }
const trip = planTrip(search)!
const room = { id: '1014', slug: suite(1014), name: '1014', type: 'ROOM' }
function passenger(entityId: string, number: number): Actor {
  const slug = suite(number),
    space = mainSceneSpace(ship, slug)!
  return {
    entityId,
    name: entityId,
    active: true,
    slug,
    certainty: 'CONFIRMED',
    precision: 'EXACT_ROOM',
    locationId: String(number),
    locationLabel: String(number),
    tierId: space.tierId,
    shown: {
      id: 'avatar-' + entityId,
      kind: 'avatar',
      spaceId: space.id,
      tierId: space.tierId,
      at: [0, 0],
      y: 0,
      size: 0.42,
      colour: 0,
      stage: 0,
      hidden: false,
    },
  }
}
const party = [passenger('first', 1010), passenger('second', 1010), passenger('third', 1014)]
const frame: Frame = {
  id: 'e',
  source: 'talk',
  actors: party,
  subjective: false,
  chapter: 359,
  title: 'Test',
  hour: 12,
  nen: null,
}
describe('hypothetical journeys', () => {
  it('only traverses passable doors, stairs and bulkheads, including local apartment frames', () => {
    expect(trip.stops[0].space).toBe(start.id)
    expect(trip.stops.at(-1)?.space).toBe(goal.id)
    expect(trip.stops.length).toBeGreaterThan(4)
    for (const [i, step] of trip.stops.entries()) {
      expect(step.end).toBeGreaterThan(step.start)
      expect(stopAt(trip, step.start / trip.duration)).toBe(i)
      if (!i) continue
      const previous = trip.stops[i - 1]
      expect(previous.end).toBe(step.start)
      expect(ship.adjacency.get(previous.space)).toContain(step.space)
    }
    const graph = passages(ship)
    for (const link of ship.links.filter((x) => x.viewOnly)) {
      expect(graph.get(link.from)?.some((g) => g.to === link.to) ?? false).toBe(false)
    }
    expect(stopAt(trip, 1)).toBe(trip.stops.length - 1)
  })
  it('estimates durations from pace and rejects a sealed apartment', () => {
    const slow = planTrip({ ...search, policy: { ...policy, pace: 'careful' } })!
    const fast = planTrip({ ...search, policy: { ...policy, pace: 'brisk' } })!
    expect(slow.arrival).toBeGreaterThan(trip.arrival)
    expect(fast.arrival).toBeLessThan(trip.arrival)
    expect(elapsed(65.9)).toBe('1:05')
    const blocked = start.id.replace(/-living$/, '-entrance')
    expect(planTrip({ ...search, policy: { ...policy, blocked } })).toBeNull()
    expect(planTrip({ ...search, goal: start })).toBeNull()
  })
  it('preserves the original state and distinguishes escorts from people met along the way', () => {
    const companion = 'second'
    const target = { actor: party[0], room }
    const result = simulate(frame, target, { ...policy, companion })!
    expect(result.stops[0].contacts).toEqual([])
    expect(result.stops.at(-1)?.contacts).toEqual(['third'])
    const preview = movePreview(frame, party[0], { ...room, companion })!
    expect(preview.changes.map((c) => c.subjectId)).toEqual(['first', 'second'])
    expect(preview.left).toEqual([])
    expect(party[1].locationId).toBe('1010')
    expect(simulate({ ...frame, subjective: true }, target, policy)).toBeNull()
    expect(simulate(frame, { ...target, actor: passenger('hidden', 1010) }, policy)).toBeNull()
  })
  it('scrubs, reverses and loops a comparison independently of the canon timeline', () => {
    const p = new Player(
      [{ chapter: { number: 359 }, event: { id: 'e', title: 'e', summary: '', locationId: null } }],
      {
        index: 0,
        scope: '359',
        query: new URLSearchParams(),
        allow: {
          events: new Set(['e']),
          actors: new Set(party.map((x) => x.entityId)),
          observers: new Set(),
        },
      },
    )
    p.branch = {
      trip: simulate(frame, { actor: party[0], room }, { ...policy, companion: 'second' })!,
      actor: 'first',
      event: 'e',
      location: room,
      source: '1010',
      summary: 'test',
    }
    p.show('compare')
    p.step(1)
    expect(p.leg).toBe(1)
    p.seek(p.duration)
    expect(feeds(p, frame).map((v) => v.room?.id)).toEqual([start.id, goal.id])
    expect(feeds(p, frame)[1].crew.map((a) => a.name)).toEqual(['first', 'second', 'third'])
    p.step(-1)
    expect(p.leg).toBe(trip.stops.length - 2)
    p.seek(0.01)
    p.direction = -1
    p.loop = true
    p.toggle()
    p.tick(100, false)
    p.tick(200, false)
    expect([p.leg, p.running, p.index]).toEqual([trip.stops.length - 1, true, 0])
    p.show('scene')
    expect([p.progress, p.running, p.trip, p.rig]).toEqual([0, false, undefined, neutral()])
  })
})
describe('camera blocking and motion', () => {
  it('takes corners by distance and preserves the escort interval on seeks', () => {
    const track = makeTrack([
      [1, 1],
      [5, 1],
      [5, 8],
    ])
    expect(sample(track, 5)).toEqual([5, 2])
    expect(sample(track, -2)).toEqual([1, 1])
    expect(sample(track, 40)).toEqual([5, 8])
    const at = (progress: number, behind = false) =>
      followTrack(track, progress, { behind, paired: true })
    const reverse = [1, 0.72, 0.4, 0.12, 0].map((t) => at(t))
    expect([0, 0.12, 0.4, 0.72, 1].map((t) => at(t))).toEqual(reverse.reverse())
    expect(at(0.7).pos[1] - at(0.7, true).pos[1]).toBeCloseTo(0.85)
  })
  it('keeps actors, their approaches and the conversation axis on usable floor', () => {
    const set = buildRoom(goal)
    const cast = marks(set, party)
    expect(cast.length).toBe(3)
    const pair = twoShot(set, cast)!
    expect(pair.clearance).toBeGreaterThan(2)
    for (const group of [cast, pair.cast]) {
      for (const actor of group) {
        for (let i = 0; i < 10; i++)
          expect(set.clear(offset(actor.at, actor.yaw, (-actor.stride * i) / 10))).toBe(true)
      }
    }
  })
  it('respects participation roles when choosing gestures', () => {
    expect(part(party[0], 0, 'talk').talk).toBe(true)
    expect(part({ ...party[0], role: 'VICTIM' }, 0, 'talk').talk).toBe(false)
    expect(part(party[1], 1, 'confrontation').tense).toBe(true)
  })
})

describe('the chart, life aboard and subsequent events', () => {
  const sourceIds = [
    'start',
    'ch-359-woody-is-found-dead',
    'ch-360-kurapika-interrogates-the-detail',
    'unrelated',
  ]
  const events = sourceIds.map((sourceId) => ({
    chapter: { number: 360 },
    event: { id: sourceId, sourceId, title: sourceId, summary: '', locationId: '1010' },
  }))
  const run = { events, start: 0, count: 16, fr: true }
  const decision = { ids: ['first'], room, stay: 1 }
  const read = (index: number) => ({ ...frame, id: String(index), locationId: '1010' })
  it('propagates uncertainty along documented dependencies past the return, leaving canon untouched', () => {
    const outcomes = ripple(run, decision, read)
    expect(outcomes).toHaveLength(3)
    const [change, linked, unrelated] = outcomes
    expect(change.absent).toEqual(['first'])
    expect(change.missed).toEqual(['second'])
    expect(change.gained).toEqual(['third'])
    expect(change.next.actors[0].slug).toBe(room.slug)
    expect(party[0].locationId).toBe('1010')
    expect(linked.dependsOn[0]).toContain('Woody')
    expect(linked.next.actors[0]).toBe(party[0])
    expect(unrelated.dependsOn).toEqual([])
    const extended = extendTrip(trip, outcomes)
    expect(extended.duration).toBe(trip.duration + 12)
    expect(extended.stops[stopAt(extended, trip.duration / extended.duration)].future).toBe(change)
    expect(trip.stops.at(-1)?.future).toBeUndefined()
  })
  it('respects subjective frames and does not infer a missed meeting from an unknown location', () => {
    expect(ripple(run, decision, () => ({ ...frame, subjective: true }))).toEqual([])
    const outcomes = ripple(run, decision, () => ({ ...frame, locationId: null }))
    expect(outcomes[0].absent).toEqual([])
    expect(outcomes[1].dependsOn).toEqual([])
  })
  it('visits every visible deck and aggregates the cast once per matching interior and envelope', () => {
    const visible = allowedSpaces([], false)
    const count = ship.tiers.reduce((sum, t) => sum + drawing(t.id, visible).rooms.length, 0)
    expect(count).toBe(ship.spaces.size)
    const groups = occupants(frame)
    expect(groups.get(start.id)).toHaveLength(2)
    expect(groups.get(parent(start)!.id)).toHaveLength(2)
    expect(allowedSpaces([{ slug: suite(1010) }], true).has(goal.id)).toBe(false)
    expect(neighbours(start, new Set())).toEqual([])
  })
  it('keeps simultaneous out-and-back paths clear of furniture and other people', () => {
    const set = buildRoom(start)
    const cast = marks(set, party)
    expect(cast.filter((m) => m.stride > 0.35).length).toBeGreaterThan(1)
    for (let i = 0; i < 140; i++) {
      const positions = cast.map((m, k) => patrol(m, i * 0.1, k * 3).pos)
      for (const [k, at] of positions.entries()) {
        expect(set.clear(at)).toBe(true)
        for (const q of positions.slice(k + 1))
          expect(Math.hypot(q[0] - at[0], q[1] - at[1])).toBeGreaterThan(0.67)
      }
    }
  })
})
