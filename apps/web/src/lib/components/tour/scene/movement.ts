import { sceneWalk } from '../sceneDrive'
import type { TierPlan } from '$lib/tour/blueprint'
import { spaceAt } from '$lib/tour/blueprint'
import { linkIsOpen, paceOf, solidWalls, walksThroughWalls } from '$lib/tour/hatsu'
import { SPRINT_SPEED, WALK_SPEED, walkStep } from '$lib/tour/navigation'
import { applyTourSolidChange } from '$lib/tour/laplaceWorldPatch'
import { thirdPersonHeading } from '../TourCameraPlacement'
import { blackVoiceMotion } from '$lib/tour/blackVoice'
import { enterGangway, gangwayDirection, stepGangway } from '$lib/tour/gangwayNavigation'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import type { SceneSession } from './session'
import type { FrameTime } from './frameLoop'

export function createMovement(
  session: Pick<
    SceneSession,
    'host' | 'visitor' | 'controls' | 'filaments' | 'view' | 'time' | 'spaces' | 'levels'
  >,
) {
  const { host, visitor, controls, filaments, view, time, spaces, levels } = session

  function intent() {
    if (host.options.drive && host.options.inputDisabled) {
      for (const key of Object.keys(visitor.pressed)) delete visitor.pressed[key]
      if (host.joystick.finger !== null) host.joystick.reset()
      controls.gestures.reset()
    }
    return sceneWalk(
      host.options.inputDisabled ? {} : visitor.pressed,
      host.options.inputDisabled
        ? null
        : host.options.drive
          ? host.options.drive.filterStick(host.stick)
          : host.stick,
      Boolean(host.options.drive),
    )
  }
  function steering(delta: number) {
    let { strafe, advance, moving, running } = intent()
    // Sat down: the legs stop answering. Whatever the keys and the stick
    // said this frame is dropped on the floor, and the body is put back on
    // its chair — a seat is not a place you drift out of.
    if (host.options.seated) {
      moving = false
      advance = 0
      strafe = 0
      running = false
      visitor.pointer = host.options.seated.at
    }

    const pilot = blackVoiceMotion(host.options.world.body.autopilotUntil, Date.now())
    if (pilot && !host.options.inputDisabled && !host.options.seated) {
      moving = pilot.active
      advance = pilot.active ? 1 : 0
      strafe = 0
      running = false
      if (pilot.active) visitor.yaw += Math.sin(pilot.sinceCast / 365) * 0.12 * delta
    }
    if (host.options.thirdPerson?.lockOn)
      visitor.yaw = thirdPersonHeading(visitor.pointer, host.options.thirdPerson.target)
    // Jump-only mode leaves the ship where it is and takes away the moving
    // camera: the plan and the index still put the visitor in any room, and
    // nothing walks them there.
    // A camera at yaw looks along (-sin, -cos) and has (cos, -sin) to its
    // right, which is what three.js does to (0, 0, -1) and (1, 0, 0). Wanted
    // whether or not the visitor is moving: the lamp hangs off the same pair.
    const sin = Math.sin(visitor.yaw)
    const cos = Math.cos(visitor.yaw)
    return { strafe, advance, moving, running, pilot, sin, cos }
  }
  function canWalk() {
    const walking =
      !host.options.inputDisabled &&
      !host.passage.busy &&
      !host.options.movementDisabled &&
      !filaments.arc &&
      !host.comfort.jumpOnly &&
      !view.gangwayView?.showingLockdown
    return walking
  }
  function direction(input: ReturnType<typeof steering>, walking: boolean) {
    const { running, advance, strafe, sin, cos, moving } = input
    const pace =
      (running ? SPRINT_SPEED : WALK_SPEED) *
      paceOf(host.options.world.body) *
      host.comfort.walkPace *
      host.options.paceMultiplier
    let wanted: Vec2 =
      walking && moving
        ? [(advance * -sin + strafe * cos) * pace, (advance * -cos + strafe * -sin) * pace]
        : [0, 0]
    if (visitor.gangwayWalk?.auto && walking) {
      if (moving) visitor.gangwayWalk.auto = false
      else {
        const direction = gangwayDirection(visitor.gangwayWalk)
        wanted = [direction[0] * pace, direction[1] * pace]
      }
    }
    return { wanted, pace }
  }
  function aim(input: ReturnType<typeof steering>, walking: boolean, delta: number) {
    const { moving, pilot } = input
    const { wanted, pace } = direction(input, walking)
    if (host.walk)
      return host.walk.steer(
        {
          at: visitor.pointer,
          pace,
          delta,
          moving,
          enabled:
            walking &&
            !host.options.seated &&
            !pilot &&
            !host.options.aiming &&
            !visitor.gangwayWalk &&
            !view.concertView.active,
        },
        wanted,
      )
    return wanted
  }
  function turn(delta: number) {
    if (host.walk)
      visitor.yaw = host.walk.turn(visitor.yaw, delta, host.reducedMotion || host.comfort.jumpOnly)
  }
  function strideFor(walking: boolean, wanted: Vec2, delta: number) {
    turn(delta)
    const stride =
      walking && !host.options.seated
        ? (host.options.drive?.stride ?? walkStep)(time.velocity, wanted, delta)
        : null
    time.velocity = stride?.velocity ?? [0, 0]
    const movement: Vec2 = stride?.movement ?? [0, 0]
    return movement
  }
  function walkingInConcert(movement: Vec2, delta: number) {
    const inConcert = view.concertView.active
    time.velocity = view.concertView.move(host.options.concert, {
      tierId: visitor.currentTierId,
      reveal: host.options.reveal,
      at: visitor.pointer,
      velocity: time.velocity,
      delta,
    })
    return !inConcert && !view.concertView.active && (movement[0] !== 0 || movement[1] !== 0)
  }
  function enterSpiral(plan: TierPlan, target: Vec2) {
    const stepSpace = spaceAt(plan, visitor.pointer)
    if (
      host.options.deckTransitions &&
      !visitor.casinoSpiral.origin &&
      !visitor.gangwayWalk &&
      !host.options.seated &&
      linkIsOpen(host.options.world, stepSpace?.id ?? null)
    ) {
      visitor.casinoSpiral.enter(stepSpace?.id ?? null, visitor.pointer, target)
    }
  }
  function board(plan: TierPlan, movement: Vec2) {
    visitor.gangwayWalk = enterGangway(visitor.boardingPaths, {
      tierId: visitor.currentTierId,
      at: visitor.pointer,
      movement,
      open:
        host.options.deckTransitions &&
        host.bindings.retractableGangwayOpen &&
        Boolean(view.gangwayView?.passable) &&
        linkIsOpen(host.options.world, spaceAt(plan, visitor.pointer)?.id ?? null),
    })
    if (visitor.gangwayWalk) {
      host.hud.gangwayOccupied = true
      spaces.shownKey = ''
    }
  }
  function descend(plan: TierPlan, walked: TierPlan, from: Vec2) {
    return visitor.stairs.cross({
      spaceId: spaceAt(plan, visitor.pointer)?.id ?? null,
      from,
      at: visitor.pointer,
      height: visitor.surfaces.floor(walked, visitor.pointer),
      enabled:
        host.options.deckTransitions &&
        !visitor.gangwayWalk &&
        !host.options.seated &&
        linkIsOpen(host.options.world, spaceAt(plan, visitor.pointer)?.id ?? null),
    })
  }
  function releaseCamera() {
    if (visitor.authoredEyeHeight !== null || visitor.authoredVisibleSpaceIds !== null) {
      visitor.authoredEyeHeight = null
      visitor.authoredCameraDistance = 0
      visitor.authoredVisibleSpaceIds = null
      spaces.shownKey = ''
    }
  }
  function crossSurfaces(
    movement: Vec2,
    path: { plan: TierPlan; walked: TierPlan; loose: ReturnType<typeof solidWalls> },
  ) {
    const { plan, walked, loose } = path
    releaseCamera()
    const target: Vec2 = [visitor.pointer[0] + movement[0], visitor.pointer[1] + movement[1]]
    // Luini bypasses the collision pass.
    const from = visitor.pointer
    enterSpiral(plan, target)
    const spiralStep = visitor.casinoSpiral.advance(movement)
    if (!spiralStep && !visitor.gangwayWalk) board(plan, movement)
    if (spiralStep) {
      visitor.pointer = spiralStep.at
      visitor.yaw += spiralStep.turn
      if (spiralStep.landing) {
        visitor.goTo(spiralStep.landing.spaceId, {
          at: visitor.pointer,
          facing: visitor.yaw,
          looking: visitor.pitch,
          surfaceHeight: spiralStep.landing.floor,
        })
        return
      }
    } else if (visitor.gangwayWalk) {
      const step = stepGangway(visitor.gangwayWalk, visitor.pointer, movement)
      visitor.pointer = step.at
      visitor.gangwayWalk.progress = step.progress
      visitor.ground = step.floor
      if (step.arrived) {
        visitor.goTo(step.destination, { at: step.destinationAt, facing: visitor.yaw, looking: 0 })
        return
      }
      if (step.returned) {
        visitor.gangwayWalk = null
        host.hud.gangwayOccupied = false
        spaces.shownKey = ''
      }
    } else {
      visitor.pointer = visitor.surfaces.move(walked, {
        from: visitor.pointer,
        to: target,
        extras: [...loose, ...host.options.collisionWalls],
        ghost: walksThroughWalls(host.options.world),
      })
    }
    // Ground actually covered, which is not what was asked for: a visitor
    // pushing into a bulkhead has stopped walking, and their gait and their
    // footsteps both have to know it.
    const covered: Vec2 = [visitor.pointer[0] - from[0], visitor.pointer[1] - from[1]]
    time.travelledOnFoot += Math.hypot(...covered)
    const stair = spiralStep ? null : descend(plan, walked, from)
    if (stair) {
      visitor.crossStair(stair.spaceId, {
        ...stair.arrival,
        facing: visitor.yaw,
        looking: visitor.pitch,
      })
      return
    }
    return covered
  }
  function movePuppet(walking: boolean) {
    if (host.options.world.puppet === time.puppetId && host.options.world.puppet && walking) {
      applyTourSolidChange(
        () => host.options.world.solids,
        {
          id: host.options.world.puppet,
          next: { ...host.options.world.solids[host.options.world.puppet], at: visitor.pointer },
        },
        host.options.laplace,
      )
    }
  }
  function locate(plan: TierPlan) {
    const standing = visitor.casinoSpiral.origin
      ? (host.options.ship.spaces.get(visitor.casinoSpiral.origin.spaceId) ?? null)
      : visitor.gangwayWalk
        ? (host.options.ship.spaces.get(
            visitor.gangwayWalk.reverse
              ? visitor.gangwayWalk.path.link.to
              : visitor.gangwayWalk.path.link.from,
          ) ?? null)
        : spaceAt(plan, visitor.pointer)
    spaces.applyVisibility(standing?.id ?? null)
    return standing
  }
  return function move({ plan, delta, clock }: FrameTime) {
    const walked = levels.activePlan ?? plan
    // What the aura is holding is out of the deck's own wall list, so it
    // has to be put back for the collision test — where the technique left
    // it, and where the drift has it this instant.
    const loose = solidWalls(host.options.ship, host.options.world, {
      tierId: visitor.currentTierId,
      seconds: clock,
    })
    const input = steering(delta)
    // The thread has the visitor: the legs are not what is moving them.
    if (!host.options.inputDisabled) filaments.ridTheThread(delta, loose)

    /**
     * The walk, as a velocity the visitor leans on rather than a position.
     *
     * Run whether or not anything is held down, which is the whole of it:
     * letting go is a target of nothing reached at `FRICTION`, and the frame
     * after the key comes up the visitor is still moving. `paceOf` keeps its
     * meaning exactly — Kurton and the Enhancer multiply the speed being
     * leaned towards, not the position — and so does the visitor's own dial.
     */
    const walking = canWalk()
    const wanted = aim(input, walking, delta)
    const movement = strideFor(walking, wanted, delta)
    const covered = walkingInConcert(movement, delta)
      ? crossSurfaces(movement, { plan, walked, loose })
      : ([0, 0] as Vec2)
    if (!covered) return
    movePuppet(walking)
    return { ...input, walking, covered, walked, standing: locate(plan) }
  }
}
export type Motion = NonNullable<ReturnType<ReturnType<typeof createMovement>>>
