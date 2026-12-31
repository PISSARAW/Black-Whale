import { describe, expect, it } from 'vitest'
import {
  ANSWER_CARDS,
  QUESTION_CARDS,
  askMorena,
  dealTheGame,
  infectionAfter,
  lastCard,
  needsAChoice,
  refuseTheDeal,
  settle,
  takeTheDeal,
  type AnswerCard,
  type MorenaGame,
  type QuestionCard,
} from './morena'
import { first, last } from './morena.fixtures'

/**
 * A shuffle written out in advance.
 *
 * Each value is read as a fraction of the hand it is reaching into, so what a
 * test writes is *which card goes* at every round rather than a number that
 * happens to land on it.
 */
const scripted = (...values: number[]) => {
  let spent = 0
  return () => values[Math.min(spent++, values.length - 1)]
}

/** Spends questions until the hand is down to one, or the deal interrupts. */
function playOut(game: MorenaGame, random: () => number): MorenaGame {
  let played = game
  while (played.phase === 'asking' && played.questions.length) {
    played = askMorena(played, played.questions[0], { random })
  }
  return played
}

describe('the deal', () => {
  it('puts seven questions on her side and five answers on yours', () => {
    const game = dealTheGame()
    expect(game.questions).toEqual([...QUESTION_CARDS])
    expect(game.hand).toEqual([...ANSWER_CARDS])
    expect(game.graveyard).toEqual([])
    expect(game.phase).toBe('asking')
    expect(game.round).toBe(1)
  })

  it('marks the Back card, because that is the one she marks', () => {
    expect(dealTheGame().marked).toBe('back')
  })

  it('can be dealt clean, which is a hand she has never played', () => {
    const clean = dealTheGame({ marked: null })
    expect(clean.marked).toBeNull()
    expect(clean.log).toEqual([])
  })

  it('records the marking where only a finished hand can read it', () => {
    expect(dealTheGame().log).toEqual([{ kind: 'marked', round: 0, card: 'back' }])
  })
})

describe('spending a question', () => {
  it('answers it first and takes a card afterwards', () => {
    const game = askMorena(dealTheGame(), 'goal', { random: first })
    expect(game.asked).toEqual(['goal'])
    expect(game.questions).toHaveLength(6)
    expect(game.graveyard).toEqual(['yes'])
    expect(game.hand).toEqual(['no', 'back', 'joker', 'x'])
    expect(game.round).toBe(2)
  })

  it('takes from the far end of the hand when the shuffle says so', () => {
    const game = askMorena(dealTheGame(), 'goal', { random: last })
    expect(game.graveyard).toEqual(['x'])
  })

  it('refuses a question that is not in her hand', () => {
    const game = askMorena(dealTheGame(), 'goal', { random: first })
    expect(askMorena(game, 'goal', { random: first })).toBe(game)
  })

  it('leaves one answer standing and stops asking', () => {
    // Three rounds, then the kiss interrupts, then the fourth settles it.
    let game = askMorena(dealTheGame({ marked: null }), 'goal', { random: first })
    game = askMorena(game, 'power', { random: first })
    game = askMorena(game, 'if-yes', { random: first })
    game = refuseTheDeal(game)
    game = askMorena(game, 'if-no', { random: first })
    expect(game.phase).toBe('settling')
    expect(game.hand).toHaveLength(1)
    expect(game.questions).toHaveLength(3)
  })

  it('cannot be asked once the hand is down to its last card', () => {
    let game = playOut(dealTheGame({ marked: null }), first)
    game = refuseTheDeal(game)
    game = playOut(game, first)
    expect(game.phase).toBe('settling')
    expect(askMorena(game, game.questions[0], { random: first })).toBe(game)
  })
})

describe('the kiss', () => {
  const offered = () => {
    let game = askMorena(dealTheGame({ marked: null }), 'goal', { random: first })
    game = askMorena(game, 'power', { random: first })
    return askMorena(game, 'if-yes', { random: first })
  }

  it('is offered exactly once, when refusing it starts to cost something', () => {
    const game = offered()
    expect(game.phase).toBe('deal')
    expect(game.hand).toHaveLength(2)
    expect(game.log.at(-1)).toEqual({ kind: 'offered', round: game.round })
  })

  it('buys a card back out of the graveyard, and the game moves on', () => {
    const game = takeTheDeal(offered(), 'yes')
    expect(game.kissed).toBe(true)
    expect(game.hand).toContain('yes')
    expect(game.graveyard).not.toContain('yes')
    expect(game.phase).toBe('asking')
  })

  it('cannot buy a card that is not in the graveyard', () => {
    const game = offered()
    expect(takeTheDeal(game, 'joker')).toBe(game)
  })

  it('is never offered twice', () => {
    let game = refuseTheDeal(offered())
    game = playOut(game, first)
    expect(game.log.filter((beat) => beat.kind === 'offered')).toHaveLength(1)
  })

  it('costs a condition of Contagion even when the answer ends up No', () => {
    // Bought back the Yes, and then lost it again two rounds later: kissed,
    // and out of the room with nothing to show for it.
    let game = takeTheDeal(offered(), 'yes')
    expect(game.hand).toEqual(['joker', 'x', 'yes'])
    game = askMorena(game, 'if-no', { random: last })
    game = askMorena(game, 'contract', { random: last })
    expect(game.phase).toBe('settling')
    expect(lastCard(game)).toBe('joker')

    const over = settle(game, 'no')
    expect(over.verdict).toBe('refused')
    expect(infectionAfter(over)).toMatchObject({
      said: false,
      kissed: true,
      witnessed: false,
      level: null,
    })
  })
})

