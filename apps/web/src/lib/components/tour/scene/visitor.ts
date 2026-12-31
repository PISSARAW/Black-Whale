import { entrySpace, spaceAt, spawnFacing, spawnPoint } from '$lib/tour/blueprint'
import { linkIsOpen, walkedPlan } from '$lib/tour/hatsu'
import { StairNavigator, type JumpArrival } from '$lib/tour/StairNavigator'
import { SurfaceWalker } from '$lib/tour/SurfaceWalker'
import { beginTierTransition, type TierTransition } from '$lib/tour/tierTransition'
import { EYE_HEIGHT } from '@black-whale/scene-kit/tour/sceneOptics'
import { reporter } from '$lib/tour/reporting'
import { enterDeck, listenFrom } from '$lib/audio/steps'
import { CasinoSpiralWalk } from '$lib/tour/casinoSpiralWalk'
import { buildCasinoSpiralView } from '$lib/tour/casinoSpiralView'
import { gangwayPaths, type GangwayWalk } from '$lib/tour/gangwayNavigation'
import type { Link, Vec2 } from '@black-whale/scene-kit/tour/types'
import type { SceneSession } from './session'

export function createVisitor(
  session: Pick<SceneSession, 'host' | 'view' | 'levels' | 'archery' | 'spaces'>,
) {
  const { host, view, levels } = session
  const GRIMMEL_SETTLE_SECONDS = 1.15
  const GRIMMEL_FALL_SECONDS = 0.62
  let grimmelShot: { targetId: string; tierId: string; age: number } | null = null
  let grimmelSettle = 0

  let pointer: Vec2 = [0, 0]
  /** The floor the visitor is standing on, eased between rooms at a step. */
  let ground = 0
  const surfaces = new SurfaceWalker()
  const stairs = new StairNavigator(host.options.ship)
  const casinoSpiral = new CasinoSpiralWalk(host.options.ship)
  const spiralView = buildCasinoSpiralView(host.THREE, casinoSpiral.path)
  if (spiralView) view.scene.add(spiralView.root)
  let yaw = 0
  let pitch = 0
  // A manga plan can lift the camera out of the visitor's body. It remains
  // stable until the visitor walks or another jump restores eye level.
  let authoredEyeHeight: number | null = null
  let authoredCameraDistance = 0
  let authoredVisibleSpaceIds: Set<string> | null = null
  let currentTierId = ''
  let tierTransition: TierTransition | null = null
  const boardingPaths = gangwayPaths(host.options.ship)
  let gangwayWalk: GangwayWalk | null = null

  /** How rarely the loop tells the page and the ear; see `$lib/tour/reporting`. */
  const worth = reporter()

  /** Mirrors the visitor out at once, for a step the thresholds would miss. */
  function report() {
    worth.seen(pointer, yaw, pitch)
    // A jump also resets the step threshold. Publish the new room and
    // position now, even when the visitor never takes another step.
    const plan = host.options.ship.plans.get(currentTierId)
    listenFrom({ at: pointer, heading: yaw, pitch, space: plan ? spaceAt(plan, pointer) : null })
    host.bindings.position = pointer
    host.bindings.heading = yaw
  }

  // Keys held down. A plain record on purpose: the render loop reads it
  // sixty times a second and nothing in the markup depends on it, so it
  // must stay outside Svelte's reactivity rather than drive it.

  const pressed: Record<string, boolean> = {}

  function tierPlan(id: string) {
    const { ship } = host.options
    if (id && ship.plans.has(id)) return ship.plans.get(id)
    const first = ship.tiers.find((tier) => ship.plans.has(tier.id))
    if (!first) {
      console.warn('Aucun tier valide trouvé dans le blueprint.')
      return
    }
    return ship.plans.get(first.id)
  }
  function loadTier(requested: string, at?: Vec2, surfaceHeight?: number) {
    const plan = tierPlan(requested)
    if (!plan) return
    const nextTierId = plan.tier.id
    if (requested !== nextTierId) host.bindings.tierId = nextTierId

    const previousElevation = currentTierId
      ? host.options.ship.plans.get(currentTierId)?.tier.elevation
      : undefined
    if (previousElevation !== undefined) {
      tierTransition = beginTierTransition(previousElevation, plan.tier.elevation)
    }

    // The deck the eye is watching stays in the scene whether or not the
    // visitor is still standing on it: that is the whole of the remote feed.
    if (levels.visible && !levels.heldElsewhere(levels.visible))
      view.scene.remove(levels.visible.root)
    // Off the screen and out of the way, so a variant it was holding open
    // can be freed the moment a new one takes its place.
    levels.visible = null

    const { built, key } = levels.buildDeck(nextTierId)
    view.scene.add(built.root)
    levels.visible = built
    levels.activeKey = key
    levels.activePlan = walkedPlan(host.options.ship, host.options.world, nextTierId)

    currentTierId = nextTierId
    const entry = entrySpace(plan)
    pointer = at ?? spawnPoint(entry, plan.structures)
    if (!at) {
      yaw = spawnFacing(entry, pointer)
      pitch = 0
    }
    ground = surfaces.reset(plan, pointer, surfaceHeight)
    view.camera.position.set(pointer[0], ground + EYE_HEIGHT, pointer[1])
    report()
    // How much of the machinery reaches this elevation. An interior carries
    // the elevation of the deck it is inside, so walking into a prince's
    // bathroom does not change what the hull sounds like — taking the stairs
    // down to the hold does, over a couple of seconds.
    enterDeck(plan.tier.elevation)
  }

  function stopTravelling() {
    host.walk?.cancel()
    if (grimmelShot || grimmelSettle > 0) session.archery.cancelGrimmel()
    grimmelSettle = 0
    casinoSpiral.reset()
    gangwayWalk = null
    host.hud.gangwayOccupied = false
  }
  function setCamera(arrival: JumpArrival) {
    pitch = arrival.looking ?? 0
    authoredEyeHeight = arrival.eyeHeight ?? null
    authoredCameraDistance = arrival.cameraDistance ?? 0
    authoredVisibleSpaceIds = arrival.visibleSpaceIds ? new Set(arrival.visibleSpaceIds) : null
    session.spaces.shownKey = ''
    host.bindings.lookPitch = pitch
  }
  /**
   * Moves the visitor to a named space, changing deck if it is elsewhere.
   *
   * `landing` is for the one arrival that is not the room's own door: a
   * tunnel puts you where its far mouth stands, not where the stairs would.
   */
  function goTo(spaceId: string, arrival: JumpArrival = {}) {
    stopTravelling()
    const space = host.options.ship.spaces.get(spaceId)
    if (!space) return
    const at =
      arrival.at ?? spawnPoint(space, host.options.ship.plans.get(space.tierId)?.structures ?? [])
    yaw = arrival.facing ?? spawnFacing(space, at)
    setCamera(arrival)
    if (space.tierId !== currentTierId) loadTier(space.tierId, at, arrival.surfaceHeight)
    else {
      pointer = at
      const plan = host.options.ship.plans.get(currentTierId)!
      ground = surfaces.reset(plan, pointer, arrival.surfaceHeight)
      view.camera.position.set(at[0], ground + (authoredEyeHeight ?? EYE_HEIGHT), at[1])
      report()
    }
    host.bindings.tierId = space.tierId
  }

  const crossStair = (to: string, arrival?: JumpArrival, ride?: { link: Link; to: string }) => {
    const origin = currentTierId
    const from = spaceAt(host.options.ship.plans.get(origin)!, pointer)?.id ?? ''
    const start = pointer
    const inVision = host.options.laplace?.phase === 'vision'
    const land = () => {
      if (ride) host.passage.arrive()
      goTo(to, arrival)
      stairs.arrived(from, to)
    }
    const arrive = () => (host.walk ? host.walk.go(land, host.reducedMotion) : land())
    const valid = () =>
      (!ride || host.passage.pending(ride)) &&
      (host.options.laplace?.phase === 'vision') === inVision &&
      currentTierId === origin &&
      linkIsOpen(host.options.world, from) &&
      Math.hypot(pointer[0] - start[0], pointer[1] - start[1]) < 6
    if (!levels.prepareLandings.cross({ from, to, arrive, valid })) arrive()
  }

  loadTier(host.bindings.tierId)
  return {
    GRIMMEL_SETTLE_SECONDS,
    GRIMMEL_FALL_SECONDS,
    get grimmelShot() {
      return grimmelShot
    },
    set grimmelShot(value) {
      grimmelShot = value
    },
    get grimmelSettle() {
      return grimmelSettle
    },
    set grimmelSettle(value) {
      grimmelSettle = value
    },
    get pointer() {
      return pointer
    },
    set pointer(value) {
      pointer = value
    },
    get ground() {
      return ground
    },
    set ground(value) {
      ground = value
    },
    surfaces,
    stairs,
    casinoSpiral,
    spiralView,
    get yaw() {
      return yaw
    },
    set yaw(value) {
      yaw = value
    },
    get pitch() {
      return pitch
    },
    set pitch(value) {
      pitch = value
    },
    get authoredEyeHeight() {
      return authoredEyeHeight
    },
    set authoredEyeHeight(value) {
      authoredEyeHeight = value
    },
    get authoredCameraDistance() {
      return authoredCameraDistance
    },
    set authoredCameraDistance(value) {
      authoredCameraDistance = value
    },
    get authoredVisibleSpaceIds() {
      return authoredVisibleSpaceIds
    },
    set authoredVisibleSpaceIds(value) {
      authoredVisibleSpaceIds = value
    },
    get currentTierId() {
      return currentTierId
    },
    get tierTransition() {
      return tierTransition
    },
    set tierTransition(value) {
      tierTransition = value
    },
    boardingPaths,
    get gangwayWalk() {
      return gangwayWalk
    },
    set gangwayWalk(value) {
      gangwayWalk = value
    },
    worth,
    report,
    photographing: false,
    pressed,
    loadTier,
    goTo,
    crossStair,
  }
}
