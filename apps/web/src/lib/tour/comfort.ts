/**
 * How the walk is driven, kept between visits.
 *
 * A first-person camera is not a neutral thing to put in front of someone. A
 * 72° field of view on a 320 mm laptop screen is a fisheye, a mouse
 * sensitivity that suits one hand is unusable in another, and a view that
 * swings while the body does not is what actually makes people ill. None of
 * that has a right answer, so all of it is the visitor's to set — and the
 * settings survive a reload, because being made to dial them in again on every
 * visit is the same as not having them.
 *
 * `prefers-reduced-motion` is a ceiling, not merely an initial suggestion. A
 * stored lively setting may never turn head bob or continuous movement back on
 * while the operating system asks for less motion.
 */
import { writable } from 'svelte/store'
import type { QualitySetting } from './quality'
import type { ShipHourChoice } from './sky'

const KEY = 'black-whale:tour-comfort'

const QUALITY_SETTINGS: readonly QualitySetting[] = ['auto', 'low', 'high']

const SHIP_HOUR_CHOICES: readonly ShipHourChoice[] = [
  'canon',
  'morning',
  'noon',
  'evening',
  'night',
]

export interface Comfort {
  /** Vertical field of view, in degrees. */
  fov: number
  /** Multiplier on the mouse and finger look speed. 1 is the default hand. */
  sensitivity: number
  /**
   * Turn in fixed steps rather than continuously — the arrows always snap, this
   * makes the mouse and the finger do it too.
   */
  snapTurn: boolean
  /** The size of one snap, in degrees. */
  snapAngle: number
  /**
   * Do not walk at all: the deck is reached by jumping from the plan or the
   * index, which removes the moving camera without removing the ship.
   */
  jumpOnly: boolean
  /**
   * How far the light the visitor carries reaches, in metres. Zero puts it out.
   *
   * The ship lights itself — every room by its own fittings, baked into the deck
   * — and this is the one light left that is not the ship's. It exists because a
   * stairwell the deck plans put no lamp over is genuinely dark, and being unable
   * to see the step in front of you is not atmosphere, it is a wall.
   *
   * A setting rather than a constant, and one that goes all the way to nothing,
   * because the two visitors who want it are asking for opposite things: one
   * wants to see the steps, and one wants the ship exactly as lit as the ship is.
   * Neither is wrong, and the reconstruction has no business deciding for them.
   */
  nightLight: number
  /**
   * How much of the head's rise and fall the visitor wants, 0 to 1.
   *
   * A camera gliding at a constant eye height is a drone, not somebody walking,
   * and the whole of what fixes that is a few centimetres of movement below the
   * threshold anyone would consciously name. Which is exactly why it has to be a
   * setting: a swing the body did not make is the thing that actually makes
   * people ill, and the visitors it makes ill are not the ones who can tell you
   * in advance how much of it they can take.
   */
  headBob: number
  /**
   * A multiplier on how fast the visitor walks and runs.
   *
   * The walk is slow on purpose — see `WALK_SPEED`, where the case is that a
   * hall 450 m long stops meaning anything if it is crossed in half a minute —
   * and the tour never needed walking to cover ground: the plan and the index
   * put anyone in any room. But "the scale is the point" is an argument about
   * the ship, not about somebody's afternoon, and a visitor who finds it a
   * crawl is not wrong either.
   */
  walkPace: number
  /**
   * A multiplier on the exposure of the whole picture, before the filmic curve.
   *
   * The ship is dark, and that is an assertion rather than an oversight: the day
   * enters this hull through two openings in three hundred and fourteen spaces,
   * and everywhere else the voyage happens under filaments. Nothing here is
   * allowed to soften that — see `docs/tour-heure.md` for why a "morning" that
   * brightened a Tier 5 corridor would be an envmap that does not say its name.
   *
   * But the screen, the room it is in and the eyes in front of it are not in the
   * blueprint. A visitor reading this on a laptop in daylight is being shown a
   * true picture they cannot see, and that is a fact about their afternoon, not
   * about the Black Whale. So the dial is the aperture and nothing else.
   *
   * Monotone and with no hue rotation, which is what keeps it honest: the warm
   * filaments and the one cold sky are ordered by value, and a multiplier
   * cannot reorder them. Applied before `ACESFilmicToneMapping`, so what is
   * written above white — a fitting at 2,4, a pane at 1,28 — still saturates
   * first at every setting. Turned up or down, the visitor sees the same ship.
   */
  exposure: number
  /**
   * How much the walk is allowed to spend on the picture.
   *
   * `auto` is the driver string's verdict — see `$lib/tour/quality` — and the
   * other two are the visitor overruling it. Both directions are real requests:
   * a laptop that reports a discrete card and then throttles wants `low`, and a
   * machine whose GPU string says `intel` because the browser is masking it
   * wants `high`. Neither is something a detection can be made to get right,
   * which is why it is here and not in the renderer.
   */
  quality: QualitySetting
  /**
   * What time it is behind the two windows.
   *
   * `canon` is the projection's verdict — the walk already places an event, and
   * the people it puts aboard are aboard at that hour, so the sky behind the bay
   * follows them. The other four are the visitor overruling it, which is
   * `quality`'s doctrine word for word: the projection picks the default, the
   * visitor sets the dial.
   *
   * `noon` is the way out for anyone who wants the one state the manga draws
   * and nothing derived from it. It changes what is behind two windows out of
   * three hundred and fourteen spaces and nothing else whatever: no corridor is
   * lit or unlit by this setting.
   */
  shipHour: ShipHourChoice
  /**
   * Whether the visitor's own Ten is shown to them.
   *
   * Ten is the one state nobody chooses: aura up, doing nothing, permanently.
   * So its presentation is permanent too — a shell drawn around the camera, a
   * swim over the whole frame, and a held tone under everything — and a
   * permanent effect is exactly the kind that stops being information and
   * becomes a thing between the visitor and the ship. Someone who came for the
   * deck and not for the aura is entitled to look at the deck.
   *
   * It hides nothing but the resting skin: raise a Ren, gather a Ko, spread a
   * Ryu, open an En, mark an object with Shu, and all of it shows and sounds
   * exactly as before. The state itself never changes — see `isAuraAtRest` —
   * so Zetsu remains the only way to actually put the aura away, and a visitor
   * with this off is still, to everyone aboard, a body holding Ten.
   */
  restingAura: boolean
}

