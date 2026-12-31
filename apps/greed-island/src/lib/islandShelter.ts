import type { Point } from '@black-whale/island-kit/geography'
import { inCavePassage } from '@black-whale/island-kit/relativeTerrain'
import { insideTrainingGallery } from './terrainModels'
import { visitRoomAt } from './worldBuildings'

export function islandShelter(point: Point) {
  return Boolean(visitRoomAt(point, false) || insideTrainingGallery(point) || inCavePassage(point))
}
