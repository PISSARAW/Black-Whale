import type * as Three from 'three'
import { floorOf, theShip } from '../tour/blueprint'
import { fogDensityOf } from '@black-whale/scene-kit/tour/atmosphere'
import { buildTierMesh } from '../tour/mesh'
import { roomPlan, roomSurfaces, FILL_LIGHT } from '../tour/roomSurfaces'
export { roomPlan } from '../tour/roomSurfaces'
import { floorSheen, roomDust, type StageEffect } from './stageAtmosphere'
import type { FightScenery, SceneryKit } from '@black-whale/clash/stageKit'
import type { StageBackgroundContext } from './stageBackgroundTypes'
import type { FightLane } from './stageLane'
import { cachedRoomFightLane } from './stageRoomLane'
import { roomCutDepth } from './stageRoomCut'
import { buildRoomDetails, detailedSurfacePlan, disposeRoomDetails } from './stageRoomDetails'
import { pruneStaticRoomCut } from './stageStaticCut'

/**
 * Anything standing nearer the camera than this is cut away above the floor.
 *
 * A duel is watched from inside the room, and the room was furnished to be
 * walked through, not filmed: without the cut the nearest table is what the
 * camera sees. It is the open fourth wall of a stage set.
 */
/**
 * Low enough that what is left of a cut solid is thinner than a pixel: at two
 * centimetres every chair in front of the lane left its outline on the floor.
 */
const CUT_HEIGHT = 0.004
/** How much of the mirrored room the floor gives back. */
const FLOOR_SHEEN = 0.16
const KEY_LIGHT = 1.3

/**
 * Turns the room so the lane lies on the scene's `x` axis at `z = 0`, floor at
 * `y = 0`, backdrop towards `-z`.
 */
export function placeOnLane(root: Three.Object3D, lane: FightLane, floorY: number): void {
  const angle = Math.atan2(lane.direction[1], lane.direction[0])
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
  const [x, z] = lane.centre
  root.rotation.y = angle
  root.position.set(-(x * cos + z * sin), -floorY, -(-x * sin + z * cos))
}

/** A room of the visit, raised from the blueprint and turned to face the camera. */
export async function buildShipRoomScenery(
  kit: SceneryKit,
  spaceId: string,
  context: StageBackgroundContext = {},
): Promise<FightScenery> {
  const { THREE } = kit
  const ship = theShip()
  const space = ship.spaces.get(spaceId)
  if (!space) throw new Error(`Fight stage ${spaceId} is not in the blueprint`)
  const plan = roomPlan(ship, space)
  const planes = [
    new THREE.Plane(new THREE.Vector3(0, 0, -1), roomCutDepth(spaceId)),
    new THREE.Plane(new THREE.Vector3(0, -1, 0), CUT_HEIGHT),
  ]
  const deck = ship.plans.get(space.tierId) ?? plan
  const details = buildRoomDetails({ THREE, plan: deck, spaceId, planes })
  let lane: FightLane
  try {
    lane = cachedRoomFightLane({ THREE, space, plan, details })
  } catch (error) {
    disposeRoomDetails(details)
    throw error
  }
  const room = roomSurfaces({ THREE, mesh: buildTierMesh(detailedSurfacePlan(plan)), planes })
  room.root.add(details)
  placeOnLane(room.root, lane, floorOf(space, plan.tier))
  pruneStaticRoomCut(THREE, room.root)
  room.root.traverse((node) => {
    node.matrixAutoUpdate = false
  })

  // The lights stay outside the turned room, so the key always falls from the
  // audience's side whichever way the lane happens to run.
  const root = new THREE.Group()
  const key = new THREE.DirectionalLight(0xfff1d8, KEY_LIGHT)
  key.position.set(-4, 9, 8)
  root.add(room.root, new THREE.AmbientLight(0xffffff, FILL_LIGHT), key)

  // The air and the floor: motes inside the turned room, sheen along the lane.
  const dust = roomDust({ THREE, space, tier: plan.tier })
  if (dust) room.root.add(dust.object)
  const effects: StageEffect[] = dust ? [dust] : []
  const sheen = await floorSheen(THREE, FLOOR_SHEEN, () => {
    const phase = context.fight?.().parallelFuture?.phase
    return phase !== 'vision' && phase !== 'diverging'
  })
  root.add(sheen.object)
  effects.push(sheen)
  return {
    root,
    // The same density function as the visit, rather than a generic depth ramp.
    fog: { kind: 'exp2', colour: 0x0b0e12, density: fogDensityOf(space) },
    cameraFar: 90,
    clipped: true,
    bloom: true,
    framing:
      spaceId === 'tier-5-hull-suspension-bay' ? { minimumDistance: 14, lookY: 3 } : undefined,
    update: (seconds) => effects.forEach((effect) => effect.update(seconds)),
    dispose: () => {
      effects.forEach((effect) => effect.dispose())
      disposeRoomDetails(details)
      room.dispose()
    },
  }
}
