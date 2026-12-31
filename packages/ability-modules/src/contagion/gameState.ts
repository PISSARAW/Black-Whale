import {
  type AnswerCard,
  type QuestionCard,
  ANSWER_CARDS,
  QUESTION_CARDS,
  WIDER_VOCABULARY,
} from './deck.js'
import { type GamePhase } from './phases.js'
import { type Verdict, type Rider, type Aftermath } from './verdict.js'
import { type TableKind, spentOn } from './table.js'

/** One line of what happened, in the order it happened. */
export type Beat =
  | { kind: 'asked'; round: number; question: QuestionCard }
  | { kind: 'taken'; round: number; card: AnswerCard }
  | { kind: 'offered'; round: number }
  | { kind: 'kissed'; round: number; card: AnswerCard }
  | { kind: 'declined'; round: number }
  | { kind: 'recovered'; round: number; card: AnswerCard }
  | { kind: 'marked'; round: number; card: AnswerCard }
  | { kind: 'settled'; round: number; card: AnswerCard; verdict: Verdict }
  /** A technique played at the table, and whether the room saw it. */
  | { kind: 'played'; round: number; technique: TableKind; seen: boolean }
  /** The sanction the canon names: the vocabulary narrowed to Yes and No. */
  | { kind: 'narrowed'; round: number; because: 'cheating' | 'leaving' }
  /** A forged card given away by the one thing in the game that is a touch. */
  | { kind: 'exposed'; round: number; card: AnswerCard }
  /** What a rider did when the last card came down. */
  | { kind: 'aftermath'; round: number; what: Aftermath }
  /** Ten seconds taken back, and how many of her draws are owed again. */
  | { kind: 'rewound'; round: number; cards: number }

export interface MorenaGame {
  phase: GamePhase
  /** One-based, and it counts questions spent rather than cards on the table. */
  round: number
  /** Still in Morena's fan, face down to the guest. */
  questions: QuestionCard[]
  /** Spent, in the order they were asked. */
  asked: QuestionCard[]
  /** The guest's hand. */
  hand: AnswerCard[]
  /** What Morena has taken out of it. */
  graveyard: AnswerCard[]
  /**
   * The card Morena marked before dealing.
   *
   * She cheats, and the game is her own restriction — so the marking is not a
   * way to win the hand, it is a trap laid on one card. Reaching for it is what
   * lets the manipulative component in. `null` for a clean deal, which is a
   * game she never actually plays and a mode worth having anyway.
   */
  marked: AnswerCard | null
  /** Whether the kiss has been traded for a card out of the graveyard. */
  kissed: boolean
  /** Whether the offer has already been made, so it is made only once. */
  dealt: boolean
  verdict: Verdict | null
  /** The card the game came down to, once it is over. */
  finalCard: AnswerCard | null

  // ── What a Hatsu has done to this table ────────────────────────

  /** The technique the visitor sat down with, or `null` for an honest hand. */
  technique: TableKind | null
  /** How many times each move has been spent, so a one-shot stays one. */
  spent: number
  /**
   * The other page, when the visitor sat down with Double Face.
   *
   * Chrollo's bookmark is the one thing in the roster that is not a technique
   * at all: it holds a *second* stolen ability live beside the open one, and
   * both can be played. So a guest carrying it does not sit down with a
   * technique, they sit down with two — and the second needs its own counter,
   * because a one-shot on the open page has nothing to do with a one-shot
   * under the ribbon.
   *
   * Kept as a second slot rather than as a list of techniques because that is
   * what the ability is: a book open at one page with a ribbon in another. Two
   * is the number, and nothing at this table can make it three.
   */
  bookmark: { kind: TableKind; spent: number } | null
  /**
   * How watchful the room is, from 0 to 1.
   *
   * One at the hideout, and the hideout is where the game is played: LSDF is
   * canon, it exists only while Morena is here, and it grades its guards on how
   * serious the offence is. That is the detector, and it is why sitting down
   * with a technique in hand is a gamble rather than a win.
   */
  watch: number
  /**
   * Whether the Manipulation has landed.
   *
   * Canon, and the one sanction the game has: cheating **or walking out**
   * narrows the answer to Yes or No. In twelve cards that is not an abstract
   * state — it is Back, Joker and X taken off the table, which is exactly what
   * "limited to Yes or No" means when the answers are objects.
   */
  manipulated: boolean
  /** Whether it cannot land: a vow is the one true immunity to it. */
  shielded: boolean
  /** Her fan, face up. */
  read: boolean
  /** Which answer she takes next, when something has told you. */
  foreseen: AnswerCard | null
  /** A card in the hand that is not yours, and what touching it would reveal. */
  forged: AnswerCard | null
  /** Whether somebody else is in the chair. */
  proxied: boolean
  /** Hung on the outcome, and paid out when the last card comes down. */
  riders: Rider[]
  /** What those riders actually did. Empty until the game is over. */
  aftermath: Aftermath[]
  /** How it closed, when it closed on something other than a card. */
  ending: 'played' | 'abandoned' | null

