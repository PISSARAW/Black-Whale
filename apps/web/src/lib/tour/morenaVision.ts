import { TABLE_AT, TABLE_HEIGHT, DEALER_AT } from './morenaTable'
import {
  QUESTION_CARDS,
  spentOn,
  type MorenaGame,
  type QuestionCard,
} from '@black-whale/ability-modules'
import { OWL } from './apparitions'
import { type Vec2 } from '@black-whale/scene-kit/tour/types'

// ── Parallel Future, ten seconds back ──────────────────────────────
/**
 * The colour the room stands in while it is out of step with itself.
 *
 * Tserriednich's own pale blue, the one the registry publishes the vision in.
 * It goes on the room rather than on an object because that is what the canon
 * says the technique does to everybody who is not holding it: they are living
 * a stretch of time that has already been decided, and the person who cast it
 * is the only one in the room for whom it has not. A mark over the table would
 * be an announcement; the light being wrong is the thing itself.
 *
 * It lifts the moment `forced` empties — the ten seconds are caught up, she is
 * choosing again, and the room is back in the present tense.
 */
export const REWIND_BLUE = 0x7dd3fc

// ── Little Eye, over the table ─────────────────────────────────────
/**
 * How high the insect holds while it has nothing to film, in metres above the
 * deck. The office's deckhead is four metres up, so this is the top of the
 * room without being inside it: a thing in the ceiling corner, which is where
 * a fly nobody is looking for stays.
 */
export const EYE_PERCH = 3.4
/** How much of the room it works from up there, and how tight it holds once
 *  it is filming: the sphere is piloted, and a camera does not wander. */
export const EYE_RANGE = 1.6
export const EYE_HOLD = 0.09
/** How far over her fan it films from: close enough to read a card, and just
 *  clear of the wood once the drift's own bob is taken off it. */
export const EYE_FILMING = 0.3

/**
 * Where the eye is, and what it is pointed at.
 *
 * The walk has had this since Sayird's sphere was first sent into a room: a
 * second camera, inset in the corner, showing the room the insect is in rather
 * than the one the visitor is standing in. The table had the insect and not the
 * inset, which is the whole of the technique missing — Little Eye is not a fly,
 * it is a *feed*, and an insect that comes down onto her fan while the picture
 * stays on the guest's side of the table is a camera nobody is watching.
 *
 * Two positions, and they are the two the insect itself has: up in the ceiling
 * corner working the office over, and down over her fan reading it. The second
 * is the one that matters, and it is aimed a hair past the cards rather than
 * straight down at them — a camera pointing at the floor has no up, and the
 * cards would come out of it lying on their side.
 */
export interface EyeFeed {
  /** Where the camera is, in the coordinates of the deck. */
  at: Vec2
  /** And how high, in metres above the keel, like every other Y in the walk. */
  y: number
  /** What it is looking at, and how high that is. */
  look: Vec2
  lookY: number
}

/**
 * How wide the picture is, in degrees.
 *
 * A fly's eye, and the number is doing work rather than decorating: the fan is
 * three quarters of a metre across and the camera is a hand's width above it,
 * so anything narrower films two of her seven cards.
 */
export const EYE_FOV = 96

export function eyeFeed(game: MorenaGame, floor: number): EyeFeed | null {
  const flown = spentOn(game, 'scout')
  if (flown === null) return null
  const top = floor + TABLE_HEIGHT
  const fan: Vec2 = [TABLE_AT[0], TABLE_AT[1] - 0.3]
  // Perched: the whole office from the ceiling corner, which is a picture with
  // nothing in it yet — and that is the point. The read is the descent, and a
  // descent is only legible if there was somewhere to descend *from*.
  if (flown === 0) {
    return { at: TABLE_AT, y: floor + EYE_PERCH, look: DEALER_AT, lookY: floor + 1.1 }
  }
  // Filming: over the fan and a hand's width guest-side of it, looking down
  // across the cards rather than straight at the top of them. Two reasons, and
  // both are about the picture rather than about the fly: a lens pointing
  // exactly at the floor has no up, so the cards would come out of it at
  // whatever roll the maths happened to settle on — and a card seen edge-on
  // from directly above is a rectangle, where the same card seen across is a
  // card lying on a table with a woman behind it. The insect's own drift is
  // wider than the offset, so this is still where it is.
  return {
    at: [TABLE_AT[0], fan[1] + 0.09],
    y: top + EYE_FILMING,
    look: fan,
    lookY: top,
  }
}

