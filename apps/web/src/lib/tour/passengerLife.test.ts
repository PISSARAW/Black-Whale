import { passengerRig } from './crowdRig'
import { describe, it, expect } from 'vitest'
import * as T from 'three'
import { theShip } from './blueprint'
import { crowdCircuits, passengerAt, type Passenger } from './crowdFlow'
import {
  socialMotion,
  aboard,
  meet,
  partyClock,
  routineAt,
  paceOf,
  type Routine,
} from './passengerLife'
import { CrowdView, type CrowdFrame } from './crowdView'
import { EMPTY_WORLD } from './hatsu'
import type { BuiltTierView } from './TierView'
import { shipTimeOfDay } from './sky'

const ship = theShip()
const plan = ship.plans.get('tier-4')!
const room = 'tier-4-central-passage'
const path = crowdCircuits(plan).find((p) => p.spaceId === room)!
const far: [number, number] = [999, 999]
const scene = () => ({
  room,
  plan: { walls: [], structures: [] },
  extras: [],
  from: new T.Vector3(),
  to: new T.Vector3(),
  pressure: false,
})
function pair(routine: Routine = 'evening') {
  const seconds = 18.4 - (path.seed % 20) + 20
  const parties = [0, 1].map((i) => passengerAt(path, i, { visitor: far, seconds, routine }))
  parties[0].at = [0, 0]
  parties[1].at = [1.8, 0]
  return parties
}
describe('life between decks', () => {
  it('uses the same watch as the light, including midnight and unknown hours', () => {
    expect([5.99, 6, 11.5, 14, 18, 22].map(routineAt)).toEqual([
      'night',
      'morning',
      'lunch',
      'afternoon',
      'evening',
      'night',
    ])
    expect(routineAt(shipTimeOfDay('canon', null))).toBe('lunch')
    expect(routineAt(shipTimeOfDay('canon', -12))).toBe('night')
    expect(routineAt(shipTimeOfDay('morning', 12))).toBe('morning')
    expect(paceOf('night')).toBeLessThan(paceOf('morning'))
  })
  it('keeps friends together on the smaller night roster', () => {
    let night = 0
    for (let i = 0; i < path.count - 1; i += 2) {
      expect(aboard(path, i, 'night')).toBe(aboard(path, i + 1, 'night'))
      if (aboard(path, i, 'night')) night++
      expect(aboard(path, i, 'lunch')).toBe(true)
    }
    expect(night).toBeGreaterThan(0)
    expect(night).toBeLessThan(path.count / 3)
  })
  it('stops stride, stays continuous on restart and does not lose a lap', () => {
    const at = (s: number) => partyClock(s, 0).time
    expect(at(18)).toBeCloseTo(at(19.99))
    expect(at(20.001) - at(19.999)).toBeLessThan(0.001)
    expect(at(3600) - at(0)).toBeCloseTo(3600)
    const seconds = 17 - (path.seed % 20) + 20
    const walker = (t: number) =>
      passengerAt(path, 0, { seconds: t, visitor: far, routine: 'morning' })
    expect(walker(seconds).stride).toBeCloseTo(walker(seconds + 2).stride)
    expect(walker(seconds + 5).stride).toBeGreaterThan(walker(seconds).stride)
  })
  it.each(['tier-3', 'tier-4', 'tier-5'])('keeps neighbouring groups separated on %s', (tier) => {
    let closest = Infinity
    for (const circuit of crowdCircuits(ship.plans.get(tier)!)) {
      for (let step = 0; step < 500; step++) {
        const frame = { seconds: step * 0.31, visitor: far, routine: 'evening' as const }
        let previous = passengerAt(circuit, circuit.count - 1, frame)
        for (let i = 0; i < circuit.count; i++) {
          const next = passengerAt(circuit, i, frame)
          closest = Math.min(
            closest,
            Math.hypot(previous.at[0] - next.at[0], previous.at[1] - next.at[1]),
          )
          previous = next
        }
      }
    }
    expect(closest).toBeGreaterThan(0.85)
  })
  it('turns the pair toward one another and alternates the gesture', () => {
    const both = pair()
    expect(meet(both, scene())).toBe(1)
    expect(Math.sin(both[0].heading)).toBeCloseTo(1)
    expect(Math.sin(both[1].heading)).toBeCloseTo(-1)
    expect(both.map((p) => p.stop?.reply)).toEqual([false, true])
    expect(
      ['morning', 'lunch', 'afternoon', 'evening', 'night'].map(
        (r) => pair(r as Routine)[0].stop?.activity,
      ),
    ).toEqual(['greet', 'wait', 'talk', 'talk', 'rest'])
  })
  it('silences incomplete pairs, pairs across obstacles and pairs under pressure', () => {
    const obstacle = {
      spaceId: room,
      start: [1, -1] as [number, number],
      end: [1, 1] as [number, number],
    }
    const people = pair()
    expect(meet(people, { ...scene(), extras: [obstacle] })).toBe(0)
    expect(people.every((p) => p.stop?.activity === 'rest')).toBe(true)
    expect(meet(pair().slice(1), scene())).toBe(0)
    const pressed = pair()
    pressed[0].distance = 2
    expect(meet(pressed, { ...scene(), pressure: true })).toBe(0)
    expect(meet(pair('night'), scene())).toBe(0)
    expect(meet(pair(), { ...scene(), visitor: [0.9, 0.05] })).toBe(0)
    expect(meet(pair(), { ...scene(), visitor: [0.9, 1] })).toBe(1)
  })
  it('shows only fully rendered exchanges and stops them outside free life', () => {
    const view = new CrowdView(T, new T.Scene(), 'low')
    const deck = { rooms: [{ spaceId: room, mesh: { visible: true } }] } as unknown as BuiltTierView
    const frame: CrowdFrame = {
      deck,
      plan,
      enabled: true,
      world: EMPTY_WORLD,
      actors: {},
      localHour: 19.5,
      visitor: [-39, -17.5],
      calm: false,
      delta: 0.2,
    }
    let active = 0
    for (let i = 0; i < 125; i++) {
      view.update(frame)
      expect(view.pairs * 2).toBeLessThanOrEqual(view.count)
      active += view.pairs
    }
    expect(active).toBeGreaterThan(0)
    view.update({ ...frame, calm: true })
    expect(view.pairs).toBe(0)
    view.update({ ...frame, enabled: false })
    expect([view.pairs, view.count]).toEqual([0, 0])
    view.dispose()
  })
})

it('passes the gesture between the two partners without leaking it to the next rig user', () => {
  const rig = passengerRig(T, 2)
  const [first, second] = pair('morning')
  const elbow = rig.model.joints.elbows[1]
  rig.model.animate(0, 'idle')
  const rest = elbow.rotation.x
  function pose(person: Passenger, phase: number) {
    rig.model.animate(0, 'idle', { motion: socialMotion({ ...person.stop!, phase }) })
    return elbow.rotation.x - rest
  }
  expect(pose(first, 0.25)).toBeLessThan(-0.5)
  expect(pose(second, 0.25)).toBeCloseTo(0)
  expect(pose(second, 0.75)).toBeLessThan(-0.5)
  rig.model.animate(0, 'idle')
  expect(elbow.rotation.x).toBeCloseTo(rest)
  rig.dispose()
})
