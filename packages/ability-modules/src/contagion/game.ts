/**
 * Morena's negotiation game, as rules rather than as a table.
 *
 * Ch. 407-410 sits Borksen down opposite Morena Prudo in the Heil-Ly hideout
 * and plays twelve cards between them: seven questions in Morena's hand, five
 * answers in her guest's. The recruit spends a question a round to learn what
 * they are agreeing to, and Morena takes an answer a round at random until one
 * is left. That last card is the answer, whatever it turns out to be — which is
 * the whole cruelty of it: you buy knowledge with the only thing that can still
 * say no.
 *
 * This is the reducer `docs/jeu-de-morena.md` §4.1 asks for: a pure, total
 * function on a small state, with chance injected as `random` so a test can
 * settle a deal it did not shuffle. It has **no engine dependency at all** —
 * not the SDK, not the world engine, not three.js — because it is consumed
 * from both ends: `module.ts` turns each move into world events, and the walk
 * at `/tour/morena` plays it move by move in front of the visitor.
 *
 * What it does not do is decide what anything is called. A card is an id; what
 * Morena *says* when she answers a question belongs to whoever is rendering.
 */

export * from './deck.js'
export * from './phases.js'
export * from './verdict.js'
export * from './table.js'
export {
  type Beat,
  type DealOptions,
  type InfectionProgressLike,
  type MorenaGame,
  dealTheGame,
  narrowTheAnswer,
  leaveTheTable,
  sheWillNotPlay,
  theEyesTakeYou,
} from './gameState.js'
export * from './techniques.js'
export * from './questions.js'
export * from './settlement.js'
export * from './gameProgress.js'
