import type { MissionDefinition } from './types'

export function validateMission(definition: MissionDefinition, roomCount: number): void {
  if (definition.variants.length !== 3) throw new Error(`${definition.id}: expected three variants`)
  if (definition.duration <= 0) throw new Error(`${definition.id}: duration must be positive`)
  const objectiveIds = new Set(definition.objectives.map((objective) => objective.id))
  if (objectiveIds.size !== definition.objectives.length)
    throw new Error(`${definition.id}: duplicate objective`)
  if (new Set(definition.variants.map((variant) => variant.id)).size !== definition.variants.length)
    throw new Error(`${definition.id}: duplicate variant`)
  if (!definition.objectives.some((objective) => objective.kind === 'extract')) {
    throw new Error(`${definition.id}: missing extraction objective`)
  }
  validateRooms(definition, roomCount)
}

function validateRooms(definition: MissionDefinition, roomCount: number) {
  for (const variant of definition.variants) {
    const rooms = [
      variant.objectiveIndex,
      ...(variant.decoyIndex === undefined ? [] : [variant.decoyIndex]),
      ...(variant.witnessStarts ?? []),
    ]
    if (rooms.some((index) => !Number.isInteger(index) || index < 0 || index >= roomCount))
      throw new Error(`${definition.id}/${variant.id}: room outside arena`)
    if (variant.objectiveIndex === variant.decoyIndex)
      throw new Error(`${definition.id}/${variant.id}: objective and decoy share a room`)
  }
  for (const witness of definition.witnesses) {
    if (witness.spaceIndex < 0 || witness.spaceIndex >= roomCount) {
      throw new Error(`${definition.id}/${witness.id}: witness outside arena`)
    }
  }
}
