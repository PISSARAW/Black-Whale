import type { Ship } from '../blueprint'
import type { Structure, Vec2 } from '@black-whale/scene-kit/tour/types'
import { type SolidHold, type TourCastResult, type TourWorld } from '../cast/types'

/**
 * Everything one cast against a solid works with.
 *
 * Gathered once by `castOnSolid` so the roster below can be flat: every entry
 * takes the same shape, and none of them has to find its target again.
 */
export type SolidCastContext = {
  world: TourWorld
  ship: Ship
  /** The solid as the blueprint has it, before anything the aura did to it. */
  structure: Structure
  /** What the aura has already done to it, if anything. */
  hold: SolidHold | undefined
  id: string
  heading: number
  /** A push of `metres` straight away from where the visitor stands. */
  away: (metres: number) => Vec2
  /** Which of The Sun and Moon's two hands cast. Only that one reads it. */
  mark: 'sun' | 'moon'
  /** Where the visitor stands, and in what: the beasts come up beside them. */
  at: Vec2
  standingIn: string | null
}

export type SolidCast = (ctx: SolidCastContext) => TourCastResult
