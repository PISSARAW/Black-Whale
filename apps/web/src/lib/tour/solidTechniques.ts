import { type TourWorld } from './cast/types'
/**
 * How many things Snake Arm can hold at once, which is how many arms there are.
 *
 * The technique is not a field the visitor sets on a room: it is a limb, sent
 * out and wrapped round something, and while it is round that thing it is not
 * available for anything else. Two of them is the whole budget.
 */
export const SNAKE_ARMS = 2

/**
 * What the arms currently have, in the order the world records them.
 *
 * The order is what says which arm: first the left, then the right. It is the
 * record order rather than the order they were caught in, which is stable for
 * as long as the holds stand and is all the scene needs to keep a snake on the
 * same shoulder from one frame to the next.
 */
export const boundSolidIds = (world: TourWorld): string[] =>
  Object.entries(world.solids)
    .filter(([, hold]) => hold.bound && !hold.gone)
    .map(([id]) => id)
/**
 * The three things Padaille's arm can turn out to be.
 *
 * Ordered as the swing finds them rather than by what they do: the visitor
 * does not choose, so there is nothing here for them to walk round. Every
 * other three-way technique in the walk — the flute's airs, the owl's watches,
 * the eye's orders — is a manner the visitor sets and can set back. This one
 * is the opposite of that, and the list exists only so the draw has something
 * to land on.
 */
export const PADAILLE_TOOLS = ['hammer', 'drill', 'axe'] as const
export type PadailleTool = (typeof PADAILLE_TOOLS)[number]

/**
 * Which of the three the arm became, this swing.
 *
 * Off the hash of the target and the tally, for the reason the wander and the
 * dance are: the walk has no die in it anywhere, and a technique that rolled
 * `Math.random` would be the one thing in here that answered differently on a
 * replay of the same walk. Reading the tally as well as the id is what stops
 * the same cupboard from being hammered forever — hit it twice and the second
 * swing is drawn again, not remembered.
 */
export function toolFor(id: string, swings: number): PadailleTool {
  let phase = 0
  for (let i = 0; i < id.length; i++) phase = (phase * 31 + id.charCodeAt(i)) % 997
  return PADAILLE_TOOLS[(phase + swings * 7) % PADAILLE_TOOLS.length]
}

/** How flat the hammer leaves a thing it has driven into the deck. */
export const HAMMERED_SQUASH = 0.16

/** Everything the beast has off the deck, which is what the panel counts. */
export const adriftSolidIds = (world: TourWorld): string[] =>
  Object.entries(world.solids)
    .filter(([, hold]) => hold.adrift && !hold.gone)
    .map(([id]) => id)
