import { gateCasing, gateLeaves, prisonGatePlacement } from './prisonGate'
import { BEYOND_CELL, BEYOND_WATCH } from './prisonView'
import type * as Three from 'three'
import { BanquetDetailBuilder } from './banquetDetailBuilder'
import { createAnimatedDoor, type AnimatedDoor } from './doorAnimator'
import { computeDoorPlacement } from './doorDetailSurface'
import { roomDoorStyle } from './doorRoomStyle'
import {
  dressPrinceApartmentDoorNumber,
  princeApartmentDoorNumber,
} from './princeApartmentDoorNumbers'
import type { RoomDetailOptions } from './TierView'
import type { Doorway } from '@black-whale/scene-kit/tour/types'

export interface DoorGroupWithAnimators extends Three.Group {
  animatedDoors?: AnimatedDoor[]
  frameDriven?: () => boolean
}

/** Resolves ship tier (1 to 5) from space ID or deck tier fallback. */
export function resolveTier(spaceId: string, tierIdFallback = 'tier-1'): 1 | 2 | 3 | 4 | 5 {
  const match = spaceId.match(/^tier-([1-5])/)
  if (match) return Number(match[1]) as 1 | 2 | 3 | 4 | 5
  const fallbackMatch = tierIdFallback.match(/^tier-([1-5])/)
  if (fallbackMatch) return Number(fallbackMatch[1]) as 1 | 2 | 3 | 4 | 5
  return 1
}

function bindSentinel(sentinel: Three.Object3D, group: DoorGroupWithAnimators): void {
  let lastTime = 0
  sentinel.onBeforeRender = (_renderer, _scene, camera) => {
    const now = performance.now()
    const dt = lastTime > 0 ? Math.min(0.1, (now - lastTime) / 1000) : 0.016
    lastTime = now
    if (group.frameDriven?.()) return
    const cam = camera as Three.Camera
    for (const door of group.animatedDoors ?? []) {
      door.update({ x: cam.position.x, z: cam.position.z, y: cam.position.y }, dt)
    }
  }
}

function doorModel(
  plan: RoomDetailOptions['plan'],
  door: Doorway,
  style: ReturnType<typeof roomDoorStyle>,
) {
  const opening = computeDoorPlacement(plan, door)
  const grille =
    (door.a === BEYOND_CELL && door.b === BEYOND_WATCH) ||
    (door.a === BEYOND_WATCH && door.b === BEYOND_CELL)
  const placement = grille ? prisonGatePlacement(plan, opening) : opening
  const model = grille ? { casing: gateCasing, leaves: gateLeaves } : style
  return { placement, model }
}

/** Builds faithful 3D doors for any room with static casings and dynamic leaves. */
export function buildDoorDetails(options: RoomDetailOptions): DoorGroupWithAnimators | null {
  const { THREE, plan, spaceId, reveal } = options
  if (reveal) return null

  // Collect doorways associated with this space
  const doors = plan.doorways.filter((door: Doorway) => door.a === spaceId)
  if (doors.length === 0) return null

  const tier = resolveTier(spaceId, plan.tier.id)
  const style = roomDoorStyle({ tierId: plan.tier.id, spaceId, tier })
  const casingBuilder = new BanquetDetailBuilder(THREE)
  const animatedDoors: AnimatedDoor[] = []

  for (const door of doors) {
    const { placement, model } = doorModel(plan, door, style)
    model.casing({ into: casingBuilder, door, placement })
    const leaves = model.leaves({ THREE, placement })
    const apartmentNumber = princeApartmentDoorNumber(door)
    if (apartmentNumber !== null && leaves[0]) {
      dressPrinceApartmentDoorNumber({
        THREE,
        leaf: leaves[0],
        placement,
        number: apartmentNumber,
      })
    }
    const animatedDoor = createAnimatedDoor({
      rooms: [door.a, door.b],
      center: [placement.center[0], placement.center[1]],
      floor: placement.floor,
      height: placement.height,
      leaves,
    })
    animatedDoors.push(animatedDoor)
  }

  const casingGroup = casingBuilder.finish(`doors-casing-${spaceId}`)
  const rootGroup: DoorGroupWithAnimators = new THREE.Group()
  rootGroup.name = `doors-${spaceId}`

  // Ensure batched casing mesh is first child for efficient rendering & test compatibility
  for (const child of casingGroup.children) {
    rootGroup.add(child)
  }

  // Add animated hinge groups
  for (const door of animatedDoors) {
    for (const leaf of door.leaves) {
      rootGroup.add(leaf.hingeGroup)
    }
  }

  // Bind proximity animation on the sentinel mesh
  const sentinel = rootGroup.children[0]
  if (sentinel) {
    bindSentinel(sentinel, rootGroup)
  }

  rootGroup.animatedDoors = animatedDoors
  return rootGroup
}
