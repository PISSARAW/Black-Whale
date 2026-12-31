import { illumiBodyFree } from './illumiState'
import { cyclotronAllowsAttack } from './cyclotronRules'
import { machiImmobilized } from './machiThread'
import { battlePreparing } from './battleCantabileRules'
import { biohazardBodyFree } from './biohazard'
import { crossGameBusy } from './crossGame'
import { melodyRestrictsCombat } from './melodyRules'
import { bodyguardPhysicalShot } from './bodyguardFirearms'
import { hinrighBlocksHandAction } from './hinrighZakuroLuiniUpgrades'
import { remotePunchAvailable } from './leorioAttack'
import { chrolloMoveAvailable, chrolloRightHandOccupied } from './chrolloBook'
import { chainsImmobilize, kurapikaMoveAvailable } from './kurapika'
import { benjaminMoveAvailable } from './benjaminBaton'
import { feitanMoveAvailable } from './feitanPain'
import { projectionPreparing } from './hanzoProjection'
import { attackData } from './frameData'
import { moveById } from './moveCatalogue'
import type { ArcadeFighter, AttackKind } from './types'

export function attackBodyReady(
  fighter: ArcadeFighter,
  kind: AttackKind,
  moveId?: string,
): boolean {
  if (preventsOrdinaryAttack(fighter)) return false
  if (fighter.parallelEyesClosed || !characterAttackAvailable(fighter, kind, moveId)) return false
  return biohazardBodyFree(fighter)
}

function preventsOrdinaryAttack(fighter: ArcadeFighter): boolean {
  return Boolean(
    fighter.pluggingWounds ||
    fighter.throwTechRecoveryFrames ||
    (fighter.firearmReloadFrames ?? 0) > 0 ||
    fighterTechniqueBusy(fighter),
  )
}

function characterMoveIsFree(fighter: ArcadeFighter, kind: AttackKind, moveId?: string): boolean {
  if (!bodyguardPhysicalShot(fighter, kind) && !kurapikaMoveAvailable(fighter, moveId)) return false
  if (kind === 'special' && !chrolloMoveAvailable(fighter, moveId)) return false
  return !(chrolloRightHandOccupied(fighter) && moveById(moveId)?.category === 'throw')
}

function characterAttackAvailable(
  fighter: ArcadeFighter,
  kind: AttackKind,
  moveId?: string,
): boolean {
  if (fighter.id === 'theta' && kind === 'special') return false
  if (chainsImmobilize(fighter)) return false
  // Winding Phinks still strikes with ordinary blows (rotation en mouvement).
  if (!cyclotronAllowsAttack(fighter, kind, { moveId })) return false
  if (!characterMoveIsFree(fighter, kind, moveId)) return false
  const zone = attackData(kind, fighter).auraZone
  const isThrow = moveById(moveId)?.category === 'throw'
  if (hinrighBlocksHandAction(fighter, isThrow ? 'throw' : kind, zone)) return false
  if (attackRestricted(fighter, kind, moveId)) return false
  return true
}

function attackRestricted(fighter: ArcadeFighter, kind: AttackKind, moveId?: string): boolean {
  if (!remotePunchAvailable(fighter, kind, moveId) || projectionPreparing(fighter)) return true
  if (fighter.hanzoProjection && kind === 'ranged') return true
  return (
    kind === 'special' &&
    (!benjaminMoveAvailable(fighter, moveId) || !feitanMoveAvailable(fighter, moveId))
  )
}

export function canAct(fighter: ArcadeFighter): boolean {
  if (fighter.easterEgg) return false
  return (
    !machiImmobilized(fighter) &&
    fighter.hitStun === 0 &&
    fighter.blockStun === 0 &&
    fighter.knockdownFrames === 0 &&
    fighter.health > 0 &&
    !fighter.throwTechRecoveryFrames
  )
}

export function fighterTechniqueBusy(fighter: ArcadeFighter): boolean {
  return (
    Boolean(fighter.halkSoulSleep) ||
    Boolean(fighter.luiniPassage) ||
    Boolean(fighter.preparationRecovery) ||
    Boolean(fighter.pluggingWounds) ||
    crossGameBusy(fighter) ||
    melodyRestrictsCombat(fighter) ||
    battlePreparing(fighter) ||
    !biohazardBodyFree(fighter)
  )
}

/** A preparation checks a standing light attack without a move, cancel or resource cost. */
export function canPrepareLightAttack(fighter: ArcadeFighter): boolean {
  return (
    illumiBodyFree(fighter) &&
    attackBodyReady(fighter, 'light') &&
    canAct(fighter) &&
    fighter.attack === null
  )
}