export const FOV_RANGE = [55, 100] as const
export const SENSITIVITY_RANGE = [0.25, 2.5] as const
export const SNAP_ANGLE_RANGE = [15, 90] as const
/** Out, to a couple of paces of floor. Never a torch: see `nightLight`. */
export const NIGHT_LIGHT_RANGE = [0, 12] as const
/** Off, to half again what the walk was tuned at. Past that it is seasickness. */
export const HEAD_BOB_RANGE = [0, 1.5] as const
/** A stroll, to a little over three times the walk. */
export const WALK_PACE_RANGE = [0.75, 2.5] as const
/**
 * A stop down, to two thirds of a stop up.
 *
 * Narrow on purpose, and not symmetrical. Below 0,75 the shadowed steel goes
 * under what a screen can separate from black and the walk stops being lit at
 * all; above 1,6 the filaments have rolled off the top of the filmic curve and
 * everything that was above white is one flat white, which is the very thing
 * `WINDOW_GLOW` and `LAMP_PEAK` are written above it to avoid.
 */
export const EXPOSURE_RANGE = [0.75, 1.6] as const

const LIVELY: Comfort = {
  fov: 72,
  sensitivity: 1,
  snapTurn: false,
  snapAngle: 45,
  jumpOnly: false,
  nightLight: 8,
  // Under 1 rather than at it: the amplitudes in `bobOf` are already meant to
  // sit below what anyone notices, and the default should be the setting that
  // needs turning up by the people who want to feel it rather than down by
  // everyone else.
  headBob: 0.7,
  walkPace: 1,
  // One, which is the picture as it is tuned. A default that brightened the
  // ship would be the reconstruction deciding the room the visitor is sitting
  // in, and it has no way of knowing it.
  exposure: 1,
  quality: 'auto',
  // The projection's own hour. A default of `noon` would be the walk quietly
  // refusing the clock it already reads.
  shipHour: 'canon',
  // Shown. A walk that started with the visitor's own aura hidden would be
  // teaching Nen by leaving it out: the resting skin is how anyone finds out
  // they are carrying one.
  restingAura: true,
}

const CALM: Comfort = {
  fov: 62,
  sensitivity: 0.6,
  snapTurn: true,
  snapAngle: 30,
  jumpOnly: true,
  // A visitor who has asked their system for less movement is not asking for a
  // darker ship, and jumping from room to room does not make a dark stairwell
  // easier to read. Left where the walk leaves it.
  nightLight: 8,
  // The one setting `prefers-reduced-motion` is literally about: a head that
  // rises and falls under a body that is being slid along the deck is the
  // textbook case, and a visitor who has asked their system for less movement
  // has already answered this question.
  headBob: 0,
  // Slower again, because a reduced-motion visitor who is walking at all is
  // walking to look at something.
  walkPace: 0.85,
  // Reduced motion is a request about movement, not about brightness: a
  // visitor who has asked their system for less movement has not asked for a
  // paler ship. Left where the walk leaves it, like the night-light.
  exposure: 1,
  // Reduced motion is a request about movement, not about fidelity. The palier
  // is left to the machine, the same as for anyone else.
  quality: 'auto',
  // Nor about the hour: the light behind the bay is a fact of the timeline, and
  // a visitor who asked for less movement did not ask for a different voyage.
  shipHour: 'canon',
  // Left on, like the night-light: the movement in the resting aura is the
  // refraction swim, and `prefersReducedMotion` already zeroes that pass
  // wholesale. Hiding the shell as well would be answering a question about
  // movement with an answer about Nen.
  restingAura: true,
}

/** Whether the system has been asked for less movement. */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

export const reducedMotion = writable(false)

