import { newGumSource } from './bungeeSource'
import { chrolloAbilityActive } from './chrolloAbilityActive'
import { equippedDolphin } from './dolphinBorrowing'
import { chainAbilityGroup } from './chainAbilityGroup'
import { voluntaryNenAvailable } from './nenAccess'
import type { ArcadeFighter } from './types'

export function textureSelectable(actor: ArcadeFighter): boolean {
  if (!voluntaryNenAvailable(actor)) return false
  if (newGumSource(actor).source !== 'dolphin')
    return (
      actor.id === 'hisoka' ||
      (actor.id === 'chrollo' && chrolloAbilityActive(actor, 'hisoka:downSpecial'))
    )
  const held = equippedDolphin(actor)
  return Boolean(
    held?.loaded &&
    !held.returned &&
    held.source === 'hisoka' &&
    chainAbilityGroup(held.moveId) === 'texture-surprise',
  )
}
