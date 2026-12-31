import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import { FLOCK_BIRDS } from '../../effects'
import { without } from '../world'
import { type RoomCast } from '../roomContext'

export const flockRoomCasts = {
  /**
   * Bird Manipulation, which is two gestures with one key and the reticle
   * decides which.
   *
   * Aimed across the ship, it is what the walk already did: a bird goes to that
   * room and comes back with what the room rests on. Aimed at the room the
   * visitor is standing in, it is ch. 320 — the birds converge on the person
   * who called them, and go on circling her until she sends them off again. So
   * a second call in the same room disperses rather than doubling the flock: a
   * count that climbed every time the key was pressed would be a claim about
   * how many birds Cluck has, and the archive does not give one.
   */
  flock: ({ world, target, standingIn }) => {
    if (standingIn === target.id) {
      if (world.flock?.spaceId === target.id) {
        return {
          world: { ...world, flock: null },
          report: { kind: 'flock-dispersed', spaceId: target.id },
        }
      }
      return {
        world: { ...world, flock: { spaceId: target.id, birds: FLOCK_BIRDS } },
        report: { kind: 'flock-gathered', spaceId: target.id, birds: FLOCK_BIRDS },
      }
    }
    const dispatches = [target.id, ...without(world.dispatches, (id) => id === target.id)].slice(
      0,
      8,
    )
    return { world: { ...world, dispatches }, report: { kind: 'dispatched', spaceId: target.id } }
  },

  elastic: ({ world, target }) => ({
    world: { ...world, gumTraps: [...new Set([...world.gumTraps, target.id])] },
    report: { kind: 'gum-trap-set', spaceId: target.id },
  }),
} satisfies Partial<Record<HatsuInteractionKind, RoomCast>>
