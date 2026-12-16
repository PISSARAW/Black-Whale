import { attackPhase } from './frameData'
import { seesCombatBody } from './fightCounterplay'
import { controlledEntities, preparedActionReady, preparedControlBusy } from './preparationActions'
import { sweetHomeCanTouch, sweetHomeAvailable } from './sweetHomeContacts'
import { canActivateLsdf } from './lsdf'
import { doorFramesFor } from './voconteDoorSites'
import { voconteAiSlots } from './vocontePresentation'
import type { ArcadeFighter, FightState, MoveSlot, FighterId, FightInput } from './types'

type Plan = (s: FightState, gap: number) => readonly MoveSlot[]
type Focus = (s: FightState, gap: number) => Partial<FightInput> | undefined

function exposed(s: FightState) {
  return (
    seesCombatBody(s.opponent) &&
    !s.player.attack?.concealed &&
    attackPhase(s.player) === 'recovery'
  )
}

function scout(s: FightState, gap: number): readonly MoveSlot[] {
  if (exposed(s)) return ['forwardLight', 'standingHeavy']
  if (preparedControlBusy(s, 'opponent', 'sayird'))
    return gap <= 6 ? ['backHeavy', 'standingLight'] : []
  if (preparedActionReady(s, 'opponent', 'sayird:neutralSpecial')) return ['neutralSpecial']
  return gap <= 7 ? ['standingLight', 'lowLight'] : []
}

export function visibleContact(s: FightState) {
  const attack = s.player.attack
  if (!attack || attack.concealed || attack.impacted || !seesCombatBody(s.opponent)) return false
  return (
    attackPhase(s.player) !== 'recovery' &&
    sweetHomeAvailable(s, 'opponent') &&
    sweetHomeCanTouch(s, 'opponent')
  )
}

// Use the round's selected frames, including a custom stage pair.
function holdsThreshold(s: FightState) {
  if (!s.voconteDoors?.networks.opponent?.active) return false
  return doorFramesFor(s, 'opponent').some((frame) => Math.abs(frame.x - s.opponent.x) <= 4)
}

export function facingOutward(f: ArcadeFighter) {
  return (f.x - 50) * f.facing >= 0
}

function escort(s: FightState, gap: number): readonly MoveSlot[] {
  if (canActivateLsdf(s, 'opponent')) return ['neutralSpecial']
  if (s.lsdf?.opponent) return ['backHeavy', 'standingLight']
  // On the inside, push out. With the boundary behind us, make room to turn.
  if (!facingOutward(s.opponent))
    return gap <= 5 ? ['throw', 'backHeavy'] : ['backHeavy', 'lowLight']
  return gap <= 6 ? ['standingHeavy', 'standingLight'] : ['forwardLight', 'forwardHeavy']
}

export const FIELD_PLANS: Partial<Record<FighterId, Plan>> = {
  padaille: (s, gap) => {
    if (exposed(s)) return ['forwardSpecial', 'forwardHeavy']
    if (s.opponent.padailleTool) return gap <= 6 ? ['standingHeavy', 'lowLight'] : ['forwardLight']
    return []
  },
  sayird: scout,
  terebellum: (s, gap) => {
    if (visibleContact(s)) return ['neutralSpecial']
    if (s.opponent.ryuWindow > 0 && gap <= 6) return ['throw', 'backHeavy']
    return gap < 8 ? ['standingLight', 'backHeavy'] : []
  },
  voconte: (s, gap) =>
    holdsThreshold(s) && gap <= 10 ? ['backHeavy', 'lowLight'] : voconteAiSlots(s, gap),
  yokotani: escort,
}

export const FIELD_NEN: Partial<Record<FighterId, Focus>> = {
  padaille: (s, gap) =>
    s.opponent.padailleTool && gap < 12 && exposed(s) ? { aura: true } : undefined,
  sayird: (s) =>
    controlledEntities(s, 'opponent', 'sayird').length && s.opponent.blocking
      ? { guard: true, aura: true }
      : undefined,
  terebellum: (s, gap) =>
    s.opponent.blocking && gap < 10 && !visibleContact(s) ? { guard: true, aura: true } : undefined,
  voconte: (s) =>
    holdsThreshold(s) && s.opponent.blocking ? { guard: true, aura: true } : undefined,
  yokotani: (s) =>
    s.lsdf?.opponent?.phase === 'approaching' && s.opponent.blocking
      ? { guard: true, aura: true }
      : undefined,
}

export const FIELD_SWAY: Partial<Record<FighterId, (f: ArcadeFighter) => boolean>> = {
  padaille: (f) => !f.padailleTool,
  sayird: (f) => !f.ryuWindow,
  terebellum: () => false,
  voconte: () => true,
  yokotani: (f) => f.x > 14 && f.x < 86,
}
