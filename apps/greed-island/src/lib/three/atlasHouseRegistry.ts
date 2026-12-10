import type { Group } from 'three'

export type AtlasHouse = {
  at: readonly [x: number, z: number]
  size: readonly [width: number, height: number, depth: number]
  wall: string
  roof: string
  yaw?: number
  floors?: number
  shell?: 'gable' | 'hip' | 'dome' | 'terrace'
  use?: 'home' | 'shop' | 'inn' | 'hall' | 'workshop'
  name?: string
  key?: string
  entryRise?: number
}

export function storeAtlasHouse(root: Group, house: AtlasHouse) {
  const houses = (root.userData.houses ??= []) as AtlasHouse[]
  houses.push(house)
  return true
}

export function atlasHouses(root: Group): readonly AtlasHouse[] {
  return root.userData.houses ?? []
}
