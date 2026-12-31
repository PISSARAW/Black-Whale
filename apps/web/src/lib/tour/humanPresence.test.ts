import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import { buildHumanFigure, type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'
import { humanAnimationRig } from '@black-whale/scene-kit/tour/humanAnimation'
import { shownState } from './apparitionShown'
import { createLocomotion, step } from './humanSceneCarry'
import { presenceProfile, presenceMotion } from './humanPresence'
import { humanBlink } from '@black-whale/scene-kit/tour/humanFaceMotion'

const seen: HumanLook = {
  id: 'cast:guest',
  kind: 'avatar',
  spaceId: 'hall',
  tierId: 'tier-5',
  at: [0, 0],
  y: 0,
  heading: 0,
  size: 0.42,
  colour: 0xffffff,
  stage: 0,
  hidden: false,
  human: { role: 'witness', pose: 'idle' },
}
const profile = presenceProfile(seen)!
const seconds = (1.2 - profile.phase) * profile.period
const right = new THREE.Vector3(1.3, 1.6, 1.6)
function setup() {
  const model = buildHumanFigure({
    THREE,
    glow: (color, opacity) => new THREE.MeshBasicMaterial({ color, opacity }),
    seen,
  })
  const rig = humanAnimationRig(model.turns)!
  const held = { root: model.root, humanLocomotion: createLocomotion(), ...shownState(seen, 0) }
  function sample(position: THREE.Vector3, time = seconds, ambient = true) {
    const f = step(held, { position }, { seconds: time, delta: 0.016, ambient })!
    model.animate(time, f.pose, f.layer)
    return rig.head.rotation.y
  }
  sample(right, 0, false) // Let the initial pose transition settle before sampling.
  return { rig, held, sample, model }
}
describe('Free life acting', () => {
  it('uses four role styles with a stable individual clock', () => {
    const styles = ['guard', 'hunter', 'witness', 'steward'] as const
    expect(
      styles.map((role) => presenceProfile({ ...seen, human: { pose: 'idle', role } })?.style),
    ).toEqual(['watch', 'assess', 'quiet', 'welcome'])
    expect(presenceProfile(seen)).toEqual(profile)
    expect(presenceProfile({ ...seen, id: 'cast:guest2' })?.phase).not.toBe(profile.phase)
  })
  it('keeps projected, pinned, hidden and simulated bodies out', () => {
    for (const delta of [
      { id: 'cast:guest:projection' },
      { hidden: true },
      { id: 'game' },
      { human: { ...seen.human!, firstPerson: true } },
      { human: { ...seen.human!, needled: true } },
    ])
      expect(presenceProfile({ ...seen, ...delta })).toBeUndefined()
  })
  it('turns either way without displacing the body or the feet', () => {
    const { rig, sample, held } = setup()
    const yaw = sample(right)
    const feet = rig.joints!.feet.map((f) => f.getWorldPosition(new THREE.Vector3()))
    expect(yaw - sample(new THREE.Vector3(-1.3, 1.6, 1.6))).toBeGreaterThan(0.7)
    expect(held.root.position.length()).toBe(0)
    expect(rig.joints!.feet.map((f) => f.getWorldPosition(new THREE.Vector3()))).toEqual(feet)
  })
  it('ignores visitors behind, far away or on another floor', () => {
    const { sample } = setup()
    const away = sample(new THREE.Vector3(2, 1.6, -2))
    expect(sample(new THREE.Vector3(3, 1.6, 12))).toBeCloseTo(away)
    expect(sample(new THREE.Vector3(1.3, 5, 1.6))).toBeCloseTo(away)
  })
  it('preserves authored gestures and poses', () => {
    for (const pose of [
      'held',
      'flute',
      'fallen',
      'attack',
      'wipe-table',
      'zetsu',
      'listen',
    ] as const)
      expect(
        presenceMotion(profile, new THREE.Group(), { seconds, pose, camera: right }),
      ).toBeUndefined()
  })
  it('does not accumulate rotations and returns to the original take', () => {
    const { sample } = setup()
    const rest = sample(right, seconds, false)
    const yaw = sample(right)
    expect(yaw).not.toBeCloseTo(rest)
    for (let i = 0; i < 20; i++) expect(sample(right)).toBeCloseTo(yaw)
    expect(sample(right, seconds, false)).toBeCloseTo(rest)
  })
  it('releases a blink when motion is disabled even with foot support', () => {
    const { sample, rig } = setup()
    const eye = rig.head.getObjectByName('face-eye-left')!
    const rest = eye.scale.y
    const blink = Array.from({ length: 600 }, (_, i) => i / 60).find(
      (t) => humanBlink(t, rig.head.name) > 0.99,
    )!
    sample(right, blink)
    expect(eye.scale.y).toBeLessThan(rest * 0.1)
    sample(right, 0, false)
    expect(eye.scale.y).toBeCloseTo(rest)
  })
})
