import { stepTierTransition } from '$lib/tour/tierTransition'
import { updateWalkOptics } from '$lib/tour/walkPostEffects'
import { TOUR_CAMERA_TRACE_ATTRIBUTE, traceTourCamera } from '../TourCameraTrace'
import { GALLERY_FAKE_CLOSE_SECONDS } from '$lib/tour/galleryFake'
import type { SceneSession } from './session'
import type { FrameTime } from './frameLoop'
import type { Motion } from './movement'
import type { Shot } from './camera'
import type { HandPose } from './handPose'
import type { RoomFrame } from './roomFrame'

export function createPaint(
  session: Pick<
    SceneSession,
    'view' | 'levels' | 'host' | 'spaces' | 'visitor' | 'time' | 'actors' | 'chains'
  >,
) {
  const { view, levels, host, spaces, visitor, time, actors, chains } = session

  function illumination({ plan, delta }: FrameTime, { standing }: Motion) {
    view.vents.step(levels.visible, host.options.closedVents, { delta, calm: host.reducedMotion })
    view.beam.step(levels.visible, standing?.id, {
      enabled:
        host.options.inspectLight &&
        !spaces.blinded &&
        !host.options.reveal &&
        !levels.film.showing &&
        !view.concertView.active &&
        !host.options.guidedRoute,
      delta,
      calm: host.reducedMotion,
    })
    view.hourView.aim(plan, standing?.id ?? null)
  }
  function adaptation({ clock, delta }: FrameTime, outside: boolean) {
    const adaptation = stepTierTransition(visitor.tierTransition, delta)
    visitor.tierTransition = adaptation.transition
    updateWalkOptics(host.runtime, {
      hour: view.hourView,
      exposure: host.comfort.exposure,
      adaptation: adaptation.exposure,
      blinded: spaces.blinded,
      outside,
      lens: view.quality.lens,
      calm: host.reducedMotion,
      nen: host.shownNen,
      clock,
      gyo: host.options.gyoMode,
      tier: visitor.currentTierId,
      delta,
    })
  }
  function crowd(delta: number, { standing, walked }: Motion, liftPhase: RoomFrame['liftPhase']) {
    const { width, height } = view.renderer.getSize(time.size)
    view.renderer.setScissorTest(false)
    view.renderer.setViewport(0, 0, width, height)
    view.crowd.update({
      localHour: view.hourView.localHour,
      field: {
        floor: visitor.ground,
        radius: host.effectiveNen.en?.radius ?? 0,
        pressure:
          !host.effectiveNen.in && (host.effectiveNen.on || host.effectiveNen.mode === 'ren'),
        receive: host.options.receiveEchoes,
      },
      enabled:
        host.options.freeCrowd &&
        !host.options.reveal &&
        !view.concertView.active &&
        !levels.film.showing,
      visitor: visitor.pointer,
      delta,
      calm: host.reducedMotion,
      plan: walked,
      deck: levels.visible,
      world: host.options.world,
      actors: actors.apparitions,
      sound: {
        eye: view.camera.position,
        heading: visitor.yaw,
        pitch: visitor.pitch,
        room: standing,
        extras: host.options.collisionWalls,
        phase: liftPhase,
        live: !host.options.laplace || host.options.laplace.phase === 'idle',
      },
    })
  }
  function concert(clock: number) {
    actors.renderPortals()
    view.concertView.render(
      {
        camera: view.camera,
        actors: actors.apparitions,
        seconds: clock,
        yaw: visitor.yaw,
        runtime: host.runtime,
        exposure: host.comfort.exposure,
      },
      host.options.concert,
    )

    time.temporal.update(host.runtime.taa, {
      at: visitor.pointer,
      yaw: visitor.yaw,
      pitch: visitor.pitch,
      concert: view.concertView.active,
    })
  }
  function chainsStep() {
    if (!actors.apparitions.chain) {
      actors.chainAura?.hide()
      if (actors.chainPending !== null) host.options.onChainContact?.(actors.chainPending, false)
      actors.chainPending = null
    }
    if (!actors.apparitions.chain || host.options.thirdPerson || visitor.authoredCameraDistance)
      actors.chainHand.visible = false
    chains.updateChainJail()
  }
  function compose() {
    if (host.canvas)
      host.options.drive?.stage?.({
        scene: view.scene,
        camera: view.camera,
        canvas: host.canvas,
        ground: visitor.ground,
      })
    if (!view.gangwayView?.renderLockdown(view.renderer, view.scene)) view.composer.render()
    if (host.canvas) host.options.drive?.onRender?.(view.camera, host.canvas)
  }
  function heldPropTrace() {
    return actors.heldProp && host.options.skillHunterProp
      ? host.options.skillHunterProp
      : undefined
  }
  function sceneTrace(standing: Motion['standing']) {
    return {
      crowdCount: view.crowd.count,
      crowdRoutine: view.crowd.routine,
      crowdPairs: view.crowd.pairs,
      tierId: visitor.currentTierId,
      spaceId: standing?.id ?? null,
      ground: visitor.ground,
      onSpiral: visitor.casinoSpiral.origin !== null,
      projection: host.options.world.body.projected ?? undefined,
      hanzoContact: actors.hanzoContact?.phase,
      laplace: actors.laplaceFigures?.trace(host.options.laplace),
      ambush: actors.ambush?.screenTrace(view.camera),
      skillHunter: actors.skillHunterView?.trace(),
      fishRooms: host.options.world.devouring.length
        ? [...host.options.world.devouring]
        : undefined,
      skillHunterProp: heldPropTrace(),
    }
  }
  function galleryTrace({ galleryActive, galleryAge, blackVoice }: HandPose) {
    return {
      galleryFake: galleryActive
        ? actors.galleryResolved
          ? actors.galleryCopied
            ? 'contact'
            : 'missed'
          : galleryAge >= GALLERY_FAKE_CLOSE_SECONDS
            ? 'reaching'
            : 'closing'
        : undefined,
      galleryCopyCount: host.options.world.copies.length || undefined,
      blackVoice: blackVoice ?? undefined,
      blackVoiceAura: view.nenAura.autopilotVisible || undefined,
      convertedWith: host.options.world.body.convertedWith ?? undefined,
    } as const
  }
  function mirrorTrace() {
    return actors.convertHandsMirror?.trace()
  }
  function gestureTrace(
    { converting, convertAge }: HandPose,
    reflected: ReturnType<typeof mirrorTrace>,
  ) {
    return {
      convertHands: converting
        ? actors.gestureResolved
          ? actors.gestureTouched
            ? 'contact'
            : 'missed'
          : convertAge < 1.2
            ? 'marked'
            : 'reaching'
        : undefined,
      reflectedIdentity: reflected?.identity,
      reflectedBook: reflected?.book,
      reflectedPageTurning: reflected?.turning,
      ghostwriter: actors.ghostwriterView?.trace(),
    } as const
  }
  function grimmelTrace() {
    return {
      grimmel:
        host.options.grimmelActive || host.options.grimmelPossession
          ? {
              phase: host.hud.grimmelStatus,
              targetId: visitor.grimmelShot?.targetId ?? null,
              bodyId: host.options.grimmelPossession?.body.id ?? null,
              formerBodyIds:
                host.options.grimmelPossession?.formerBodies.map((body) => body.id) ?? [],
            }
          : undefined,
    }
  }
  function trace(standing: Motion['standing'], { frame }: Shot, hands: HandPose) {
    if (host.canvas?.hasAttribute(TOUR_CAMERA_TRACE_ATTRIBUTE)) {
      const reflected = mirrorTrace()
      traceTourCamera(host.canvas, frame, {
        ...sceneTrace(standing),
        ...galleryTrace(hands),
        ...gestureTrace(hands, reflected),
        ...grimmelTrace(),
      })
    }
  }
  return function paint(
    timing: FrameTime,
    motion: Motion,
    presentation: { room: RoomFrame; shot: Shot; hands: HandPose },
  ) {
    const { clock, delta, now, frameStarted } = timing
    const { standing } = motion
    const { room, shot, hands } = presentation
    illumination(timing, motion)
    adaptation(timing, room.outside)
    crowd(delta, motion, room.liftPhase)
    concert(clock)
    chainsStep()
    compose()
    trace(standing, shot, hands)
    // The live corner and the footage corner, over the finished frame.
    levels.insets.render({
      runtime: host.runtime,
      measure: time.size,
      eye: levels.eyeCamera,
      spin: now / 6000,
      feed: host.options.feed,
      film: levels.film.camera,
      showing: levels.film.showing,
      record: host.options.record,
    })
    levels.prepareLandings.frame(visitor.currentTierId, frameStarted, standing?.id ?? null)
  }
}