/** Apply the system's non-negotiable motion ceiling without changing visual fidelity. */
export function enforceReducedMotion(value: Comfort, reduced: boolean): Comfort {
  if (!reduced) return value
  return {
    ...value,
    fov: Math.min(value.fov, CALM.fov),
    sensitivity: Math.min(value.sensitivity, CALM.sensitivity),
    snapTurn: true,
    jumpOnly: true,
    headBob: 0,
    walkPace: Math.min(value.walkPace, CALM.walkPace),
  }
}

/** The defaults for this visitor, before anything they have set themselves. */
export function comfortDefaults(reduced = prefersReducedMotion()): Comfort {
  return { ...(reduced ? CALM : LIVELY) }
}

const clamp = (value: number, [low, high]: readonly [number, number]) =>
  Math.min(high, Math.max(low, value))

/**
 * One stored field read back, or the default.
 *
 * Three of these rather than one branch per field inline: the settings are a
 * list that grows, and a validator written as a straight line grows a branch
 * with it until nothing can be checked without reading all of it.
 */
const readNumber = (value: unknown, range: readonly [number, number], fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? clamp(value, range) : fallback

const readFlag = (value: unknown, fallback: boolean): boolean =>
  typeof value === 'boolean' ? value : fallback

const readQuality = (value: unknown, fallback: QualitySetting): QualitySetting =>
  QUALITY_SETTINGS.includes(value as QualitySetting) ? (value as QualitySetting) : fallback

const readShipHour = (value: unknown, fallback: ShipHourChoice): ShipHourChoice =>
  SHIP_HOUR_CHOICES.includes(value as ShipHourChoice) ? (value as ShipHourChoice) : fallback

/**
 * A stored setting read back, field by field.
 *
 * Anything missing or out of range falls back to the default rather than
 * failing: the shape of this grows over time, and an old entry in a visitor's
 * browser must not be able to hand the camera a field of view of zero.
 */
export function readComfort(raw: string | null, reduced = prefersReducedMotion()): Comfort {
  return effectiveComfort(storedComfort(raw), reduced)
}

function storedComfort(raw: string | null): Partial<Comfort> {
  if (!raw) return {}
  try {
    const stored: unknown = JSON.parse(raw)
    if (stored && typeof stored === 'object' && !Array.isArray(stored)) return stored
  } catch {
    // Invalid settings fall back to the system's defaults.
  }
  return {}
}

function effectiveComfort(stored: Partial<Comfort>, reduced: boolean): Comfort {
  const defaults = comfortDefaults(reduced)
  return enforceReducedMotion(
    {
      fov: readNumber(stored.fov, FOV_RANGE, defaults.fov),
      sensitivity: readNumber(stored.sensitivity, SENSITIVITY_RANGE, defaults.sensitivity),
      snapTurn: readFlag(stored.snapTurn, defaults.snapTurn),
      snapAngle: readNumber(stored.snapAngle, SNAP_ANGLE_RANGE, defaults.snapAngle),
      jumpOnly: readFlag(stored.jumpOnly, defaults.jumpOnly),
      nightLight: readNumber(stored.nightLight, NIGHT_LIGHT_RANGE, defaults.nightLight),
      headBob: readNumber(stored.headBob, HEAD_BOB_RANGE, defaults.headBob),
      walkPace: readNumber(stored.walkPace, WALK_PACE_RANGE, defaults.walkPace),
      exposure: readNumber(stored.exposure, EXPOSURE_RANGE, defaults.exposure),
      quality: readQuality(stored.quality, defaults.quality),
      shipHour: readShipHour(stored.shipHour, defaults.shipHour),
      restingAura: readFlag(stored.restingAura, defaults.restingAura),
    },
    reduced,
  )
}

export const comfort = writable<Comfort>(comfortDefaults(false))

// Keep explicit settings only so fields missing from an older profile can
// still use the current system defaults without being saved as new choices.
let requested: Partial<Comfort> = {}
let stopMotionWatch: (() => void) | null = null

export function watchReducedMotion(): () => void {
  stopMotionWatch?.()
  if (typeof window === 'undefined' || !window.matchMedia) return () => {}
  const query = window.matchMedia('(prefers-reduced-motion: reduce)')
  const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY)
  requested = storedComfort(raw)
  const sync = () => {
    reducedMotion.set(query.matches)
    comfort.set(effectiveComfort(requested, query.matches))
  }
  query.addEventListener?.('change', sync)
  sync()
  stopMotionWatch = () => query.removeEventListener?.('change', sync)
  return stopMotionWatch
}

/**
 * Reads the stored settings in. Called from the walk on mount, not at module
 * scope: the server has no `localStorage` and no media query to ask.
 */
export function loadComfort() {
  watchReducedMotion()
}

export function setComfort(change: Partial<Comfort>) {
  requested = { ...requested, ...change }
  if (typeof localStorage !== 'undefined') localStorage.setItem(KEY, JSON.stringify(requested))
  comfort.set(effectiveComfort(requested, prefersReducedMotion()))
}

/** Back to what this visitor's system asks for, and forget what was stored. */
export function resetComfort() {
  requested = {}
  if (typeof localStorage !== 'undefined') localStorage.removeItem(KEY)
  comfort.set(comfortDefaults())
}
