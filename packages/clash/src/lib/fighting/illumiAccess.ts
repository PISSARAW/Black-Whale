import { newGumSource, sameGumSource } from './bungeeSource'
import { voluntaryNenAvailable } from './nenAccess'
import { chrolloHasActivePage, chrolloPageForMove } from './chrolloBook'
import { chainAbilitySealed } from './chainOwnership'
import { hasIllumiNeedles } from './illumiEquipment'
import { illumiBodyFree, ILLUMI_IMPLANT } from './illumiState'
import type { ArcadeFighter } from './types'

export function illumiNenActive(fighter: ArcadeFighter): boolean {
  return voluntaryNenAvailable(fighter) && !chainAbilitySealed(fighter, ILLUMI_IMPLANT)
}

export function ownsIllumiNeedles(fighter: ArcadeFighter): boolean {
  if (fighter.id === 'illumi') return true
  if (fighter.id === 'chrollo') return chrolloHasActivePage(fighter, 'illumi')
  return fighter.kurapika?.held?.used === true && fighter.kurapika.held.source === 'illumi'
}

export function illumiMove(fighter: ArcadeFighter, moveId?: string): boolean {
  if (fighter.id === 'illumi') return true
  if (fighter.id === 'chrollo') return chrolloPageForMove(fighter, moveId) === 'illumi'
  return (
    fighter.kurapika?.held?.used === true &&
    fighter.kurapika.held.moveId === moveId &&
    fighter.kurapika.held.source === 'illumi'
  )
}

export function illumiAvailable(fighter: ArcadeFighter): boolean {
  return (
    illumiNenActive(fighter) &&
    ownsIllumiNeedles(fighter) &&
    !chainAbilitySealed(fighter, ILLUMI_IMPLANT) &&
    hasIllumiNeedles(fighter)
  )
}

/** Null leaves other Hatsu and physical moves to their own resource checks. */
export function illumiResources(fighter: ArcadeFighter, moveId?: string): boolean | null {
  if (!illumiMove(fighter, moveId)) return null
  const available =
    moveId === 'illumi:backSpecial' ? illumiDisguiseAvailable(fighter) : illumiAvailable(fighter)
  return illumiBodyFree(fighter) && available
}

export function illumiDisguiseAvailable(actor: ArcadeFighter): boolean {
  if (actor.needleFace?.reshaping) return false
  if (actor.illumiDisguisePins && !actor.illumi?.disguised) return false
  if (!illumiNenActive(actor) || !ownsIllumiNeedles(actor)) return false
  if (!faceApplicationScope(actor)) return false
  return actor.illumiDisguisePlan === 'unpinned-hisoka' || hasIllumiNeedles(actor)
}

function faceApplicationScope(actor: ArcadeFighter): boolean {
  const current = actor.illumi
  return (
    !current?.disguised ||
    !current.disguiseOrigin ||
    sameGumSource(current.disguiseOrigin, newGumSource(actor))
  )
}
