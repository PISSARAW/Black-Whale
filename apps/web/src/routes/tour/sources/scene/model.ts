import * as T from 'three'
import { ceilingOf, floorOf, type TierPlan } from '$lib/tour/blueprint'
import type { Space, Vec2, Structure } from '@black-whale/scene-kit/tour/types'
import { appearanceOf, authoredStructureColourOf } from '$lib/tour/roomAppearance'
import { buildBurialChamberDetails, BURIAL_SPACE } from '$lib/tour/burialChamberView'
import { finishDeckSteps } from '$lib/tour/deckBuildSteps'
import { plank, Solids } from '$lib/war/movements/scene/geometry'
import type { Entry, Library } from '../indexer'

const palette = { panel: 0x579f9e, plan: 0xb89c6b, map: 0x627eb3, inferred: 0x72597b }
export type Scope = { lib: Library; entry: Entry; overview: boolean }
export function geometry({ lib, entry, overview }: Scope) {
  const { ship, interiors } = lib
  const parent = entry.level.parentSpaceId
  const interior = interiors.get(entry.room.id)
  const plan = overview
    ? ship.plans.get(entry.deck.id)!
    : (interior ?? ship.plans.get(entry.level.id)!)
  const focus = overview && parent ? ship.spaces.get(parent)! : entry.room
  const wholePlan = overview || interior
  const spaces = wholePlan ? plan.spaces : [focus]
  const footprint = wholePlan ? plan.tier.hull : focus.footprint
  const rect = new T.Box2().setFromPoints(footprint.map(([x, z]) => new T.Vector2(x, z)))
  const mid = rect.getCenter(new T.Vector2())
  const span = rect.getSize(new T.Vector2())
  const floor = wholePlan ? plan.tier.elevation : floorOf(focus, plan.tier)
  const height = Math.min(
    ceilingOf(focus, plan.tier),
    Math.max(1.6, Math.min(span.x, span.y) * 0.65),
  )
  return { plan, focus, spaces, footprint, mid, span, floor, height, overview, interior }
}
export type Layout = ReturnType<typeof geometry>

function plate(points: readonly Vec2[], depth: number, color: number) {
  const shape = new T.Shape(points.map(([x, z]) => new T.Vector2(x, -z)))
  const geo = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false })
  geo.rotateX(-Math.PI / 2)
  const solid = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ color, roughness: 0.71, metalness: 0.18 }),
  )
  solid.receiveShadow = true
  return solid
}

function trim(points: readonly Vec2[], y: number, color: number) {
  const geo = new T.BufferGeometry().setFromPoints(points.map(([x, z]) => new T.Vector3(x, y, z)))
  return new T.LineLoop(geo, new T.LineBasicMaterial({ color }))
}

function base(root: T.Group, layout: Layout) {
  const { footprint, span, overview, floor } = layout
  const depth = Math.max(0.12, Math.max(span.x, span.y) * 0.04)
  const slab = plate(footprint, depth, overview ? 0x233d48 : 0x314454)
  slab.position.y = floor - depth - 0.018
  root.add(
    slab,
    trim(footprint, floor - 0.012, 0xf4cb86),
    trim(footprint, floor - depth * 0.8, 0x80999d),
  )
}
function bulkheads(root: T.Group, layout: Layout) {
  const { plan, spaces } = layout
  const ids = new Set(spaces.map((s) => s.id))
  const batch = new Solids()
  for (const w of plan.walls) {
    if (!ids.has(w.spaceId) || w.structureId || w.jambOf) continue
    const a = new T.Vector2(...w.start),
      b = new T.Vector2(...w.end)
    const space = spaces.find((s) => s.id === w.spaceId)!
    const h = ceilingOf(space, plan.tier)
    const y = floorOf(space, plan.tier)
    const span = plank(a, b)
    const color = space.id === BURIAL_SPACE ? 0x213644 : appearanceOf(space, plan.tier).wall
    span(batch, { depth: 0.115, height: h, y: y + h / 2, tint: color })
    for (const offset of [0.075, 0.21, h * 0.68])
      span(batch, { depth: 0.16, height: 0.054, y: y + offset, tint: 0xba955f })
  }
  const mesh = batch.build(new T.MeshStandardMaterial({ roughness: 0.7, metalness: 0.16 }))
  mesh.receiveShadow = true
  root.add(mesh)
}

function fixtures(root: T.Group, layout: Layout, plan: TierPlan) {
  const cubes = new Solids(),
    round = new Solids()
  for (const space of layout.spaces) {
    const palette = appearanceOf(space, plan.tier)
    const ground = floorOf(space, plan.tier)
    for (const s of plan.structures.filter((s) => s.spaceId === space.id)) {
      const [x, z] = s.at
      const [width, depth] = s.size
      const batch = s.sides ? round : cubes
      const rotation = (-s.rotation * Math.PI) / 180
      const pedestal = s.kind === 'table' ? 0.4 : 0.965
      const height = s.height
      const tint = authoredStructureColourOf(s, palette)
      batch.add({
        x,
        z,
        rotation,
        width: width * pedestal,
        depth: depth * pedestal,
        height: height * 0.94,
        y: ground + s.base + height * 0.47,
        tint,
      })
      batch.add({
        x,
        z,
        rotation,
        width,
        depth,
        height: height * 0.09,
        y: ground + s.base + height * 0.955,
        tint: new T.Color(tint).multiplyScalar(1.35).getHex(),
      })
    }
  }
  for (const mesh of [
    cubes.build(new T.MeshStandardMaterial()),
    round.build(new T.MeshStandardMaterial(), new T.CylinderGeometry(0.5, 0.5, 1, 18)),
  ]) {
    mesh.castShadow = mesh.receiveShadow = true
    root.add(mesh)
  }
}

