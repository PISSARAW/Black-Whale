import type { WorldState } from '@black-whale/canon-engine'
import type { AbilityContext, AbilityConditionResult } from './engine.js'

/** Catalogue ownership seeds an unmodelled branch. It cannot undo a transfer. */
export function heldByAnother(world: WorldState, owner: string, id: string) {
  return Object.values(world.effects).some((effect) => {
    if (effect.state === 'ENDED' || effect.kind !== 'ABILITY_GRANT') return false
    const { storedAbilityId, creatorId, victimId } = effect.attributes
    return storedAbilityId === id && (victimId === owner || creatorId === owner)
  })
}

function theftRefusal(id: string, label: string): AbilityConditionResult {
  return { id, label, status: 'UNMET' }
}

export function theftCondition(context: AbilityContext): AbilityConditionResult | undefined {
  if (!context.worldState) return
  if (!isTheft(context)) return
  const victim = context.targets[0]
  const id = context.parameters?.targetAbilityId
  if (!victim || typeof id !== 'string') return // the module reports the missing fields
  if (!validVictim(context, victim))
    return theftRefusal('victim', 'Une seule victime distincte du voleur est requise')
  if (!context.worldState.abilitiesByOwner[victim]?.includes(id))
    return theftRefusal('ownership', 'La cible ne possède pas cette capacité')
  if (chainOccupied(context, context.worldState))
    return theftRefusal('occupied', 'Steal Chain détient déjà une capacité')
}

function thumbOccupied(world: WorldState, actorId: string) {
  return Object.values(world.effects).some(
    (effect) =>
      effect.abilityId === 'steal-chain' &&
      effect.source.id === actorId &&
      effect.kind === 'ABILITY_GRANT' &&
      effect.state !== 'ENDED' &&
      !!effect.attributes.storedAbilityId,
  )
}

function isTheft(context: AbilityContext) {
  const chain = context.abilityId === 'steal-chain'
  if (context.actionId === 'steal') return chain || context.abilityId === 'skill-hunter'
  return chain && (context.actionId === undefined || context.actionId === 'activate')
}
function validVictim(context: AbilityContext, victim: string) {
  const owner = context.parameters?.victimId ?? victim
  return owner === victim && victim !== context.actorId && context.targets.length === 1
}

function chainOccupied(context: AbilityContext, world: WorldState) {
  return context.abilityId === 'steal-chain' && thumbOccupied(world, context.actorId)
}
