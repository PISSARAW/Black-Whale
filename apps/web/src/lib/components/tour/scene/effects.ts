import { approachTourFocus } from '../tourFocus'
import { solidById } from '$lib/tour/hatsu'
import { BLACK_VOICE_CONTACT_MS } from '$lib/tour/blackVoice'
import { type BuiltTierView } from '$lib/tour/TierView'
import type { SceneSession } from './session'
import type { FrameTime } from './frameLoop'
import type { Motion } from './movement'
import type { Shot } from './camera'

export function createEffects(
  session: Pick<
    SceneSession,
    'host' | 'time' | 'levels' | 'view' | 'actors' | 'visitor' | 'picking' | 'spaces'
  >,
) {
  const { host, time, levels, view, actors, visitor, picking, spaces } = session

  function replay(eye: number, delta: number) {
    if (host.options.laplace?.phase === 'vision' && host.options.laplace.elapsed > 0)
      host.options.laplace.recordPose(time.laplacePose(eye))
    if (host.options.laplace && host.options.laplace.phase !== 'idle') {
      const decks = new Set(
        [levels.visible, levels.eyeDeck, ...levels.portalDecks].filter(
          (deck): deck is BuiltTierView => Boolean(deck),
        ),
      )
      view.laplaceRooms?.stepDoors(decks, { delta, eye: view.camera.position })
    }
  }
  function figures() {
    if (host.options.laplace)
      actors.laplaceFigures?.update({
        tierId: visitor.currentTierId,
        camera: view.camera,
        reducedMotion: host.reducedMotion,
        timeline: host.options.laplace,
        recoil: host.reducedMotion ? 0 : actors.ambush?.doubleRecoil(host.options.laplace),
      })
  }
  function aura(now: number, pilot: Motion['pilot'], cameraPullback: number) {
    view.nenAura.update(host.effectiveNen, view.camera, {
      ground: visitor.ground,
      reserve: host.options.auraReserve,
      calm: host.reducedMotion,
      seconds: now / 1000,
      depthTexture: view.renderTarget?.depthTexture ?? undefined,
      hideResting: !!host.options.drive?.stage || !host.comfort.restingAura,
      autopilot: pilot?.active
        ? {
            at: visitor.pointer,
            seconds: (pilot.sinceCast - BLACK_VOICE_CONTACT_MS) / 1000,
            calm: host.reducedMotion,
            pov: !host.options.thirdPerson && !cameraPullback,
          }
        : undefined,
    })
  }
  function shu() {
    view.nenAura.syncShu(
      [
        ...new Set([...host.effectiveNen.shu, ...(host.options.laplace?.replayNen?.shu ?? [])]),
      ].flatMap((id) => {
        const solid = solidById(host.options.ship, host.options.world, id)
        if (!solid) return []
        return [
          {
            id,
            at: solid.at,
            y: visitor.ground + solid.base,
            size: solid.size,
            height: solid.height,
          },
        ]
      }),
    )
  }
  return function effects(
    { delta, now }: FrameTime,
    { pilot }: Motion,
    { cameraPullback, eye }: Shot,
  ) {
    replay(eye, delta)
    figures()
    aura(now, pilot, cameraPullback)
    shu()
    // Kurton is worn rather than stood in: the chassis goes where the
    // visitor is, facing where they face, every frame.
    view.hatsuEffects.syncVehicle({
      riding: host.options.world.body.riding,
      at: visitor.pointer,
      eye,
      yaw: visitor.yaw,
    })
    // And so is the arm, for as long as it is still turning: Ripper
    // Cyclotron's wind-up is the whole of its stated cost, and a cost the
    // ship does not show is a key that appears to do nothing.
    view.hatsuEffects.syncWinding({
      turns: host.options.world.windup,
      at: visitor.pointer,
      eye,
      yaw: visitor.yaw,
      delta,
      reducedMotion: host.reducedMotion,
    })

    if (view.depthOfField) {
      picking.focusDistance = approachTourFocus({
        picker: picking.picker,
        reticle: picking.RETICLE,
        camera: view.camera,
        visible: levels.visible?.root,
        solids: spaces.solids,
        focusDistance: picking.focusDistance,
        delta,
      })
      view.depthOfField.uniforms.focus.value = picking.focusDistance
    }

    if (view.motionBlur) {
      view.motionBlur.update(view.camera, delta)
    }
  }
}
