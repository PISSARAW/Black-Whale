import { advanceCareer, count, readCareer, type Career } from './career'
import type { ArenaReplay } from './replay/types'
import type { ChallengeResult } from './challenges/types'
import { playReplay } from './replay/player'
import { advanceRun, runOf, type ArcadeRun } from './arcade'
import { ARENA_CAMPAIGN, missionMatchesReplay, missionStatus } from './campaign'

export const ARENA_PROFILE_VERSION = 1
export const NEN_MASTERIES = [
  'ten',
  'zetsu',
  'ren',
  'gyo',
  'in',
  'ken',
  'ko',
  'ryu',
  'hatsu',
] as const
export type NenMastery = (typeof NEN_MASTERIES)[number]

export interface ArenaProfile {
  version: typeof ARENA_PROFILE_VERSION
  arcade?: ArcadeRun
  career?: Career
  bouts: number
  wins: number
  bestGrades: Record<string, ChallengeResult['grade']>
  mastery: Record<NenMastery, number>
  unlocked: string[]
  replayIds: string[]
  updatedAt: string
}

export interface ProfileStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export const ARENA_PROFILE_KEY = 'black-whale:arena-profile-v3'

export function freshArenaProfile(now = new Date(0)): ArenaProfile {
  return {
    version: ARENA_PROFILE_VERSION,
    bouts: 0,
    wins: 0,
    bestGrades: {},
    mastery: Object.fromEntries(NEN_MASTERIES.map((id) => [id, 0])) as ArenaProfile['mastery'],
    unlocked: ['initiation'],
    replayIds: [],
    updatedAt: now.toISOString(),
  }
}

/**
 * A mastery table is only usable when every technique carries a finite,
 * non-negative count. A partial or corrupted table would otherwise turn the
 * comparisons in `unmetRequirements` into `NaN < n`, which is always false —
 * unlocking missions the player never earned.
 */
function hasCompleteMastery(value: unknown): value is ArenaProfile['mastery'] {
  const counts = value as Partial<Record<NenMastery, unknown>> | null
  return (
    typeof counts === 'object' &&
    counts !== null &&
    NEN_MASTERIES.every((technique) => {
      const count = counts[technique]
      return typeof count === 'number' && Number.isFinite(count) && count >= 0
    })
  )
}

export function loadArenaProfile(storage: ProfileStorage): ArenaProfile {
  try {
    const value = JSON.parse(storage.getItem(ARENA_PROFILE_KEY) ?? '') as ArenaProfile
    if (value.version !== ARENA_PROFILE_VERSION || !hasCompleteMastery(value.mastery)) {
      throw new Error('invalid')
    }
    if (!Array.isArray(value.unlocked) || !Array.isArray(value.replayIds))
      return freshArenaProfile()
    const bouts = count(value.bouts)
    return {
      ...value,
      bouts,
      wins: Math.min(bouts, count(value.wins)),
      career: readCareer(value.career),
    }
  } catch {
    return freshArenaProfile()
  }
}

export function saveArenaProfile(storage: ProfileStorage, profile: ArenaProfile): boolean {
  try {
    storage.setItem(ARENA_PROFILE_KEY, JSON.stringify(profile))
    return true
  } catch {
    // A full or unavailable browser store must not abort the end-of-match UI.
    return false
  }
}

/** The bout being recorded: what was played, against which challenge, and how it went. */
export interface ArenaBout {
  replay: ArenaReplay
  challengeId: string | null
  result: ChallengeResult | null
  /** Injectable so a test can pin the timestamp. */
  now?: Date
}

export function recordArenaResult(
  profile: ArenaProfile,
  { replay, challengeId, result, now = new Date() }: ArenaBout,
): ArenaProfile {
  const mastery = { ...profile.mastery }
  for (const command of replay.commands) {
    const technique = masteryFor(command.action)
    if (technique) mastery[technique] = Math.min(100, (mastery[technique] ?? 0) + 1)
  }
  const outcome = playReplay(replay).state.outcome
  const completed = earnedChallenge(profile, { challengeId, result, replay })
  const bestGrades = { ...profile.bestGrades }
  if (challengeId && result)
    bestGrades[challengeId] = betterGrade(bestGrades[challengeId], result.grade)
  return {
    ...profile,
    career: advanceCareer(profile.career, outcome === 'won', replay.match.objective),
    bouts: profile.bouts + 1,
    wins: profile.wins + (outcome === 'won' ? 1 : 0),
    arcade: advanceRun(runOf(profile.arcade), replay, outcome),
    mastery,
    bestGrades,
    unlocked: completed ? [...new Set([...profile.unlocked, completed])] : profile.unlocked,
    replayIds: [...new Set([replay.checksum, ...profile.replayIds])].slice(0, 20),
    updatedAt: now.toISOString(),
  }
}

function earnedChallenge(profile: ArenaProfile, { challengeId, result, replay }: ArenaBout) {
  const mission = ARENA_CAMPAIGN.find((m) => m.id === replay.match.missionId)
  if (!mission || !result?.complete || challengeId !== mission.challengeId) return null
  if (missionStatus(mission, profile) === 'locked' || !missionMatchesReplay(mission, replay))
    return null
  return challengeId
}

function masteryFor(action: ArenaReplay['commands'][number]['action']): NenMastery | null {
  if (action.type === 'MODE') return action.mode
  if (action.type === 'GYO') return 'gyo'
  if (action.type === 'IN') return 'in'
  if (action.type === 'KEN') return 'ken'
  if (action.type === 'KO') return 'ko'
  if (action.type === 'RYU') return 'ryu'
  if (action.type === 'HATSU') return 'hatsu'
  return null
}

function betterGrade(
  previous: ChallengeResult['grade'] | undefined,
  next: ChallengeResult['grade'],
) {
  const order = ['C', 'B', 'A', 'S']
  return !previous || order.indexOf(next) > order.indexOf(previous) ? next : previous
}
