import type { Point } from './geography'
import { inCavePassage } from './relativeTerrain'
import { insideTrainingGallery } from './terrainModels'
import { visitRoomAt } from './worldBuildings'

export function islandShelter(point: Point) {
  return Boolean(visitRoomAt(point, false) || insideTrainingGallery(point) || inCavePassage(point))
}
