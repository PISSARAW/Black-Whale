import { describe, it, expect } from 'vitest'
import { Group, Vector3 } from 'three'
import { Encounter, clearView, type EncounterScene } from './npcEncounter'
import { createLocomotion, step } from './humanSceneCarry'
import type { Structure, WallSegment } from '@black-whale/scene-kit/tour/types'

const wall: WallSegment = { spaceId: 'hall', start: [-1, 1], end: [1, 1] }
const scene: EncounterScene = { room: 'hall', plan: { walls: [], structures: [] }, extras: [] }
const ray = { from: new Vector3(), to: new Vector3(0, 1.6, 2) }
const see = (seconds: number, weight = 1) => ({ seconds, weight, yaw: 0.6, pitch: 0.05 })
describe('Visitor encounters', () => {
  it('requires a shared room even at an open threshold', () => {
    expect(clearView(scene, 'hall', ray)).toBe(true)
    expect(clearView(scene, 'other', ray)).toBe(false)
    expect(clearView({ ...scene, plan: null }, 'hall', ray)).toBe(false)
  })
  it('ignores edges beyond the visitor but respects partitions and extra barriers', () => {
    expect(clearView({ ...scene, plan: { walls: [wall], structures: [] } }, 'hall', ray)).toBe(
      false,
    )
    const blocked = { ...scene, extras: [wall] }
    expect(clearView(blocked, 'hall', ray)).toBe(false)
    expect(clearView(blocked, 'hall', { ...ray, to: new Vector3(0, 1.6, 0.5) })).toBe(true)
    expect(clearView(blocked, 'hall', { ...ray, to: new Vector3(3, 1.6, 2) })).toBe(true)
  })
  it.each([
    [0, 0.9, true],
    [0, 2, false],
    [2, 1, true],
  ] as const)('checks eye height for a solid at %s of height %s', (base, height, expected) => {
    const plan = {
      walls: [{ ...wall, structureId: 'screen' }],
      structures: [{ id: 'screen', base, height } as Structure],
    }
    expect(clearView({ ...scene, plan }, 'hall', ray)).toBe(expected)
  })
  it('lets a civilian lose interest before a guard', () => {
    const guard = new Encounter(),
      civilian = new Encounter()
    for (let i = 0; i < 30; i++) {
      guard.update('watch', see(i / 10))
      civilian.update('quiet', see(i / 10))
    }
    expect(guard.update('watch', see(3)).weight).toBe(1)
    expect(civilian.update('quiet', see(3)).weight).toBeCloseTo(0.05)
  })
  it('holds only the last seen bearing while the visitor is hidden', () => {
    const brain = new Encounter()
    brain.update('assess', see(0))
    brain.update('assess', see(0.7))
    const blind = brain.update('assess', { ...see(0.9, 0), yaw: -0.6 })
    expect(blind.yaw).toBe(0.6)
    expect(blind.weight).toBeLessThan(1)
    expect(blind.weight).toBeGreaterThan(0)
    expect(brain.update('assess', see(1.3, 0)).weight).toBe(0)
  })
  it('greets on return but forgets after twelve seconds', () => {
    const brain = new Encounter()
    brain.update('quiet', see(0))
    expect(brain.update('quiet', see(0.8)).nod).toBe(0)
    brain.update('quiet', see(1.6, 0))
    brain.update('quiet', see(2))
    expect(brain.update('quiet', see(2.63)).nod).toBeGreaterThan(0.9)
    for (let i = 3; i < 16; i++) brain.update('quiet', see(i, 0))
    brain.update('quiet', see(16))
    expect(brain.update('quiet', see(16.63)).nod).toBe(0)
  })
  it('resets on a backwards seek and ignores a fleeting glimpse', () => {
    const brain = new Encounter()
    brain.update('welcome', see(1))
    expect(brain.update('welcome', see(1.1)).pause).toBe(false)
    expect(brain.update('welcome', see(1.7)).nod).toBeGreaterThan(0.9)
    expect(brain.update('welcome', see(0)).weight).toBe(0)
  })
  it('pauses and resumes a patrol without changing the route, but not through a wall or outside free life', () => {
    function patrol(view: EncounterScene, ambient = true) {
      const held = {
        root: new Group(),
        humanLocomotion: createLocomotion(),
        humanPose: 'walk' as const,
        at: [0, 5] as const,
        y: 0,
        humanHeading: 0,
        presence: { style: 'watch' as const, room: 'hall', gain: 1, side: 1, period: 8, phase: 0 },
      }
      function frame(i: number) {
        step(held, { position: ray.to }, { seconds: i / 60, delta: 1 / 60, scene: view, ambient })
        return held.root.position.z
      }
      const positions = Array.from({ length: 160 }, (_, i) => frame(i))
      expect(held.at).toEqual([0, 5])
      return positions
    }
    const route = patrol(scene)
    expect(route[60]).toBeCloseTo(route[30])
    expect(route[159]).toBeGreaterThan(route[60] + 0.5)
    expect(patrol({ ...scene, extras: [wall] })[60]).toBeGreaterThan(0.8)
    expect(patrol(scene, false)[60]).toBeGreaterThan(0.8)
  })
})
