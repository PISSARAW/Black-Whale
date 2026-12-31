import type { Ship } from '$lib/tour/blueprint'
import { type TourReport, type TourWorld } from '$lib/tour/hatsu'
import type { Heard } from '$lib/tour/cast/hearing'
import type { Space, Structure } from '@black-whale/scene-kit/tour/types'
import { type HatsuInteractionKind, type HatsuProfile } from '$lib/nen/hatsuRegistry'
import { type AbilitySurfaceAdapter } from '$lib/nen/abilityPresentation'
export interface Props {
  ship: Ship
  profile: HatsuProfile
  /**
   * Whether this technique is one the walk can honour. A technique that works
   * on what a page says still gets the panel — it has to say why nothing is
   * happening, and what the aura is still holding from before it.
   */
  castable: boolean
  world: TourWorld
  report: TourReport | null
  /** The room down the reticle, or `null` when the walk is not engaged. */
  aimedAt: Space | null
  /** The solid down the reticle, for the techniques that work on solids. */
  aimedSolidAt: Structure | null
  /** Where the visitor stands, which the dial reads a distance off. */
  at: [number, number]
  standingIn: string | null
  /**
   * Whether the visitor has no keyboard, which changes what the controls are.
   * The same casts are there — they are the buttons in the corner of the walk
   * — so what is listed stays, and the keys come off it.
   */
  touch?: boolean
  nameOf: (entity: { name: string; nameFr: string }) => string
  /** What a room rests on, in the visitor's language: the flock brings it back. */
  sourceOf: (entity: { source: string; sourceFr: string }) => string
  /**
   * A body of the cast under its own name, by character id.
   *
   * One line of the panel needs it: the face the visitor is wearing. The HUD
   * has no cast of its own and is not being given one — it is handed the
   * resolver the page already built for the body read-out.
   */
  personName: (characterId: string) => string
  /**
   * What the ear picks up in this room, or `null` for a technique that has no
   * ear. Melody's, and computed by the page for the reason `personName` is:
   * the panel has no cast of its own and is not being given one.
   */
  heard?: Heard | null
  /** Live module bridge when the walk can execute this ability's canonical uses. */
  abilityAdapter?: AbilitySurfaceAdapter | null
  onRelease: () => void
  /** Walks the double on to her next watch — the wheel's second place. */
  onCycleDouble: () => void
  /** Walks Secret Window on to its next bird — the same place, that aura. */
  onCycleOwl: () => void
  /** Walks Little Eye's insect on to its next order — the same place. */
  onCycleEye: () => void
  /** Casts a page of the book at whatever the visitor is aiming at. */
  onCastPage: (kind: HatsuInteractionKind) => void
  /**
   * The cast the keys make, for a visitor working the panel instead.
   *
   * Two of them under Double Face, and three under the flute — where the
   * hand is which air is played rather than which page.
   */
  onCastHand: (hand: 'first' | 'second' | 'third') => void
  /** Moves Double Face's ribbon to the other page, which swaps the two keys. */
  bookAction: 'reopen' | 'pin' | 'turn' | null
  onBookAction: () => void
  onSelfInjury: (severity: 'light' | 'medium' | 'severe') => void
}
