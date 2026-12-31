import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import type { Ship } from '../blueprint'
import {
  type TourBody,
  type TourCastInput,
  type TourCastResult,
  type TourWorld,
} from '../cast/types'

/**
 * One cast on the visitor themselves.
 *
 * The two that do take a target say so here rather than in the roster: Kurton
 * loads a solid while he is being ridden, and Metamorphosen needs a thing to
 * take the shape of.
 */
/** Everything one cast on the visitor works with, gathered once by `castOnBody`. */
export type BodyCastContext = {
  world: TourWorld
  ship: Ship
  body: TourBody
  /** The cast as it came in — the two that take a target read it from here. */
  kind: HatsuInteractionKind
  input: TourCastInput
  /** The same world with the visitor changed and nothing else. */
  withBody: (patch: Partial<TourBody>) => TourWorld
}

export type BodyCast = (ctx: BodyCastContext) => TourCastResult
