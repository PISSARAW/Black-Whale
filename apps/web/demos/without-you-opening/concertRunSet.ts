import * as THREE from 'three'
import { floorOf, theShip } from '../../src/lib/tour/blueprint'
import { EMPTY_WORLD } from '../../src/lib/tour/cast/worldPieces'
import { createDeckMaterials } from '../../src/lib/tour/deckMaterials'
import type { DoorGroupWithAnimators } from '../../src/lib/tour/doorView'
import { qualityProfile } from '../../src/lib/tour/quality'
import { TierView } from '../../src/lib/tour/TierView'
import { ease } from './cast'

const landing = 'tier-1-route-b-landing'
const passage = 'tier-1-royal-residential-corridor-aft'
const rooms = new Set([landing, passage])
const stairHead = -8.65
const going = 0.315
const rise = 0.172
const count = 10
const railX = 4.56

export function stairSurface(z: number) {
  return rise * THREE.MathUtils.clamp(Math.ceil((stairHead - z) / going), 0, count)
}

export function stairMotion(z: number) {
  return rise * THREE.MathUtils.clamp((stairHead - z) / going + 0.25, 0, count)
}

export function stairRail(z: number) {
  return new THREE.Vector3(railX, 0.93 + stairMotion(z), THREE.MathUtils.clamp(z, -11.82, -8.54))
}

export function concertRunSet(articulated = false) {
  const ship = theShip()
  const plan = ship.plans.get('tier-1')!
  const treads = plan.structures.filter(
    ({ spaceId, id }) => spaceId === landing && id.includes('-lifeboat-step-'),
  )
  const floor = floorOf(ship.spaces.get(landing)!, plan.tier)
  const view = new TierView(
    THREE,
    createDeckMaterials(THREE, qualityProfile({ tier: 'low', coarse: false })),
  )
  const moving = new Set(treads.slice(0, -1).map(({ id }) => id))
  const plans = new Map(ship.plans)
  if (articulated)
    plans.set(plan.tier.id, {
      ...plan,
      structures: plan.structures.filter(({ id }) => !moving.has(id)),
      walls: plan.walls.filter(({ structureId }) => !moving.has(structureId ?? '')),
    })
  const built = view.build({
    ship: articulated ? { ...ship, plans } : ship,
    world: EMPTY_WORLD,
    tierId: plan.tier.id,
    reveal: false,
    dustScale: 0,
  })
  for (const room of built.rooms) {
    const visible = rooms.has(room.spaceId)
    for (const part of [
      room.mesh,
      room.details,
      room.doors,
      room.fittings,
      room.patterns,
      room.panes,
    ]) {
      if (part) part.visible = visible
    }
    room.edges.visible = false
    room.seams.visible = false
    if (articulated && visible)
      room.mesh.traverse((part) => {
        if (part instanceof THREE.Mesh) part.receiveShadow = true
      })
    if (room.doors?.children[0]) room.doors.children[0].onBeforeRender = () => {}
  }
  const owner = built.rooms.find(({ spaceId }) => spaceId === passage)
  const door = (owner?.doors as DoorGroupWithAnimators | null)?.animatedDoors?.find(
    ({ center }) => Math.abs(center[0] - 109) < 0.05 && Math.abs(center[1]) < 0.1,
  )
  if (built.lampAir) built.lampAir.visible = false
  built.root.position.set(-109, -floor, 0)
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x251e24)
  const fill = new THREE.HemisphereLight(0xffebcd, 0x5c6070, articulated ? 0.62 : 1.18)
  for (const [x, z] of [
    [-3, 8],
    [-3, 2.8],
    [0.8, 0],
    [3.6, -3.7],
    [3.65, -8.45],
    [3.57, -11.14],
  ]) {
    const lamp = new THREE.PointLight(0xffe1b7, articulated ? 6.4 : 10, 11, 1.58)
    lamp.position.set(x!, 3.45, z!)
    scene.add(lamp)
  }
  scene.add(built.root, fill)
  return {
    scene,
    treads,
    openPassage(t: number) {
      const open = ease(7.05, 8.65, t)
      for (const leaf of door?.leaves ?? [])
        leaf.hingeGroup.rotation.y = leaf.baseRotationY + leaf.maxSwing * open
    },
  }
}
