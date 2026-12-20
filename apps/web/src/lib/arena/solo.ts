import { reward } from './career'
import {
  ARENA_CAMPAIGN,
  arenaMissionSearch,
  missionStatus,
  missionMatchesReplay,
  unmetRequirements,
  type CampaignMission,
} from './campaign'
import { arcadeHref, ladder, runOf } from './arcade'
import { loadArenaProfile, recordArenaResult, saveArenaProfile, type ArenaProfile } from './profile'
import type { ArenaReplay } from './replay/types'
import type { ChallengeResult } from './challenges/types'
import type { FighterId } from '../fighting/types'

export function requirements(mission: CampaignMission, profile: ArenaProfile, fr: boolean) {
  return unmetRequirements(mission, profile)
    .map((value) => {
      const [kind, key, min] = value.split(':')
      if (kind === 'mastery') return key.toUpperCase() + ' × ' + min
      const prior = ARENA_CAMPAIGN.find((m) => m.challengeId === key)
      return (fr ? 'Termine ' : 'Complete ') + (fr ? prior?.titleFr : prior?.titleEn)
    })
    .join(' · ')
}

export interface SoloVerdict {
  text: string
  reward?: string
  next?: string
  action?: string
  arcade?: boolean
}
export function saveBout(
  replay: ArenaReplay,
  result: ChallengeResult | null,
  fr: boolean,
): SoloVerdict | null {
  const before = loadArenaProfile(localStorage)
  const after = recordArenaResult(before, { replay, challengeId: replay.match.challengeId, result })
  if (!saveArenaProfile(localStorage, after))
    return {
      text: fr
        ? 'Progression non enregistrée · stockage indisponible'
        : 'Progress not saved · storage unavailable',
    }
  const verdict = replay.match.arcade
    ? arcadeVerdict({ before, after }, replay.match.fighterId ?? 'kurapika', fr)
    : missionVerdict({ before, after }, { replay, result }, fr)
  const gain = reward(before, after, fr)
  return verdict ? { ...verdict, reward: gain } : { text: gain }
}

function missionVerdict(
  { before, after }: { before: ArenaProfile; after: ArenaProfile },
  { replay, result }: { replay: ArenaReplay; result: ChallengeResult | null },
  fr: boolean,
) {
  const mission = ARENA_CAMPAIGN.find((m) => m.id === replay.match.missionId)
  if (!mission) return null
  if (missionStatus(mission, before) === 'locked')
    return { text: requirements(mission, before, fr) }
  if (!result?.complete || !missionMatchesReplay(mission, replay))
    return { text: fr ? 'Mission à reprendre' : 'Mission incomplete' }
  return campaignVerdict(mission, after, fr)
}
function campaignVerdict(
  mission: CampaignMission,
  profile: ArenaProfile,
  fr: boolean,
): SoloVerdict {
  const next = ARENA_CAMPAIGN[ARENA_CAMPAIGN.indexOf(mission) + 1]
  if (!next) return { text: fr ? 'Campagne terminée · 20/20' : 'Campaign complete · 20/20' }
  const text = fr ? 'Mission réussie' : 'Mission complete'
  const pending = requirements(next, profile, fr)
  if (pending)
    return {
      text:
        text +
        ' · ' +
        (fr
          ? 'Pour continuer, entraîne-toi en combat libre · '
          : 'Practice in free combat to continue · ') +
        pending,
    }
  return {
    text,
    next: '/arena?' + arenaMissionSearch(next),
    action: fr ? 'Mission suivante' : 'Next mission',
  }
}
function arcadeVerdict(
  { before, after }: { before: ArenaProfile; after: ArenaProfile },
  fighter: FighterId,
  fr: boolean,
): SoloVerdict {
  const prior = runOf(before.arcade)
  const run = runOf(after.arcade)
  if (prior.wins === run.wins && prior.crowns === run.crowns && run.wins > 0)
    return {
      arcade: true,
      text: fr ? 'Série inchangée' : 'Run unchanged',
      next: arcadeHref(run, fighter),
      action: fr ? 'Reprendre' : 'Resume',
    }
  return runSummary({ run, champion: run.crowns > prior.crowns }, fighter, fr)
}

function runSummary(
  { run, champion }: { run: ReturnType<typeof runOf>; champion: boolean },
  fighter: FighterId,
  fr: boolean,
) {
  const message = champion ? ['Champion Arcade', 'Arcade champion'] : ['Série terminée', 'Run over']
  const text = run.wins ? 'Arcade · ' + run.wins + '/' + ladder.length : message[fr ? 0 : 1]
  return {
    arcade: true,
    text: text + ' · ' + (fr ? 'Record ' : 'Best ') + run.best,
    next: arcadeHref(run, fighter),
    action: run.wins ? (fr ? 'Duel suivant' : 'Next duel') : fr ? 'Nouvelle série' : 'New run',
  }
}
