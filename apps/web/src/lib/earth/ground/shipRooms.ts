import * as THREE from 'three'
import { floorOf, theShip, ceilingOf, type TierPlan } from '../../tour/blueprint'
import {
  blocksTheFloor,
  closestPointOnSegment,
  distanceToBoundary,
  pointInPolygon,
  structureFootprint,
} from '../../tour/geometry'
import { buildTierMesh } from '../../tour/mesh'
import { roomPlan, roomSurfaces } from '../../tour/roomSurfaces'
import { SCREENING_ROOM_SPACE } from '../../tour/screeningRoomView'
import { PRINCES_GATE_SPACE } from '../../tour/princesQuartersView'
import { DEPARTURE_FESTIVAL } from '../../tour/departureFestivalView'
import { finishDeckSteps } from '../../tour/deckBuildSteps'
import { roomDetails } from '../../tour/TierView'
import { deckSurfacePlan } from '../../tour/deckSurfacePlan'
import { finishRoomDetails } from '../../tour/roomFinish'
import { boarding } from './boarding'
import { buildDoorDetails } from '../../tour/doorView'
import { disposeBanquetDetails } from '../../tour/banquetDetailBuilder'
import type { Point } from './metres'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { smooth } from '../urban/approach'

function walkable(plan: TierPlan) {
  const blocks = plan.structures.filter(blocksTheFloor).map(structureFootprint)
  return ({ x, z }: Point) => {
    const at: Vec2 = [x, z]
    if (!plan.spaces.some((s) => pointInPolygon(at, s.footprint))) return false
    if (
      plan.walls.some((w) => {
        const [a, b] = closestPointOnSegment(at, w.start, w.end)
        return Math.hypot(x - a, z - b) < 0.22
      })
    )
      return false
    return !blocks.some((b) => pointInPolygon(at, b) || distanceToBoundary(at, b) < 0.22)
  }
}
function decorate(plan: TierPlan, spaceId: string) {
  const opts = { THREE, plan, spaceId, reveal: false }
  const root = new THREE.Group()
  const details = finishDeckSteps(roomDetails(opts))
  if (details) {
    finishRoomDetails(details, opts)
    root.add(details)
  }
  const doors = buildDoorDetails(opts)
  if (doors) {
    doors.frameDriven = () => true
    root.add(doors)
  }
  return { root, doors: doors?.animatedDoors ?? [] }
}
export function roomAt(scene: THREE.Scene | THREE.Group, id: number, selected = '') {
  const spaceId =
    selected ||
    (id === 114 ? DEPARTURE_FESTIVAL : id === 116 ? PRINCES_GATE_SPACE : SCREENING_ROOM_SPACE)
  const ship = theShip()
  const space = ship.spaces.get(spaceId)!
  const plan = ship.plans.get(space.tierId)!
  const floor = floorOf(space, plan.tier)
  const ceiling = ceilingOf(space, plan.tier)
  const root = new THREE.Group()
  root.position.y = -floor
  const detail = decorate(plan, spaceId)
  const local = roomPlan(ship, space)
  const visual = deckSurfacePlan(local, false)
  const surfaces = roomSurfaces({ THREE, mesh: buildTierMesh(visual), planes: [] })
  root.add(detail.root, surfaces.root)
  scene.add(root)
  const cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), ceiling)
  if (id !== 114) clipAbove(root, cut)
  const accepts = walkable(local)
  return {
    at: boarding(space, local.structures, accepts),
    root,
    space,
    source: 'tour/' + spaceId,
    floor,
    accepts,
    update(height: number, eye?: Point) {
      if (eye) for (const door of detail.doors) door.update(eye, 0.04)
      cut.constant = ceiling + 0.5 - 1.6 * smooth(ceiling - 1.5, ceiling - 0.2, height)
    },
    dispose() {
      root.removeFromParent()
      surfaces.dispose()
      disposeBanquetDetails(detail.root)
    },
  }
}

export function clipAbove(root: THREE.Object3D, plane: THREE.Plane) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    if (!mesh.material) return
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material])
      material.clippingPlanes = [plane]
  })
}
