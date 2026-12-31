import { preparedNenDestinations, preparedBranchReady } from './nenPreparedBranches'
import { guardForVariant, type GuardRequirement } from './combatProperties'
import { nenFollowupReadiness } from './nenComboReadiness'
import { openingAllows } from './comboOpenings'
import type { FighterMove } from './movesetTypes'
import { moveById } from './moveCatalogue'
import { accelAdmitted, accelChains } from './accelCancel'
import { culdceptComboCancel } from './culdceptHold'
import { hanzoDoubleCrossUp } from './shizukuHanzoKallutoUpgrades'
import type { ArcadeFighter, AttackKind, AttackVariant, FighterId } from './types'

type CancelMove = `${AttackVariant}:${AttackKind}`
type CancelTable = Partial<Record<CancelMove, readonly AttackKind[]>>

const UNIVERSAL_CANCELS: CancelTable = {
  'standing:light': ['heavy'],
  'low:light': ['heavy'],
  'air:light': ['heavy'],
  'standing:heavy': ['special'],
  'low:heavy': ['special'],
  'air:heavy': ['special'],
}

/** Character-owned exceptions. Missing entries inherit that character's universal routes. */
export const CHARACTER_CANCELS: Partial<Record<FighterId, CancelTable>> = {
  kurapika: {
    'standing:light': ['heavy', 'special'],
    'standing:heavy': ['special', 'ranged'],
  },
  hisoka: {
    'standing:light': ['heavy', 'special'],
    'air:heavy': ['special', 'ranged'],
  },
  chrollo: {
    'standing:heavy': ['special', 'ranged'],
  },
  biscuit: {
    'standing:light': ['heavy'],
    'low:light': ['heavy', 'special'],
  },
  feitan: {
    'air:light': ['heavy', 'special'],
    'air:heavy': ['special'],
  },
}

export function selectedVariant(fighter: ArcadeFighter): AttackVariant {
  if (fighter.y > 0) return 'air'
  return fighter.crouching ? 'low' : 'standing'
}

export function canCancel(fighter: ArcadeFighter, kind: AttackKind, moveId?: string): boolean {
  const attack = fighter.attack
  // Only a combo capture (throwRules.ts) may cancel, through its authored routes.
  if (!attack || (attack.variant === 'throw' && !attack.accel)) return false
  if (culdceptComboCancel(fighter, kind, moveId)) return true
  const currentMove = moveById(attack.moveId)
  if (currentMove) return moveCancelAllowed(fighter, currentMove, moveId)
  return legacyCancel(fighter, kind)
}

function moveCancelAllowed(fighter: ArcadeFighter, move: FighterMove, moveId?: string): boolean {
  return Boolean(
    moveId &&
    nenDestinationReady(fighter, moveId) &&
    ((preparedNenDestinations(fighter).includes(moveId) && preparedBranchReady(fighter, moveId)) ||
      openingAllows(fighter, moveId) ||
      confirmedRoutes(fighter, move).includes(moveId)),
  )
}

function confirmedRoutes(fighter: ArcadeFighter, move: FighterMove): readonly string[] {
  if (fighter.attack?.confirmedHit)
    return [...move.cancelInto, ...accelChains(fighter, move)].filter((id) =>
      accelAdmitted(fighter, id),
    )
  return fighter.attack?.confirmedBlock ? move.cancelOnBlockInto : []
}

function legacyCancel(fighter: ArcadeFighter, kind: AttackKind): boolean {
  const attack = fighter.attack!
  if (!attack.confirmedHit) return false
  const move = `${attack.variant ?? 'standing'}:${attack.kind}` as CancelMove
  const routes = CHARACTER_CANCELS[fighter.id]?.[move] ?? UNIVERSAL_CANCELS[move]
  return Boolean(routes?.includes(kind))
}

export function cancelRoutes(
  fighterId: FighterId,
  kind: AttackKind,
  variant: AttackVariant = 'standing',
): readonly AttackKind[] {
  const move = `${variant}:${kind}` as CancelMove
  return CHARACTER_CANCELS[fighterId]?.[move] ?? UNIVERSAL_CANCELS[move] ?? []
}

export function blocksAttack(defender: ArcadeFighter, attacker: ArcadeFighter): boolean {
  if (hanzoDoubleCrossUp(attacker) && !defender.nen.ken && !defender.nen.ko) return false
  const move = moveById(attacker.attack?.moveId)
  return blocksGuardRequirement(defender, move?.guard ?? guardForVariant(attacker.attack?.variant))
}

export function blocksGuardRequirement(defender: ArcadeFighter, guard: GuardRequirement): boolean {
  if (!defender.blocking || defender.y > 0 || guard === 'throw') return false
  if (guard === 'low') return Boolean(defender.crouching)
  return guard !== 'overhead' || !defender.crouching
}

export function attackVariant(options: {
  fighter: ArcadeFighter
  kind: AttackKind
  variant?: AttackVariant
}): AttackVariant {
  if (options.variant) return options.variant
  if (options.kind !== 'light' && options.kind !== 'heavy') return 'standing'
  return selectedVariant(options.fighter)
}

function nenDestinationReady(fighter: ArcadeFighter, id: string): boolean {
  const move = moveById(id)
  return Boolean(move && nenFollowupReadiness(fighter, move) === 'ready')
}

export { variantData } from './variantFrames'
