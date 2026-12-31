import { horizontalLook, viewValue } from '../sceneDrive'
import { untrack } from 'svelte'
import { stairInteractionArrival } from '$lib/tour/StairNavigator'
import { LOOK_SENSITIVITY, MAX_PITCH } from '@black-whale/scene-kit/tour/sceneOptics'
import { startSteps, stepsWereSilenced } from '$lib/audio/steps'
import { roarLikeADragon } from '$lib/audio/hatsuSounds'
import { gangwayDirection, gangwayFloor } from '$lib/tour/gangwayNavigation'
import { observeSceneResize } from '$lib/tour/TourRenderer'
import { listenToSceneInput } from '$lib/tour/sceneInput'
import type { Link } from '@black-whale/scene-kit/tour/types'
import { sceneGestures } from '../sceneGestures'
import type { SceneSession } from './session'

export function createSceneInput(
  session: Pick<
    SceneSession,
    'visitor' | 'host' | 'view' | 'spaces' | 'shortcuts' | 'picking' | 'time'
  >,
) {
  const { host, view, visitor, spaces, picking, shortcuts } = session
  function toggleGangway(): boolean {
    if (visitor.gangwayWalk) return true
    const found = untrack(() => host.bindings.availableLink)
    if (!found?.link.retractable) return false
    if (host.options.gangwayLockdown) return true
    host.bindings.retractableGangwayOpen = !host.bindings.retractableGangwayOpen
    return true
  }

  function takeLink() {
    // Sat at a table, E is not a stairwell: nobody gets up mid-hand.
    if (host.options.seated || host.passage.busy || !host.options.deckTransitions) return
    // Marayam's beast is in the doorway, and E is the door: a visitor shut
    // into a room by it does not get told they cannot leave, they get
    // roared at. The refusal is the pure layer's — `arriveInTour` puts
    // anyone who walks out back — and this is the same refusal at the one
    // place the walk offers a way out with a keypress.
    if (
      host.options.world.dragon &&
      untrack(() => host.bindings.currentSpace)?.id === host.options.world.dragon
    ) {
      startRoaring()
      return
    }
    followLink()
  }
  function followLink() {
    const found = untrack(() => host.bindings.availableLink)
    if (
      found?.link.retractable &&
      (!host.bindings.retractableGangwayOpen || !view.gangwayView?.passable)
    )
      return
    if (found?.link.retractable && !host.comfort.jumpOnly) {
      beginGangway(found.link)
      return
    }
    if (found)
      visitor.crossStair(
        found.to,
        stairInteractionArrival(found, { facing: visitor.yaw, looking: visitor.pitch }),
      )
  }

  function beginGangway(link: Link) {
    const path = visitor.boardingPaths.find(
      (candidate) => candidate.link.from === link.from && candidate.link.to === link.to,
    )
    if (!path) return
    const reverse = visitor.currentTierId === path.toTier
    visitor.gangwayWalk = { path, reverse, progress: 0, auto: true }
    host.hud.gangwayOccupied = true
    const direction = gangwayDirection(visitor.gangwayWalk)
    visitor.pointer = [...(reverse ? path.to : path.from)]
    visitor.ground = gangwayFloor(visitor.gangwayWalk)
    visitor.yaw = Math.atan2(-direction[0], -direction[1])
    visitor.pitch =
      Math.atan2(reverse ? path.fromY - path.toY : path.toY - path.fromY, path.run) * 0.4
    host.bindings.lookPitch = visitor.pitch
    visitor.authoredEyeHeight = null
    visitor.authoredCameraDistance = 0
    visitor.authoredVisibleSpaceIds = null
    spaces.shownKey = ''
  }

  /**
   * How long one roar runs, in seconds, and how much of it is left.
   *
   * The only triggered animation in the scene: everything else an
   * apparition does is a sine that was always running. It is a countdown
   * rather than a flag because the jaws have to open and shut again on
   * their own — see the dragon in `driftApparitions` — and because a second
   * try at the door while the first roar is still going should restart it
   * rather than stack a second one on top.
   */
  const ROAR_SECONDS = 1.6
  let roaring = 0
  function startRoaring() {
    roaring = ROAR_SECONDS
    roarLikeADragon()
  }

  /**
   * Starts the walk's own sound, once, if the visitor has not silenced it.
   *
   * Kept here rather than in the audio module because the *permission* is the
   * gesture: a browser hands back a suspended context until the visitor has
   * done something, and engaging the walk is that something.
   */
  let soundOffered = false
  function letItSound() {
    if (soundOffered || stepsWereSilenced()) return
    soundOffered = true
    // The deck was handed to the audio module by `loadTier`, before there was
    // a graph to hear it; `startSteps` reads it back rather than starting the
    // hull at the wrong elevation and correcting it at the next stairwell.
    startSteps()
  }

  const turn = horizontalLook()
  const look = (dx: number, dy: number) => {
    if (host.options.inputDisabled || !Number.isFinite(dx + dy)) return
    const sensitivity =
      LOOK_SENSITIVITY *
      viewValue(host.comfort.sensitivity, host.options.drive?.sensitivity, host.reducedMotion)
    visitor.yaw += turn(
      -dx * sensitivity,
      Boolean(host.options.thirdPerson?.lockOn),
      host.comfort.snapTurn ? shortcuts.snapStep() : 0,
    )
    visitor.pitch = host.options.thirdPerson?.lockOn
      ? 0
      : Math.max(-MAX_PITCH, Math.min(MAX_PITCH, visitor.pitch - dy * sensitivity))
    host.bindings.lookPitch = visitor.pitch
  }

  const gestures = sceneGestures({
    walk: host.walk,
    look,
    aim: picking.aimFrom,
    take: picking.takeWhatIsUnder,
    cast: shortcuts.cast,
    reticle: picking.RETICLE,
    touch: () => {
      host.bindings.touch = true
    },
    stick: () => host.joystick.finger,
    locked: picking.pointerIsHeld,
    lock: () => {
      void host.canvas?.requestPointerLock?.()
    },
    sound: letItSound,
    aiming: () => host.options.aiming,
    canWalk: () => !host.options.aiming && !host.comfort.jumpOnly && !host.options.inputDisabled,
    lockedShot: () =>
      Boolean(host.options.grimmelActive && host.options.castOnClick && picking.pointerIsHeld()),
    castOnDown: () =>
      Boolean(
        host.options.castOnClick &&
        host.options.aiming &&
        (picking.pointerIsHeld() || (host.options.drive && host.options.thirdPerson?.lockOn)),
      ),
  })
  const onPointerLockChange = () => {
    host.bindings.engaged = document.pointerLockElement === host.canvas
    if (!host.bindings.engaged)
      for (const code of Object.keys(visitor.pressed)) delete visitor.pressed[code]
    // Taking the pointer is the visitor's own gesture, which is both the
    // browser's condition for making a sound and the right moment to start:
    // nothing is heard from a page being scrolled past. Unless they have
    // silenced the walk before, in which case it stays silent until asked.
    if (host.bindings.engaged) letItSound()
  }

  const listen = () =>
    listenToSceneInput(host.canvas, {
      ...gestures.handlers,
      blur: () => {
        for (const key of Object.keys(visitor.pressed)) delete visitor.pressed[key]
        host.joystick.reset()
        gestures.reset()
        session.time.velocity = [0, 0]
      },
      keyDown: shortcuts.onKeyDown,
      keyUp: shortcuts.onKeyUp,
      pointerLockChange: onPointerLockChange,
    })

  /**
   * Resizing is deferred to the next frame.
   *
   * A dragged window edge fires the observer on every pixel, and each call
   * reallocates the drawing buffer — the one thing in this component that
   * makes the driver stall. Collapsing a burst of them into one resize per
   * frame is the whole of it; `pendingResize` is the handle, so a resize
   * still in the queue when the scene is torn down can be dropped.
   */
  const observeSize = () =>
    observeSceneResize({
      THREE: host.THREE,
      container: host.container,
      runtime: host.runtime,
      targets: () => view.portals.targets(),
    })
  return {
    toggleGangway,
    takeLink,
    ROAR_SECONDS,
    get roaring() {
      return roaring
    },
    set roaring(value) {
      roaring = value
    },
    gestures,
    listen,
    observeSize,
  }
}
