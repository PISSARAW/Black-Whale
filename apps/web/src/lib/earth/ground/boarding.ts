import { MANGA_VIEWS } from '../../tour/mangaViews'
import { spawnPoint, spawnFacing } from '../../tour/blueprint'
import type { Space, Structure } from '@black-whale/scene-kit/tour/types'
import type { Original } from './originals'
import type { Point } from './metres'

// The tour places the eye at an interior point. Give the walking camera a
// little more clearance when that point is flush with a wall or a chair.
export function boarding(
  space: Space,
  structures: Structure[],
  accepts: Original['accepts'],
): Original['at'] {
  const view = MANGA_VIEWS.find(
    (v) =>
      v.spaceId === space.id && (v.eyeHeight ?? 1.65) < 2 && accepts({ x: v.at[0], z: v.at[1] }),
  )
  if (view) return [view.at[0], view.at[1], view.heading + Math.PI]
  const [x, z] = spawnPoint(space, structures)
  const facing = spawnFacing(space, [x, z]) + Math.PI
  function pose(p: Point): Original['at'] | undefined {
    if (!accepts(p)) return
    for (let i = 0; i < 8; i++) {
      const yaw = facing + (i * Math.PI) / 4
      if (accepts({ x: p.x + 0.35 * Math.sin(yaw), z: p.z + 0.35 * Math.cos(yaw) }))
        return [p.x, p.z, yaw]
    }
  }
  for (let r = 0; r <= 10; r += 0.4) {
    const steps = Math.max(1, Math.ceil(10 * r))
    for (let j = 0; j < steps; j++) {
      const a = (2 * Math.PI * j) / steps
      const candidate = pose({ x: x + r * Math.sin(a), z: z + r * Math.cos(a) })
      if (candidate) return candidate
    }
  }
  return [x, z, facing]
}
