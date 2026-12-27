import type { WorldState } from '@black-whale/canon-engine'
import type { OrderWorld } from './playerOrders'

type Sightings = Pick<
  OrderWorld,
  'state' | 'intel' | 'unitConditions' | 'allowedCharacters' | 'factions'
>

function identity(state: WorldState, id: string) {
  const entity = state.entities[id]
  if (entity?.kind === 'CHARACTER') return id
  if (entity?.kind !== 'BODY') return
  if (!Object.hasOwn(state.consciousnessByBody, id)) return entity.originalCharacterId
  const mind = state.consciousnessByBody[id]
  return mind ? state.entities[mind]?.originalCharacterId : undefined
}

function hostile(world: Sightings, id: string) {
  const actor = identity(world.state, id)
  if (!actor || world.allowedCharacters.has(actor) || world.allowedCharacters.has(id)) return
  if (world.unitConditions[id] === 'ELIMINATED' || world.unitConditions[actor] === 'ELIMINATED')
    return
  return actor
}
function knowsAbility(state: WorldState, actor: string, body: string) {
  if (state.abilitiesByOwner[actor]?.length) return true
  if (state.entities[body]?.originalCharacterId !== actor) return false
  return !!state.abilitiesByOwner[body]?.length
}

export function confirmedHatsuTargets(world: Sightings, locationId: string) {
  const spiders = new Set(
    world.factions.find((f) => f.id === 'phantom-troupe')?.members.map((m) => m.character.id),
  )
  const targets = new Set<string>()
  let targetUsesNen = false
  let targetHasSpider = false
  for (const sighting of Object.values(world.intel)) {
    if (sighting.locationId !== locationId || sighting.certainty !== 'CONFIRMED') continue
    const actor = hostile(world, sighting.entityId)
    if (!actor) continue
    targets.add(actor)
    targetHasSpider ||= spiders.has(actor)
    targetUsesNen ||= knowsAbility(world.state, actor, sighting.entityId)
  }
  return { targetUsesNen, targetHasSpider, confirmedHostilesAtTarget: targets.size }
}
