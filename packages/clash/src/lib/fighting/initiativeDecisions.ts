import { selectedGumLink } from './bungeeNetwork'
import type { ArcadeFighter, FighterId, FightState, MoveSlot, FightInput } from './types'

type Plan = (s: FightState, gap: number) => readonly MoveSlot[]
type Focus = (s: FightState, gap: number) => Partial<FightInput> | undefined
type Step = (f: ArcadeFighter, gap: number) => -1 | 0 | 1 | undefined

function lesson({ opponent: f }: FightState, gap: number): readonly MoveSlot[] {
  if (f.ryuWindow > 0 && gap <= 7)
    return f.biscuitTrueForm ? ['standingHeavy', 'throw'] : ['lowLight', 'backHeavy']
  if (!f.biscuitTrueForm && gap > 8 && f.health === f.maxHealth) return ['forwardLight', 'lowLight']
  return []
}
function reprise({ opponent: f }: FightState, gap: number): readonly MoveSlot[] {
  const music = f.battleCantabile
  if (music?.preparation || !f.ryuWindow) return []
  if (music?.prologue && gap > 7) return ['forwardHeavy', 'forwardLight']
  return gap <= 7 ? ['backHeavy', 'standingLight'] : []
}
export const INITIATIVE_PLANS: Partial<Record<FighterId, Plan>> = {
  hisoka: (s, gap) =>
    s.opponent.ryuWindow && gap <= 6 && !selectedGumLink(s, 'opponent')
      ? ['backHeavy', 'lowLight']
      : [],
  chrollo: ({ opponent: f, player }, gap) =>
    f.ryuWindow && f.chrolloBook?.open && !player.hatsuEffects.sunMark && gap <= 7
      ? ['lowLight', 'backHeavy']
      : [],
  benjamin: ({ opponent: f }, gap) => (f.ryuWindow && gap <= 6 ? ['throw', 'standingHeavy'] : []),
  biscuit: lesson,
  bonolenov: reprise,
}
export const INITIATIVE_STEPS: Partial<Record<FighterId, Step>> = {
  hisoka: (f, gap) => (f.ryuWindow && gap < 9 && f.x > 14 && f.x < 86 ? -1 : undefined),
  chrollo: (f, gap) => (f.chrolloBook?.open && gap < 7 ? -1 : undefined),
  benjamin: (_, gap) => (gap > 7 ? 1 : 0),
  biscuit: (f, gap) => (f.biscuitTrueForm && gap > 5 ? 1 : undefined),
  bonolenov: (f, gap) => (f.battleCantabile?.prologue && gap < 8 ? -1 : undefined),
}
export const INITIATIVE_SWAY: Partial<Record<FighterId, (f: ArcadeFighter) => boolean>> = {
  hisoka: (f) => !f.ryuWindow,
  chrollo: (f) => Boolean(f.chrolloBook?.open),
  benjamin: () => false,
  biscuit: (f) => !f.biscuitTrueForm,
  bonolenov: (f) => !f.battleCantabile?.preparation,
}
export const INITIATIVE_NEN: Partial<Record<FighterId, Focus>> = {
  hisoka: (s, gap) =>
    gap <= 7 && s.opponent.ryuWindow && !selectedGumLink(s, 'opponent')
      ? { aura: true, focusHands: true }
      : undefined,
  chrollo: ({ opponent: f }, gap) =>
    f.chrolloBook?.open && !f.blocking && gap > 12 ? { gyo: true } : undefined,
  benjamin: ({ opponent: f }, gap) =>
    f.blocking && gap <= 10 ? { guard: true, aura: true } : undefined,
  biscuit: ({ opponent: f }, gap) =>
    f.biscuitTrueForm && f.ryuWindow && gap <= 7 ? { aura: true, focusHands: true } : undefined,
  bonolenov: ({ opponent: f }, gap) =>
    f.battleCantabile?.prologue && f.ryuWindow && gap > 7 && gap <= 13
      ? { aura: true, focusHands: true }
      : undefined,
}
