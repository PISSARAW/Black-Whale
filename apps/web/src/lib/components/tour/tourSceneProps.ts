import TourSceneFallback from './TourSceneFallback.svelte'
import { type ComponentProps } from 'svelte'
import {
  type NenTechnique,
  type NenTechniqueAction,
  type NenTechniqueState,
} from '@black-whale/nen-engine'
import type { Ship } from '$lib/tour/blueprint'
import { type TourWorld } from '$lib/tour/hatsu'
import { type Apparition, type TourFlash } from '$lib/tour/apparitions'
import { type GrimmelPossession } from '$lib/tour/grimmel'
import { type EyeFeed } from '$lib/tour/morena'
import type { ConcertPerformance } from '$lib/tour/melodyConcert'
import type { LaplaceTimeline } from '$lib/tour/laplaceTimeline'
import { type TourDetailTag } from '$lib/tour/detailTag'
import { type ThirdPersonCamera } from './TourCameraPlacement'
import { type ConvertHandsCast } from '$lib/tour/ConvertHandsGesture'
import { type GhostwriterCue } from '$lib/tour/LovelyGhostwriterView'
import { type SkillHunterPropCue } from '$lib/tour/SkillHunterPropView'
import { type GalleryFakeCast } from '$lib/tour/galleryFake'
import { type WalkPose } from '$lib/tour/walkPose'
import type { GangwayPresentation } from '$lib/tour/gangwayLockdownView'
import { type ShipHour } from '$lib/tour/hour'
import { type RoomDetailMode } from '$lib/tour/TierView'
import { type NenOutcome } from '$lib/tour/nenPress'
import type { NenCauseEntry } from '$lib/tour/nenFeedback'
import type { Link, Space, Structure, Vec2, WallSegment } from '$lib/tour/types'
export interface Props {
  ship: Ship
  /** The deck being walked. Two-way: stairs change it from inside. */
  tierId: string
  /** The space the visitor currently stands in. */
  currentSpace?: Space | null
  availableLink?: { link: Link; to: string; shortcut?: boolean; metres?: number } | null
  deckTransitions?: boolean
  /** Whether the chapter 419 gangway is currently extended. */
  retractableGangwayOpen?: boolean
  gangwayLockdown?: boolean
  gangwayPresentation?: GangwayPresentation
  guidedRoute?: boolean
  /** Set to jump the visitor somewhere; cleared once honoured. */
  jumpTo?: string | null
  /**
   * Where in that space to land, for the one arrival that has a point rather
   * than a room: Halkenburg's arrow puts the visitor where it fell.
   */
  jumpAt?: Vec2 | null
  /** Optional facing for a jump owned by a game rather than a doorway. */
  jumpHeading?: number | null
  /** Optional vertical angle for a jump authored from a manga panel. */
  jumpPitch?: number | null
  /** Optional camera height for an aerial manga plan. */
  jumpEyeHeight?: number | null
  jumpCameraDistance?: number | null
  /** Published rooms to draw when an aerial plan excludes inferred connectors. */
  jumpVisibleSpaceIds?: readonly string[] | null
  /** Whether the pointer is captured, so the page can say how to get out. */
  engaged?: boolean
  /** Whether the walk is being driven by touch. */
  touch?: boolean
  /** Labels for the on-screen controls a touchscreen gets. */
  touchLabels: { move: string; cast: string }
  /** Labels for silencing and restoring the walk audio. */
  soundLabels: { silence: string; restore: string }
  /** Labels for the chapter 419 gangway control. */
  gangwayLabels?: { extend: string; retract: string }
  /**
   * What the door or stairwell within reach is called, worded for a button
   * rather than for a key. `null` when there is nothing to take.
   */
  touchUseLabel?: string | null
  /** Where the visitor stands, for the mini-map. */
  position?: Vec2
  /** Which way they face, in radians, for the mini-map cone. */
  heading?: number
  /** Vertical camera angle, exposed for games whose reticle targets body height. */
  lookPitch?: number
  /** Live eye displacement owned by a game, such as an Arena jump arc. */
  eyeHeightOffset?: number
  /** Presentation-only yaw and pitch impulse owned by the active game. */
  cameraImpulse?: Vec2
  /** Optional shoulder camera owned by a game layered over the walk. */
  thirdPerson?: ThirdPersonCamera | null
  /**
   * What Nen is currently doing to the ship. The scene is the only thing that
   * draws it; `$lib/tour/hatsu` is the only thing that decides it.
   */
  world?: TourWorld
  /** The colour of the technique holding the ship, for the aura shells. */
  auraColour?: string | null
  /** Standard Nen state of the first-person visitor. */
  nen?: NenTechniqueState
  /** Modes with their own Nen HUD still use the shared renderer without duplicating controls. */
  showNenControls?: boolean
  /** Lets a mode replace the Tour keyboard vocabulary with its own shared control scheme. */
  keyboardNen?: boolean
  modeKeyboard?: boolean
  onWalkPose?: (pose: WalkPose) => void
  laplace?: LaplaceTimeline
  laplaceAmbush?: boolean
  /** Freezes movement and scene shortcuts while a modal owned by the page is open. */
  inputDisabled?: boolean
  movementDisabled?: boolean
  concert?: ConcertPerformance
  auraReserve?: number
  receiveEchoes?: (echoes: import('$lib/tour/nenEchoes').Echo[]) => void
  /** Visible-but-disabled principles for modes that intentionally implement a subset. */
  nenAvailability?: Partial<Record<NenTechnique | 'hatsu' | 'action', boolean | string>>
  /** Controlled modes receive every accepted standard Nen action here. */
  onNenChange?: (action: NenTechniqueAction) => NenOutcome
  /** Canonical F delegated to a mode when it is not a scene-object action. */
  onPhysicalNenAction?: () => void
  /**
   * The one technique that is an event rather than a thing, and the count of
   * how many have been cast.
   *
   * A blast and a punch leave nothing standing, so they are not in the world:
   * the page hands one over, the walk plays it out and forgets it. The
   * sequence number is what makes casting the same blast at the same room
   * twice two events rather than one — the value is otherwise identical, and
   * an unchanged prop is not a second cast.
   */
  flash?: (TourFlash & { seq: number }) | null
  /** Whether a technique the walk answers to is active, so aiming is live. */
  aiming?: boolean
  /**
   * Whether the active technique can be turned on its own user.
   *
   * Black Voice is the reason this exists: the needle goes into a thing or
   * into the visitor, and the reticle is nearly always on something, so
   * aiming at nothing is not a gesture a walk can reliably make. The second
   * place on the wheel is that gesture — cast with an empty reticle,
   * whatever is actually in front.
   */
  selfCastable?: boolean
  /**
   * The two techniques the two keys play, when the aura in hand is two.
   *
   * Double Face is what this is for: the book is open on one page and a
   * ribbon is holding a second, and both are live. F plays the open page and
   * the second of the wheel plays the bookmarked one — which is the only
   * thing the scene has to know about it. Named, because a phone has no keys
   * and the wheel says which place is which. `null` under everything else.
   */
  hands?: { first: string; second: string } | null
  /**
   * The three airs the wheel plays, when what is in hand is an instrument
   * rather than a technique to be aimed.
   *
   * Enchanting Music is the whole of it: the flute is materialized for as
   * long as the aura is up, and which piece is played is chosen at the moment
   * of playing — F for the lively one, and the wheel for the soft and the
   * sharp. Named, for the same reason the two pages are: a phone has no keys,
   * and the wheel has to say which piece each place plays. `null` elsewhere.
   */
  tunes?: { first: string; second: string; third: string } | null
  /**
   * Whether the technique in hand is cast with two hands rather than one.
   *
   * The Sun and Moon is the whole of it: one hand puts the sun on and the
   * other the moon, and which of the two a thing wears decides what it does
   * when it meets another. So the second place on the wheel is the second
   * hand here as well. Unnamed, unlike the book's two pages and the flute's
   * three airs, because the marks themselves are the labels.
   */
  twoHanded?: boolean
  /**
   * What the thing already cast is to be told to do next, named.
   *
   * A double, an owl and an insect are sent out once and then keep taking
   * orders — watch, follow, wander, film — and the order is not a second
   * cast, it is a word to something already standing there. It rides the
   * same wheel all the same: two things in one technique means two places
   * on it, whichever kind of thing the second one is. `null` under
   * everything that is only ever cast.
   */
  orders?: string | null
  /** Give that order. Called instead of a cast when the wheel lands on it. */
  onOrder?: () => void
  /**
   * Paint the deck in what it is worth as evidence rather than in what its
   * rooms are for: the reveal. It changes nothing about the ship — the same
   * walls, the same solids — only what the surfaces say about themselves.
   */
  reveal?: boolean
  /** Context-specific room dressing for a mode that reuses the tour renderer. */
  roomDetailMode?: RoomDetailMode
  /**
   * Where the visitor has sat down, if they have.
   *
   * The walk is a walk, and one thing aboard is not: Morena's game is played
   * sitting at a table opposite the person dealing it. Sat down, the legs
   * stop answering — no keys, no stick, no stairs — and the head keeps
   * looking around, which is the whole of what a seated body still does. The
   * eye drops to `eye` metres above the deck, because a chair is the reason
   * the table is at chin height.
   *
   * `null` everywhere else, and the walk is unchanged by it.
   */
  seated?: { at: Vec2; heading: number; eye: number } | null
  /**
   * Things to draw that the ship is not holding.
   *
   * `apparitionsOn` answers what Nen has left standing, which is the only
   * thing the walk itself puts in a room. A page that owns some other state —
   * a hand of cards on a table — hands its own list in here and gets the same
   * treatment: built once, keyed on `id`, moved rather than rebuilt.
   */
  freeCrowd?: boolean
  extras?: Apparition[]
  landingActors?: (tierId: string, spaceId: string) => Apparition[]
  /** Moving solids supplied by a game layered over the walk. */
  collisionWalls?: WallSegment[]
  /** Named canonical bodies by room; sound may react without drawing a crowd. */
  roomOccupancy?: Readonly<Record<string, number>>
  /** Mode-owned injury or boost applied to ordinary walking pace. */
  drive?: import('./sceneDrive').SceneDrive
  paceMultiplier?: number
  nenCauses?: readonly NenCauseEntry[]
  staggered?: boolean
  french?: boolean
  /**
   * What a camera the page has put in the room is looking at.
   *
   * The walk already insets a second picture in the corner whenever Little
   * Eye has been sent somewhere — that inset *is* the technique, and an
   * insect flying a room nobody can see through is a fly. The table plays the
   * same technique from a hand's width above the cards, so it hands its own
   * camera in here and gets the same corner: where the eye is, what it is
   * pointed at, and nothing else. `null` when there is no eye at the table.
   */
  feed?: EyeFeed | null
  /**
   * And what a camera the page has already *taken* is showing.
   *
   * The same shape and the opposite tense. `feed` is live — the picture goes
   * when the thing making it goes — and this is a recording, so it takes the
   * corner the walk already keeps for playback: the bird's ten seconds are
   * inset bottom right, and so is this. Whatever is in it was filmed by
   * something that is not filming any more.
   */
  record?: EyeFeed | null
  /**
   * A colour the whole room is standing in, or `null` for the ship's own.
   *
   * Not a light and not an overlay: the ambient *is* the exposure here — the
   * image is baked into the vertices and one flat white constant is what
   * shows it — so colouring that constant colours everything the room is
   * made of at once, which is the only honest way to say "the room is not
   * itself at the moment". The air takes it too, or the far end of a space
   * would stay the ship's own near-black and give the lie away.
   *
   * Parallel Future is what this is for: ten seconds are owed back, and until
   * they are paid the visitor is somewhere everybody else has already been.
   */
  tint?: number | null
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
  /**
   * Fired when the visitor takes hold of what is down the reticle.
   *
   * A click, or a tap that went nowhere. What it means is entirely the page's:
   * the scene knows it was card `hand-joker` and nothing whatever about what
   * playing a Joker does.
   */
  onPick?: (id: string) => void
  /**
   * Whether a click with the pointer held is a cast.
   *
   * It is, on the walk: the reticle is where the aura goes and the mouse is
   * the only thing pointing anywhere. At Morena's table it is not — the mouse
   * is how a card is chosen, and a technique spent by a stray click on the
   * wood would be the game playing itself. F still casts in both places.
   */
  castOnClick?: boolean
  /** The room down the reticle, mirrored out for the read-out. */
  aimedAt?: Space | null
  /** The solid down the reticle, for the techniques that work on solids. */
  aimedSolidAt?: Structure | null
  /** A sourced visual surface under the reticle; never treated as a movable solid. */
  aimedDetailAt?: TourDetailTag | null
  /**
   * Fired when the visitor casts on what they are facing.
   *
   * `hand` is which wheel position cast: a quick H is first, H then 2 is second. What that means
   * is the page's business — a second page of the book, or the second of a
   * technique's two hands — and the scene only reports which was pressed.
   */
  hanzoContactExercise?: boolean
  onHanzoContact?: () => void
  bookPageName?: (kind: string) => string
  onBookShortcut?: () => void
  convertHandsExercise?: boolean
  convertHandsCast?: ConvertHandsCast | null
  onConvertHandsContact?: (sequence: number, touched: boolean) => void
  galleryFakeCast?: GalleryFakeCast | null
  onGalleryFakeContact?: (sequence: number, touched: boolean) => boolean
  onGalleryFakeEnd?: (sequence: number) => void
  skillHunterProp?: SkillHunterPropCue | null
  ghostwriterCue?: GhostwriterCue | null
  chainPrisoner?: string | null
  chainTarget?: { sequence: number; id: string } | null
  onChainContact?: (sequence: number, arrived: boolean) => void
  grimmelActive?: boolean
  grimmelCanCast?: boolean
  grimmelPossession?: GrimmelPossession | null
  grimmelBodyName?: string
  onGrimmelImpact?: (possession: GrimmelPossession) => void
  fireGrimmel?: (() => void) | null
  onCast?: (
    spaceId: string | null,
    solidId: string | null,
    hand: 'first' | 'second' | 'third',
  ) => void
  /** Standard H-key entry point, separate from clicks and physical F actions. */
  onHatsu?: (
    spaceId: string | null,
    solidId: string | null,
    hand: 'first' | 'second' | 'third',
  ) => void
  /** Exceptional abilities which remain usable after entering Zetsu. */
  hatsuAllowedInZetsu?: boolean
  /** Abilities, such as Parallel Future, which cannot be activated before Zetsu. */
  hatsuRequiresZetsu?: boolean
  /** Fired whenever the visitor sets foot in a different space. */
  onArrive?: (spaceId: string | null) => void
  /**
   * Asked every couple of seconds while Chrollo's fish are loose.
   *
   * They eat what they touch, and what they touch is a matter of how long
   * they have been swimming — which is the scene's clock and nobody else's.
   * What they take is still the pure layer's decision.
   */
  onFish?: () => void
  /**
   * Asked every few seconds while Secret Window's free bird is out.
   *
   * The bird is the other thing aboard that moves without being cast at: it
   * works its way through the ship a door at a time, on the same clock the
   * fish feed on. Which door it takes is the pure layer's decision.
   */
  onOwl?: () => void
  /**
   * Asked once a second while a bird is materialized.
   *
   * Secret Window holds for twenty seconds and then it is gone. The count is
   * the clock's, so the walk says only that a second went by; what that does
   * to the bird, and what it hands back when the twenty are up, is the pure
   * layer's.
   */
  onOwlSecond?: () => void
  /**
   * Asked every tenth of a second while The Sun and Moon has anything marked.
   *
   * The marks close on each other and go off when they touch, which is the
   * one thing in the walk that happens between casts rather than on one. The
   * clock is the same one the drift is drawn off — so what is seen touching
   * is what detonates — and `delta` is how much of a second went by, because
   * the tick is not owed by a frame that dropped.
   */
  onPolarity?: (seconds: number, delta: number) => void
  /**
   * Asked every few seconds while Little Eye's insect is out scouting.
   *
   * The bird is the other thing aboard that moves without being cast at: it
   * works its way through the ship a door at a time, on the same clock the
   * fish feed on. Which door it takes is the pure layer's decision.
   */
  onScout?: () => void
  /**
   * Asked every couple of seconds while a Guardian Spirit Beast is working.
   *
   * Three of them keep going after the cast — Tubeppa's melts what is in the
   * room, Luzurus's reels in what it caught and eats it, Salé-salé's fills
   * the room a part at a time — and all three are the same kind of event as
   * the fish feeding: something that happens on the clock rather than on a
   * key. What one step of each takes is the pure layer's decision.
   */
  onBeast?: () => void
  /**
   * Asked when the visitor walks into the coin off Zhang Lei's wheel.
   *
   * The same shape as the tunnel: a thing hanging in a room that is taken by
   * going and standing where it is, rather than by aiming at it. What taking
   * it is worth is the pure layer's.
   */
  onCoin?: (spaceId: string) => void
  /**
   * Whether the technique in hand is one that throws a thread.
   *
   * Machi's stitches mend, and the walk has nothing torn in it that a visitor
   * can reach on foot — so what the thread is for here is reaching it: it
   * takes hold of whatever is down the reticle and pulls. The cast itself
   * goes through `onCast` exactly as every other one does; this only says
   * that the walk should also swing.
   */
  swings?: boolean
  /**
   * Whether the technique in hand pulls its own user along the strand.
   *
   * Bungee Gum's propulsion, and the reason it is not `swings`: the gum aimed
   * at a thing brings the *thing* in, and only the gum aimed at nothing turns
   * round and brings the visitor. So this rides the same arc Machi's thread
   * rides — the ship has one way of carrying a body across a gap and there is
   * no reason to draw a second — but only on the cast with the reticle empty,
   * which is the one the rules answer with `gum-propulsion`.
   */
  propels?: boolean
  /**
   * The body the visitor has a filament on, and where it is standing.
   *
   * Bungee Gum on a person is a hold in `cast/` rather than `TourWorld.gum` —
   * the walk keeps what is done to people apart from what is done to the ship
   * on purpose — so the far end of the strand is handed in rather than looked
   * up. `null` while nobody is stuck, which is most of the walk.
   */
  gumOn?: { spaceId: string; at: Vec2 } | null
  /**
   * Asked, on the same arrival, where Fugetsu's tunnel comes out — or `null`
   * when the visitor did not step into either of its ends.
   */
  onWorm?: (spaceId: string | null, arrivedFrom: string | null) => string | null
  /**
   * What time it is aboard, at the event the walk is projecting.
   *
   * Two windows in three hundred and fourteen spaces read this and nothing
   * else does — an unlit corridor is black at every hour by construction. The
   * hour itself is not worked out here: it is arbitrated on the server, off
   * the same voyage clock `/ship` reads, so the sky behind the bay agrees with
   * the people the same projection put in the rooms. See `$lib/tour/hour`.
   */
  hour?: ShipHour
  /** Shown while three.js and the first deck are being prepared. */
  loadingLabel: string
  /** Shown instead of the walk when the browser cannot give us WebGL. */
  unsupportedLabel: string
  unavailable?: boolean
  fallbackActions?: ComponentProps<typeof TourSceneFallback>['actions']
  /** Optional bindable for capturing the pure canvas */
  closedVents?: readonly string[]
  inspectLight?: boolean
  studio?: import('$lib/tour/photoStudio').PhotoStudio | null
  takeScreenshot?: (() => Promise<Blob | null>) | null
  /** Gyo mode toggle */
  gyoMode?: boolean
  /** Whether the visitor's nodes are open. Before that, aura is only a pressure. */
  awakened?: boolean
}
