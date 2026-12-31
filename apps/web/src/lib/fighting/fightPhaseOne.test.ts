import { describe, expect, it } from 'vitest'
import { linkedStrikePose } from '@black-whale/clash/fightComboTransfer'
import { createFightState } from '@black-whale/clash/fightState'
import { createFightPoseContinuity } from '@black-whale/clash/fightPoseContinuity'
import { createFightReactionPresentation } from '@black-whale/clash/fightReactionPresentation'
import { createLocomotionInertia } from '@black-whale/clash/fightLocomotionInertia'
import { movementTechPose } from '@black-whale/clash/movementTechPoses'
import { SWAY_FRAMES } from '@black-whale/clash/movementTech'
import { dashPose, landingPose } from '@black-whale/clash/fightLocomotion'
import { motionOf, landingDuration } from '@black-whale/clash/fighterMovement'
import { bodyPlan } from '@black-whale/clash/fightBodyMotion'
import { guardContact, compressGuard } from '@black-whale/clash/fightGuardCompression'
import { physicalHitPose, type PhysicalHit } from '@black-whale/clash/fightHitResponse'
import { fightPhysicalProfile } from '@black-whale/clash/fightPhysicalProfile'
import { fightReplayHash } from '@black-whale/clash/fightReplayHash'
import { performAttack, tickFight } from '@black-whale/clash/engine'
import { EMPTY_INPUT, type FightState } from '@black-whale/clash/types'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import { gumNetwork, withGumNetwork } from '@black-whale/clash/bungeeNetwork'
import { advanceGumNetwork } from '@black-whale/clash/bungeeMotion'
import { nenConstraintPlan } from '@black-whale/clash/nenImpactResponse'
import type { BodyPlan } from '@black-whale/clash/fightPose'

