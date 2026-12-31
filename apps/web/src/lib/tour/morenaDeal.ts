import {
  HIDEOUT_TIER,
  HIDEOUT_OFFICE,
  TABLE_AT,
  TABLE_HEIGHT,
  DEALER_AT,
  CARD_COLOURS,
  DEALER_COLOUR,
  QUESTION_COLOUR,
  ASKED_COLOUR,
  BURIED_COLOUR,
  dealerStage,
} from './morenaTable'
import { showRiders } from './morenaRiders'
import { needsAChoice, type MorenaGame, type AnswerCard } from '@black-whale/ability-modules'
import { type Apparition } from './apparitions'
import { AIM_AT, withinReach } from './morenaHands'
import { type CardFace } from '@black-whale/scene-kit/tour/cardFace'

function exposed(game: MorenaGame, card: AnswerCard) {
  // A forged card is nicked as soon as it is exposed, and Morena's marked one
  // only when the hand is over. Both are the same nick, because from across
  // the table they are the same thing: a card somebody had already read.
  return (
    (game.phase === 'over' && game.marked === card) || (game.manipulated && game.forged === card)
  )
}
/**
 * What stands on and around the table, given a game.
 *
 * The same shape `apparitionsOn` produces, and for the same reason: the scene
 * builds a mesh per entry and moves it by `id`, so a hand losing a card is one
 * card removed rather than five rebuilt. Pure, so the layout is testable
 * without a canvas.
 *
 * `floor` is the deck's own elevation in metres above the keel, because every
 * `y` in the walk is absolute.
 */
