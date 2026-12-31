import type { QuestionCard } from './deck.js'
import type { Beat, MorenaGame } from './gameState.js'
import { livePages } from './table.js'
import { playTechnique } from './techniques.js'

function drawIndex(game: MorenaGame, drawRandom: () => number) {
  // She is not choosing at all while the ten seconds are being caught up: the
  // prediction is immutable for everybody but the person who saw it, so the
  // card she took the first time is the card she takes now — whatever question
  // it is being spent on this time round. Ahead of foresight, because a
  // technique that says what she will do next cannot outrank her doing it.
  const owed = game.forced.length ? game.forced[0] : null
  const repeats = owed && game.hand.includes(owed) ? owed : null
  // Foresight is foresight: a technique that told you which card she would take
  // is not a hint that turns out to be wrong. She takes the card you were
  // shown, and the shuffle is only consulted when nothing showed you anything.
  const foreseen = game.foreseen && game.hand.includes(game.foreseen) ? game.foreseen : null
  const wanted = repeats ?? foreseen
  return wanted
    ? game.hand.indexOf(wanted)
    : Math.min(game.hand.length - 1, Math.max(0, Math.floor(drawRandom() * game.hand.length)))
}

function nextPhase(next: MorenaGame): MorenaGame {
  // The kiss is offered the moment refusing it starts to cost something: two
  // answers left, one of which is about to go. Once only, and only if the
  // graveyard has anything worth buying back.
  if (!next.dealt && !next.kissed && next.hand.length === 2 && next.graveyard.length > 0) {
    next.dealt = true
    next.phase = 'deal'
    next.log = [...next.log, { kind: 'offered', round: next.round }]
    return next
  }

  next.phase = next.hand.length <= 1 ? 'settling' : 'asking'
  return next
}

/**
 * Spend a question, and pay for it with an answer.
 *
 * The order matters and it is the order the manga plays: the guest asks first
 * and hears the reply, *then* Morena reaches. So a question is never asked into
 * a hand that has already been narrowed by the same round — you always know
 * more than you did, and you can always do less about it.
 */
export function askMorena(
  game: MorenaGame,
  question: QuestionCard,
  options: {
    random?: () => number
    drawRandom?: () => number
    detectionRandom?: () => number
  } = {},
): MorenaGame {
  if (game.phase !== 'asking') return game
  if (!game.questions.includes(question)) return game
  // A hand of one is already settling; there is nothing left to pay with.
  if (game.hand.length <= 1) return game

  const random = options.random ?? Math.random
  const drawRandom = options.drawRandom ?? random
  const log: Beat[] = [...game.log, { kind: 'asked', round: game.round, question }]

  const reach = drawIndex(game, drawRandom)
  const taken = game.hand[reach]
  // `indexOf` answers -1 for a card she wanted and no longer holds — the guest
  // may have conjured it away since. There is nothing to take then, and the
  // round is left standing rather than a card being invented for it.
  if (taken === undefined) return game
  const hand = game.hand.filter((_, index) => index !== reach)
  log.push({ kind: 'taken', round: game.round, card: taken })

  const next: MorenaGame = {
    ...game,
    round: game.round + 1,
    // One exchange of undo, taken before this one is applied and holding no
    // snapshot of its own: this is a step back, not a tape of the hand.
    previous: { ...game, previous: null },
    // A second of the ten, spent. It goes whether or not she managed to repeat
    // herself — a card the guest has since conjured out of the erased stretch
    // is not a reason for the vision to run long.
    forced: game.forced.slice(1),
    questions: game.questions.filter((held) => held !== question),
    asked: [...game.asked, question],
    hand,
    graveyard: [...game.graveyard, taken],
    // A forged card she has taken is a forged card off the table: nothing is
    // left to expose, and the fraud goes with it.
    forged: game.forged === taken ? null : game.forged,
    // Spent. Seeing one round ahead is not seeing the game.
    foreseen: null,
    log,
  }

  return writeTheProphecy(nextPhase(next), random, options.detectionRandom)
}

/**
 * The one technique at this table that nobody plays.
 *
 * Lovely Ghostwriter is automatic writing: the beast writes, and what it writes
 * is not asked for. So it is not on the panel's button with the rest of them —
 * it fires on the first thing that happens to the guest, which in this game is
 * Morena's hand closing on one of their five cards. Nothing is spent, nothing
 * is chosen, and the quatrain is simply there afterwards.
 *
 * Written once. The prophecy does not revise itself, which is the whole reason
 * a prophecy is worth anything: it was set down before the branch was taken.
 */
function writeTheProphecy(
  game: MorenaGame,
  random: () => number,
  detectionRandom?: () => number,
): MorenaGame {
  const seat = livePages(game).find((page) => page.kind === 'prophecy')
  if (!seat || seat.spent > 0) return game
  return playTechnique(game, { random, detectionRandom, page: seat.page })
}
