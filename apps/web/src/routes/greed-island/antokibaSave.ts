import {
  calendarContests,
  gestures,
  isCalendarContest,
  opponents,
  waypoints,
  type CalendarContest,
  type Gesture,
  type PlayableContest,
} from './course'
import { cityAccess, restoreCityPose, type CityPose } from './cityMap'
import { restoreCardList, type CardListReading } from './cardList'
import { restoreContact, type ContactSession } from './contact'
import type { CheckpointData } from './contestCheckpoint'
import { demoPlayers, restoreDemoPlayer } from './demoPlayers'
import type { DiscoveryProgress } from './discoveryProgress'
import { restoreLotteryPrize } from './lottery'
import { restoreSpells, type SpellId } from './masadora'

const storyStages = [
  'eta',
  'plain',
  'town',
  'tournament',
  'prize',
  'complete',
  'masadoraTrail',
  'masadoraShop',
] as const
export type AntokibaStage = (typeof storyStages)[number] | CalendarContest

export type AntokibaSave = DiscoveryProgress & {
  stage: AntokibaStage
  distance: number
  city: CityPose | null
  bookOpen: boolean
  practicedGain: boolean
  rewards: Record<CalendarContest, boolean>
  swordOwned: boolean
  spells: SpellId[]
  spellPackBought: boolean
  travellingWithGon: boolean
  contact: ContactSession | null
  cardListReading: CardListReading | null
  paladinNecklaceMaterialized: boolean
  round: number
  watched: boolean
  played: Gesture | null
  contestProgress: CheckpointData | null
}

export const emptyContestRewards = Object.fromEntries(
  calendarContests.map((contest) => [contest, false]),
) as Record<CalendarContest, boolean>

const storageKey = 'black-whale:greed-island'
const version = 16
const saveVersions = new Set<unknown>([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, version])

function isRecord(value: unknown): value is CheckpointData {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isStage(value: unknown): value is AntokibaStage {
  return isCalendarContest(value) || storyStages.some((stage) => stage === value)
}

function restoreDistance(stage: AntokibaStage, value: unknown) {
  const distance = typeof value === 'number' && Number.isFinite(value) ? value : 0

  if (stage === 'eta') return 0
  if (stage === 'plain') return Math.max(0, Math.min(waypoints.town, distance))
  if (stage === 'town') return Math.max(waypoints.town, Math.min(waypoints.square, distance))
  if (stage === 'masadoraTrail') {
    return Math.max(waypoints.square, Math.min(waypoints.masadora, distance))
  }
  if (stage === 'masadoraShop') return waypoints.masadora
  return isCalendarContest(stage) ? waypoints.town : waypoints.square
}

function restoreRound(value: unknown) {
  if (typeof value !== 'number' || !Number.isInteger(value)) return 0
  return Math.max(0, Math.min(value, opponents.length - 1))
}

function restoreRewards(value: unknown) {
  const rewards = { ...emptyContestRewards }
  if (isRecord(value)) {
    for (const contest of calendarContests) rewards[contest] = value[contest] === true
  }
  return rewards
}

function restorePrizeTarget(value: unknown): PlayableContest | null {
  return value === 'september' || isCalendarContest(value) ? value : null
}

function restoreGonPosition(value: unknown) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return demoPlayers.gon.position
  return Math.max(waypoints.reception, Math.min(waypoints.masadora, value))
}

function restoreContest(saved: CheckpointData, stage: AntokibaStage) {
  const monthlyContest = isCalendarContest(stage)
  const watched = stage === 'tournament' && saved.watched === true
  return {
    bookOpen: !monthlyContest && saved.bookOpen === true,
    round: restoreRound(saved.round),
    watched,
    played: watched ? (gestures.find((gesture) => gesture === saved.played) ?? null) : null,
    contestProgress:
      monthlyContest && isRecord(saved.contestProgress) ? saved.contestProgress : null,
  }
}

function validSave(saved: unknown): saved is CheckpointData & { stage: AntokibaStage } {
  return isRecord(saved) && isStage(saved.stage) && saveVersions.has(saved.version)
}

export function readAntokibaSave(): AntokibaSave | null {
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw === null) return null
    const saved: unknown = JSON.parse(raw)
    if (!validSave(saved)) return null

    const spells = restoreSpells(saved.spells)
    const rewards = restoreRewards(saved.rewards)
    const distance = restoreDistance(saved.stage, saved.distance)
    const city = restoreCityPose(saved.city)
    return {
      stage: saved.stage,
      distance,
      city: city?.city === cityAccess(saved.stage, distance)?.city ? city : null,
      ...restoreContest(saved, saved.stage),
      practicedGain: saved.practicedGain === true,
      rewards,
      swordOwned: saved.stage === 'complete' || saved.swordOwned === true,
      spells,
      spellPackBought: saved.spellPackBought === true || spells.length > 0,
      travellingWithGon: saved.travellingWithGon === true,
      contact: restoreContact(saved.contact),
      cardListReading: restoreCardList(saved.cardListReading),
      analysisTarget: restorePrizeTarget(saved.analysisTarget),
      guideTarget: restorePrizeTarget(saved.guideTarget),
      departureUsed: saved.departureUsed === true,
      visionTarget: restoreDemoPlayer(saved.visionTarget),
      lotteryPrize: restoreLotteryPrize(saved.lotteryPrize),
      traceTarget: restoreDemoPlayer(saved.traceTarget),
      magneticTarget: restoreDemoPlayer(saved.magneticTarget),
      gonLastPosition: restoreGonPosition(saved.gonLastPosition),
      paladinNecklaceMaterialized: rewards.january && saved.paladinNecklaceMaterialized === true,
    }
  } catch {
    return null
  }
}

export function writeAntokibaSave(save: AntokibaSave) {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ ...save, version }))
  } catch {
    // Keep the current game playable when storage is disabled or full.
  }
}
