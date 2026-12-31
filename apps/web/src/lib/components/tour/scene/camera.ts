import { hullRoll } from '$lib/tour/deckMood'
import { viewValue } from '../sceneDrive'
import type { TierPlan } from '$lib/tour/blueprint'
import { eyesOf, paceOf } from '$lib/tour/hatsu'
import { easeWalkingGround } from '$lib/tour/walkingCamera'
import { EYE_HEIGHT } from '@black-whale/scene-kit/tour/sceneOptics'
import { placeThirdPersonCamera, placeTourCamera } from '../TourCameraPlacement'
import { gangwayFloor } from '$lib/tour/gangwayNavigation'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import type { SceneSession } from './session'
import type { FrameTime } from './frameLoop'
import type { Motion } from './movement'

export function createCameraStep(
  session: Pick<
    SceneSession,
    'visitor' | 'host' | 'filaments' | 'time' | 'view' | 'levels' | 'archery' | 'actors'
  >,
) {
  const { visitor, host, filaments, time, view, levels, archery, actors } = session

  function eyeLevel(walked: TierPlan, delta: number, rise: number) {
    const groundTarget = visitor.gangwayWalk
      ? gangwayFloor(visitor.gangwayWalk)
      : (visitor.casinoSpiral.floor ?? visitor.surfaces.floor(walked, visitor.pointer))
    visitor.ground = easeWalkingGround(visitor.ground, groundTarget, delta)
    const eye =
      visitor.ground +
      (visitor.authoredEyeHeight ??
        eyesOf(
          host.options.world.body,
          host.options.seated ? host.options.seated.eye : EYE_HEIGHT,
        )) +
      (visitor.authoredEyeHeight === null ? rise + filaments.swingRise : 0) +
      host.options.eyeHeightOffset
    return eye
  }
  function lens(sprint: number, enabled: boolean, delta: number) {
    const baseFov = viewValue(host.comfort.fov, host.options.drive?.fov, host.reducedMotion)
    time.cameraFov.update({
      base: host.walk ? host.walk.lens.field(baseFov, delta, host.reducedMotion) : baseFov,
      sprint,
      enabled,
      delta,
    })
  }
  function shipRoll(clock: number) {
    return host.options.freeCrowd &&
      !host.reducedMotion &&
      !view.concertView.active &&
      visitor.authoredEyeHeight === null &&
      !levels.film.showing
      ? hullRoll(clock, host.options.drive?.steady ? 0 : host.comfort.headBob)
      : 0
  }
  function place(frame: Parameters<typeof placeTourCamera>[0]) {
    if (visitor.grimmelShot || visitor.grimmelSettle > 0) placeTourCamera({ ...frame, pullback: 0 })
    else if (host.options.thirdPerson)
      placeThirdPersonCamera({
        ...frame,
        thirdPerson: host.options.thirdPerson,
        ground: visitor.ground,
      })
    else placeTourCamera(frame)
    archery.frameGrimmel()
  }
  function gait({ delta, now }: FrameTime, { walking, covered }: Motion) {
    const enabled =
      walking &&
      !host.options.seated &&
      !view.concertView.active &&
      visitor.authoredEyeHeight === null &&
      !host.reducedMotion &&
      !host.options.drive?.steady
    const { sprint, bob, breath } = time.walkingCamera.update({
      covered,
      delta,
      yaw: visitor.yaw,
      enabled,
      speedScale:
        paceOf(host.options.world.body) * host.comfort.walkPace * host.options.paceMultiplier,
      walked: time.travelledOnFoot,
      amplitude: host.comfort.headBob,
      seconds: now / 1000,
    })
    return { sprint, bob, breath, enabled }
  }
  return function cameraStep(timing: FrameTime, motion: Motion) {
    const { now, clock, delta } = timing
    const { sprint, bob, breath, enabled } = gait(timing, motion)
    const eye = eyeLevel(motion.walked, delta, bob.rise + breath)
    lens(sprint, enabled, delta)
    // Preserve the panorama's horizontal framing on portrait screens.
    const cameraPullback = host.options.thirdPerson
      ? host.options.thirdPerson.distance * Math.max(1, 1.15 / view.camera.aspect)
      : visitor.authoredCameraDistance * Math.max(1, 1.4 / view.camera.aspect)
    const attackRoll = recoil(eye)
    const frame = {
      camera: view.camera,
      at: visitor.pointer,
      eye,
      yaw: visitor.yaw,
      pitch: visitor.pitch,
      pullback: cameraPullback,
      impulse: (host.reducedMotion || host.options.drive?.steady
        ? [0, 0]
        : host.options.cameraImpulse) as Vec2,
      roll:
        bob.roll +
        shipRoll(clock) +
        attackRoll +
        (host.options.staggered && !host.reducedMotion
          ? Math.sin((now / 1_000) * Math.PI * 5) * 0.025
          : 0),
    }
    place(frame)
    return { frame, eye, cameraPullback }
  }
  function recoil(eye: number) {
    if (host.options.laplace) actors.ambush?.update(host.options.laplace, time.laplacePose(eye))
    const attackRoll =
      host.options.laplace && !host.reducedMotion
        ? (actors.ambush?.recoil(host.options.laplace) ?? 0) * 0.09
        : 0
    return attackRoll
  }
}
export type Shot = ReturnType<ReturnType<typeof createCameraStep>>
