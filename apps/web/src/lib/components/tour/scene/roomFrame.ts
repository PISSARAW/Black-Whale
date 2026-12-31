import { untrack } from 'svelte'
import type { TierPlan } from '$lib/tour/blueprint'
import { linkIsOpen } from '$lib/tour/hatsu'
import { linkUnderfoot, stepsIn, wayOutOfInterior } from '$lib/tour/navigation'
import { stairInteractionArrival } from '$lib/tour/StairNavigator'
import { VIEW_DISTANCE } from '@black-whale/scene-kit/tour/sceneOptics'
import { SEALED_DENSITY, fogDensityOf, settleDensity } from '@black-whale/scene-kit/tour/atmosphere'
import { footingOf } from '$lib/tour/footing'
import { footstep } from '$lib/audio/steps'
import { aimedDoor } from '$lib/tour/passage.svelte'
import { offersRouteInteriorExit, TSERRIEDNICH_HALL } from '$lib/tour/tserriednichRoute'
import type { SceneSession } from './session'
import type { FrameTime } from './frameLoop'
import type { Motion } from './movement'
import type { Shot } from './camera'

export function createRoomFrame(
  session: Pick<SceneSession, 'time' | 'host' | 'visitor' | 'view' | 'spaces' | 'levels'>,
) {
  const { time, host, visitor, view, spaces, levels } = session

  function steps({ plan }: FrameTime, { running, standing }: Motion) {
    // One pace, one footstep, on the same counter the head is dipping to — so
    // the sound lands with the foot at every speed and never drifts off it.
    const paces = stepsIn(time.travelledOnFoot)
    if (paces !== time.lastPace) {
      time.lastPace = paces
      // Timbred by the floor of the room being crossed, which is derived from
      // what the room is for and how high up it is: the walk goes quiet
      // stepping onto the carpet of a stateroom and rattles on the grating
      // over the springs, without either being written down anywhere.
      const footfall = {
        running,
        floor: standing ? footingOf(standing.category, plan.tier.elevation) : undefined,
      }
      footstep(paces, footfall)
      if (host.options.laplace?.phase === 'vision') {
        const stepAt = visitor.pointer
        const stepTier = visitor.currentTierId
        host.options.laplace.record(() => {
          if (
            stepTier === visitor.currentTierId &&
            Math.hypot(stepAt[0] - visitor.pointer[0], stepAt[1] - visitor.pointer[1]) < 7
          )
            footstep(paces, footfall)
        })
      }
    }
  }
  function lights({ sin, cos }: Motion, eye: number) {
    // Worn, not held at the eye: thirty centimetres to the left of the
    // visitor's head and thirty below it. At the viewpoint, N·L is N·V on every
    // surface at once — the light lands wherever the eye is already looking,
    // which is the one place it cannot model anything. It mattered more when
    // this lamp carried the picture; it is kept because it costs nothing and a
    // stairwell lit from slightly off-axis still has corners.
    view.nightLight.position.set(
      visitor.pointer[0] - cos * 0.3,
      eye - 0.3,
      visitor.pointer[1] + sin * 0.3,
    )

    // What the two Guardian Spirit Beasts that give something back have put
    // on the visitor. Both are carried at the head and both are read
    // straight off the world every frame, which is what makes taking a
    // second coin visible as the light going up rather than as a sentence
    // in the read-out.
    const gilded = host.options.world.body.gilded
    view.gildLight.intensity = gilded ? Math.min(4, 1 + Math.log10(gilded)) : 0
    view.gildLight.position.set(visitor.pointer[0], eye, visitor.pointer[1])
    const halo = host.options.world.body.halo
    view.haloLight.intensity = halo ? Math.min(4.5, halo * 0.6) : 0
    view.haloLight.position.set(visitor.pointer[0], eye, visitor.pointer[1])
    view.haloBubble.visible = halo > 0
    if (halo > 0) {
      view.haloBubble.position.set(visitor.pointer[0], eye, visitor.pointer[1])
      view.haloBubble.scale.setScalar(Math.min(6, 1.8 + halo * 0.5))
    }
    view.atmosphere.syncLitRooms(host.options.ship, host.options.world.lit)
    // The aura is carried by the visitor, because the visitor is the one
    // emitting it. Positioned whether or not it is lit: `syncShells` raises the
    // intensity, and a light at the wrong end of the deck the frame a technique
    // goes up would be a flash in another room.
    view.auraLight.position.copy(view.nightLight.position)
  }
  function roomAir(plan: TierPlan, standing: Motion['standing']) {
    // The air of the room, and the room's answer to a footstep. Both are read
    // off the size of the space the visitor is standing in, both are eased
    // rather than cut, and neither costs a triangle or a byte of new data.
    if (standing) {
      let density = time.airOf[standing.id]
      if (density === undefined) {
        const condition = time.conditionFor(standing, plan.tier)
        // Loaded air closes the far end a little sooner; its hue remains the regime's.
        density = fogDensityOf(standing) * (0.94 + condition.airLoad * 0.18)
        time.airOf[standing.id] = density
      }
      time.fogTarget = density
    }
  }
  function fog(standing: Motion['standing'], delta: number) {
    // The room's own air, thickened by the hour: a ship on a night regime
    // runs its ventilation down with its lighting. The multiplier is applied
    // to the *target* and not to the density, so it is eased across a
    // threshold like everything else the air does — see `$lib/tour/regime`.
    const outside =
      visitor.gangwayWalk !== null ||
      Boolean(
        view.gangwayView?.isOutside(standing?.id ?? null, visitor.authoredVisibleSpaceIds !== null),
      )
    const air = (outside ? 0.0015 : time.fogTarget) * view.hourView.density
    view.fog.density =
      visitor.authoredEyeHeight === null
        ? settleDensity(view.fog.density, spaces.blinded ? SEALED_DENSITY : air, delta)
        : 0

    // And its colour, when a technique has left the room standing in one.
    // The hour writes the same two things, so both go through one place
    // that knows the order — see `applyAir` in `$lib/tour/hourView`.
    view.hourView.setTint(host.options.tint ?? null)
    view.baseFog.copy(view.hourView.air)
    return outside
  }
  function gangway(standing: Motion['standing'], outside: boolean, delta: number) {
    if (view.gangwayView) {
      view.gangwayView.setLocation(
        visitor.gangwayWalk
          ? visitor.gangwayWalk.path.link.from
          : visitor.currentTierId === 'tier-2' || outside
            ? (standing?.id ?? null)
            : null,
        visitor.authoredVisibleSpaceIds !== null,
      )
      view.gangwayView.advance({
        extended: host.bindings.retractableGangwayOpen,
        delta,
        cutaway: host.options.gangwayLockdown && standing?.id === TSERRIEDNICH_HALL,
        instant: host.options.guidedRoute && host.comfort.jumpOnly,
      })
      host.bindings.gangwayPresentation = view.gangwayView.presentation
    }
  }
  function range(outside: boolean, cameraPullback: number) {
    const far = outside ? Math.max(420, cameraPullback + VIEW_DISTANCE * 2) : VIEW_DISTANCE
    if (view.camera.far !== far) {
      view.camera.far = far
      view.camera.updateProjectionMatrix()
    }
  }
  function door(plan: TierPlan, standing: Motion['standing']) {
    // Standing on a stairwell offers it; standing anywhere inside an interior
    // offers the way out of it, because a seven-room apartment does not mark
    // which room the front door is in and a visitor who jumped straight to
    // the bedroom never passed the vestibule.
    const link =
      host.options.deckTransitions && linkIsOpen(host.options.world, standing?.id ?? null)
        ? (linkUnderfoot(host.options.ship.links, standing?.id ?? null, visitor.pointer) ??
          (standing && offersRouteInteriorExit(host.options.guidedRoute, standing.id)
            ? wayOutOfInterior(host.options.ship.links, plan.tier)
            : null))
        : null
    return link
  }
  function interactiveAt(standing: Motion['standing']) {
    const interactive =
      !host.options.inputDisabled &&
      !host.options.movementDisabled &&
      !host.options.seated &&
      !host.options.modeKeyboard &&
      !host.options.reveal &&
      (!host.options.laplace || host.options.laplace.phase === 'idle') &&
      host.options.world.dragon !== standing?.id
    return interactive
  }
  function offer({ plan }: FrameTime, { standing }: Motion, eye: number) {
    const link = door(plan, standing)
    if (link?.to !== untrack(() => host.bindings.availableLink)?.to)
      host.bindings.availableLink = link
    const interactive = interactiveAt(standing)
    const crossing = interactive && link && linkIsOpen(host.options.world, link.to) ? link : null
    host.passage.offer(
      crossing,
      interactive
        ? aimedDoor(levels.visible, {
            at: visitor.pointer,
            eye,
            yaw: visitor.yaw,
            space: standing?.id ?? null,
          })
        : null,
    )
    return crossing
  }
  return function room(timing: FrameTime, motion: Motion, shot: Shot) {
    const { plan, delta } = timing
    const { standing } = motion
    const { eye, cameraPullback } = shot
    steps(timing, motion)
    lights(motion, eye)
    roomAir(plan, standing)
    const outside = fog(standing, delta)
    // Mirror the loop's state out for the HUD, without re-rendering on
    // every frame: these only change when they actually change.
    if (standing?.id !== untrack(() => host.bindings.currentSpace)?.id)
      host.bindings.currentSpace = standing
    gangway(standing, outside, delta)
    range(outside, cameraPullback)
    const crossing = offer(timing, motion, eye)
    const liftPhase = host.passage.phase
    const ride = host.passage.tick(crossing, delta, host.reducedMotion)
    if (ride) {
      visitor.crossStair(
        ride.to,
        stairInteractionArrival(ride, { facing: visitor.yaw, looking: visitor.pitch }),
        ride,
      )
      return
    }
    return { outside, crossing, liftPhase }
  }
}
export type RoomFrame = NonNullable<ReturnType<ReturnType<typeof createRoomFrame>>>
