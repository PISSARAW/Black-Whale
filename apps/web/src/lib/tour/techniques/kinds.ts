import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import { SOLID_CASTS } from './solidActions'
import { BODY_CASTS } from './bodyCasts'
import { ROOM_CASTS } from './roomActions'

/**
 * Which kinds the walk has a cast written for, by the thing it is aimed at.
 *
 * Exported so the invariant can be tested rather than trusted: what the walk
 * renders must be a subset of what the modules declare in their interaction
 * manifests, or the gate standing in front of each of these tables would
 * refuse a cast the walk used to perform. `nen/targeting.test.ts` holds it.
 */
export const TOUR_CAST_KINDS: Record<'solid' | 'body' | 'room', Set<HatsuInteractionKind>> = {
  solid: new Set(Object.keys(SOLID_CASTS) as HatsuInteractionKind[]),
  body: new Set(Object.keys(BODY_CASTS) as HatsuInteractionKind[]),
  room: new Set(Object.keys(ROOM_CASTS) as HatsuInteractionKind[]),
}
