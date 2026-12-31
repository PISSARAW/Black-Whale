import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import type { FighterId } from '@black-whale/clash/types'
import type { ArenaReplay } from './replay/types'
import type { ArenaTerrainId } from './terrain'
import { V3_OPPONENTS } from './adaptation'
import type { MatchOutcome } from '../combat/types'

function stage(enemy: FighterId, terrainId: ArenaTerrainId, id: string) {
  const profile = V3_OPPONENTS.find((o) => o.id === id)!
  return {
    enemy,
    terrainId,
    opponentId: id,
    doctrine: profile.doctrine,
    difficulty: profile.difficulty,
    bossRule: profile.bossRule ?? null,
  }
}
export const ladder = [
  stage('phinks', 'tier-1-banquet-hall', 'counter-student'),
  stage('hisoka', 'tier-1-vip-casino', 'gum-jailer'),
  stage('franklin', 'tier-3-observation-deck', 'silent-gunner'),
  stage('hanzo', 'tier-2-screening-room', 'in-examiner'),
  stage('machi', 'tier-1-vip-casino-pursuit', 'aura-auditor'),
]
export type ArcadeRun = { wins: number; best: number; crowns: number; fighter?: FighterId }
export function runOf(value?: ArcadeRun): ArcadeRun {
  if (
    value &&
    [value.wins, value.best, value.crowns].every((n) => Number.isSafeInteger(n) && n >= 0) &&
    value.wins < ladder.length &&
    value.best <= ladder.length &&
    value.wins <= value.best &&
    (value.wins === 0 || FIGHTING_ROSTER.some((f) => f.id === value.fighter))
  )
    return value.wins ? value : { ...value, fighter: undefined }
  return { wins: 0, best: 0, crowns: 0 }
}
export function arcadeHref(run: ArcadeRun, fighter: FighterId) {
  return (
    '/arena?' +
    new URLSearchParams({ arcade: String(run.wins + 1), fighter: run.fighter ?? fighter })
  )
}
export function arcadeStage(value: string | null) {
  const index = ladder.findIndex((_, i) => String(i + 1) === value)
  return index < 0 ? null : { ...ladder[index], arcade: index + 1 }
}
function matchesRun(replay: ArenaReplay, run: ArcadeRun) {
  const { match } = replay
  return (
    Boolean(match.fighterId) &&
    match.arcade === run.wins + 1 &&
    match.formatId === 'first-to-three' &&
    !match.challengeId &&
    !match.missionId &&
    (!run.fighter || match.fighterId === run.fighter)
  )
}
function validRound(replay: ArenaReplay, run: ArcadeRun) {
  const { match } = replay
  const round = ladder[run.wins]
  return (
    matchesRun(replay, run) &&
    match.opponentId === round.opponentId &&
    replay.doctrine === round.doctrine &&
    replay.difficulty === round.difficulty &&
    replay.setup.terrain.id === round.terrainId &&
    match.bossRule === round.bossRule
  )
}
export function advanceRun(run: ArcadeRun, replay: ArenaReplay, outcome: MatchOutcome): ArcadeRun {
  if (outcome === 'playing' || !validRound(replay, run)) return run
  const score = outcome === 'won' ? run.wins + 1 : 0
  const champion = score === ladder.length
  return {
    wins: champion ? 0 : score,
    best: Math.max(run.best, score),
    crowns: run.crowns + Number(champion),
    fighter: score && !champion ? replay.match.fighterId : undefined,
  }
}
