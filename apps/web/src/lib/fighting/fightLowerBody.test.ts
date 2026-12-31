import { expect, it } from 'vitest'
import { supportedTimeline } from '@black-whale/clash/fightLowerBody'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import { MOTION_AUDIT_SLOTS } from './rosterMotionScorecard'
import { keyedMove } from '@black-whale/clash/keyPoseMoves'
import type { MoveTimeline } from '@black-whale/clash/keyPoseTimeline'

it('preserves existing support and upper joints across all physical clips', () => {
  let count = 0,
    supplemented = 0
  for (const { id } of FIGHTING_ROSTER)
    for (const slot of MOTION_AUDIT_SLOTS) {
      const original = keyedMove(id, slot).timeline
      const saved = structuredClone(original)
      const result = supportedTimeline(original, slot)
      expect(supportedTimeline(original, slot)).toBe(result)
      expect(original).toEqual(saved)
      expect(result).toMatchObject(saved)
      expect(
        result.some((k) => Object.keys(k.pose).some((j) => /Hip|Knee|Foot|pelvis/.test(j))),
      ).toBe(true)
      if (result !== original) supplemented++
      count++
    }
  expect(count).toBe(360)
  expect(supplemented).toBe(5)
})
it('moves the load from rear to lead, leaves airborne feet free and skips specials', () => {
  const clip: MoveTimeline = [
    { phase: 'startup', at: 0.6, pose: {} },
    { phase: 'active', at: 0, pose: {} },
    { phase: 'active', at: 1, pose: {} },
  ]
  const [load, contact, hold] = supportedTimeline(clip, 'standingHeavy')
  expect(load.pose.rearKnee![0]).toBeGreaterThan(load.pose.leadKnee![0])
  expect(contact.pose.leadKnee![0]).toBeGreaterThan(contact.pose.rearKnee![0])
  expect(hold.pose).toEqual(contact.pose)
  expect(supportedTimeline(clip, 'airLight')[1].pose.leadFoot).toBeUndefined()
  expect(supportedTimeline(clip, 'neutralSpecial')).toBe(clip)
})
