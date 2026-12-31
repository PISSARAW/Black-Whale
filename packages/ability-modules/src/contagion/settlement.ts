import type { AnswerCard } from './deck.js'
import { narrowTheAnswer, payForTheBody, type Beat, type MorenaGame } from './gameState.js'
import type { Verdict, Aftermath } from './verdict.js'

/**
 * Take the kiss, and take a card back out of the graveyard.
 *
 * The kiss is one of the three conditions of Contagion in its own right, which
 * is why this is a trade and not a gift: the guest buys back the answer they
 * needed and hands over a third of the infection to do it. A No won with a
 * kissed mouth is still a No — the other two conditions are not met — but the
 * game has already had its way with them.
 */
export function takeTheDeal(game: MorenaGame, card: AnswerCard): MorenaGame {
  if (game.phase !== 'deal') return game
  if (!game.graveyard.includes(card)) return game
  const graveyard = [...game.graveyard]
  graveyard.splice(graveyard.indexOf(card), 1)

  // The kiss is a reach like any other: buying the marked card back with it
  // springs the trap at once, the mouth notwithstanding. The game closes here
  // for the same reason `settle` closes on the marker — a forced Yes is an
  // ending, not a card still in hand.
  if (card === game.marked) {
    const aftermath = payTheRiders(game, 'forced')
    return {
      ...game,
      phase: 'over',
      ending: 'played',
      kissed: true,
      hand: [card],
      graveyard,
      verdict: 'forced',
      finalCard: card,
      aftermath,
      log: [
        ...game.log,
        { kind: 'kissed', round: game.round, card },
        { kind: 'settled', round: game.round, card, verdict: 'forced' as Verdict },
        ...aftermath.map((what): Beat => ({ kind: 'aftermath', round: game.round, what })),
      ],
    }
  }

  const kissed: MorenaGame = {
    ...game,
    phase: 'asking',
    kissed: true,
    hand: [...game.hand, card],
    graveyard,
    log: [
      ...game.log,
      { kind: 'kissed', round: game.round, card },
      { kind: 'recovered', round: game.round, card },
    ],
  }

  // The canon undoing of Texture Surprise is touch, and the one touch this game
  // contains is the kiss. A guest who forged a card and then took the deal has
  // handed Morena the fraud along with their mouth — which is the whole shape
  // of that capability at this table: it wins a game it cannot conclude.
  if (kissed.forged) {
    return narrowTheAnswer(
      {
        ...kissed,
        log: [...kissed.log, { kind: 'exposed', round: kissed.round, card: kissed.forged }],
      },
      'cheating',
    )
  }

  return kissed
}

/** Refuse it, and get on with the hand you have. */
export function refuseTheDeal(game: MorenaGame): MorenaGame {
  if (game.phase !== 'deal') return game
  return {
    ...game,
    phase: game.hand.length <= 1 ? 'settling' : 'asking',
    log: [...game.log, { kind: 'declined', round: game.round }],
  }
}

/** The one card left, once the questions have been paid for. */
export function lastCard(game: MorenaGame): AnswerCard | null {
  return game.hand.length === 1 ? (game.hand[0] ?? null) : null
}

/**
 * Whether settling the game still needs something from the guest.
 *
 * A Joker has to be pointed at Yes or No, and a Back has to name what it is
 * pulling out of the graveyard. The other three answer for themselves.
 */
export function needsAChoice(game: MorenaGame): 'joker' | 'back' | null {
  const card = lastCard(game)
  if (card === 'joker') return 'joker'
  if (card === 'back') return game.graveyard.length > 0 ? 'back' : null
  return null
}

/** What a settled card is worth, before the marking is taken into account. */
function verdictOf(card: AnswerCard): Verdict {
  if (card === 'yes') return 'infected'
  if (card === 'x') return 'cancelled'
  return 'refused'
}

function contactRiders(game: MorenaGame, verdict: Verdict) {
  const paid: Aftermath[] = []
  // Moonlight Act: terms, duration, penalties, enforced by Manipulation. The
  // one capability that turns a spoken answer into something anybody can hold
  // the other to — which cuts both ways, and is why it is not a fraud.
  if (game.riders.includes('bound') && verdict !== 'cancelled') paid.push('bound')

  // The Sun and Moon marks by contact, and the kiss is a contact. No kiss, no
  // mark: the mechanic is paid out of Morena's own second condition.
  if (game.riders.includes('moon') && game.kissed) paid.push('moon')

  // Skill Hunter needs the ability seen in action, its owner questioned and
  // answering, and the imprint touched — inside an hour. A negotiation game in
  // a closed room is the one place in the canon where all three fall out of the
  // thing itself: she deals, she answers, she kisses.
  if (game.riders.includes('stolen') && game.kissed && game.asked.length > 0) {
    paid.push('stolen')
  }

  return paid
}