export function tableauOf(game: MorenaGame, floor: number): Apparition[] {
  const top = floor + TABLE_HEIGHT
  const seen: Apparition[] = []
  const common = { spaceId: HIDEOUT_OFFICE, tierId: HIDEOUT_TIER, hidden: false, stage: 0 }
  /**
   * What the visitor may take hold of this phase.
   *
   * Read here rather than decided here: `morenaHands` says which `id`s are
   * moves, and the layout's whole part in it is marking the cards it was
   * already drawing. A card that can be played and a card that is on the table
   * are the same card, and that is the point of asking one file both.
   */
  const hands = withinReach(game)
  // Morena herself, seated behind her fan.
  seen.push({
    ...common,
    id: 'morena-dealer',
    kind: 'dealer',
    at: DEALER_AT,
    y: floor,
    size: 0.42,
    colour: DEALER_COLOUR,
    stage: dealerStage(game),
  })

  /** One card, laid flat and fanned about the middle of one side of the table. */
  interface Laid {
    id: string
    /** Its place in the fan, and how wide the fan is. */
    index: number
    count: number
    /** Which side of the middle the fan sits on, in metres. */
    depth: number
    colour: number
    stage: number
    /** Off the wood, for the one card that is about to be played. */
    lift?: number
    /** What is printed on it, for a card that is lying face up. */
    face?: CardFace
  }

  const lay = (card: Laid) => {
    const spread = 0.13
    const offset = (card.index - (card.count - 1) / 2) * spread
    seen.push({
      ...common,
      id: card.id,
      kind: 'game-card',
      at: [TABLE_AT[0] + offset, TABLE_AT[1] + card.depth],
      y: top + 0.01 + (card.lift ?? 0),
      size: 0.11,
      colour: card.colour,
      stage: card.stage,
      face: card.face,
      pick: hands.has(card.id),
    })
  }

  // Morena's fan, face down on her side of the table — until something has read
  // it, and then it is simply lying there face up, which is what reading a hand
  // looks like from the chair opposite.
  game.questions.forEach((question, index) => {
    lay({
      id: `question-${question}`,
      index,
      count: game.questions.length,
      depth: -0.3,
      colour: game.read ? ASKED_COLOUR : QUESTION_COLOUR,
      stage: game.read ? 1 : 0,
      // Face up means a face: a card that has been read and still shows nothing
      // is a card the reader has been told about rather than shown. This is
      // what the technique bought, and it is on the table where it was bought.
      face: game.read ? question : undefined,
    })
  })
  // The questions already spent, face up in the middle where both can read them.
  game.asked.forEach((question, index) => {
    lay({
      id: `asked-${question}`,
      index,
      count: game.asked.length,
      depth: -0.06,
      colour: ASKED_COLOUR,
      stage: 1,
      face: question,
    })
  })
  // The guest's hand, face up: they are their own cards and always have been.
  // The nick in the marked one is not drawn until the hand is over — the whole
  // point of a marked card is that the person holding it cannot see the mark.
  game.hand.forEach((card, index) => {
    const nicked = exposed(game, card)
    // And the card foresight has picked out, standing off the wood.
    //
    // Three techniques buy the same sentence — the Dowsing Chain, Parallel
    // Future and a phone call — and none of them had anything to look at: the
    // read-out said which card she would take and the table said nothing at
    // all. A card lifted a finger's width is the smallest thing that can be
    // seen from a seated eye, and it costs the rule nothing: it is still a card
    // that is not moving. It is where it was *put*, and something put it there.
    const foreseen = !nicked && game.foreseen === card
    // And the card that is not a card: Texture Surprise adds a face to the
    // hand, and the aura that is holding that face together is the whole of
    // what it is. It is drawn until the kiss finds it, and then it is nicked
    // like any other card somebody has already read.
    const forged = !nicked && game.forged === card
    lay({
      id: `hand-${card}`,
      index,
      count: game.hand.length,
      depth: 0.3,
      colour: CARD_COLOURS[card],
      face: card,
      stage: nicked ? 3 : forged ? 5 : foreseen ? 4 : 1,
      lift: foreseen ? 0.045 : game.phase === 'settling' || game.phase === 'over' ? 0.02 : 0,
    })
  })
  // And what Morena has taken, stacked off to the guest's left.
  //
  // Until it is something to choose from. The kiss buys a card back out of that
  // stack and a Back reaches into it, and neither is a choice you can make of a
  // pile: a hand that has to be picked from is a hand that gets spread, which is
  // what anybody holding cards does the moment somebody else has to point at
  // one. Spread, they are face up as well — the panel has always listed what she
  // took, and a card you are being asked to buy that you cannot read is a
  // shell game rather than a negotiation.
  const offered = game.graveyard.some((card) => hands.has(`buried-${card}`))
  game.graveyard.forEach((card, index) => {
    const along = (index - (game.graveyard.length - 1) / 2) * 0.15
    seen.push({
      ...common,
      id: `buried-${card}`,
      kind: 'game-card',
      at: offered
        ? [TABLE_AT[0] - 0.62, TABLE_AT[1] + 0.14 + along]
        : [TABLE_AT[0] - 0.62, TABLE_AT[1] + 0.14],
      y: top + 0.01 + (offered ? 0.02 : index * 0.012),
      size: 0.11,
      colour: offered ? CARD_COLOURS[card] : BURIED_COLOUR,
      stage: offered ? 1 : 2,
      face: offered ? card : undefined,
      pick: hands.has(`buried-${card}`),
    })
  })

  // The two directions a Joker can be pointed.
  //
  // They are not cards and they are not in the deck — the Joker is the one
  // answer that means nothing until it is aimed, and aiming it is the only move
  // in this game with nothing on the table to make it with. So the table lays
  // the two words down beside your hand, faintly, for exactly as long as the
  // choice is live: point at one and the Joker goes down as that.
  if (game.phase === 'settling' && needsAChoice(game) === 'joker') {
    ;(['yes', 'no'] as const).forEach((side, index) => {
      seen.push({
        ...common,
        id: AIM_AT[side],
        kind: 'game-card',
        at: [TABLE_AT[0] + (index === 0 ? -0.34 : 0.34), TABLE_AT[1] + 0.3],
        y: top + 0.01,
        size: 0.11,
        colour: CARD_COLOURS[side],
        // Dimmed, which is what the walk already draws a card that is not quite
        // a card in: this is where a Yes would be, not a Yes.
        stage: 2,
        face: side,
        pick: hands.has(AIM_AT[side]),
      })
    })
  }
  showRiders({ seen, top, floor, game, common })
  return seen
}
