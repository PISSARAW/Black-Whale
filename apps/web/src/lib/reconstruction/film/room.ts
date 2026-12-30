import * as T from 'three'
import { buildTierMesh } from '$lib/tour/mesh'
import { theShip, floorOf, ceilingOf } from '$lib/tour/blueprint'
import {
  pointInPolygon,
  interiorPoint,
  distanceToBoundary,
  structureFootprint,
} from '$lib/tour/geometry'
import type { Doorway, Space, Vec2 } from '$lib/tour/types'
import { lights, setMaterial } from './photography'

function geometry(positions: Float32Array, colors?: Float32Array) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(positions, 3))
  if (colors) g.setAttribute('color', new T.BufferAttribute(colors, 3))
  return g
}
function surface(positions: Float32Array, colors: Float32Array) {
  return new T.Mesh(
    geometry(positions, colors),
    new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
  )
}
function lines(positions: Float32Array, opacity: number) {
  return new T.LineSegments(
    geometry(positions),
    new T.LineBasicMaterial({ color: 0x151720, transparent: true, opacity, depthWrite: false }),
  )
}

// Close the openings where the adjacent room isn't part of this camera's set.
function doorLeaf(door: Doorway, floor: number, height: number) {
  const [x, z] = door.start
  const dx = door.end[0] - x,
    dz = door.end[1] - z
  const width = Math.hypot(dx, dz)
  const frame = new T.Group()
  frame.position.set(x + dx / 2, floor, z + dz / 2)
  frame.rotation.y = -Math.atan2(dz, dx)
  const profile = (size: number[], center: number[], color: number) => {
    const part = new T.Mesh(new T.BoxGeometry(...size), new T.MeshBasicMaterial({ color }))
    part.position.fromArray(center)
    frame.add(part)
  }
  const cap = Math.min(2.26, height - 0.1)
  profile([width, height, 0.055], [0, height / 2, 0], 0x292126)
  profile([width - 0.08, cap, 0.07], [0, cap / 2, 0], 0x61463a)
  profile([width - 0.16, cap - 0.16, 0.08], [0, cap / 2, 0], 0x3e3130)
  for (const s of [-1, 1]) {
    profile([0.026, cap, 0.115], [s * (width / 2 - 0.06), cap / 2, 0], 0xb39660)
    profile([0.11, 0.055, 0.16], [s * width * 0.36, 1.05, 0], 0xe9c183)
  }
  profile([width, 0.035, 0.115], [0, cap, 0], 0xc7a569)
  profile([0.013, cap, 0.087], [0, cap / 2, 0], 0x140e0f)
  return frame
}
export function buildRoom(room: Space) {
  const plan = theShip().plans.get(room.tierId)!
  const structures = plan.structures.filter((s) => s.spaceId === room.id)
  const mesh = buildTierMesh({
    ...plan,
    spaces: [room],
    structures,
    walls: plan.walls.filter((w) => w.spaceId === room.id),
    doorways: [],
  })
  const scene = new T.Scene()
  scene.background = new T.Color(0x302d2b)
  const center = interiorPoint(room.footprint)
  const floor = floorOf(room, plan.tier)
  const height = ceilingOf(room, plan.tier)
  const light = lights({ room, tier: plan.tier, center, floor, height })
  const walls = geometry(mesh.positions, mesh.colors)
  walls.setAttribute('normal', new T.BufferAttribute(mesh.normals, 3))
  const panes = surface(mesh.panes, mesh.paneColors)
  scene.add(
    new T.Mesh(walls, setMaterial(light)),
    surface(mesh.fittings, mesh.fittingColors),
    panes,
    lines(mesh.edges, 0.42),
    lines(mesh.patterns, 0.25),
    lines(mesh.seams, 0.24),
  )
  for (const d of plan.doorways)
    if (d.a === room.id || d.b === room.id) scene.add(doorLeaf(d, floor, height))
  const solids = structures.filter((s) => s.height > 0.32 && s.base < 2).map(structureFootprint)
  const pillars = plan.columns.get(room.id) ?? []
  function clear(p: Vec2) {
    return (
      pointInPolygon(p, room.footprint) &&
      distanceToBoundary(p, room.footprint) > 0.25 &&
      !pillars.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.56) &&
      !solids.some((s) => pointInPolygon(p, s) || distanceToBoundary(p, s) < 0.24)
    )
  }
  return { room, scene, light, panes, clear, center, floor, height }
}
export type SetPiece = ReturnType<typeof buildRoom>
