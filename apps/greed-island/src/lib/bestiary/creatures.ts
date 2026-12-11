import type { Creature } from './creatureProfiles'
import { islandCreatureRecords } from './islandCreatureRecords'
import { summonedCreatureRecords } from './summonedCreatureRecords'

export * from './creatureProfiles'
export const creatures: Creature[] = [...islandCreatureRecords, ...summonedCreatureRecords]
