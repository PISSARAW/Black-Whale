import { turnGuardian } from './nenField'
import { describe, it, expect } from 'vitest'
import { createTourSimulation } from './simulation/state'
import { decodeTourSimulation, encodeTourSimulation } from './simulation/persistence'
import { useSystemicNen } from './simulation/systemicNen'
import { crowdEchoes, activeTrails, bearing, localResidues, spatialEchoes } from './nenEchoes'
import { auraPower, watchBeat, guardianWatch, searchHeading } from './nenField'
import { theShip } from './blueprint'
import type { Post } from './cast/types'
import type { Apparition } from './apparitions'
import { auraFor, CALM } from './cast/nen'
import { centroid } from './geometry-movement'

const ship = theShip()
const room = ship.spaces.get('tier-5-warehouse')!
const at = centroid(room)
const post = {
  at,
  spaceId: room.id,
  tierId: room.tierId,
  member: { characterId: 'watch', nen: { conduct: { mode: 'ten', enRadius: 4 } } },
  costume: { role: 'guard' },
} as unknown as Post
const site = { at, spaceId: room.id, event: 'e' }
const here = { room: room.id, event: 'e' }
const initial = createTourSimulation({ id: 'tour' })
const ren = {
  nen: { ...initial.player.nen, mode: 'ren' as const },
  action: { type: 'REN' as const },
  pressureRising: true,
  reserve: 80,
}
describe('spatial Nen', () => {
  it('excludes projections and contacts above the sphere', () => {
    const posts = [
      post,
      { ...post, projection: true },
      { ...post, floorOffset: 4 },
      { ...post, tierId: 'elsewhere' },
    ]
    expect(spatialEchoes(ship, posts, { ...site, radius: 3 })).toHaveLength(1)
    expect(spatialEchoes(ship, posts, { ...site, radius: 4 }).map((e) => e.dy)).toEqual([0, 4])
  })
  it('rotates a contact as the visitor turns left', () => {
    const echo = { id: 'a', dx: -2, dy: 0, dz: 0, distance: 2 }
    expect(bearing(echo, 0, 2)).toEqual({ x: 7, y: 50 })
    expect(bearing(echo, Math.PI / 2, 2).y).toBeCloseTo(7)
  })
  it('loses the last known point after eight quiet beats', () => {
    let memory = watchBeat({}, { watch: 'body' }, [0, 1])
    expect(memory.watch?.strength).toBe(1)
    memory = watchBeat(memory, { watch: 'aura' }, [0, 2])
    expect(memory.watch?.strength).toBe(3)
    for (let i = 0; i < 7; i++) memory = watchBeat(memory, {}, [9, 9])
    expect(memory.watch?.at).toEqual([0, 2])
    expect(searchHeading(post, memory.watch, 0)).toBeCloseTo(Math.atan2(-at[0], 2 - at[1]))
    expect(watchBeat(memory, {}, [1, 1])).toEqual({})
  })
  it('searches with Gyo without treating memory as a live aura', () => {
    const searching = watchBeat({}, { watch: 'body' }, at)
    const look = auraFor(post, { ...CALM, searching })
    expect(look.nen?.gyo).toBe(true)
    expect(look.aura).toBe('ten')
  })
  it('responds to visible pressure without moving shoulder-mounted guardians', () => {
    const beast: Apparition = {
      tierId: room.tierId,
      colour: 0,
      stage: 0,
      hidden: false,
      kind: 'wheel',
      spaceId: room.id,
      at: [0, 0],
      id: 'guardian',
      size: 1,
      y: 0,
    }
    const visitor = { room: room.id, at: [2, 0] as const, raised: true, concealed: false }
    expect(guardianWatch(beast, visitor, 1).heading).toBeCloseTo(Math.PI / 2)
    expect(guardianWatch(beast, { ...visitor, concealed: true }, 1).heading).not.toBeCloseTo(
      Math.PI / 2,
    )
    const shoulder = { ...beast, kind: 'benjamin-guardian' as const }
    expect(guardianWatch(shoulder, visitor, 1)).toBe(shoulder)
  })
  it('reduces intensity as reserve falls and suppresses pulsing in calm mode', () => {
    expect(auraPower(100, 0, true)).toBeGreaterThan(auraPower(5, 0, true))
    expect(auraPower(10, 0, true)).toBe(auraPower(10, 1, true))
    expect(auraPower(10, 0, false)).not.toBe(auraPower(10, 1, false))
  })
})
describe('persistent room traces', () => {
  it('keeps the trace across saves but within the event, room and lifetime', () => {
    const marked = useSystemicNen(initial, ren, { site }).state
    const saved = decodeTourSimulation(encodeTourSimulation(marked))!
    expect(localResidues(ship, saved, here)[0]).toMatchObject({ at, hidden: true, kind: 'residue' })
    expect(activeTrails(saved, { ...here, event: 'next' })).toEqual([])
    expect(activeTrails(saved, { ...here, room: 'next' })).toEqual([])
    expect(activeTrails({ ...saved, clock: 90 }, here)).toEqual([])
    expect(initial.nenEnvironment.traces).toEqual({})
  })
  it('records Shu only on application and lets Gyo identify the trace', () => {
    const action = { type: 'SHU' as const, objectId: 'box', on: true }
    const applied = { action, nen: initial.player.nen, reserve: 70 }
    const marked = useSystemicNen(initial, applied, { site }).state
    const off = useSystemicNen(
      marked,
      { ...applied, action: { ...action, on: false } },
      { site },
    ).state
    const traces = activeTrails(off, here)
    expect(traces).toHaveLength(1)
    const gyo = useSystemicNen(off, { ...applied, action: { type: 'GYO', on: true } }, { traces })
    expect(gyo.observations).toEqual(['aura-trace:' + traces[0]!.id])
  })
  it('bounds local traces and ignores unplaced transitions', () => {
    let state = useSystemicNen(initial, ren).state
    expect(activeTrails(state, here)).toHaveLength(0)
    for (let i = 0; i < 36; i++) state = useSystemicNen(state, ren, { site }).state
    expect(activeTrails(state, here)).toHaveLength(32)
  })
})
it('senses rendered passengers within the sphere as anonymous contacts', () => {
  const person = { room: room.id, at, seed: 1, floor: 3, distance: 0, heading: 1, stride: 2 }
  const contacts = crowdEchoes([person, { ...person, floor: 5 }], { at, floor: 0, radius: 4 })
  expect(contacts).toHaveLength(1)
  expect(contacts[0]).toMatchObject({ dy: 3, distance: 3 })
})
it('follows the shortest rotation across the angle seam', () => {
  const next = turnGuardian(Math.PI - 0.1, -Math.PI + 0.1, 0.1)
  expect(next).toBeGreaterThan(Math.PI - 0.1)
  expect(next).toBeLessThan(Math.PI + 0.1)
})