describe('the last card', () => {
  /** Sits a chosen card in a hand of one, with the rest buried. */
  const holding = (card: AnswerCard, marked: AnswerCard | null = null): MorenaGame => ({
    ...dealTheGame({ marked }),
    phase: 'settling',
    round: 5,
    questions: ['origin', 'price', 'contract'] as QuestionCard[],
    asked: ['goal', 'power', 'if-yes', 'if-no'] as QuestionCard[],
    hand: [card],
    graveyard: ANSWER_CARDS.filter((other) => other !== card),
  })

  it('is a Yes, given freely', () => {
    const over = settle(holding('yes'))
    expect(over.verdict).toBe('infected')
    expect(over.phase).toBe('over')
    expect(infectionAfter(over).level).toBe(0)
  })

  it('leaves the card that was played lying on the table', () => {
    const over = settle(holding('yes'))
    expect(over.hand).toEqual(['yes'])
    expect(over.graveyard).not.toContain('yes')
  })

  it('buries the Back it spent and lays out what came up instead', () => {
    const over = settle(holding('back'), 'yes')
    expect(over.hand).toEqual(['yes'])
    expect(over.graveyard).toContain('back')
    expect(over.graveyard).not.toContain('yes')
  })

  it('is a No, and she honours it', () => {
    expect(settle(holding('no')).verdict).toBe('refused')
    expect(infectionAfter(settle(holding('no'))).level).toBeNull()
  })

  it('is an X, and nobody gets anything', () => {
    expect(settle(holding('x')).verdict).toBe('cancelled')
  })

  it('is a Joker, which has to be pointed before it means anything', () => {
    const game = holding('joker')
    expect(needsAChoice(game)).toBe('joker')
    expect(settle(game)).toBe(game)
    expect(settle(game, 'yes').verdict).toBe('infected')
    expect(settle(game, 'no').verdict).toBe('refused')
    expect(settle(game, 'yes').finalCard).toBe('yes')
  })

  it('is a Back, which reaches into the graveyard for the real answer', () => {
    const game = holding('back')
    expect(needsAChoice(game)).toBe('back')
    const over = settle(game, 'yes')
    expect(over.verdict).toBe('infected')
    expect(over.finalCard).toBe('yes')
    expect(over.log.some((beat) => beat.kind === 'recovered')).toBe(true)
  })

  it('is a Back with nothing behind it, which is a refusal', () => {
    const empty: MorenaGame = { ...holding('back'), graveyard: [] }
    expect(needsAChoice(empty)).toBeNull()
    expect(settle(empty).verdict).toBe('refused')
  })

  it('pulls a Joker out of the graveyard with nothing left to point it', () => {
    const over = settle(holding('back'), 'joker')
    expect(over.verdict).toBe('refused')
    expect(over.finalCard).toBe('joker')
  })
})

describe('the card she marked', () => {
  it('hands her the answer the moment you reach for it', () => {
    const game: MorenaGame = {
      ...dealTheGame({ marked: 'back' }),
      phase: 'settling',
      hand: ['back'],
      graveyard: ['yes', 'no', 'joker', 'x'],
    }
    const over = settle(game, 'no')
    expect(over.verdict).toBe('forced')
    expect(over.finalCard).toBe('back')
    expect(infectionAfter(over).said).toBe(true)
  })

  it('does nothing at all to a card she did not mark', () => {
    const game: MorenaGame = {
      ...dealTheGame({ marked: 'x' }),
      phase: 'settling',
      hand: ['back'],
      graveyard: ['yes', 'no', 'joker', 'x'],
    }
    expect(settle(game, 'no').verdict).toBe('refused')
  })

  it('is not in play at all on a clean deal', () => {
    const game: MorenaGame = {
      ...dealTheGame({ marked: null }),
      phase: 'settling',
      hand: ['back'],
      graveyard: ['yes'],
    }
    expect(settle(game, 'yes').verdict).toBe('infected')
  })
})

describe('a whole hand, played the way ch. 410 plays it', () => {
  it('ends on the card she marked, with a Yes that was not given', () => {
    // Yes, No, Joker and X go, in that order, and Back is what is left — which
    // is the card Morena marked before she dealt.
    const shuffle = scripted(0, 0, 0.4, 0.6)
    let game = dealTheGame()
    game = askMorena(game, 'goal', { random: shuffle })
    game = askMorena(game, 'power', { random: shuffle })
    game = askMorena(game, 'if-yes', { random: shuffle })
    expect(game.phase).toBe('deal')
    game = refuseTheDeal(game)
    game = askMorena(game, 'if-no', { random: shuffle })
    expect(game.phase).toBe('settling')
    expect(lastCard(game)).toBe('back')

    const over = settle(game, 'yes')
    expect(over.verdict).toBe('forced')
    expect(over.phase).toBe('over')
    expect(infectionAfter(over)).toMatchObject({
      said: true,
      kissed: false,
      witnessed: false,
      level: 0,
    })
  })

  it('leaves a transcript of everything that happened, in order', () => {
    let game = dealTheGame({ marked: null })
    game = askMorena(game, 'goal', { random: first })
    game = askMorena(game, 'power', { random: first })
    game = askMorena(game, 'if-yes', { random: first })
    game = takeTheDeal(game, 'yes')
    game = askMorena(game, 'if-no', { random: first })
    game = askMorena(game, 'contract', { random: first })
    const over = settle(game)
    expect(over.verdict).toBe('infected')
    expect(over.log.map((beat) => beat.kind)).toEqual([
      'asked',
      'taken',
      'asked',
      'taken',
      'asked',
      'taken',
      'offered',
      'kissed',
      'recovered',
      'asked',
      'taken',
      'asked',
      'taken',
      'settled',
    ])
  })
})
