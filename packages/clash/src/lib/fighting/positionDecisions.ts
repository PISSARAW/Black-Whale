import { biohazardCanLaunch, biohazardAuthority } from './biohazard'
import { maryState, maryOwned } from './bloodyMary'
import { canRejoinHanzoBody } from './hanzoProjection'
import { illumiState } from './illumiState'
import { illumiAvailable } from './illumiAccess'
import { hasPlantedPaper, paperState } from './kallutoPaper'
import { styleReactionFrames } from './styleMobility'
import type { ArcadeFighter, FighterId, FightState, MoveSlot, FightInput } from './types'

type Plan = (s: FightState, gap: number) => readonly MoveSlot[]
type Focus = (s: FightState, gap: number) => Partial<FightInput> | undefined
type Step = (f: ArcadeFighter, gap: number) => -1 | 0 | 1 | undefined

function readApproach(f: ArcadeFighter) {
  return (f.pressureRead?.seen ?? 0) >= styleReactionFrames(f)
}
function committedObject(f: ArcadeFighter) {
  return f.biohazard?.objects.some((o) => o.phase === 'flying' || o.phase === 'returning')
}
function managingBlood(f: ArcadeFighter) {
  const blood = maryState(f)
  return maryOwned(f) && Boolean(blood.drops.length || blood.tendril || blood.returning)
}
function intercept(s: FightState, gap: number): readonly MoveSlot[] {
  const f = s.opponent
  if (f.biohazard?.objects.some((o) => o.phase === 'bound'))
    return ['standingHeavy', 'standingLight']
  if (committedObject(f)) return gap <= 7 ? ['backHeavy', 'standingLight'] : []
  if (gap > 12 && !s.player.biohazardGraceFrames && biohazardAuthority(f) && biohazardCanLaunch(f))
    return ['neutralSpecial']
  return gap <= 6 ? ['throw', 'standingLight'] : ['forwardLight', 'lowLight']
}

function safeguard(s: FightState, gap: number): readonly MoveSlot[] {
  const f = s.opponent
  if (f.hanzoProjection) {
    if (canRejoinHanzoBody(f) && (gap <= 9 || f.aura < 24)) return ['neutralSpecial']
    return []
  }
  if (!readApproach(f)) return []
  return gap <= 5 ? ['throw', 'standingLight'] : ['lowLight', 'forwardLight']
}

export const POSITION_PLANS: Partial<Record<FighterId, Plan>> = {
  illumi: ({ opponent: f }, gap) => {
    if (illumiState(f).disguised) return ['standingLight', 'forwardLight']
    if (f.ryuWindow > 0 && gap <= 8) return ['standingLight', 'standingHeavy']
    return []
  },
  kalluto: ({ opponent: f }, gap) => (gap < 7 && f.ryuWindow > 0 ? ['backHeavy', 'lowLight'] : []),
  hinrigh: intercept,
  hanzo: safeguard,
  zakuro: ({ opponent: f }, gap) => {
    if (managingBlood(f)) return gap < 8 ? ['backHeavy', 'standingLight'] : []
    if (!maryState(f).available) return ['lowLight', 'backHeavy']
    return f.ryuWindow > 0 ? ['backHeavy', 'forwardLight'] : []
  },
}
export const POSITION_STEPS: Partial<Record<FighterId, Step>> = {
  illumi: (f, gap) => (f.ryuWindow > 0 ? (gap > 6 ? 1 : 0) : undefined),
  kalluto: (f, gap) => (gap < 7 && f.x > 14 && f.x < 86 ? -1 : undefined),
  hinrigh: (f, gap) => (committedObject(f) ? (gap > 9 ? 1 : 0) : undefined),
  hanzo: (f, gap) => (!f.hanzoProjection && f.ryuWindow > 0 ? (gap > 6 ? 1 : 0) : undefined),
  zakuro: (f, gap) => (managingBlood(f) && gap < 9 ? -1 : undefined),
}
export const POSITION_SWAY: Partial<Record<FighterId, (f: ArcadeFighter) => boolean>> = {
  illumi: (f) => !f.ryuWindow,
  kalluto: (f) => f.x > 14 && f.x < 86,
  hinrigh: (f) => !committedObject(f),
  hanzo: (f) => !f.hanzoProjection && !f.ryuWindow,
  zakuro: (f) => !f.bloodyMary?.infusion && !f.bloodyMary?.tendril,
}
export const POSITION_NEN: Partial<Record<FighterId, Focus>> = {
  illumi: ({ opponent: f }, gap) =>
    readApproach(f) && gap <= 10 && illumiAvailable(f) ? { gyo: true } : undefined,
  kalluto: (s, gap) =>
    gap >= 7 && hasPlantedPaper(s, 'opponent', paperState(s.opponent).zone)
      ? { gyo: true }
      : undefined,
  hinrigh: ({ opponent: f }) =>
    committedObject(f) && f.blocking ? { guard: true, aura: true } : undefined,
  hanzo: ({ opponent: f }) =>
    !f.hanzoProjection && f.blocking && readApproach(f) ? { guard: true, aura: true } : undefined,
  zakuro: ({ opponent: f }) =>
    managingBlood(f) && f.blocking ? { guard: true, aura: true } : undefined,
}
