import { expect } from 'vitest'
import { createEmptyWorld, InMemoryBranchEngine, type WorldState } from '@black-whale/canon-engine'
import { NenEngine } from '@black-whale/nen-engine'
import { abilityModules } from '../src/index.js'

const engine = new NenEngine()
for (const ability of abilityModules) engine.registerModule(ability)
export const cursor = {
  eventId: 'start',
  branchId: 'scene',
  ordinal: 0,
  chapterNumber: 420,
  localSequence: 0,
}
export const people = Array.from({ length: 10 }, (_, i) => 'guest' + i)
export function scenario(abilityId: string, seed?: (w: WorldState) => void) {
  const actorId = abilityModules.find((a) => a.manifest.id === abilityId)!.manifest.ownerId!
  let world = createEmptyWorld(cursor)
  for (const id of [actorId, ...people])
    world.entities[id] = { id, kind: 'CHARACTER', label: id, metadata: { mentalState: 'ACTIVE' } }
  world.entities.body = { id: 'body', kind: 'BODY', label: 'Body', originalCharacterId: 'guest1' }
  world.bodyStates.body = 'ALIVE'
  world.entities.room = { id: 'room', kind: 'LOCATION', label: 'Room' }
  world.abilitiesByOwner[actorId] = [abilityId]
  seed?.(world)
  const branches = new InMemoryBranchEngine()
  branches.createBranch({
    id: 'scene',
    name: 'scene',
    baseState: world,
    rulePolicy: 'STRICT_CANON',
  })
  let n = 0
  async function cast(
    actionId: string,
    parameters: Record<string, unknown> = {},
    targets: string[] = [],
  ) {
    const result = await engine.execute({
      abilityId,
      actorId,
      actionId,
      parameters,
      targets,
      targetRefs: targets.map((id) => world.entities[id]!),
      worldState: world,
      cursor: world.cursor,
      eventId: 'cast' + ++n,
    })
    if (result.allowed) world = branches.append('scene', result.events ?? []).state
    else expect(result.events ?? []).toHaveLength(0)
    return result.allowed
  }
  return {
    cast,
    world: () => world,
    active: () =>
      Object.values(world.effects).find((e) => e.abilityId === abilityId && e.state !== 'ENDED')!,
  }
}
