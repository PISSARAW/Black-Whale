import { describe, expect, it } from 'vitest'
import { createFightState } from '@black-whale/clash/fightState'
import { createLocomotionInertia } from '@black-whale/clash/fightLocomotionInertia'
import { createSecondaryMotion } from '@black-whale/clash/fightSecondaryMotion'
import { createFightPoseContinuity } from '@black-whale/clash/fightPoseContinuity'
import { FIXED_STEP } from '@black-whale/clash/fightClock'
import type { BodyPlan, FightPose } from '@black-whale/clash/fightPose'

const base = createFightState('bill', 'gel').player
const timing = (frame: number) => ({ frame, seconds: frame * FIXED_STEP, frozen: false })
const walker = (frame: number) => ({
  ...base,
  pose: 'walk' as const,
  x: 40 + Math.min(frame, 12) * 0.25,
})

describe.each([createLocomotionInertia, createSecondaryMotion])(
  'presentation clock %s',
  (create) => {
    it('matches 30, 60 and 120 Hz on the same run and stop', () => {
      const slow = create(),
        normal = create(),
        fast = create()
      for (let i = 0; i <= 36; i++) {
        const expected = normal(walker(i), timing(i))
        expect(fast(walker(i), timing(i))).toEqual(expected)
        expect(fast(walker(i), { ...timing(i), seconds: (i + 0.5) * FIXED_STEP })).toEqual(expected)
        if (i % 2 === 0) expect(slow(walker(i), timing(i))).toEqual(expected)
      }
    })
    it('holds a pause, resumes without catch-up and resets on seek', () => {
      const motion = create(),
        reference = create()
      motion(walker(0), timing(0))
      reference(walker(0), timing(0))
      const last = motion(walker(1), timing(1))
      reference(walker(1), timing(1))
      for (let i = 2; i < 11; i++)
        expect(motion(walker(1), { ...timing(i), frozen: true })).toEqual(last)
      expect(motion(walker(2), timing(11))).toEqual(reference(walker(2), timing(2)))
      expect(motion(walker(3), timing(20))).toEqual({})
      expect(motion(walker(1), timing(1))).toEqual({})
    })
  },
)

function plan(key: string, pose: FightPose): BodyPlan {
  return { key, pose, plant: key !== 'jump', blend: 0.1 }
}
it('absorbs touchdown with the knees before the torso and reaches the supplied landing pose', () => {
  const draw = createFightPoseContinuity()
  draw(plan('jump', {}), 0)
  const target = plan('landing', { leadKnee: [1, 0, 0], chest: [1, 0, 0] })
  const first = draw(target, FIXED_STEP)
  expect(first.leadKnee![0]).toBeGreaterThan(first.chest![0])
  expect(first.chest![0]).toBeGreaterThan(0)
  expect(draw(target, 2 * FIXED_STEP).leadKnee![0]).toBe(1)
  expect(draw(target, 3 * FIXED_STEP)).toEqual(target.pose)
})
it('keeps outgoing momentum when a second camera observes the same pose', () => {
  const draw = createFightPoseContinuity(),
    other = createFightPoseContinuity()
  const walk = plan('walk:forward', { body: [0.1, 0, 0] })
  const guard = plan('guard', { body: [0.3, 0, 0] })
  for (const sample of [draw, other]) {
    sample(plan('walk:forward', {}), 0)
    sample(walk, FIXED_STEP)
  }
  other(walk, FIXED_STEP)
  draw(guard, 2 * FIXED_STEP)
  other(guard, 2 * FIXED_STEP)
  expect(other(guard, 3 * FIXED_STEP)).toEqual(draw(guard, 3 * FIXED_STEP))
})
