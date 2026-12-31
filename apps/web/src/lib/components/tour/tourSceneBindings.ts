import type { TourDetailTag } from '$lib/tour/detailTag'
import type { GangwayPresentation } from '$lib/tour/gangwayLockdownView'
import type { Link, Space, Structure, Vec2 } from '@black-whale/scene-kit/tour/types'

export interface DeckBindings {
  /** The deck being walked. Two-way: stairs change it from inside. */
  tierId: string
  /** The space the visitor currently stands in. */
  currentSpace?: Space | null
  availableLink?: { link: Link; to: string } | null
  /** Whether the chapter 419 gangway is currently extended. */
  retractableGangwayOpen?: boolean
  gangwayPresentation?: GangwayPresentation
  /** Set to jump the visitor somewhere; cleared once honoured. */
  jumpTo?: string | null
  /**
   * Where in that space to land, for the one arrival that has a point rather
   * than a room: Halkenburg's arrow puts the visitor where it fell.
   */
  jumpAt?: Vec2 | null
}

export interface VisitorBindings {
  /** Whether the pointer is captured, so the page can say how to get out. */
  engaged?: boolean
  /** Whether the walk is being driven by touch. */
  touch?: boolean
  /** Where the visitor stands, for the mini-map. */
  position?: Vec2
  /** Which way they face, in radians, for the mini-map cone. */
  heading?: number
  /** Vertical camera angle, exposed for games whose reticle targets body height. */
  lookPitch?: number
  /** The room down the reticle, mirrored out for the read-out. */
  aimedAt?: Space | null
  /** The solid down the reticle, for the techniques that work on solids. */
  aimedSolidAt?: Structure | null
  /** A sourced visual surface under the reticle; never treated as a movable solid. */
  aimedDetailAt?: TourDetailTag | null
  /**
   * The `id` of the extra down the reticle, mirrored out.
   *
   * The room and the solid are found by walking the floor plan, which is what
   * a wall is: a line on a deck. A card is not on the deck plan at all — it is
   * eleven centimetres of table, and the only honest way to ask which one a
   * seated visitor is looking at is to trace the ray at it. So this is the one
   * thing in the walk that is picked rather than computed, and only the things
   * the page marked `pick` are in the running.
   */
  aimedExtra?: string | null
}

export interface SceneActions {
  unavailable?: boolean
  studio?: import('$lib/tour/photoStudio').PhotoStudio | null
  takeScreenshot?: (() => Promise<Blob | null>) | null
  fireGrimmel?: (() => void) | null
}

export interface JumpView {
  /** Optional facing for a jump owned by a game rather than a doorway. */
  jumpHeading?: number | null
  /** Optional vertical angle for a jump authored from a manga panel. */
  jumpPitch?: number | null
  /** Optional camera height for an aerial manga plan. */
  jumpEyeHeight?: number | null
  jumpCameraDistance?: number | null
  /** Published rooms to draw when an aerial plan excludes inferred connectors. */
  jumpVisibleSpaceIds?: readonly string[] | null
}

/** Writable values shared between the page and the mounted renderer. */
export type SceneOutputs = DeckBindings & VisitorBindings & SceneActions
