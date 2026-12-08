import type { Object3D } from 'three'
import type { Ship } from './blueprint'
import { danceOffset, detachedOn, driftOffset, wanderOffset, type TourWorld } from './hatsu'
import type { Vec2 } from './types'

interface SceneSolid {
  mesh: Object3D
  edges: Object3D
  at: Vec2
}

interface DriftFrame {
  ship: Ship
  world: TourWorld
  tierId: string
  seconds: number
  carrier: Vec2
}

/** Moves a detached solid without rebuilding geometry baked at its original coordinates. */
export function driftTourSolids(
  solids: Record<string, SceneSolid | undefined>,
  { ship, world, tierId, seconds, carrier }: DriftFrame,
): void {
  const moving = world.body.passengers.length
    ? new Map(
        detachedOn(ship, world, { tierId, seconds, carrier }).map(({ structure }) => [
          structure.id,
          structure.at,
        ]),
      )
    : null
  for (const [id, solid] of Object.entries(solids)) {
    if (!solid) continue
    const hold = world.solids[id]
    const carried = moving?.get(id)
    const drift = carried
      ? [carried[0] - solid.at[0], carried[1] - solid.at[1]]
      : hold?.alive
        ? wanderOffset(id, seconds)
        : [0, 0]
    const hop = hold?.dancing ? danceOffset(id, seconds) : [0, 0, 0]
    const adrift = hold?.adrift ? driftOffset(id, seconds) : [0, 0, 0, 0]
    setSolidOffset(solid, { drift, hop, adrift })
  }
}

function setSolidOffset(
  { mesh, edges, at: [x, z] }: SceneSolid,
  {
    drift,
    hop,
    adrift,
  }: { drift: readonly number[]; hop: readonly number[]; adrift: readonly number[] },
) {
  const spin = adrift[3]
  const sin = Math.sin(spin)
  const cos = Math.cos(spin)
  // Rotate around the solid's centre instead of the ship's origin.
  const pivotX = x - (cos * x + sin * z)
  const pivotZ = z - (-sin * x + cos * z)
  mesh.rotation.y = spin
  mesh.position.set(
    drift[0] + hop[0] + adrift[0] + pivotX,
    hop[1] + adrift[1],
    drift[1] + hop[2] + adrift[2] + pivotZ,
  )
  edges.position.copy(mesh.position)
  edges.rotation.y = spin
}
