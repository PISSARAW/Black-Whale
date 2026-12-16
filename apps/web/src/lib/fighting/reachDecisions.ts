import { blinkyAvailable, exposedBlinkyWounds } from './blinky'
import { franklinNenAvailable } from './franklinAttack'
import { gelSnakeNormalAvailable } from './gelSnakeNormals'
import { remotePunchAvailable } from './leorioAttack'
import { sealedSenseCount } from './saiyuSenses'
import type { ArcadeFighter, FighterId, FightState, MoveSlot, FightInput } from './types'

type Plan = (s: FightState, gap: number) => readonly MoveSlot[]
type Focus = (s: FightState, gap: number) => Partial<FightInput> | undefined
type Step = (f: ArcadeFighter, gap: number) => -1 | 0 | 1 | undefined

function hasRoom(f: ArcadeFighter) {
  return f.facing === 1 ? f.x > 14 : f.x < 86
}
function keepLine(f: ArcadeFighter, gap: number) {
  if (!franklinNenAvailable(f) || f.aura < 40) return gap > 7 ? 1 : undefined
  if (gap < 10) return hasRoom(f) ? -1 : undefined
  return gap > 22 ? 1 : 0
}
function staff({ opponent: f, player }: FightState, gap: number): readonly MoveSlot[] {
  if (sealedSenseCount(player) === 3) return []
  if (gap <= 6 && f.ryuWindow) return ['backHeavy', 'standingLight']
  if (gap > 9 && gap <= 14 && !sealedSenseCount(player)) return ['forwardLight', 'forwardHeavy']
  return []
}
function box({ opponent: f }: FightState, gap: number): readonly MoveSlot[] {
  if (gap <= 6) return f.ryuWindow ? ['backHeavy', 'standingHeavy'] : ['standingLight', 'lowLight']
  if (gap <= 10) return ['forwardLight', 'standingHeavy']
  return remotePunchAvailable(f, 'special') ? [] : ['forwardHeavy']
}
export const REACH_PLANS: Partial<Record<FighterId, Plan>> = {
  franklin: ({ opponent: f }, gap) =>
    gap <= 6 && (f.ryuWindow || !hasRoom(f))
      ? hasRoom(f)
        ? ['standingHeavy', 'backHeavy']
        : ['throw', 'standingHeavy']
      : [],
  saiyu: staff,
  shizuku: ({ opponent: f, player }, gap) =>
    f.ryuWindow && gap <= 6 && !exposedBlinkyWounds(player) ? ['standingLight', 'backHeavy'] : [],
  gel: ({ opponent: f }, gap) => {
    if (gap <= 6 && f.ryuWindow) return ['backHeavy', 'lowLight']
    if (gap > 7 && gap <= 11 && gelSnakeNormalAvailable(f, 'gel:forwardLight'))
      return ['forwardLight', 'standingHeavy']
    return []
  },
  leorio: box,
}
export const REACH_STEPS: Partial<Record<FighterId, Step>> = {
  franklin: keepLine,
  saiyu: (f, gap) => (f.ryuWindow && gap < 7 && hasRoom(f) ? -1 : undefined),
  shizuku: (f, gap) => (f.ryuWindow && gap > 7 && !blinkyAvailable(f) ? 1 : undefined),
  gel: (f, gap) => {
    if (!gelSnakeNormalAvailable(f, 'gel:forwardLight')) return gap > 7 ? 1 : undefined
    return gap < 8 && hasRoom(f) ? -1 : undefined
  },
  leorio: (f, gap) =>
    gap > 6 && (gap <= 11 || !remotePunchAvailable(f, 'special')) ? 1 : undefined,
}
export const REACH_SWAY: Partial<Record<FighterId, (f: ArcadeFighter) => boolean>> = {
  franklin: () => false,
  saiyu: (f) => !f.ryuWindow,
  shizuku: (f) => !blinkyAvailable(f),
  gel: hasRoom,
  leorio: (f) => f.motion?.heldDirection !== f.facing,
}
export const REACH_NEN: Partial<Record<FighterId, Focus>> = {
  franklin: ({ opponent: f }, gap) =>
    f.blocking && gap < 10 ? { guard: true, aura: true } : undefined,
  saiyu: ({ opponent: f, player }, gap) =>
    f.ryuWindow && gap <= 7 && sealedSenseCount(player) < 3
      ? { aura: true, focusHands: true }
      : undefined,
  shizuku: ({ opponent: f, player }, gap) =>
    f.blocking && blinkyAvailable(f) && exposedBlinkyWounds(player) > 0 && gap < 10
      ? { aura: true, guard: true }
      : undefined,
  gel: ({ opponent: f }, gap) =>
    f.ryuWindow && gap > 7 && gap <= 11 && gelSnakeNormalAvailable(f, 'gel:forwardLight')
      ? { aura: true, focusHands: true }
      : undefined,
  leorio: ({ opponent: f }, gap) =>
    f.ryuWindow && gap <= 6 ? { aura: true, focusHands: true } : undefined,
}
