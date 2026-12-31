import {
  spentOn,
  worksAtTheTable,
  type MorenaGame,
  type AnswerCard,
  type TableKind,
} from '@black-whale/ability-modules'
import { DOUBLE_FACE_PAGES } from './hatsu'
import { type Vec2 } from '@black-whale/scene-kit/tour/types'

// ── The table, as the walk draws it ────────────────────────────────

/** Where the game is played, and where the two chairs are. */
export const HIDEOUT_TIER = 'interior-heilly-hideout'
export const HIDEOUT_OFFICE = 'tier-2-heilly-secret-hideout-office'
/** The middle of the card table, in the coordinates of that deck. */
export const TABLE_AT: Vec2 = [12.08, 2.65]
/** How high its top stands above the deck, matching the solid in the blueprint. */
export const TABLE_HEIGHT = 0.78
/**
 * Where the guest sits, and where Morena does — just clear of the two chairs
 * the blueprint stands there, because a camera inside a solid sees its inside.
 */
export const GUEST_AT: Vec2 = [12.08, 3.62]
export const DEALER_AT: Vec2 = [12.08, 1.65]
/** The guest is sitting, so the eye is a good deal lower than a standing 1.7 m. */
export const SEATED_EYE = 1.25

/** The colours the five answers are laid in, and the back of a question card. */
export const CARD_COLOURS: Record<AnswerCard, number> = {
  yes: 0xe5484d,
  no: 0x4d8ff0,
  back: 0x7fc8a0,
  joker: 0xf0c94d,
  x: 0x9d65d0,
}

/**
 * A table colour as CSS rather than as a number.
 *
 * The scene wants `0xe5484d` because that is what a material takes; a border
 * wants `#e5484d`. One conversion, so the two can never be separately edited
 * into disagreeing about what colour a Yes is.
 */
export const cssInk = (colour: number): string => `#${colour.toString(16).padStart(6, '0')}`

/** Morena's own red, the one the registry publishes Contagion in. */
export const DEALER_COLOUR = 0xd94f68
/** The back of a question card: nothing on it until it is spent. */
export const QUESTION_COLOUR = 0x3a2b33
/** And a spent one, face up on the table between them. */
export const ASKED_COLOUR = 0xb0a0a8
/** A card in the graveyard, which is a card with the colour gone out of it. */
export const BURIED_COLOUR = 0x4a4a52
/** The Sun and Moon's cold half, in the colour the walk already draws it. */
export const MOON_MARK = 0xbcd2f5
/**
 * Moonlight Act's own moonlight, the one the registry publishes Longhi in.
 *
 * The pen and the paper are aura and nothing else — she transmutes them, writes
 * the terms with them and has them signed — so the sheet on this table is drawn
 * in the ability's published colour rather than in paper white. A contract you
 * can see through is the correct drawing of a contract made of aura.
 */
export const ACT_PAPER = 0xc6ddff
/**
 * Cross Game's three, in the order it plays them.
 *
 * The walk already fans and already colours this card — `apparitions.ts` has
 * held the same three since Mizaistom was first drawn into a room — so the
 * table borrows the fan rather than inventing a second one. A red card is a red
 * card wherever it is shown.
 */
export const TRIBUNAL_CARDS = [0x4d8ff0, 0xf0c94d, 0xe5484d]

// ── Double Face, opened at the table ───────────────────────────────
/**
 * The pages in Chrollo's book that have anything to say to twelve cards.
 *
 * Filtered rather than listed: the walk already publishes what he is carrying
 * when the visitor picks the bookmark up, and a second roster written out here
 * would be a second thing to keep true. What the table adds is the filter —
 * a stolen ability that does nothing at a card table is not worth a page here,
 * and `worksAtTheTable` is the same question every other seat is asked.
 */
export const TABLE_PAGES: readonly TableKind[] = DOUBLE_FACE_PAGES.filter(worksAtTheTable)

/**
 * The registry's own name for the ribbon.
 *
 * Double Face is filed under the thing it does rather than under the book it
 * does it in, and this is that filing. Named here so the one place the table
 * treats a technique as something other than a seat says which one out loud.
 */
export const BOOKMARK_KIND = 'bookmark'

/**
 * Whether an aura may sit down at all.
 *
 * `worksAtTheTable` answers for the thirty-odd seats, and it answers no to the
 * bookmark — correctly, because the bookmark is not a move. It is still a thing
 * that belongs at this table: what it brings is two of the seats that do. So
 * the door asks this rather than that, and the difference between the two
 * questions is exactly one technique.
 */
export function sitsAtTheTable(kind: string | null | undefined): boolean {
  return worksAtTheTable(kind) || kind === BOOKMARK_KIND
}

/**
 * Two of them, drawn when the cards are.
 *
 * Which two he has to hand at any given moment is exactly the sort of thing no
 * record of the Black Whale settles — the book held over a hundred — so it is a
 * roll, the same roll the walk makes, and it is made again every deal. Never
 * the same page twice: a ribbon marking the page the book is already open at is
 * not a second technique, it is a bookmark doing nothing.
 */
export function openTheBookHere(random: () => number = Math.random): [TableKind, TableKind] {
  const open = TABLE_PAGES[Math.floor(random() * TABLE_PAGES.length)]
  const rest = TABLE_PAGES.filter((page) => page !== open)
  return [open, rest[Math.floor(random() * rest.length)]]
}

// ── Lovely Ghostwriter, at the guest's elbow ───────────────────────
/**
 * Where the beast sits, and how big it is.
 *
 * On the guest's side of the wood and to their left, which is where a thing
 * doing your writing for you sits: the cards are in front of you and the hand
 * that is not playing them is the one it works over. Close enough to be
 * unmistakably *yours* — this is the one technique at the table whose
 * manifestation faces the same way the guest does.
 */
