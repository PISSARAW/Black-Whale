import type { AnswerCard } from './deck.js'
import { leaveTheTable, narrowTheAnswer, type MorenaGame } from './gameState.js'
import { exposureNow, moveFor, type TableMove, type TablePage } from './table.js'

/**
 * What one of the eight verbs does to the hand.
 *
 * The two that *end* the game are not here — see `playTechnique` — because a
 * verb that returns a finished game and a verb that returns a changed one are
 * two different things, and running them through one switch was how this got
 * hard to read in the first place.
 */
function applyToTheHand(
  move: TableMove,
  game: MorenaGame,
  /** Whether the room saw it, and the shuffle two of the verbs draw on. */
  table: { seen: boolean; random: () => number },
): MorenaGame {
  const { seen, random } = table

  switch (move.effect) {
    case 'read':
      return { ...game, read: true }
    case 'foresee':
      return foresee(game, random)
    case 'pass':
      return {
        ...game,
        round: game.round + 1,
        phase: game.hand.length <= 1 ? 'settling' : 'asking',
      }
    case 'recover':
      return recoverCard(game)
    case 'forge':
      return forgeCard(game)
    case 'shield':
      return { ...game, shielded: true }
    case 'hide':
      return { ...game, watch: 0 }
    case 'proxy':
      return { ...game, proxied: !seen }
    default:
      return game
  }
}

function recoverCard(game: MorenaGame): MorenaGame {
  // A card out of the graveyard without the kiss. The kiss is Morena's price
  // for exactly this, so anything that does it for free is taking money out
  // of her hand — which is why most of these are frauds.
  const back = game.graveyard[0]
  if (!back) return game
  return {
    ...game,
    hand: [...game.hand, back],
    graveyard: game.graveyard.slice(1),
    phase: 'asking',
    log: [...game.log, { kind: 'recovered', round: game.round, card: back }],
  }
}

function forgeCard(game: MorenaGame): MorenaGame {
  // A card that is not yours. It plays like any other until somebody touches
  // it, and this game ends in a kiss — see `takeTheDeal`.
  const wanted: AnswerCard = game.hand.includes('yes') ? 'no' : 'yes'
  return {
    ...game,
    forged: wanted,
    hand: [...game.hand, wanted],
    phase: 'asking',
  }
}

/**
 * The last exchange, unwound — and made to happen again on her side only.
 *
 * Tserriednich's ten seconds are lived twice and the canon is exact about who
 * gets the second go: *everyone except him* goes on perceiving the prediction,
 * so the room plays out as it already played out while he alone is free to do
 * something else. At a table that is not a metaphor and it is not a hint — the
 * question you spent comes back to your hand, the card she took goes back into
 * yours, and she is going to take that same card again whichever question you
 * spend this time.
 *
 * What does *not* come back is anything the aura knows. Her fan stays face up
 * if something read it; the technique stays spent; the transcript keeps both
 * passes, because a record with the ten seconds quietly cut out of it would be
 * the page pretending the vision never happened. Only the table goes back.
 *
 * Which is why this reads the way it does — the current game with the table
 * fields overwritten out of the snapshot, rather than the snapshot with the
 * aura's fields patched back in. Anything added to this state later will
 * default to surviving the rewind, which is the honest default: knowledge does.
 */
function unspool(played: MorenaGame): MorenaGame {
  const back = played.previous!
  // What she did in the erased stretch, off the transcript rather than off the
  // graveyard: a card can leave the graveyard again, and a kiss in those ten
  // seconds would otherwise take her draw out of the record of it.
  const forced = played.log
    .slice(back.log.length)
    .flatMap((beat) => (beat.kind === 'taken' ? [beat.card] : []))
  return {
    ...played,
    phase: back.phase,
    round: back.round,
    questions: [...back.questions],
    asked: [...back.asked],
    hand: [...back.hand],
    graveyard: [...back.graveyard],
    kissed: back.kissed,
    dealt: back.dealt,
    foreseen: back.foreseen,
    forged: back.forged,
    verdict: back.verdict,
    finalCard: back.finalCard,
    ending: back.ending,
    // One step of undo, and it has been taken: there is no going back twice.
    previous: null,
    forced,
    log: [...played.log, { kind: 'rewound', round: back.round, cards: forced.length }],
  }
}

