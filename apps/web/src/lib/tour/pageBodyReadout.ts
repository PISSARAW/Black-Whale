/**
 * What a technique aimed at a person came to, in one line.
 *
 * The presentation half of `cast/reach.ts`, kept out of both the page and the
 * module: `reach.ts` decides and must not know how anything is worded, and the
 * page lays out a scene and must not know what a refusal means. This turns one
 * into the other and does nothing else.
 *
 * The refusals get the same treatment as the successes on purpose. Every one of
 * them is a condition of the technique — the vow on Chain Jail, the rite that
 * ends Gidal — so reading one is the visitor learning what the ability *is*,
 * and burying it would waste the most instructive thing the walk can say.
 */
import type { Reach, ReachRefusal, ReachTell } from './cast'
import type { BodyMark } from './cast'

/** How the line is worded, in the language being read. */
export interface BodyReadoutWords {
  refusal: (reason: ReachRefusal) => string
  tell: (tell: ReachTell) => string
  mark: (mark: BodyMark) => string
  needleOrder: (name: string) => string
  /** "Sakata — held" */
  held: (name: string, what: string) => string
  /** "You are wearing Machi's face" */
  worn: (name: string) => string
  /** "Sayird — stolen (little-eye)" */
  stolen: (name: string, technique: string) => string
  /** "Sayird — given back (little-eye)" */
  returned: (name: string, technique: string) => string
  /** "A bird puts the note in Cheadle's hand" */
  delivered: (name: string) => string
  /** "The console is on Benjamin — 10 days" */
  consoleOn: (name: string, days: number) => string
}

/** The one line to show, or null when there is nothing worth saying. */
export function noteFor(
  reach: Reach,
  words: BodyReadoutWords,
  nameOf: (characterId: string) => string,
): string | null {
  // Aiming a room technique at a person is not an event: the cast falls through
  // to the room, which is what the visitor will see happen. Saying "this does
  // not work on people" every time would nag about the common case.
  if (reach.outcome === 'refused')
    return reach.reason === 'not-a-body' ? null : words.refusal(reach.reason)
  if (reach.outcome === 'told') return reach.tells.map((tell) => words.tell(tell)).join(' ')
  // The one line that is about the visitor rather than about the body: the
  // face was copied, and the person it was copied from is unchanged.
  if (reach.outcome === 'worn') return words.worn(nameOf(reach.characterId))
  if (reach.outcome === 'stolen') return words.stolen(nameOf(reach.characterId), reach.technique)
  // The chain unwinding. Also not a mark, and for the strongest reason of the
  // four: what happened is that a mark came off.
  if (reach.outcome === 'returned')
    return words.returned(nameOf(reach.characterId), reach.technique)
  // Nothing was done to them, which is why this is not a mark: a bird landed,
  // let go of what it carried, and left.
  if (reach.outcome === 'delivered') return words.delivered(nameOf(reach.characterId))
  // Nothing is laid on them either, and they never learn of it: what the line
  // reports is a duration on the visitor's own screen.
  if (reach.outcome === 'reading') return words.consoleOn(nameOf(reach.characterId), reach.days)
  if (reach.hold.kind === 'needle') return words.needleOrder(nameOf(reach.characterId))
  return words.held(nameOf(reach.characterId), words.mark(reach.hold.mark))
}
