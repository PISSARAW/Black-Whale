import { expect } from 'vitest'
import { keyPoseTimeline } from '@black-whale/clash/keyPoseMoves'
import { authoredStrikeDirection } from '@black-whale/clash/physicalStrikeDirections'
import { rosterKeyPoses } from '@black-whale/clash/rosterKeyPoses'
import type { FighterId, MoveSlot } from '@black-whale/clash/types'

const contact = (id: FighterId, slot: MoveSlot) =>
  keyPoseTimeline(id, slot)!.find(({ phase, at }) => phase === 'active' && at === 0)!.pose

function expectPoseDifferences(id: FighterId) {
  const generated = (slot: MoveSlot) =>
    rosterKeyPoses(id)[slot]!.find(({ phase, at }) => phase === 'active' && at === 0)!.pose
  expect(contact(id, 'lowLight').leadKnee?.[0], id).toBeGreaterThan(
    (generated('lowLight').leadKnee?.[0] ?? 0) + 0.25,
  )
  expect(contact(id, 'forwardHeavy').root?.[2], id).toBeGreaterThan(
    (generated('forwardHeavy').root?.[2] ?? 0) + 0.04,
  )
  expect(contact(id, 'backHeavy').root?.[2], id).toBeLessThan(
    (generated('backHeavy').root?.[2] ?? 0) - 0.025,
  )
}

export function expectDirectionalPoses(id: FighterId, checkCompression: boolean) {
  if (!authoredStrikeDirection(id, 'forwardHeavy')) return expectPoseDifferences(id)
  if (checkCompression) expect(contact(id, 'lowLight').root?.[1] ?? 0, id).toBeLessThanOrEqual(0)
  expect(contact(id, 'forwardHeavy').root?.[2] ?? 0, id).toBeGreaterThanOrEqual(0)
  expect(contact(id, 'backHeavy').root?.[2], id).toBeLessThan(0)
}
