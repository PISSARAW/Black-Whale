import type { PlayableContest } from './course'
import { demoPlayers, type DemoPlayerId } from './demoPlayers'
import type { LotteryPrizeId } from './lottery'
import {
  analysisSpellId,
  departureSpellId,
  guideSpellId,
  lotterySpellId,
  magneticSpellId,
  traceSpellId,
  visionSpellId,
  type DiscoverySpellId,
} from './masadora'

export type DiscoveryProgress = {
  analysisTarget: PlayableContest | null
  guideTarget: PlayableContest | null
  departureUsed: boolean
  visionTarget: DemoPlayerId | null
  lotteryPrize: LotteryPrizeId | null
  traceTarget: DemoPlayerId | null
  magneticTarget: DemoPlayerId | null
  gonLastPosition: number
}

export const emptyDiscoveryProgress: DiscoveryProgress = {
  analysisTarget: null,
  guideTarget: null,
  departureUsed: false,
  visionTarget: null,
  lotteryPrize: null,
  traceTarget: null,
  magneticTarget: null,
  gonLastPosition: demoPlayers.gon.position,
}

export const discoveryResultKeys = {
  [analysisSpellId]: 'analysisTarget',
  [guideSpellId]: 'guideTarget',
  [departureSpellId]: 'departureUsed',
  [visionSpellId]: 'visionTarget',
  [lotterySpellId]: 'lotteryPrize',
  [traceSpellId]: 'traceTarget',
  [magneticSpellId]: 'magneticTarget',
} as const satisfies Record<DiscoverySpellId, keyof DiscoveryProgress>

export function readDiscoveryProgress(saved: DiscoveryProgress): DiscoveryProgress {
  const {
    analysisTarget,
    guideTarget,
    departureUsed,
    visionTarget,
    lotteryPrize,
    traceTarget,
    magneticTarget,
    gonLastPosition,
  } = saved
  return {
    analysisTarget,
    guideTarget,
    departureUsed,
    visionTarget,
    lotteryPrize,
    traceTarget,
    magneticTarget,
    gonLastPosition,
  }
}
