import { centroid, pointInPolygon } from '../geometry'
import type { Space, Vec2 } from '@black-whale/scene-kit/tour/types'

/** A clear spot in a room to set something down, near where the visitor is. */
export function spawnPointNear(room: Space, at: Vec2): Vec2 {
  return pointInPolygon(at, room.footprint) ? at : centroid(room)
}