const base = createFightState('bill', 'gel', { mode: 'versus-local' })
const timing = (frame: number) => ({ frame, seconds: frame / 60, frozen: false })
const stance: BodyPlan = { key: 'stance', pose: {}, plant: true, blend: 0.1 }
describe('grounded kinetic chain', () => {
  it.each(FIGHTING_ROSTER.map((f) => f.id))(
    '%s loads the pelvis before a heavy without shifting the active pose',
    (id) => {
      const state = createFightState(id, 'gel')
      const fighter = performAttack({ ...state, phase: 'fighting' }, 'player', 'heavy').player
      const pose = (frame: number) =>
        bodyPlan(
          { ...fighter, attack: { ...fighter.attack!, frame } },
          { seconds: frame / 60, progress: 0 },
        )!
      const draw = createFightPoseContinuity()
      draw(stance, 0)
      const open = pose(0)
      const attack = open.attackFlow!
      draw(open, 1 / 60)
      const peak = attack.startup * attack.transfer!.peak
      const windup = draw(pose(peak), (peak + 1) / 60)
      expect(Math.abs(windup.pelvis![1])).toBeGreaterThan(0.001)
      const contact = pose(attack.startup)
      expect(draw(contact, (attack.startup + 1) / 60)).toEqual(contact.pose)
    },
  )
})
function blocked() {
  let state: FightState = performAttack(
    {
      ...base,
      phase: 'fighting',
      player: { ...base.player, x: 44 },
      opponent: { ...base.opponent, x: 50, guardFrames: 30, blocking: true },
    },
    'player',
    'heavy',
  )
  for (let i = 0; i < 60 && !state.impact; i++)
    state = tickFight(state, EMPTY_INPUT, {
      ai: false,
      dt: 1 / 60,
      opponentInput: { ...EMPTY_INPUT, guard: true },
    })
  expect(state.impact?.blocked).toBe(true)
  return state
}
it('compresses the guard on a real block and holds the pose during hitstop', () => {
  const state = blocked()
  const before = fightReplayHash(state)
  const observe = createFightReactionPresentation()
  const fighter = state.opponent
  const context = observe(state, 'opponent', { fighter, seconds: 0 })
  const plan = bodyPlan(fighter, { ...context, seconds: 0 })!
  expect(plan.key).toContain('guard-contact')
  const first = context.poseContinuity!(plan, 0)
  expect(context.poseContinuity!(plan, 1 / 60)).toEqual(first)
  expect(fightReplayHash(state)).toBe(before)
  expect(guardContact({ ...state.impact!, parried: true }, fighter)).toBeUndefined()
  const later = { ...fighter, blockStun: Math.ceil(fighter.blockStun / 2) }
  const low = guardContact({ ...state.impact!, zone: 'feet' }, fighter)
  const high = guardContact({ ...state.impact!, zone: 'head' }, fighter)
  expect(compressGuard(stance, later, low)!.pose.rearKnee![0]).toBeGreaterThan(
    compressGuard(stance, later, high)!.pose.rearKnee![0],
  )
  expect(compressGuard(stance, { ...later, blockStun: 0 }, low)).toBe(stance)
})
it('delays the wall fold until after shoulder contact', () => {
  const hit: PhysicalHit = {
    sequence: 1,
    duration: 20,
    victim: 'gel',
    zone: 'torso',
    force: 1,
    profile: fightPhysicalProfile(base.opponent),
    rising: false,
    crush: false,
    twist: 1,
  }
  const wall = { ...hit, wallSplat: true }
  expect(physicalHitPose(wall, 0).leadClavicle![2]).toBeLessThan(0)
  expect(physicalHitPose(wall, 0.15).chest![0]).toBeGreaterThan(
    physicalHitPose(hit, 0.15).chest![0],
  )
})
it.each([true, false])(
  'matches tether reaction to the displaced participant, rebound=%s',
  (rebounding) => {
    const state = createFightState('hisoka', 'machi')
    state.bungeeGum = {
      owner: 'player',
      target: 'opponent',
      hidden: false,
      retracting: true,
      rebounding,
    }
    delete state.gumNetwork
    const after = advanceGumNetwork(withGumNetwork(state, gumNetwork(state)))
    const moved = rebounding ? 'player' : 'opponent'
    const fixed = rebounding ? 'opponent' : 'player'
    expect(after[moved].x).not.toBe(state[moved].x)
    expect(after[fixed].x).toBe(state[fixed].x)
    expect(nenConstraintPlan(after, moved)?.key).toBe(
      rebounding ? 'nen-rebound-drive' : 'nen-pull-resistance',
    )
    expect(nenConstraintPlan(after, fixed)).toBeNull()
  },
)
it.each([1, -1] as const)(
  'pivots on reversal and clears the turn on rewind, facing %i',
  (facing) => {
    const step = createLocomotionInertia()
    const walk = (x: number) => ({
      ...base.player,
      pose: 'walk' as const,
      facing,
      x: 40 + x * facing,
    })
    for (let i = 0; i <= 10; i++) step(walk(i * 0.4), timing(i))
    const pivot = step(walk(3.6), timing(11))
    expect(pivot.pelvis![1]).toBeLessThan(0)
    expect(pivot.chest![1]).toBeGreaterThan(0)
    expect(step(walk(3.6), { ...timing(12), frozen: true })).toEqual(pivot)
    expect(step(walk(0), timing(0))).toEqual({})
  },
)
it('absorbs landing on both knees and releases the landing layer', () => {
  const fighter = base.player
  const land = (landingFrames: number) =>
    landingPose({ ...fighter, motion: { ...motionOf(fighter), landingFrames } }, {})
  const middle = land(landingDuration(fighter) / 2)!
  expect(middle.pose.pelvis![0]).toBeGreaterThan(0)
  expect(land(0)).toBeNull()
})
it('hands off into an aerial timeline without a sampled contact and preserves the active frame', () => {
  const draw = createFightPoseContinuity()
  const plan = (key: string, frame: number, angle: number): BodyPlan => ({
    key,
    plant: false,
    blend: 0,
    attackFlow: { frame, startup: 3, facing: 1 },
    pose: { chest: [angle, 0, 0] },
  })
  const first = draw(plan('attack:a', 4, 0.7), 0)
  expect(draw(plan('attack:b', 0, -0.4), 1 / 60)).toEqual(first)
  const mid = draw(plan('attack:b', 1, -0.4), 2 / 60)
  expect(mid.chest![0]).toBeGreaterThan(-0.4)
  expect(mid.chest![0]).toBeLessThan(0.7)
  const active = plan('attack:b', 3, -0.6)
  expect(draw(active, 4 / 60)).toEqual(active.pose)
})

it('drives a linked strike through the trunk, shoulder and wrist in order', () => {
  const turn = [0.6, 0, 0] as const
  const contact = { chest: turn, leadShoulder: turn, leadWrist: turn }
  const link = (progress: number) =>
    linkedStrikePose({ from: {}, load: {}, contact, progress, frames: 6, velocity: {} })
  const pose = link(0.45)
  expect(pose.chest![0]).toBeGreaterThan(pose.leadShoulder![0])
  expect(pose.leadShoulder![0]).toBeGreaterThan(pose.leadWrist![0])
  expect(link(1)).toEqual(contact)
})

it.each([1, -1] as const)('transfers dash weight from push to catch, direction %i', (direction) => {
  const fighter = base.player
  const sample = (frame: number) =>
    dashPose(
      {
        ...fighter,
        motion: { ...motionOf(fighter), dash: { direction, frame, frames: 12, peak: 100 } },
      },
      {},
    )!.pose
  const sign = direction === fighter.facing ? 1 : -1
  expect(sample(3).pelvis![0] * sign).toBeGreaterThan(0)
  expect(sample(9).pelvis![0] * sign).toBeLessThan(0)
})
it('moves the chest out of range before loading the rear leg in a sway', () => {
  const sway = (elapsed: number) =>
    movementTechPose({ ...base.player, swayFrames: SWAY_FRAMES - elapsed }, {})!.pose
  expect(Math.abs(sway(3).chest![0])).toBeGreaterThan(Math.abs(sway(7).chest![0]))
  expect(sway(5).pelvis![1]).toBeGreaterThan(sway(3).pelvis![1])
})
