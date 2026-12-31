import type * as Three from 'three'
import type { Ship, TierPlan } from './blueprint'
import type { TierMesh } from './mesh'
import { applySheen } from './sheen'
import { applySurfaceDetail } from './surfaceDetail'
import type { Space } from '@black-whale/scene-kit/tour/types'
/** The bake is weighed for the visit's tone mapping; unmapped, it has to come down. */
const EXPOSURE = 0.62
/** The glass carries the sky at its full value, which unmapped is plain white. */
const GLASS_EXPOSURE = 0.6
/**
 * What the modelled furniture is lit by. The room's own surfaces carry their
 * light in the bake; the dressing is Lambert and would be black without these.
 */
export const FILL_LIGHT = 2
/** The room alone, as a plan the visit's mesh builder accepts. */
export function roomPlan(ship: Ship, space: Space): TierPlan {
  const plan = ship.plans.get(space.tierId)
  if (!plan) throw new Error(`Fight stage tier ${space.tierId} has no plan`)
  return {
    ...plan,
    spaces: [space],
    doorways: plan.doorways.filter((door) => door.a === space.id || door.b === space.id),
    walls: plan.walls.filter((wall) => wall.spaceId === space.id),
    columns: new Map([[space.id, plan.columns.get(space.id) ?? []]]),
    structures: plan.structures.filter((structure) => structure.spaceId === space.id),
    blind: [],
  }
}

function attribute(THREE: typeof Three, values: Float32Array): Three.BufferAttribute {
  return new THREE.BufferAttribute(values, 3)
}

interface RoomParts {
  THREE: typeof Three
  mesh: TierMesh
  planes: Three.Plane[]
}

export function roomSurfaces(parts: RoomParts): { root: Three.Group; dispose: () => void } {
  const { THREE, mesh, planes } = parts
  const clipping = { clippingPlanes: planes, clipIntersection: true }
  const surface = new THREE.MeshLambertMaterial({
    vertexColors: true,
    side: THREE.FrontSide,
    ...clipping,
  })
  // Lambert receives the fill light below; divide it back out so enabling the
  // visit's material hooks does not brighten the baked room twofold.
  surface.color.setScalar(EXPOSURE / FILL_LIGHT)
  // The walk's two procedural surface layers: a world-scale steel grain and
  // the grazing sheen carried by the mesh. They add no invented image texture
  // or UVs, and keep the room's audited vertex colours underneath.
  applySurfaceDetail(surface)
  applySheen(surface)
  const lit = new THREE.MeshBasicMaterial({ vertexColors: true, ...clipping })
  const glass = new THREE.MeshBasicMaterial({ vertexColors: true, ...clipping })
  glass.color.setScalar(GLASS_EXPOSURE)
  const line = new THREE.LineBasicMaterial({
    color: 0xb89b5e,
    opacity: 0.28,
    transparent: true,
    ...clipping,
  })
  // The plating and the audited joints, in the visit's own two inks.
  const seam = new THREE.LineBasicMaterial({
    color: 0x6f6256,
    opacity: 0.22,
    transparent: true,
    ...clipping,
  })
  const joint = new THREE.LineBasicMaterial({
    color: 0xb8a58d,
    opacity: 0.5,
    transparent: true,
    ...clipping,
  })

  const walls = new THREE.BufferGeometry()
  walls.setAttribute('position', attribute(THREE, mesh.positions))
  walls.setAttribute('normal', attribute(THREE, mesh.normals))
  walls.setAttribute('color', attribute(THREE, mesh.colors))
  walls.setAttribute('aSheen', new THREE.BufferAttribute(mesh.sheens, 1))
  const fittings = new THREE.BufferGeometry()
  fittings.setAttribute('position', attribute(THREE, mesh.fittings))
  fittings.setAttribute('color', attribute(THREE, mesh.fittingColors))
  const panes = new THREE.BufferGeometry()
  panes.setAttribute('position', attribute(THREE, mesh.panes))
  panes.setAttribute('color', attribute(THREE, mesh.paneColors))
  const edges = new THREE.BufferGeometry()
  edges.setAttribute('position', attribute(THREE, mesh.edges))
  const seams = new THREE.BufferGeometry()
  seams.setAttribute('position', attribute(THREE, mesh.seams))
  const joints = new THREE.BufferGeometry()
  joints.setAttribute('position', attribute(THREE, mesh.patterns))

  const root = new THREE.Group()
  root.add(
    new THREE.Mesh(walls, surface),
    new THREE.Mesh(fittings, lit),
    new THREE.Mesh(panes, glass),
    new THREE.LineSegments(edges, line),
    new THREE.LineSegments(seams, seam),
    new THREE.LineSegments(joints, joint),
  )
  const owned = [
    walls,
    fittings,
    panes,
    edges,
    seams,
    joints,
    surface,
    lit,
    glass,
    line,
    seam,
    joint,
  ]
  return { root, dispose: () => owned.forEach((item) => item.dispose()) }
}
