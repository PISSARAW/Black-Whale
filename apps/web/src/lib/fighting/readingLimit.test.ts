import { describe, expect, it } from 'vitest'
import { createFightEnvironment } from '@black-whale/clash/fightEnvironment'
import { fightReplayIsReadable } from './replayReading'
import { readableLessons } from './academyReading'
import { readableEncounters } from './clashArcade'
import { admitsFightSetup, type FightReadingLimit } from './readingLimit'
import {
  REPLAY_RULESET,
  REPLAY_VERSION,
  type FightReplay,
} from '@black-whale/clash/fightReplayTypes'
import { arenaReplayIsReadable } from '../arena/replay/reading'
import type { ArenaReplay } from '../arena/replay/types'

const limit: FightReadingLimit = {
  chapter: 359,
  fighters: ['kurapika', 'hisoka', 'chrollo', 'benjamin', 'hanzo'],
  hatsus: ['bungee-gum'],
}
const setup = {
  player: 'kurapika',
  opponent: 'hisoka',
  formatId: 'knockout',
  environment: createFightEnvironment(),
} as const

describe('combat reading limit', () => {
  it('keeps early lessons and Arcade encounters while withholding late techniques', () => {
    const lessons = readableLessons(limit).map(({ id }) => id)
    expect(lessons).toContain('gum')
    expect(lessons).not.toContain('window')
    const opponents = readableEncounters(limit).map(({ opponent }) => opponent)
    expect(opponents).toContain('hisoka')
    expect(opponents).not.toContain('hanzo')
  })

  it('checks individual match seats, supports and recorded setups', () => {
    expect(admitsFightSetup(limit, setup)).toBe(true)
    expect(admitsFightSetup(limit, { ...setup, opponent: 'lynch' })).toBe(false)
    expect(admitsFightSetup(limit, { ...setup, kameos: { player: 'marayam' } })).toBe(false)
    const replay: FightReplay = {
      version: REPLAY_VERSION,
      ruleset: REPLAY_RULESET,
      setup: { ...setup, mode: 'versus-local' },
      packets: [],
      checkpoints: [],
      duration: 0,
      complete: false,
    }
    expect(fightReplayIsReadable(replay, limit)).toBe(true)
    expect(
      fightReplayIsReadable({ ...replay, setup: { ...replay.setup, player: 'lynch' } }, limit),
    ).toBe(false)
  })

  it('checks Arena commands as well as fighter selection in a replay', () => {
    const replay = {
      match: { fighterId: 'kurapika', opponentFighterId: 'hisoka' },
      commands: [{ tick: 2, action: { type: 'HATSU', hatsuId: 'bungee-gum' } }],
    } as ArenaReplay
    expect(arenaReplayIsReadable(replay, limit)).toBe(true)
    replay.commands = [
      {
        tick: 2,
        action: { type: 'PREPARE_HATSU', side: 'player', hatsuId: 'parallel-future' },
      },
    ]
    expect(arenaReplayIsReadable(replay, limit)).toBe(false)
  })
})