function playablePage(game: MorenaGame, page?: TablePage) {
  const second = page === 'second'
  const kind = second ? (game.bookmark?.kind ?? null) : game.technique
  if (!kind) return null
  const move = moveFor(kind)
  const already = second ? game.bookmark!.spent : game.spent
  if (already >= move.uses) return null

  return { kind, move, second, already }
}

function permitted(game: MorenaGame, move: TableMove) {
  // The legal eviction is a red card, and a red card comes after a warning:
  // Mizaistom does not expel anybody he has not already cautioned. Two
  // questions asked is that caution, and playing it earlier is not a move.
  if (move.effect === 'evict' && !move.fraud && game.asked.length < 2) return false

  // And there is nothing to take back before anything has happened: ten seconds
  // of a hand nobody has played yet are ten seconds of two people sitting down.
  if (move.effect === 'rewind' && !game.previous) return false

  return true
}

/**
 * Play the technique in hand across the table.
 *
 * One call does the whole of it: what the move buys, and whether the room saw
 * it. The room is the Heil-Ly hideout and LSDF is standing in it, so seeing is
 * the default and not the exception — a capability used here is a bet that the
 * thing it buys is worth more than the three cards it may cost.
 *
 * A move that is not a fraud is played in the open and costs nothing when it is
 * seen. That is not generosity: a contract signed at the table, a coin minted a
 * year ago, a vow taken out loud are all things the game has no rule against.
 */
export function playTechnique(
  game: MorenaGame,
  options: { random?: () => number; detectionRandom?: () => number; page?: TablePage } = {},
): MorenaGame {
  if (game.phase === 'over') return game

  const page = playablePage(game, options.page)
  if (!page || !permitted(game, page.move)) return game
  const { kind, move, second, already } = page
  const random = options.random ?? Math.random
  const detectionRandom = options.detectionRandom ?? random
  const seen = move.fraud && detectionRandom() < exposureNow(move, game)

  // The count goes on the page that was played, and on that one only: two live
  // pages are two separate one-shots, and a book that spent them out of one
  // purse would make the ribbon a way of halving what Chrollo stole.
  const played: MorenaGame = {
    ...game,
    ...(second ? { bookmark: { kind, spent: already + 1 } } : { spent: already + 1 }),
    log: [...game.log, { kind: 'played', round: game.round, technique: kind, seen }],
  }

  return resolveTechnique(played, move, { seen, random })
}

function resolveTechnique(
  played: MorenaGame,
  move: TableMove,
  table: { seen: boolean; random: () => number },
): MorenaGame {
  const { seen, random } = table
  // She cannot see, hear or speak, so she cannot ask the last question. A game
  // she cannot play is a game abandoned, and abandonment is punished on both
  // sides: this buys a draw and pays the full price for it.
  if (move.effect === 'blind') {
    return {
      ...leaveTheTable(played),
      phase: 'over',
      verdict: 'cancelled',
      ending: 'abandoned',
      aftermath: ['proxied'],
    }
  }

  // The ten seconds, taken back.
  if (move.effect === 'rewind') return unspool(played)

  // And her chair, emptied. Nobody says Yes, so nobody is infected — the only
  // clean way out of this game the canon leaves standing, and it closes the
  // hand rather than changing it. Seen doing it, you are simply the cheat.
  if (move.effect === 'evict' && !seen) {
    return {
      ...played,
      phase: 'over',
      verdict: 'cancelled',
      ending: 'abandoned',
      aftermath: ['evicted'],
    }
  }

  let next = applyToTheHand(move, played, { seen, random })

  if (move.rider && !next.riders.includes(move.rider)) {
    next = { ...next, riders: [...next.riders, move.rider] }
  }

  return seen ? narrowTheAnswer(next, 'cheating') : next
}

function foresee(game: MorenaGame, random: () => number): MorenaGame {
  const index = Math.min(game.hand.length - 1, Math.max(0, Math.floor(random() * game.hand.length)))
  return { ...game, foreseen: game.hand[index] ?? null }
}