  /**
   * The hand as it stood one exchange ago, and nothing further back.
   *
   * The only technique here that goes backwards needs somewhere to go back to,
   * and ten seconds at this table is one exchange: she answers, she reaches,
   * and it is gone. Held on the game itself rather than by whoever is holding
   * the game, because going back is a rule and not a piece of interface — the
   * dashboard replaying a branch has to reach the same state the walk does.
   *
   * Never nested: the snapshot carries `previous: null`, so this is one step of
   * undo and not a tape of the whole negotiation.
   */
  previous: MorenaGame | null
  /**
   * What Morena has to do again, in the order she did it.
   *
   * The canon rule of Parallel Future is that everyone *except* its user goes
   * on living the prediction: the ten seconds she has already spent are the
   * ten seconds she is going to spend, whatever the guest does differently.
   * So these are the cards she took in the erased stretch, and she takes them
   * again — the shuffle is not consulted until the list is empty, which is
   * also when the room stops being out of step with itself.
   */
  forced: AnswerCard[]

  log: Beat[]
}

/** What happened after the cards left the table. */
export interface InfectionProgressLike {
  witnessedMurder: boolean
  member?: { level: number } | null
}

export interface DealOptions {
  /** Which card Morena marks. Defaults to the one she marks in ch. 410. */
  marked?: AnswerCard | null
  /** The shuffle, injected so a test can play a hand it chose. */
  random?: () => number
  /** The technique the visitor is carrying as they sit down. */
  technique?: TableKind | null
  /** And the page under the ribbon, when what they carry is Double Face. */
  bookmark?: TableKind | null
  /** How watchful the room is. One at the hideout, which is where this is. */
  watch?: number
}

/**
 * A fresh game: seven questions, five answers, and a marked card.
 *
 * Nothing is shuffled — both hands are open information and the whole point of
 * the game is that neither side is guessing what the other holds. Chance enters
 * once a round, when Morena reaches into the guest's hand.
 */
export function dealTheGame(options: DealOptions = {}): MorenaGame {
  const marked = options.marked === undefined ? 'back' : options.marked
  return {
    phase: 'asking',
    round: 1,
    questions: [...QUESTION_CARDS],
    asked: [],
    hand: [...ANSWER_CARDS],
    graveyard: [],
    marked,
    kissed: false,
    dealt: false,
    verdict: null,
    finalCard: null,
    technique: options.technique ?? null,
    spent: 0,
    bookmark: options.bookmark ? { kind: options.bookmark, spent: 0 } : null,
    watch: options.watch ?? 1,
    manipulated: false,
    shielded: false,
    read: false,
    foreseen: null,
    forged: null,
    proxied: false,
    riders: [],
    aftermath: [],
    ending: null,
    previous: null,
    forced: [],
    log: marked ? [{ kind: 'marked', round: 0, card: marked }] : [],
  }
}

/**
 * The Manipulation: the answer narrowed to Yes or No.
 *
 * This is the one sanction the canon gives the game, and it is worded as a
 * restriction on *vocabulary* rather than as an ejection — "limiting the answer
 * to Yes or No". In a game whose answers are objects, that has a literal
 * reading and it is the right one: Back, Joker and X leave the table. What is
 * left is what she was always going to accept.
 *
 * A guest narrowed down to nothing is handed Yes and No back out of the
 * graveyard, because the sanction is a narrowing and not a silencing: the canon
 * says the answer *is limited to* those two, which presumes there is an answer.
 *
 * It fires for cheating and for walking out, and the two are the same offence.
 */
