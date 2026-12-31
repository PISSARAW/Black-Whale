import { expect } from 'vitest'
import type { FightState } from '@black-whale/clash/types'
import type { FightReplay } from '@black-whale/clash/fightReplayTypes'
import { fightReplayHash } from '@black-whale/clash/fightReplayHash'
import { createReplayPlayer } from './fightReplayPlayer'
import { decodeFightReplay } from './fightReplayCodec'

export function expectReplayMatches(
  snapshot: FightReplay | null,
  state: FightState,
  limit: number,
) {
  const replay = createReplayPlayer(decodeFightReplay(JSON.stringify(snapshot)))
  for (let frame = 0; frame < limit && !replay.done; frame++) replay.advance(0.05, 2)
  expect(replay.error).toBe('')
  expect(replay.done).toBe(true)
  expect(fightReplayHash(replay.state)).toBe(fightReplayHash(state))
}
