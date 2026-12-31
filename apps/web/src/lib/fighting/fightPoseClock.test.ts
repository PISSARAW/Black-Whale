import { describe, expect, it } from 'vitest'
import { createFightPoseClock } from '@black-whale/clash/fightPoseClock'
import { createStrideClocks } from '@black-whale/clash/sceneMotion'
import { createFightState } from '@black-whale/clash/fightState'
import { keyedMove } from '@black-whale/clash/keyPoseMoves'
import {
  keyFrameOf,
  sampleTimeline,
  type MoveTimeline,
  type PhaseFrames,
} from '@black-whale/clash/keyPoseTimeline'
import { bodyPlan } from '@black-whale/clash/fightBodyMotion'
import { createFightPoseContinuity } from '@black-whale/clash/fightPoseContinuity'
import { FIGHT_JOINTS, type FightPose } from '@black-whale/clash/fightPose'
import { performAuraAttack } from '@black-whale/clash/engine'
import { moveForSlot } from '@black-whale/clash/movesets'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import type { FighterId, MoveSlot } from '@black-whale/clash/types'

const who = createFightState('kurapika', 'hisoka').player

describe('reaction clock', () => {
  it.each([8, 18, 38])(
    'starts a %i-frame hit at full recoil and recovers over its own duration',
    (duration) => {
      const clock = createFightPoseClock()
      expect(
        clock('player', { ...who, pose: 'hit', hitStun: duration }, { seconds: 0, impact: 1 }),
      ).toBe(0)
      expect(
        clock('player', { ...who, pose: 'hit', hitStun: duration / 2 }, { seconds: 1, impact: 1 }),
      ).toBeCloseTo(0.5)
    },
  )
  it('holds the reaction during hitstop regardless of render time', () => {
    const clock = createFightPoseClock()
    const fighter = { ...who, pose: 'hit' as const, hitStun: 12 }
    expect(clock('player', fighter, { seconds: 0, impact: 1 })).toBe(0)
    expect(clock('player', fighter, { seconds: 10, impact: 1 })).toBe(0)
    expect(clock('opponent', { ...fighter, hitStun: 30 }, { seconds: 10, impact: 2 })).toBe(0)
  })
  it('snaps back into recoil on another hit even when the stun is shorter', () => {
    const clock = createFightPoseClock()
    clock('player', { ...who, pose: 'hit', hitStun: 30 }, { seconds: 0, impact: 1 })
    expect(
      clock('player', { ...who, pose: 'hit', hitStun: 10 }, { seconds: 0.2, impact: 1 }),
    ).toBeGreaterThan(0.6)
    expect(clock('player', { ...who, pose: 'hit', hitStun: 8 }, { seconds: 0.3, impact: 2 })).toBe(
      0,
    )
  })
  it('does not restart a reaction when the previous impact is no longer displayed', () => {
    const clock = createFightPoseClock()
    clock('player', { ...who, pose: 'hit', hitStun: 20 }, { seconds: 0, impact: 1 })
    expect(clock('player', { ...who, pose: 'hit', hitStun: 10 }, { seconds: 1 })).toBe(0.5)
  })
  it('tracks actual knockdown and wakeup counters separately', () => {
    const clock = createFightPoseClock()
    clock('player', { ...who, pose: 'down', knockdownFrames: 70 }, { seconds: 0 })
    expect(clock('player', { ...who, pose: 'down', knockdownFrames: 35 }, { seconds: 1 })).toBe(0.5)
    expect(
      clock('player', { ...who, pose: 'wakeup', wakeupInvulnerableFrames: 12 }, { seconds: 2 }),
    ).toBe(0)
    expect(
      clock('player', { ...who, pose: 'wakeup', wakeupInvulnerableFrames: 6 }, { seconds: 3 }),
    ).toBe(0.5)
  })
})

const normals: MoveSlot[] = [
  'standingLight',
  'standingHeavy',
  'lowLight',
  'lowHeavy',
  'airLight',
  'airHeavy',
  'forwardLight',
  'forwardHeavy',
  'backHeavy',
]
const fighters: FighterId[] = FIGHTING_ROSTER.map((fighter) => fighter.id)
const feitanCuts = new Set<MoveSlot>([
  'standingHeavy',
  'lowHeavy',
  'airHeavy',
  'forwardHeavy',
  'backHeavy',
])

function expectPoseMatches(actual: FightPose, expected: FightPose) {
  for (const joint of FIGHT_JOINTS)
    expect(actual[joint] ?? [0, 0, 0], joint).toEqual(expected[joint] ?? [0, 0, 0])
}

