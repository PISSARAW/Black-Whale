import { abilityModules } from '../src/index.js'
import { cases } from './canonCases.js'
import { cursor, fixture } from './catalogueScene.js'
import type { AbilityContext } from '@black-whale/nen-engine'

export const variants = abilityModules.flatMap((module) => {
  const { id: abilityId, ownerId } = module.manifest
  const actorId = ownerId!
  const [, , , target, parameters] = cases.find((row) => row[0] === abilityId)!
  const worldState = fixture(abilityId, actorId)
  const targets = target ? [target] : []
  const targetRefs = targets.map((id) => worldState.entities[id]!)
  const context: AbilityContext = {
    actorId,
    abilityId,
    cursor,
    worldState,
    targets,
    targetRefs,
    parameters,
    eventId: 'entry',
  }
  const ids = new Set(
    [...module.getActionWheel(context), ...module.getAvailableInteractions(context)].map(
      (action) => action.id,
    ),
  )
  return [...ids].map((actionId) => ({ abilityId, actionId, context }))
})
