import { describe, it, expect } from 'vitest'
import { Vector3, Group } from 'three'
import { TourFoley, type SoundFrame } from './tourFoley'
import { theShip } from './blueprint'
import { createAnimatedDoor } from './doorAnimator'
import { createLocomotion, step } from './humanSceneCarry'
import type { BuiltTierView } from './TierView'
import type { Passenger } from './crowdFlow'

const plan = theShip().plans.get('tier-4')!
const room = plan.spaces.find((s) => s.id === 'tier-4-central-passage')!
function walker(index: number, seed = 1, distance = 2): Passenger {
  return {
    room: room.id,
    at: [-39 + distance, -17.5],
    floor: 0,
    distance,
    seed,
    heading: 0,
    stride: index * Math.PI,
  }
}
function frame(index = 0): SoundFrame {
  return {
    enabled: true,
    heading: 0,
    pitch: 0,
    eye: new Vector3(-39, 1.6, -17.5),
    room,
    plan,
    extras: [],
    deck: null,
    passengers: [walker(index)],
    actors: {},
    phase: 'idle',
  }
}
describe('Free life spatial cues', () => {
  it('starts on a foot contact and stays quiet on held frames', () => {
    const sound = new TourFoley()
    expect(sound.sample(frame(), 0)).toEqual([])
    expect(sound.sample(frame(1), 0.4)).toMatchObject([
      { kind: 'step', index: 1, blocked: false, offset: { x: 2, y: -1.6, z: 0 } },
    ])
    expect(sound.sample(frame(1), 0.9)).toEqual([])
  })
  it('drops skipped steps, rewinds and contacts less than 105 ms apart', () => {
    const sound = new TourFoley()
    sound.sample(frame(), 0)
    expect(sound.sample(frame(4), 2)).toEqual([])
    expect(sound.sample(frame(2), 2.1)).toEqual([])
    expect(sound.sample(frame(3), 2.4)).toHaveLength(1)
    expect(sound.sample(frame(4), 2.45)).toEqual([])
  })
  it('filters a step behind a partition', () => {
    const sound = new TourFoley()
    sound.sample(frame(), 0)
    const f = frame(1)
    f.extras = [{ spaceId: room.id, start: [-38, -18], end: [-38, -17] }]
    expect(sound.sample(f, 0.5)).toMatchObject([{ blocked: true }])
  })
  it('ignores a fifth walker, other rooms and distant sources', () => {
    const sound = new TourFoley()
    for (const n of [0, 1]) {
      const passengers = [
        walker(n, 7, 12),
        { ...walker(n, 6), room: 'other' },
        walker(n, 5, 6),
        ...[1, 2, 3, 4].map((i) => walker(0, i, i)),
      ]
      expect(sound.sample({ ...frame(), passengers }, n)).toEqual([])
    }
  })
  it('does not queue footsteps across muting or room changes', () => {
    const sound = new TourFoley()
    sound.sample(frame(), 0)
    expect(sound.sample({ ...frame(1), enabled: false }, 0.3)).toEqual([])
    expect(sound.sample(frame(1), 0.6)).toEqual([])
    expect(sound.sample({ ...frame(2), room: null }, 1)).toEqual([])
    expect(sound.sample(frame(2), 1.2)).toEqual([])
  })
  it('uses the walking rig clock and stays quiet when the patrol stops', () => {
    const sound = new TourFoley()
    const root = new Group()
    root.position.set(-39, 0, -17.5)
    const held = {
      root,
      humanLocomotion: createLocomotion(),
      humanHeading: 0,
      at: [-39, -15.5] as const,
      y: 0,
    }
    const f = {
      ...frame(),
      passengers: [],
      actors: { actor: { root, presence: { room: room.id } } },
    }
    const hits: number[] = []
    for (let i = 0; i < 300; i++) {
      const seconds = i / 60
      step(held, { position: f.eye }, { seconds, delta: 1 / 60 })
      if (sound.sample(f, seconds).length) hits.push(seconds)
    }
    expect(hits.length).toBeGreaterThan(1)
    expect(hits.at(-1)).toBeLessThan(3.5)
  })
  it('sounds the door once per change from either side', () => {
    const sound = new TourFoley()
    const door = createAnimatedDoor({
      rooms: ['next', room.id],
      center: [-38, -17.5],
      floor: 0,
      height: 2,
      leaves: [],
    })
    const deck = {
      rooms: [{ mesh: { visible: true }, doors: { animatedDoors: [door] } }],
    } as unknown as BuiltTierView
    const f = { ...frame(), deck }
    expect(sound.sample(f, 0)).toEqual([])
    door.update({ x: -39, z: -17.5 })
    expect(sound.sample(f, 0.5)).toMatchObject([{ kind: 'open' }])
    expect(sound.sample(f, 0.8)).toEqual([])
    door.update({ x: -42, z: -17.5 })
    expect(sound.sample(f, 1)).toMatchObject([{ kind: 'close' }])
  })
  it('plays one departure and only rings on arrival', () => {
    const sound = new TourFoley()
    const phases = [
      'idle',
      'closing',
      'closing',
      'travel',
      'waiting',
      'opening',
      'opening',
      'idle',
    ] as const
    expect(
      phases.flatMap((phase, i) => sound.sample({ ...frame(i), phase }, i).map((c) => c.kind)),
    ).toEqual(['depart', 'arrive'])
  })
  it('does not announce an arrival after cancelling the lift', () => {
    const sound = new TourFoley()
    sound.sample({ ...frame(), phase: 'closing' }, 0)
    expect(sound.sample(frame(), 0.2)).toEqual([])
  })
})
