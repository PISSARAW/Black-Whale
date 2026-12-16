import { afterEach, describe, expect, it, vi } from 'vitest'
import { advanceRun, arcadeHref, arcadeStage, ladder, runOf } from './arcade'
import { ARENA_CAMPAIGN, arenaMissionSearch, missionStatus } from './campaign'
import { ARENA_CHALLENGES } from './challenges/catalogue'
import { freshArenaProfile, loadArenaProfile, recordArenaResult, saveArenaProfile } from './profile'
import { ArenaRecorder } from './replay/recorder'
import { DEFAULT_REPLAY_MATCH } from './replay/types'
import { initialArenaMatchState } from './match'
import { initialCombatState } from '../combat/types'
import { saveBout, requirements } from './solo'
import { playReplay } from './replay/player'
import { combatReducer } from '../combat/reducer'
import { applyArenaMatchRules } from './match'

function round(index: number, won = true) {
  const stage = ladder[index]
  const setup = {
    playerAt: [0, 0] as const,
    opponentAt: [1.4, 0] as const,
    terrain: { ...initialCombatState().terrain, id: stage.terrainId },
  }
  const match = {
    ...DEFAULT_REPLAY_MATCH,
    arcade: index + 1,
    opponentId: stage.opponentId,
    bossRule: stage.bossRule,
    fighterId: 'feitan' as const,
    opponentFighterId: stage.enemy,
  }
  const base = initialArenaMatchState(setup, match)
  const opening = {
    ...base,
    player: { ...base.player, score: won ? 2 : 0 },
    opponent: { ...base.opponent, score: won ? 0 : 2 },
  }
  const recorder = new ArenaRecorder({
    setup,
    match,
    doctrine: stage.doctrine,
    difficulty: stage.difficulty,
    initialState: opening,
  })
  const blow = { type: 'STRIKE', side: won ? 'player' : 'opponent', zone: 'head' } as const
  recorder.record(blow)
  return recorder.finish(applyArenaMatchRules(combatReducer(opening, blow), match, {}))
}
function memory() {
  const store = new Map<string, string>()
  const storage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  }
  vi.stubGlobal('localStorage', storage)
  return storage
}
afterEach(() => vi.unstubAllGlobals())

describe('Arcade', () => {
  it('runs all five rounds from replay results, saves the fighter and awards one title', () => {
    const storage = memory()
    for (let i = 0; i < ladder.length; i++) {
      const replay = round(i)
      expect(playReplay(replay).state.outcome).toBe('won')
      const summary = saveBout(replay, null, true)
      const run = runOf(loadArenaProfile(storage).arcade)
      expect(run.wins).toBe((i + 1) % 5)
      expect(run.best).toBe(i + 1)
      expect(summary?.reward).toContain('+25 XP')
      expect(loadArenaProfile(storage).career?.streak).toBe(i + 1)
      expect(summary?.next).toBe(arcadeHref(run, 'feitan'))
      if (i === 4) expect(summary?.text).toContain('Champion')
      else expect(run.fighter).toBe('feitan')
    }
    expect(loadArenaProfile(storage).arcade?.crowns).toBe(1)
  })
  it('ends a run after losing without erasing its best score', () => {
    const storage = memory()
    saveBout(round(0), null, false)
    expect(saveBout(round(1, false), null, false)?.text).toContain('Run over')
    expect(loadArenaProfile(storage).arcade).toMatchObject({ wins: 0, best: 1, crowns: 0 })
  })
  it('rejects skips, duplicate rounds, altered presets and fighter swaps', () => {
    const start = runOf()
    const run = advanceRun(start, round(0), 'won')
    expect(advanceRun(start, round(4), 'won')).toBe(start)
    expect(advanceRun(run, round(0), 'won')).toBe(run)
    const replay = round(1)
    expect(advanceRun(run, { ...replay, difficulty: 'initiate' }, 'won')).toBe(run)
    expect(
      advanceRun(run, { ...replay, match: { ...replay.match, fighterId: 'hisoka' } }, 'won'),
    ).toBe(run)
    expect(advanceRun(run, replay, 'playing')).toBe(run)
  })
  it('handles invalid stages, old profiles and corrupt streaks', () => {
    for (const id of [null, '0', '-1', '1.2', '6', '01']) expect(arcadeStage(id)).toBeNull()
    expect(arcadeStage('5')?.bossRule).toBe('aura-tax')
    expect(runOf({ wins: 8, best: 8, crowns: 1 })).toEqual(runOf())
    const storage = memory()
    saveArenaProfile(storage, freshArenaProfile())
    expect(runOf(loadArenaProfile(storage).arcade)).toEqual(runOf())
  })
  it('reports an unavailable save instead of promising a continuation', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: () => {
        throw Error('full')
      },
    })
    expect(saveBout(round(0), null, true)).toEqual({
      text: expect.stringContaining('non enregistrée'),
    })
  })
})
describe('campaign', () => {
  it('provides a unique objective list and a reachable sequence for the 20 missions', () => {
    const profile = freshArenaProfile()
    for (const key of Object.keys(profile.mastery) as (keyof typeof profile.mastery)[])
      profile.mastery[key] = 10
    expect(new Set(ARENA_CAMPAIGN.map((m) => m.challengeId)).size).toBe(20)
    for (const m of ARENA_CAMPAIGN) {
      expect(missionStatus(m, profile), m.id).toBe('available')
      const search = new URLSearchParams(arenaMissionSearch(m))
      expect(search.get('challenge')).toBe(m.challengeId)
      if (m.enemy) expect(search.get('enemy')).toBe(m.enemy)
      expect(
        ARENA_CHALLENGES.find((c) => c.id === m.challengeId)?.objectives.length,
      ).toBeGreaterThan(0)
      profile.unlocked.push(m.challengeId)
      expect(missionStatus(m, profile)).toBe('complete')
    }
  })
  it('does not award the final mission from a direct link before earning its prerequisites', () => {
    const mission = ARENA_CAMPAIGN.at(-1)!
    const replay = round(4)
    replay.match = {
      ...DEFAULT_REPLAY_MATCH,
      missionId: mission.id,
      challengeId: mission.challengeId,
      formatId: mission.formatId,
      opponentId: mission.opponentId,
    }
    replay.setup.terrain.id = mission.terrainId
    const profile = freshArenaProfile()
    const updated = recordArenaResult(profile, {
      replay,
      challengeId: mission.challengeId,
      result: { complete: true, satisfied: [true], grade: 'S' },
    })
    expect(missionStatus(mission, updated)).toBe('locked')
    expect(requirements(mission, updated, true)).toContain('Dernière sortie')
  })
})
