import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import { type RoomCast } from './roomContext'
import { barrageRoomCasts } from './room/barrage'
import { coerciveBeastRoomCasts } from './room/coercive-beast'
import { flockRoomCasts } from './room/flock'

/**
 * What each technique does to a room, one entry per kind.
 *
 * A table rather than one long switch: twenty-seven techniques that share a
 * target and nothing else. The order they are written in is the order the panel
 * lists them, which is the only order they have.
 */
export const ROOM_CASTS: Partial<Record<HatsuInteractionKind, RoomCast>> = {
  ...barrageRoomCasts,
  ...coerciveBeastRoomCasts,
  ...flockRoomCasts,
}