export const GHOST_AT: Vec2 = [TABLE_AT[0] - 0.52, TABLE_AT[1] + 0.36]
export const GHOST_SIZE = 0.15
/** How high it floats over the wood, which is a hand's height and no more. */
export const GHOST_HOVER = 0.26
/** Neon's own pale violet, the one the registry publishes the writing in. */
export const GHOST_INK = 0xd8c7ed

// ── The three that are simply in the room ──────────────────────────
/**
 * Where Camilla's cat sits, and where it goes.
 *
 * The far corner on the guest's left, on the deck: a cat in a room is in a
 * corner of it, and this one has no business at the table — it is not a move,
 * it is a consequence, and it does not come near the cards until there is
 * something to collect. Then it is beside Morena's chair, which is the whole
 * of what Cat's Name does and the only thing it ever does.
 */
export const CAT_AT: Vec2 = [9.7, 0.25]
export const CAT_ON_HER: Vec2 = [DEALER_AT[0] - 0.55, DEALER_AT[1] - 0.12]
export const CAT_SIZE = 0.32
/**
 * Cat's Name's own pink, which is not the pink the walk draws Camilla in.
 *
 * She has two beasts in this archive — the Guardian Spirit Beast that takes a
 * room apart, and the posthumous cat — and they are two abilities with two
 * entries in the registry. So the table uses the one the registry publishes
 * *this* one in, and the corridors keep theirs.
 */
export const CAT_FUR = 0xff8fab
/**
 * Where Tserriednich's stands, which is where a quadruped stands.
 *
 * On the deck to the guest's right, clear of the wood and close enough to be
 * unmistakably at this table rather than in this room. It is drawn at the
 * walk's own height for it: the beast is a beast wherever it is standing.
 */
export const CHIMERA_AT: Vec2 = [13.6, 1.0]
export const CHIMERA_SIZE = 0.95
/**
 * And where Momoze's hangs, which is wherever it likes.
 *
 * At the guest's shoulder, drifting — it is the one manifestation here that is
 * *asking* rather than watching, and a thing that keeps asking does not hold
 * still. `spread` is what makes it come back: it wanders half a metre and is
 * still there, which is the whole of the technique.
 */
export const SPRITE_AT: Vec2 = [TABLE_AT[0] + 0.6, TABLE_AT[1] + 0.15]
export const SPRITE_SIZE = 0.1
export const SPRITE_ROAM = 0.22
/**
 * And where Skill Hunter's book lies: open on the wood, at the guest's right.
 *
 * The one thing at this table that is *stationery on the table* rather than a
 * creature in the room, and it is drawn open from the moment somebody sits down
 * carrying it, because that is what a hunter does with it. What changes when
 * the three conditions fall is what is on the page.
 */
export const BOOK_AT: Vec2 = [TABLE_AT[0] + 0.5, TABLE_AT[1] + 0.06]
export const BOOK_SIZE = 0.13

/**
 * The branch that loses, which is what the quatrain is about.
 *
 * Not a reading of the hand: a reading of the *deal*. Morena marks a card
 * before she deals it and ending on that card is a Yes the guest never gave —
 * so the branch that loses was decided before anybody sat down, which is
 * exactly the sort of thing automatic writing is for. On a clean deal, where
 * she has marked nothing, the branch that loses is the plain one: a Yes is
 * still an infection when it is given freely.
 *
 * `null` until the beast has written, and it never changes afterwards. The
 * page it is printed on says it in verse rather than in a card name — the
 * canon rule is that the writing is cryptic and that its subject cannot read
 * their own — so what this answers is which quatrain, not which card.
 */
export function theLosingBranch(game: MorenaGame): AnswerCard | null {
  if (!spentOn(game, 'prophecy')) return null
  return game.marked ?? 'yes'
}

/**
 * What the woman opposite is doing, as the one number the scene is given.
 *
 * `stage` is the only channel this file has to a mesh, so the whole of her
 * reaction to a hand goes through this vocabulary — and two of the five are
 * *removals*. She already breathes and already turns to whoever sat down, so
 * the way to show that something has changed in her is to take one of those
 * away: caught, she goes still; blinded, she stops finding you. Adding a
 * gesture to a body that is already moving reads as noise. Taking one away
 * reads as news.
 *
 * - `0` — dealing.
 * - `1` — leaning in with the kiss.
 * - `2` — sat back, the hand played out.
 * - `3` — the room has just told her something. She stops breathing.
 * - `4` — sight, hearing and voice taken. She stops turning to you.
 */
export function dealerStage(game: MorenaGame): number {
  // The cat collected. She is still in her chair and she is not breathing —
  // which is the same drawing as being caught, and is meant to be: this
  // vocabulary is built out of removals, and there is no larger one to make.
  // Ahead of everything, because nothing that happens to a body afterwards
  // happens to that one.
  if (game.aftermath.includes('avenged')) return 3
  // Three Monkeys outlasts the hand it ended: the game is over the moment it is
  // cast, and she is still sitting there, unable to find the person opposite.
  if (spentOn(game, 'senses')) return 4
  // Nothing else in the walk announces the detection roll. The transcript says
  // it in words, and this says it in a body — which is the half a reader who is
  // looking at the table rather than at the panel actually gets.
  const last = game.log[game.log.length - 1]
  if (last && ((last.kind === 'played' && last.seen) || last.kind === 'exposed')) return 3
  if (game.phase === 'deal') return 1
  if (game.phase === 'over') return 2
  return 0
}