export function narrowTheAnswer(game: MorenaGame, because: 'cheating' | 'leaving'): MorenaGame {
  if (game.manipulated || game.shielded || game.phase === 'over') return game

  let hand = game.hand.filter((card) => !WIDER_VOCABULARY.includes(card))
  const graveyard = game.graveyard.filter((card) => !WIDER_VOCABULARY.includes(card))
  if (hand.length === 0) {
    hand = graveyard.length ? [...graveyard] : ['yes', 'no']
  }

  const kept = new Set(hand)
  return {
    ...game,
    manipulated: true,
    hand,
    graveyard: graveyard.filter((card) => !kept.has(card)),
    // The forged card was one of those three as often as not, and a card that
    // has left the table cannot be exposed by a kiss.
    forged: game.forged && !hand.includes(game.forged) ? null : game.forged,
    foreseen: null,
    phase: hand.length <= 1 ? 'settling' : game.phase === 'deal' ? 'asking' : game.phase,
    log: [...game.log, { kind: 'narrowed', round: game.round, because }],
  }
}

/**
 * Walk out.
 *
 * Canon puts abandoning and cheating under the same sanction, so leaving is not
 * an exit — it is the Manipulation, and then a table you are still sitting at
 * with two cards in your hand. The only way out of the game is through it.
 */
export function leaveTheTable(game: MorenaGame): MorenaGame {
  if (game.phase === 'over') return game
  if (game.shielded) {
    // A vow is a vow. Nothing narrows, and the game simply ends unfinished —
    // which is the one door the canon leaves open, since Morena needs the Yes
    // and cannot take it off a corpse.
    return { ...game, phase: 'over', verdict: 'cancelled', ending: 'abandoned' }
  }
  return { ...narrowTheAnswer(game, 'leaving'), ending: 'abandoned' }
}

/**
 * What a death in the chair is worth, whoever caused it.
 *
 * The one thing at this table that pays out without a card being played: the
 * cat, which needed its owner dead and nothing else, and the double, which is
 * only ever there because somebody already died once. Shared, because a guest
 * who burns their year and a guest who swears on their heart and loses are the
 * same body in the same chair.
 */
export function payForTheBody(game: MorenaGame): Aftermath[] {
  const paid: Aftermath[] = []
  if (spentOn(game, 'resurrection') !== null) paid.push('avenged')
  if (spentOn(game, 'guardian') !== null) paid.push('stood-in')
  return paid
}

/**
 * She stands up, because the candidate is spending their life in front of her.
 *
 * Not a move and not a sanction: Morena is a recruiter, and what she is
 * watching is the thing she wants to recruit being used up. The hand ends
 * where it is, nobody says Yes, and nothing is narrowed — she needs the word
 * and she has decided it will not be worth having.
 */
export function sheWillNotPlay(game: MorenaGame): MorenaGame {
  if (game.phase === 'over') return game
  const aftermath: Aftermath[] = ['unaffordable']
  return {
    ...game,
    phase: 'over',
    verdict: 'cancelled',
    ending: 'abandoned',
    aftermath: [...game.aftermath, ...aftermath],
    log: [
      ...game.log,
      ...aftermath.map((what): Beat => ({ kind: 'aftermath', round: game.round, what })),
    ],
  }
}

/**
 * And the other end of the same clock: the year ran out with the hand live.
 *
 * Emperor Time's own price, collected. The game does not finish — there is
 * nobody left to finish it — and whatever the guest brought that answers a
 * death answers this one.
 */
export function theEyesTakeYou(game: MorenaGame): MorenaGame {
  if (game.phase === 'over') return game
  const aftermath: Aftermath[] = ['burnt-out', ...payForTheBody(game)]
  return {
    ...game,
    phase: 'over',
    verdict: 'cancelled',
    ending: 'abandoned',
    aftermath: [...game.aftermath, ...aftermath],
    log: [
      ...game.log,
      ...aftermath.map((what): Beat => ({ kind: 'aftermath', round: game.round, what })),
    ],
  }
}
