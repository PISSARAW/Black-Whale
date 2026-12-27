import { createEmptyWorld, type WorldState } from '@black-whale/canon-engine'
import { NenEngine } from '@black-whale/nen-engine'
import { abilityModules } from '../src/index.js'

export const engine = new NenEngine()
for (const m of abilityModules) engine.registerModule(m)
export const cursor = {
  eventId: 'scene',
  branchId: 'canon',
  ordinal: 3,
  chapterNumber: 417,
  localSequence: 0,
}

export function fixture(abilityId: string, actorId: string) {
  const world = createEmptyWorld(cursor)
  for (const id of [actorId, 'person', 'prince-kacho', 'prince-fugetsu', 'musse']) {
    world.entities[id] = {
      id,
      kind: 'CHARACTER',
      label: id,
      metadata: { mentalState: 'ACTIVE', affiliationIds: ['phantom-troupe'] },
    }
  }
  for (let i = 0; i < 8; i++) {
    const id = 'guest' + i
    world.entities[id] = { id, kind: 'CHARACTER', label: id }
  }
  world.entities.solid = {
    id: 'solid',
    kind: 'OBJECT',
    label: 'Puppet',
    metadata: { hasHead: true },
  }
  world.entities.room = { id: 'room', kind: 'LOCATION', label: 'Room', metadata: { sealed: true } }
  world.entities.other = { id: 'other', kind: 'LOCATION', label: 'Other' }
  for (const [id, owner] of Object.entries({
    own: actorId,
    body: 'person',
    k: 'prince-kacho',
    f: 'prince-fugetsu',
  })) {
    world.entities[id] = { id, kind: 'BODY', label: id, originalCharacterId: owner }
    world.bodyStates[id] = owner === 'prince-kacho' ? 'DEAD' : 'INJURED'
  }
  if (abilityId === 'hanzo-skill-4') {
    world.entities.mind = {
      id: 'mind',
      label: 'Hanzo',
      kind: 'CONSCIOUSNESS',
      originalCharacterId: actorId,
    }
    world.consciousnessByBody.own = 'mind'
  }
  world.abilitiesByOwner[actorId] = [abilityId]
  world.abilitiesByOwner.person = ['secret-window']
  if (abilityId === 'double-face') world.abilitiesByOwner[actorId].push('secret-window')
  if (abilityId === 'stealth-dolphin') world.abilitiesByOwner[actorId].push('little-eye')
  if (abilityId === 'rising-sun' || abilityId === 'stealth-dolphin') seedEffects(world, actorId)
  return world
}

function seedEffects(world: WorldState, actorId: string) {
  const shared = {
    source: { id: actorId, kind: 'CHARACTER' as const },
    targets: [],
    state: 'ACTIVE' as const,
    startedAt: cursor,
  }
  if (actorId !== 'kurapika') {
    world.effects.armour = {
      ...shared,
      id: 'armour',
      kind: 'AURA_MODIFIER',
      abilityId: 'pain-packer',
      attributes: { packedDamage: 4 },
    }
    return
  }
  world.effects.thumb = {
    ...shared,
    id: 'thumb',
    kind: 'ABILITY_GRANT',
    abilityId: 'steal-chain',
    attributes: { storedAbilityId: 'little-eye', victimId: 'musse' },
  }
  world.effects.scarlet = {
    ...shared,
    id: 'scarlet',
    kind: 'AURA_MODIFIER',
    abilityId: 'emperor-time',
    attributes: {},
  }
}