// ── Secret Window, at the bulkhead ─────────────────────────────────
/**
 * Where the owl is stuck, and how high.
 *
 * Musse's bird is not sent anywhere and is not piloted: it is *attached*, and
 * then it stays attached and films. So it is on the bulkhead behind Morena,
 * over her shoulder and above her head — the one seat in this room from which
 * a fan held face down to the guest is face up. Off to her left rather than
 * straight behind, because straight behind is a picture of the back of her
 * head with seven cards somewhere underneath it.
 */
export const OWL_AT: Vec2 = [TABLE_AT[0] + 1.52, -0.15]
export const OWL_PERCH = 3.3
/**
 * How big, and how still.
 *
 * The walk draws this bird at half a metre because it is looked at down a
 * promenade; here it is two metres away, and a real owl on a beam is a
 * forearm. `spread` is zero and stays zero, which is the whole difference
 * between this technique and the one at the other end of the table: the
 * insect is flown, and the owl does not move at all.
 */
export const OWL_SIZE = 0.22
/**
 * The bird's own grey-blue, re-published so the panel can ink a card in it.
 *
 * Every other colour at this table is named here — the answers, her red, the
 * graveyard's grey — and the record the owl hands over is a row of cards like
 * any other row of cards. It is inked in the thing that filmed it.
 */
export const OWL_COLOUR = OWL

/**
 * How wide the bird's picture is, in degrees.
 *
 * Narrower than the fly's, and for the opposite reason: the insect is a hand's
 * width above the cards and needs the angle to hold all seven, while the owl is
 * two and a half metres off and would otherwise film the room with the fan in
 * the middle of it, too small to read.
 */
export const OWL_FOV = 46

/**
 * What the owl is filming, or nothing where no owl was brought in.
 *
 * The same shape the eye's feed has, and pointed at the same seven cards — but
 * it is not the same picture, and the corner it is shown in says so. Little Eye
 * is a live feed: the insect is over the fan *now*, and when it leaves there is
 * nothing. Secret Window is a recording. The bird was on that bulkhead from the
 * moment the guest sat down, filming a table nobody had asked it about, and
 * what the technique buys is not the watching — it is the going back over what
 * was already watched.
 *
 * Which is why this answers nothing until the cast: an owl that hands you its
 * picture the moment you sit down has not been reviewed, it has been *watched*,
 * and the two are different techniques. And why it never stops answering
 * afterwards, not even when the hand is over: footage is a thing you keep.
 */
export function owlFilm(game: MorenaGame, floor: number): EyeFeed | null {
  const reviewed = spentOn(game, 'surveillance')
  if (!reviewed) return null
  const top = floor + TABLE_HEIGHT
  return {
    at: OWL_AT,
    y: floor + OWL_PERCH,
    look: [TABLE_AT[0], TABLE_AT[1] - 0.3],
    lookY: top,
  }
}

/**
 * Her fan, as the owl saw it — which is not her fan as it is now.
 *
 * The registry's own line for this ability is that it "retains earlier footage
 * for later review", and that is the one thing a live feed cannot do: a picture
 * of the table is out of date the moment she spends a card, and a recording is
 * not. So the record is taken at the cast and then it stops moving. Questions
 * asked since are still in it, because they were still in her hand when the
 * bird filmed them.
 *
 * Read off the transcript rather than stored, so nothing here is a rule: the
 * log already says when the technique was played and which questions went
 * afterwards, and the fan at that moment is what is left plus what has gone
 * since. Ordered as the deck is ordered, so a record and a fan lay out the
 * same way whichever order the hand happened to be spent in.
 */
export function owlSaw(game: MorenaGame): QuestionCard[] | null {
  const reviewed = spentOn(game, 'surveillance')
  if (!reviewed) return null
  const cast = game.log.findIndex((beat) => beat.kind === 'played')
  const since = game.log
    .slice(cast + 1)
    .flatMap((beat) => (beat.kind === 'asked' ? [beat.question] : []))
  const filmed = new Set<QuestionCard>([...game.questions, ...since])
  return QUESTION_CARDS.filter((question) => filmed.has(question))
}
