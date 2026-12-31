import { describe, expect, it } from 'vitest'
import { FIGHT_JOINTS, type FightPose } from '@black-whale/clash/fightPose'
import { fightStance } from '@black-whale/clash/fightStance'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'

/** Sum of absolute joint differences between two poses. */
function distance(a: FightPose, b: FightPose): number {
  return FIGHT_JOINTS.reduce((total, joint) => {
    const from = a[joint] ?? [0, 0, 0]
    const to = b[joint] ?? [0, 0, 0]
    return total + from.reduce((sum, value, axis) => sum + Math.abs(value - to[axis]), 0)
  }, 0)
}

describe('idle stances', () => {
  it('gives every playable fighter a stance', () => {
    const missing = FIGHTING_ROSTER.filter((fighter) => !fightStance(fighter.id))
    expect(missing.map((fighter) => fighter.id)).toEqual([])
  })

  it('authors individual attitudes without requiring exaggerated differences between neutral poses', () => {
    const stances = FIGHTING_ROSTER.map((fighter) => ({
      id: fighter.id,
      pose: fightStance(fighter.id)!.pose,
    }))
    const tooClose: string[] = []
    stances.forEach((a, index) =>
      stances.slice(index + 1).forEach((b) => {
        if (distance(a.pose, b.pose) < 1e-6) tooClose.push(`${a.id}/${b.id}`)
      }),
    )
    expect(tooClose).toEqual([])
  })
})
