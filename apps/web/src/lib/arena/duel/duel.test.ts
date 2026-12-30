import { describe, expect, it } from 'vitest'
import { PerspectiveCamera, Vector3 } from 'three'
import { initialCombatState, type CombatEvent } from '$lib/combat/types'
import { visibleExchange } from '../exchangeMotion'
import { arenaPov } from '../pov'
import { contactTempo, guardZone } from './timing'
import { beat } from './motion'
import { duelCamera } from './lens'

const impact: CombatEvent = {
  at: 1,
  attacker: 'opponent',
  impact: 'blocked',
  zone: 'head',
  technique: 'strike',
  points: 0,
  parried: true,
}
describe('Arena duel direction', () => {
  it('uses the dominant local axis of the keyboard or stick for Ryu', () => {
    expect(guardZone([0, 0])).toBeNull()
    expect(guardZone([0, -1])).toBe('head')
    expect(guardZone([0.1, 0.92])).toBe('legs')
    expect(guardZone([1, -0.4])).toBe('torso')
    expect(guardZone([-0.74, 0.2])).toBe('arms')
  })
  it('conceals the preparation and restores the pose only when Gyo reveals it', () => {
    const s = initialCombatState()
    s.opponent.intent = { zone: 'head', remaining: 0.06, targetAt: [0, 0] }
    s.opponent.in = true
    const see = () => beat(arenaPov(s, 'player'), 'opponent', 1)
    expect(see().timing).toBeUndefined()
    expect(see().power).toBe(0)
    s.player.gyo = true
    expect(see().timing).toBeCloseTo(-0.06)
    expect(see().reach).toBeGreaterThan(0)
    expect(beat(visibleExchange(arenaPov(s), true), 'opponent', 1).reach).toBe(0)
    expect(s.opponent.intent.remaining).toBe(0.06)
  })
  it('braces on a parry, holds the attack through hitstop and recovers in simulation time', () => {
    const s = { ...initialCombatState(), clock: 1, lastEvent: impact, hitstop: 0.08 }
    expect(beat(s, 'opponent', 0).reach).toBe(1)
    expect(beat(s, 'player', 8).guard).toBe(1)
    expect(contactTempo(s, false)).toBeLessThan(0.5)
    expect(contactTempo(s, true)).toBe(1)
    s.clock += 0.42
    expect(beat(s, 'opponent', 12).reach).toBe(0)
    expect(contactTempo(s, false)).toBe(1)
  })
})

const lens = { rush: false, steady: true, lift: 0, contact: 0 }
function setup(aspect: number, gap: number) {
  const camera = new PerspectiveCamera(72, aspect, 0.04, 100)
  const frame = {
    camera,
    at: [0, 0] as const,
    ground: 0,
    eye: 1.55,
    yaw: 0,
    roll: 0,
    thirdPerson: { target: [0, -gap] as const },
  }
  return frame
}
describe('Arena lock-on', () => {
  it.each([0.46, 1, 1.77, 2.1])('keeps both fighters in frame on a %s aspect display', (aspect) => {
    for (const gap of [1.55, 3.8, 5.2, 12]) {
      const frame = setup(aspect, gap)
      duelCamera(frame, lens)
      frame.camera.updateMatrixWorld()
      const places = [0, -gap].map((z) => new Vector3(0, 1.1, z).project(frame.camera))
      expect(places[0].x).toBeLessThan(places[1].x)
      for (const point of places) {
        expect(Math.abs(point.x)).toBeLessThan(1)
        expect(Math.abs(point.y)).toBeLessThan(1)
        expect(point.z).toBeLessThan(1)
      }
    }
  })
  it('switches shoulder before crossing the side wall', () => {
    const frame = setup(1.7, 2)
    duelCamera(
      {
        ...frame,
        thirdPerson: {
          ...frame.thirdPerson,
          walls: [{ spaceId: 'ring', start: [0.38, -5], end: [0.38, 4] }],
        },
      },
      lens,
    )
    expect(frame.camera.position.x).toBeLessThan(0.38)
    expect(frame.camera.position.length()).toBeGreaterThan(2)
  })
})