/** Feitan's blade crosses the target during active frames; thrusts keep their contact silhouette. */
function expectMovingCut(timeline: MoveTimeline, frames: PhaseFrames, direction: 1 | -1) {
  const contact = timeline.find((key) => key.phase === 'active' && key.at === 0)!
  const cut = timeline.find((key) => key.phase === 'active' && key.at > 0)!
  expect(cut).toBeDefined()
  expectPoseMatches(sampleTimeline(timeline, { frame: frames.startup, frames }), contact.pose)
  expectPoseMatches(sampleTimeline(timeline, { frame: keyFrameOf(cut, frames), frames }), cut.pose)
  let previous = contact.pose
  for (let frame = frames.startup + 1; frame < frames.startup + frames.active; frame++) {
    const pose = sampleTimeline(timeline, { frame, frames })
    expect(pose.leadShoulder![0]).toBeGreaterThanOrEqual(previous.leadShoulder![0])
    expect(pose.leadShoulder![0]).toBeLessThanOrEqual(cut.pose.leadShoulder![0])
    expect(pose.chest![1] * direction).toBeGreaterThanOrEqual(previous.chest![1] * direction)
    expect(pose.chest![1] * direction).toBeLessThanOrEqual(cut.pose.chest![1] * direction)
    previous = pose
  }
  expect(previous.leadShoulder![0] - contact.pose.leadShoulder![0]).toBeGreaterThan(0.3)
  expect((previous.chest![1] - contact.pose.chest![1]) * direction).toBeGreaterThan(0.1)
}

function expectCutHitstop(slot: MoveSlot) {
  const move = moveForSlot('feitan', slot)!
  for (const facing of [1, -1] as const) {
    const state = createFightState('feitan', 'hisoka', { mode: 'versus-local' })
    state.phase = 'fighting'
    state.player = { ...state.player, facing, y: move.variant === 'air' ? 4 : 0 }
    const fighter = performAuraAttack({
      state,
      side: 'player',
      kind: move.kind,
      moveId: move.id,
      auraCharged: false,
    }).player
    expect(fighter.attack?.moveId).toBe(move.id)
    fighter.attack = { ...fighter.attack!, frame: move.tuning.startup + 1 }
    const flow = createFightPoseContinuity()
    const draw = (seconds: number) => flow(bodyPlan(fighter, { seconds, progress: 0 })!, seconds)
    const frozen = draw(1)
    expect(draw(10)).toEqual(frozen)
    fighter.attack = { ...fighter.attack, frame: fighter.attack.frame + 1 }
    const weaponShoulder = facing === 1 ? 'rearShoulder' : 'leadShoulder'
    expect(draw(10 + 1 / 60)[weaponShoulder]).not.toEqual(frozen[weaponShoulder])
  }
}

describe.each(fighters)('%s authored contact silhouettes', (id) => {
  it.each(normals)(
    'follows the authored %s contact through active frames and settles after recovery',
    (slot) => {
      const move = moveForSlot(id, slot)!
      const { timeline, authored } = keyedMove(id, slot)
      expect(authored).toBe(true)
      const frames = {
        startup: move.tuning.startup,
        active: move.tuning.active,
        recovery: move.tuning.recovery,
      }
      if (id === 'feitan' && feitanCuts.has(slot)) {
        expectMovingCut(timeline, frames, slot === 'backHeavy' ? 1 : -1)
        expectCutHitstop(slot)
      } else {
        const contact = sampleTimeline(timeline, { frame: frames.startup, frames })
        for (let frame = frames.startup; frame < frames.startup + frames.active; frame++)
          expect(sampleTimeline(timeline, { frame, frames })).toEqual(contact)
      }
      const end = sampleTimeline(timeline, {
        frame: frames.startup + frames.active + frames.recovery + 2,
        frames,
      })
      expect(
        Object.values(end)
          .flat()
          .every((value) => Math.abs(value) < 1e-6),
      ).toBe(true)
    },
  )
})

describe('distance-driven walk cadence', () => {
  it('keeps the same stride at 60 Hz and at 20 Hz instead of freezing the legs', () => {
    const smooth = createStrideClocks()
    const sparse = createStrideClocks()
    smooth('player', 20, 1)
    sparse('player', 20, 1)
    let first = 0
    let second = 0
    for (let i = 1; i <= 60; i++) first = smooth('player', 20 + i * 0.4, 1)
    for (let i = 1; i <= 20; i++) second = sparse('player', 20 + i * 1.2, 1)
    expect(second).toBeCloseTo(first)
    expect(second).toBeGreaterThan(0)
    expect(sparse('player', 90, 1)).toBe(second)
  })
  it('reverses a retreating stride while keeping the other fighter independent', () => {
    const clock = createStrideClocks()
    clock('player', 44, 1)
    clock('opponent', 50, -1)
    expect(clock('player', 42, 1)).toBeLessThan(0)
    expect(clock('opponent', 48, -1)).toBeGreaterThan(0)
  })
})
