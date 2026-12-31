import { admitsFightSetup, admitsFightState, type FightReadingLimit } from './readingLimit'
import { decodeFightSnapshot } from '@black-whale/clash/fightReplaySnapshot'
import type { FightReplay } from '@black-whale/clash/fightReplayTypes'

export function fightReplayIsReadable(replay: FightReplay, limit: FightReadingLimit) {
  if (limit.chapter === null) return true
  if (!admitsFightSetup(limit, replay.setup)) return false
  if (!replay.setup.initial) return true
  try {
    return admitsFightState(limit, decodeFightSnapshot(replay.setup.initial, replay.setup))
  } catch {
    return false
  }
}
