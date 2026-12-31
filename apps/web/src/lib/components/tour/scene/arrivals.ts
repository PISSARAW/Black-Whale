import type { TierPlan } from '$lib/tour/blueprint'
import { doorExit } from '$lib/tour/hatsu'
import { wormMouthAt, wormMouths } from '$lib/tour/wormTunnel'
import { reverbTime } from '@black-whale/scene-kit/tour/atmosphere'
import { roomAudioBasisKey, roomAudioKey } from '$lib/tour/roomAudioKey'
import { heardNeighbourOf, roomSoundProfileOf } from '$lib/tour/roomSound'
import { distanceToBoundary } from '$lib/tour/geometry'
import { enterRoom, roomAudioNeeded, listenFrom, lookFrom } from '$lib/audio/steps'
import type { SceneSession } from './session'
import type { FrameTime } from './frameLoop'
import type { Motion } from './movement'
import type { RoomFrame } from './roomFrame'

export function createArrivals(
  session: Pick<
    SceneSession,
    'visitor' | 'host' | 'view' | 'picking' | 'levels' | 'controls' | 'time'
  >,
) {
  const { visitor, host, view, picking, levels, controls, time } = session

  function listener(standing: Motion['standing']) {
    const stepped = visitor.worth.stepped(visitor.pointer)
    const turned = visitor.worth.turned(visitor.yaw)
    const tilted = visitor.worth.tilted(visitor.pitch)
    if (stepped) host.bindings.position = visitor.pointer
    if (turned) host.bindings.heading = visitor.yaw
    // The Tour's audio keeps the same throttled listener updates as its minimap.
    if (stepped || (standing?.id ?? null) !== time.lastSpaceId)
      listenFrom({
        at: visitor.pointer,
        heading: visitor.yaw,
        pitch: visitor.pitch,
        space: standing,
      })
    else if (turned || tilted) lookFrom(visitor.yaw, visitor.pitch)
    return stepped
  }
  function pose({ standing, walked, running }: Motion, { crossing }: RoomFrame) {
    const standingId = standing?.id ?? null
    host.walk?.update({
      camera: view.camera,
      picker: picking.picker,
      visible: levels.visible,
      plan: walked,
      at: visitor.pointer,
      heading: visitor.yaw,
      pitch: visitor.pitch,
      room: standingId,
      available: crossing?.to ?? null,
      cross: controls.takeLink,
      reset: () => {
        visitor.yaw = visitor.pitch = host.bindings.lookPitch = 0
        visitor.report()
      },
    })
    host.options.onWalkPose?.({
      position: visitor.pointer,
      running,
      heading: visitor.yaw,
      spaceId: standingId,
      tierId: visitor.currentTierId,
    })
    return standingId
  }
  function roomNeighbour(plan: TierPlan, standing: Motion['standing'], stepped: boolean) {
    const standingId = standing?.id ?? null
    const auditoryPlan = levels.activePlan ?? plan
    const audioBasisKey = standing
      ? roomAudioBasisKey({
          closed: host.options.closedVents,
          spaceId: standing.id,
          doorways: auditoryPlan.doorways,
          namedOccupants: host.options.roomOccupancy,
        })
      : null
    if (
      standing &&
      (stepped || standingId !== time.lastSpaceId || audioBasisKey !== time.lastRoomAudioBasisKey)
    ) {
      time.lastRoomNeighbour = heardNeighbourOf({
        closed: host.options.closedVents,
        plan: auditoryPlan,
        space: standing,
        at: visitor.pointer,
        namedOccupants: host.options.roomOccupancy,
      })
    } else if (!standing) time.lastRoomNeighbour = null
    time.lastRoomAudioBasisKey = audioBasisKey
    return auditoryPlan
  }
  function roomSound(plan: TierPlan, standing: Motion['standing'], stepped: boolean) {
    const auditoryPlan = roomNeighbour(plan, standing, stepped)
    const audioKey = standing
      ? roomAudioKey({
          closed: host.options.closedVents,
          spaceId: standing.id,
          doorways: auditoryPlan.doorways,
          namedOccupants: host.options.roomOccupancy,
          neighbour: time.lastRoomNeighbour,
        })
      : null
    if (standing && audioKey !== null && roomAudioNeeded(audioKey)) {
      const condition = time.conditionFor(standing, plan.tier)
      // Sabine on the volume the blueprint already gives, crossfaded over the
      // threshold: a cabin rings for half a second and the promenade for four.
      enterRoom({
        id: standing.id,
        key: audioKey,
        reverb: reverbTime(standing, plan.tier, condition.absorption),
        wallDistance: distanceToBoundary(visitor.pointer, standing.footprint),
        sound: roomSoundProfileOf(standing, condition, host.options.closedVents),
        neighbour: time.lastRoomNeighbour,
      })
    }
  }
  function arrive(standingId: string | null) {
    if (standingId !== time.lastSpaceId) {
      time.lastSpaceId = standingId
      // The ship is handed in because the doors may be passive: with the
      // aura up and no route prepared, every threshold is one of Voconte's
      // and comes out somewhere in the hideout that is not where you meant.
      const exit = doorExit(
        host.options.world,
        { spaceId: standingId, arrivedFrom: time.arrivedFrom },
        { ship: host.options.ship },
      )
      time.arrivedFrom = exit
      host.options.onArrive?.(standingId)
      if (exit) {
        visitor.goTo(exit)
        return true
      }
    }
    return false
  }
  function tunnel() {
    // Fugetsu's tunnel is a door rather than a room: it is crossed by
    // walking into the mouth, not by setting foot on the deck it stands on.
    // `wormFrom` is the end the last crossing put the visitor in, held until
    // they step out of it, or arriving would immediately send them back.
    const mouth = wormMouthAt(host.options.ship, host.options.world, {
      at: visitor.pointer,
      tierId: visitor.currentTierId,
    })
    if (!mouth) time.wormFrom = null
    else if (mouth !== time.wormFrom) {
      // Read before the crossing: the third one collapses the pair behind
      // it, and the visitor still has to come out somewhere.
      const ends = wormMouths(host.options.ship, host.options.world)
      const tunnel = host.options.onWorm?.(mouth, time.wormFrom)
      if (tunnel) {
        time.wormFrom = tunnel
        // Out of the far mouth rather than at the far room's door: a tunnel
        // whose exit was across the room would be a tunnel you fall out of.
        visitor.goTo(tunnel, { at: ends.find((end) => end.spaceId === tunnel)?.at })
        return true
      }
    }
    return false
  }
  return function arrivals({ plan }: FrameTime, motion: Motion, room: RoomFrame) {
    const stepped = listener(motion.standing)
    const standingId = pose(motion, room)
    roomSound(plan, motion.standing, stepped)
    return arrive(standingId) || tunnel()
  }
}
