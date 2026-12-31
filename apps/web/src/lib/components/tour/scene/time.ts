import type { TierPlan } from '$lib/tour/blueprint'
import { spaceAt } from '$lib/tour/blueprint'
import { stepsIn } from '$lib/tour/navigation'
import { WalkTemporalState } from '$lib/tour/walkPostEffects'
import { WalkingCamera } from '$lib/tour/walkingCamera'
import { RoomConditionCache } from '$lib/tour/roomCondition'
import { heardNeighbourOf } from '$lib/tour/roomSound'
import type { LaplacePose } from '$lib/tour/laplaceTimeline'
import { TourCameraFov } from '../TourCameraPlacement'
import type { Space, Vec2 } from '@black-whale/scene-kit/tour/types'
import type { SceneSession } from './session'

export function createWalkClock(
  session: Pick<SceneSession, 'host' | 'view' | 'visitor' | 'spaces' | 'actors'>,
) {
  const { host, view, visitor, spaces, actors } = session
  let previous = performance.now()

  /** Reused so the frame loop does not allocate a vector for the viewport. */
  const size = new host.THREE.Vector2()

  /**
   * How far the visitor has walked, in metres, ever.
   *
   * The gait and the footsteps are both counted off this rather than off the
   * clock, which is what keeps them on the ground: see `bobOf`.
   */
  let travelledOnFoot = 0
  let lastPace = 0
  /**
   * How fast the visitor is actually going, in metres per second.
   *
   * The walk carries a velocity now rather than writing a position: a body
   * has a mass, and leaning into a walk and putting a foot down to stop it
   * are the two cheapest things on the whole list that say so. Kept here with
   * the rest of the loop's own state, because it is a fact about this frame
   * and nothing in the markup reads it.
   */
  let velocity: Vec2 = [0, 0]

  const walkingCamera = new WalkingCamera()
  const cameraFov = new TourCameraFov(view.camera)

  /**
   * The air the current room wants, and the densities already measured.
   *
   * Measured once per room — the longest chord of a sixty-corner promenade
   * is not worth walking every frame.
   */

  const airOf: Record<string, number | undefined> = {}
  const roomConditions = new RoomConditionCache()
  const conditionFor = (space: Space, roomTier: TierPlan['tier']) =>
    roomConditions.get(space, roomTier, host.options.roomOccupancy[space.id] ?? 0)

  /** The room the door pair last delivered the visitor to. */
  let arrivedFrom: string | null = null
  /** The end of Fugetsu's tunnel the visitor was last delivered to. */
  let wormFrom: string | null = null
  let lastSpaceId: string | null = null
  let lastRoomAudioBasisKey: string | null = null

  /** How long since the fish last took something, in seconds. */

  /** A couple of seconds a mouthful: an aquarium, not a wood chipper. */
  const BITE_SECONDS = 2.4
  /** How long since the free bird last took a door, in seconds. */

  /** Long enough to be seen sitting in a room before it leaves it. */
  const FLIGHT_SECONDS = 6
  /** How long since the insect last took a door, in seconds. */

  /**
   * An insect covers ground faster than a bird holds still.
   *
   * Sayird's roach is what Kurapika reads a whole deck with — room by room,
   * quickly — where Secret Window's bird is a perch that happens to move.
   */
  const CRAWL_SECONDS = 4
  /** How long since a Guardian Spirit Beast last took a step, in seconds. */

  // Match the pace of other ambient events.
  const BEAST_SECONDS = 2.4
  /** The room whose coin the last pickup was made on, held until stepped away from. */

  /** How much of the current second of the bird's twenty has gone by. */

  /** The same throttle, for the ray that finds a card. */

  // TAA Tracking
  const temporal = new WalkTemporalState()

  const laplacePose = (eye: number): LaplacePose => ({
    tierId: visitor.currentTierId,
    position: visitor.pointer,
    yaw: visitor.yaw,
    pitch: visitor.pitch,
    ground: visitor.ground,
    eye,
    stride: travelledOnFoot,
    moving: Math.hypot(...velocity) > 0.08,
    seated: Boolean(host.options.seated),
  })

  function restoreLaplacePose(origin: LaplacePose) {
    visitor.casinoSpiral.reset()
    visitor.gangwayWalk = null
    host.hud.gangwayOccupied = false
    visitor.yaw = origin.yaw
    visitor.pitch = origin.pitch
    host.bindings.lookPitch = visitor.pitch
    if (visitor.currentTierId !== origin.tierId) {
      host.bindings.tierId = origin.tierId
      visitor.loadTier(origin.tierId, origin.position, origin.ground)
    }
    visitor.pointer = [...origin.position]
    visitor.ground = visitor.surfaces.reset(
      host.options.ship.plans.get(origin.tierId)!,
      visitor.pointer,
      origin.ground,
    )
    travelledOnFoot = origin.stride
    lastPace = stepsIn(travelledOnFoot)
    velocity = [0, 0]
    spaces.roomDust.reset()
    host.bindings.jumpTo = null
    host.bindings.jumpAt = null
    arrivedFrom = null
    wormFrom = null
    host.bindings.currentSpace = spaceAt(
      host.options.ship.plans.get(origin.tierId)!,
      visitor.pointer,
    )
    lastSpaceId = host.bindings.currentSpace?.id ?? null
    lastRoomAudioBasisKey = null
    view.camera.position.set(visitor.pointer[0], origin.eye, visitor.pointer[1])
    actors.laplaceFigures?.start(origin)
    visitor.report()
  }

  function stepLaplace(delta: number, wallSeconds: number) {
    if (!host.options.laplace) return
    const phase = host.options.laplace.phase
    view.laplaceRooms?.begin()
    const origin = host.options.laplace.advance(
      delta,
      laplacePose(view.camera.position.y),
      wallSeconds,
    )
    if (origin) {
      view.laplaceRooms?.restore()
      restoreLaplacePose(origin)
    }
    if (phase === 'replay' && host.options.laplace.phase === 'idle') view.laplaceRooms?.finish()
    host.options.laplace.applyEvents()
  }
  return {
    get previous() {
      return previous
    },
    set previous(value) {
      previous = value
    },
    size,
    get travelledOnFoot() {
      return travelledOnFoot
    },
    set travelledOnFoot(value) {
      travelledOnFoot = value
    },
    get lastPace() {
      return lastPace
    },
    set lastPace(value) {
      lastPace = value
    },
    get velocity() {
      return velocity
    },
    set velocity(value) {
      velocity = value
    },
    walkingCamera,
    cameraFov,
    fogTarget: 0.02,
    airOf,
    conditionFor,
    get arrivedFrom() {
      return arrivedFrom
    },
    set arrivedFrom(value) {
      arrivedFrom = value
    },
    get wormFrom() {
      return wormFrom
    },
    set wormFrom(value) {
      wormFrom = value
    },
    get lastSpaceId() {
      return lastSpaceId
    },
    set lastSpaceId(value) {
      lastSpaceId = value
    },
    get lastRoomAudioBasisKey() {
      return lastRoomAudioBasisKey
    },
    set lastRoomAudioBasisKey(value) {
      lastRoomAudioBasisKey = value
    },
    lastRoomNeighbour: null as ReturnType<typeof heardNeighbourOf>,
    sinceBite: 0,
    BITE_SECONDS,
    sinceFlight: 0,
    FLIGHT_SECONDS,
    sinceCrawl: 0,
    CRAWL_SECONDS,
    sinceBeast: 0,
    BEAST_SECONDS,
    takenCoin: null as string | null,
    sinceOwlSecond: 0,
    sincePolarity: 0,
    aimedId: null as string | null,
    aimedSolidId: null as string | null,
    sinceAim: 0,
    sincePick: 0,
    puppetId: null as string | null,
    puppeteer: null as {
      tierId: string
      at: Vec2
      yaw: number
      pitch: number
      ground: number
    } | null,
    temporal,
    laplacePose,
    stepLaplace,
  }
}