function addDetail(root: T.Group, details: T.Group | null) {
  if (!details) return
  details.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.castShadow = !(o.material instanceof T.MeshBasicMaterial)
      o.receiveShadow = true
    }
  })
  root.add(details)
}

async function furnish(root: T.Group, layout: Layout) {
  const { plan, focus, spaces } = layout
  if (focus.id === BURIAL_SPACE) {
    addDetail(root, buildBurialChamberDetails({ THREE: T, plan, spaceId: focus.id, reveal: false }))
    return
  }
  const [{ roomDetails }, { deckSurfacePlan }] = await Promise.all([
    import('$lib/tour/TierView'),
    import('$lib/tour/deckSurfacePlan'),
  ])
  const surfaces = deckSurfacePlan(plan, false)
  fixtures(root, layout, surfaces)
  for (const space of spaces) {
    const details = finishDeckSteps(
      roomDetails({ THREE: T, plan, spaceId: space.id, reveal: false }),
    )
    addDetail(root, details)
  }
}

function deckHeight(id: string, layout: Layout) {
  return id === layout.focus.id ? 4.6 : 1.55
}

function deckDetails(root: T.Group, layout: Layout) {
  const { plan, floor, focus } = layout
  const walls = new Solids()
  for (const wall of plan.walls) {
    if (wall.structureId || wall.jambOf) continue
    const draw = plank(new T.Vector2(...wall.start), new T.Vector2(...wall.end))
    draw(walls, {
      y: floor + deckHeight(wall.spaceId, layout) + 0.47,
      height: 0.94,
      depth: 0.19,
      tint: wall.spaceId === focus.id ? 0xffe6a2 : 0xb4c9cc,
    })
  }
  const objects = new Solids()
  for (const s of plan.structures) {
    const h = Math.min(s.height, 1.9)
    objects.add({
      x: s.at[0],
      z: s.at[1],
      width: s.size[0],
      depth: s.size[1],
      height: h,
      rotation: (-s.rotation * Math.PI) / 180,
      y: floor + deckHeight(s.spaceId, layout) + h / 2,
      tint: s.spaceId === focus.id ? 0x855322 : 0x295160,
    })
  }
  root.add(walls.build(new T.MeshStandardMaterial()), objects.build(new T.MeshStandardMaterial()))
}

function spaceFloor(space: Space, layout: Layout) {
  const { overview, focus, plan, interior } = layout
  const h = overview ? deckHeight(space.id, layout) : 0.055
  const paint = appearanceOf(space, plan.tier)
  const color = overview
    ? space.id === focus.id
      ? 0xffbc52
      : palette[space.provenance]
    : paint.floor
  const s = plate(space.footprint, h, color)
  s.position.y = overview ? layout.floor : floorOf(space, plan.tier) - h
  if (overview || interior) s.userData.sourceId = space.id
  return s
}

function proxy(item: Structure, y: number) {
  const geo = item.sides ? new T.CylinderGeometry(0.5, 0.5, 1, 16) : new T.BoxGeometry()
  const obj = new T.Mesh(geo, new T.MeshBasicMaterial({ visible: false }))
  obj.scale.set(item.size[0], item.height, item.size[1])
  obj.position.set(item.at[0], y + item.base + item.height / 2, item.at[1])
  obj.rotation.y = (-item.rotation * Math.PI) / 180
  obj.userData.sourceId = item.id
  return obj
}

export function destroy(root: T.Object3D) {
  root.removeFromParent()
  root.traverse((m) => {
    if (m instanceof T.InstancedMesh) m.dispose()
    if (m instanceof T.Mesh || m instanceof T.Line || m instanceof T.Points) {
      m.geometry.dispose()
      for (const material of [m.material].flat()) {
        material.map?.dispose()
        material.dispose()
      }
    }
  })
}
function addFloors(root: T.Group, layout: Layout, picks: T.Mesh[]) {
  const { overview, focus, spaces } = layout
  for (const space of spaces) {
    const model = spaceFloor(space, layout)
    root.add(model)
    if (model.userData.sourceId) picks.push(model)
    if (overview || layout.interior)
      root.add(
        trim(
          space.footprint,
          model.position.y + (overview ? deckHeight(space.id, layout) : 0.055) + 0.012,
          space === focus ? 0xffedb5 : 0x93aeb1,
        ),
      )
  }
}
export async function buildModel(scope: Scope) {
  const root = new T.Group()
  const layout = geometry(scope)
  const { overview, spaces, plan, floor, mid } = layout
  const picks: T.Mesh[] = []
  root.position.set(-mid.x, -floor, -mid.y)
  base(root, layout)
  addFloors(root, layout, picks)
  if (overview) deckDetails(root, layout)
  else {
    bulkheads(root, layout)
    for (const s of plan.structures) {
      const room = spaces.find((x) => x.id === s.spaceId)
      if (!room) continue
      const handle = proxy(s, floorOf(room, plan.tier))
      root.add(handle)
      picks.push(handle)
    }
    try {
      await furnish(root, layout)
    } catch (error) {
      console.warn('Room detail unavailable', error)
      fixtures(root, layout, plan)
    }
  }
  return { root, layout, picks }
}
