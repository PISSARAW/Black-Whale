import blueprintJson from '../../../../data/ship/blueprint.json'
import { applyPrinceApartmentPlans } from './princeApartmentPlans'
import type { Blueprint, Space, Tier } from './types'

export const blueprint = applyPrinceApartmentPlans(blueprintJson as unknown as Blueprint)

/** The height of a space, falling back to its tier's default. */
export function ceilingOf(space: Space, tier: Tier): number {
  return space.ceiling ?? tier.ceiling
}

const spaces = new Map(blueprint.spaces.map((space) => [space.id, space]))

// Fight stages use the same authored ceiling without building the tour navigation graph.
export function spaceCeiling(spaceId: string): number | null {
  const space = spaces.get(spaceId)
  if (!space) return null
  const tier = blueprint.tiers.find(({ id }) => id === space.tierId)
  return tier ? ceilingOf(space, tier) : null
}