/**
 * What the riders did, once the last card is down.
 *
 * Every one of these answers a gap the canon leaves open rather than a rule it
 * states: the game produces a word, and a word binds nobody. What each rider
 * does is decide what that word was worth — and none of them changes the word.
 */
function payTheRiders(game: MorenaGame, verdict: Verdict): Aftermath[] {
  const said = verdict === 'infected' || verdict === 'forced'

  const paid = contactRiders(game, verdict)
  // Judgment Chain, pointed at oneself: "I will not answer Yes." It is the only
  // true immunity to the Manipulation, and it is priced at a life.
  if (game.riders.includes('sworn') && said) paid.push('sworn-struck')

  // And Cat's Name, which is the only thing here that is paid to a corpse.
  //
  // It is not on the rider list, because a rider is something the guest hung on
  // the outcome and this is not: the cat does not care whether it was declared,
  // whether the room saw it, or whether anybody at the table believed in it. It
  // cares that its owner is dead. The one death this game contains is the vow
  // collecting itself — so the two seats of the dissuasive family and the one
  // that kills you meet here, and the guest who swore on their heart and lost
  // takes Morena with them.
  if (paid.includes('sworn-struck')) paid.push(...payForTheBody(game))

  // These clauses pay out in a fixed order regardless of the verdict.
  for (const rider of ['smoke', 'taxed', 'trapped', 'deterred', 'solicited'] as const) {
    if (game.riders.includes(rider)) paid.push(rider)
  }
  // Somebody else was in the chair. A puppet has no desire to be named and
  // nothing of its own to stake, so a Yes taken off one is a Yes taken off
  // nobody: the game is capped at a draw, which is the correct price for the
  // best-hidden fraud in the list.
  if (game.proxied) paid.push('proxied')

  return paid
}

function recoverLastCard(
  game: MorenaGame,
  choice: AnswerCard | undefined,
  close: (card: AnswerCard, verdict: Verdict, extra?: Beat[]) => MorenaGame,
) {
  if (game.graveyard.length === 0) return close('back', 'refused')
  if (!choice || !game.graveyard.includes(choice)) return game
  const recovered = choice

  const verdict = recovered === game.marked ? 'forced' : verdictOf(recovered)
  return close(recovered, verdict, [{ kind: 'recovered', round: game.round, card: recovered }])
}

/**
 * Play the last card.
 *
 * `choice` is the Joker's direction, or the card a Back is reaching for. A Back
 * with an empty graveyard is nothing — there is no answer behind it — and reads
 * as a refusal, which is what a guest who spent everything and kept the wrong
 * card has actually done.
 *
 * The marking is checked on what the guest *reaches for*, not on what they end
 * up with: Morena marked a card so that touching it would open the door, and a
 * Back pulled off a marked slot hands her the answer whatever was written on
 * the card behind it.
 */
export function settle(game: MorenaGame, choice?: AnswerCard | 'yes' | 'no'): MorenaGame {
  if (game.phase !== 'settling') return game
  const card = lastCard(game)
  if (!card) return game

  /**
   * The card that was played stays on the table.
   *
   * A hand emptied at the end leaves the guest's side of the table bare, which
   * is the one thing that never happens: the answer is lying there face up,
   * and it is the only thing in the room anybody is looking at.
   */
  const close = (finalCard: AnswerCard, verdict: Verdict, extra: Beat[] = []): MorenaGame => {
    const aftermath = payTheRiders(game, verdict)
    return {
      ...game,
      phase: 'over',
      ending: 'played',
      hand: [finalCard],
      graveyard:
        finalCard === card
          ? game.graveyard
          : [...game.graveyard.filter((buried) => buried !== finalCard), card],
      verdict,
      finalCard,
      aftermath,
      log: [
        ...game.log,
        ...extra,
        { kind: 'settled', round: game.round, card: finalCard, verdict },
        ...aftermath.map((what): Beat => ({ kind: 'aftermath', round: game.round, what })),
      ],
    }
  }

  // Reaching for the marked card is the cheat springing. The manipulative half
  // of Contagion narrows the answer to Yes or No and Morena picks the Yes.
  if (game.marked === card) return close(card, 'forced')

  if (card === 'joker') {
    if (choice !== 'yes' && choice !== 'no') return game
    return close(choice, verdictOf(choice))
  }

  if (card === 'back') return recoverLastCard(game, choice, close)

  return close(card, verdictOf(card))
}
