import { describe, expect, it } from 'vitest'
import { floorOf } from './blueprint'
import {
  DEALER_AT,
  EYE_HOLD,
  EYE_RANGE,
  GUEST_AT,
  HIDEOUT_OFFICE,
  HIDEOUT_TIER,
  QUESTION_CARDS,
  TABLE_AT,
  TABLE_HEIGHT,
  askMorena,
  dealerStage,
  eyeFeed,
  dealTheGame,
  owlFilm,
  owlSaw,
  playTechnique,
  tableauOf,
  takeTheDeal,
  type MorenaGame,
} from './morena'
import { pointInPolygon } from './geometry'
import { MORENA_DESK_INLAY_RISE } from './heillyOfficeFurniture'
import { ship, first, caught_, clean, withTechnique } from './morena.fixtures'

describe('what the walk lays on the table', () => {
  const office = ship.spaces.get(HIDEOUT_OFFICE)!
  const floor = floorOf(office, ship.plans.get(HIDEOUT_TIER)!.tier)

  it('stands the room, striped desk, carved chair and sofa where the game needs them', () => {
    const structures = ship.structures.filter((solid) => solid.spaceId === HIDEOUT_OFFICE)
    const table = structures.find((solid) => solid.id.endsWith('-card-table'))!
    expect(table.kind).toBe('table')
    expect(table.at).toEqual([...TABLE_AT])
    expect(table.height).toBe(TABLE_HEIGHT)
    expect(structures.some((solid) => solid.id.endsWith('-dealer-chair'))).toBe(true)
    expect(structures.some((solid) => solid.id.endsWith('-office-couch'))).toBe(true)
    expect(structures.some((solid) => solid.id.endsWith('-office-wall-bench'))).toBe(true)
  })

  it('seats both players inside the room they are playing in', () => {
    expect(pointInPolygon(GUEST_AT, office.footprint!)).toBe(true)
    expect(pointInPolygon(DEALER_AT, office.footprint!)).toBe(true)
  })

  it('draws one dealer and one card for every card in the game', () => {
    const game = dealTheGame()
    const seen = tableauOf(game, floor)
    expect(seen.filter((thing) => thing.kind === 'dealer')).toHaveLength(1)
    expect(seen.filter((thing) => thing.kind === 'game-card')).toHaveLength(12)
    expect(new Set(seen.map((thing) => thing.id)).size).toBe(seen.length)
  })

  it('keeps the count at twelve as cards move between the piles', () => {
    let game = askMorena(dealTheGame(), 'goal', { random: first })
    game = askMorena(game, 'power', { random: first })
    const seen = tableauOf(game, floor)
    expect(seen.filter((thing) => thing.kind === 'game-card')).toHaveLength(12)
  })

  it('lays every card on the table top rather than through it', () => {
    const seen = tableauOf(dealTheGame(), floor)
    for (const thing of seen) {
      if (thing.kind !== 'game-card') continue
      expect(thing.y).toBeGreaterThan(floor + TABLE_HEIGHT + MORENA_DESK_INLAY_RISE)
      expect(thing.y).toBeLessThan(floor + TABLE_HEIGHT + 0.2)
    }
  })

  it('does not show the nick in the marked card until the hand is over', () => {
    const dealt = dealTheGame()
    const marked = tableauOf(dealt, floor).find((thing) => thing.id === 'hand-back')!
    expect(marked.stage).toBe(1)

    const over: MorenaGame = { ...dealt, phase: 'over', hand: ['back'], verdict: 'forced' }
    const shown = tableauOf(over, floor).find((thing) => thing.id === 'hand-back')!
    expect(shown.stage).toBe(3)
  })

  it('puts everything it draws in the room the game is played in', () => {
    for (const thing of tableauOf(dealTheGame(), floor)) {
      expect(thing.spaceId).toBe(HIDEOUT_OFFICE)
      expect(thing.tierId).toBe(HIDEOUT_TIER)
    }
  })

  it('stands the foreseen card off the wood, and puts nothing else on it', () => {
    const dealt = dealTheGame()
    const flat = tableauOf(dealt, floor).find((thing) => thing.id === 'hand-joker')!
    expect(flat.stage).toBe(1)

    const told: MorenaGame = { ...dealt, foreseen: 'joker' }
    const seen = tableauOf(told, floor)
    const lifted = seen.find((thing) => thing.id === 'hand-joker')!
    expect(lifted.stage).toBe(4)
    expect(lifted.y).toBeGreaterThan(flat.y)
    // One card is picked out, and it is the one she is reaching for.
    expect(seen.filter((thing) => thing.stage === 4)).toHaveLength(1)
  })

  it('gives the forged card the aura that made it, until a touch finds it', () => {
    const forged = playTechnique(withTechnique('disguise'), { random: clean })
    const made = tableauOf(forged, floor).find((thing) => thing.id === `hand-${forged.forged}`)!
    expect(made.stage).toBe(5)
    // The aura is on the forged face and on nothing else: a hand can hold two
    // of the same card once a copy has been made of one, and both of those are
    // the forgery as far as this table is concerned.
    for (const thing of tableauOf(forged, floor)) {
      if (thing.stage !== 5) continue
      expect(thing.id).toBe(`hand-${forged.forged}`)
    }

    // Once the kiss has given it away it is a card somebody has read, which is
    // the nick — the same one Morena's marked card wears.
    const exposed: MorenaGame = { ...forged, manipulated: true }
    const seen = tableauOf(exposed, floor).find((thing) => thing.id === `hand-${forged.forged}`)!
    expect(seen.stage).toBe(3)
  })

  it('flies the insect in the room from the moment somebody sits down with it', () => {
    expect(tableauOf(dealTheGame(), floor).some((thing) => thing.kind === 'insect')).toBe(false)

    const carried = tableauOf(withTechnique('scout'), floor).find(
      (thing) => thing.kind === 'insect',
    )!
    // Up out of the way, and working the room rather than anything on the table.
    expect(carried.y).toBeGreaterThan(floor + 2)
    expect(carried.spread).toBe(EYE_RANGE)
  })

  it('sends a picture back, from wherever the insect is holding', () => {
    // No eye, no feed: every other technique at this table is held rather than
    // sent, and there is nothing in the room to look through.
    expect(eyeFeed(dealTheGame(), floor)).toBeNull()
    expect(eyeFeed(withTechnique('dowsing'), floor)).toBeNull()

    // Perched, it is watching the room — which means watching her.
    const perched = eyeFeed(withTechnique('scout'), floor)!
    expect(perched.y).toBeGreaterThan(floor + 2)
    expect(perched.look).toEqual(DEALER_AT)

    // Filming, it is over the fan and looking down at it: the descent is the
    // read, and the picture has to be of what was read.
    const filming = eyeFeed(playTechnique(withTechnique('scout'), { random: clean }), floor)!
    expect(filming.y).toBeGreaterThan(floor + TABLE_HEIGHT)
    expect(filming.y).toBeLessThan(floor + TABLE_HEIGHT + 0.4)
    expect(filming.lookY).toBeLessThan(filming.y)
    // Her side of the table, and pointed further into it: a camera looking
    // straight down has no upright, and the cards would come out on their side.
    expect(filming.look[1]).toBeLessThan(filming.at[1])
    expect(filming.at[1]).toBeLessThan(TABLE_AT[1])
  })

  it('brings it down onto her fan once it has been told to film', () => {
    const filming = playTechnique(withTechnique('scout'), { random: clean })
    const seen = tableauOf(filming, floor).find((thing) => thing.kind === 'insect')!
    // Over her cards, close enough to read one and clear of the wood.
    expect(seen.y).toBeGreaterThan(floor + TABLE_HEIGHT)
    expect(seen.y).toBeLessThan(floor + TABLE_HEIGHT + 0.4)
    expect(seen.at[1]).toBeLessThan(TABLE_AT[1])
    expect(seen.spread).toBe(EYE_HOLD)
    // And it is one insect flown down, not a second one built beside the first.
    expect(tableauOf(filming, floor).filter((thing) => thing.kind === 'insect')).toHaveLength(1)
  })

  it('leaves the owl on the bulkhead, before the cast and after it', () => {
    expect(tableauOf(dealTheGame(), floor).some((thing) => thing.kind === 'owl')).toBe(false)

    const bird = (game: MorenaGame) => tableauOf(game, floor).find((thing) => thing.kind === 'owl')!
    const attached = bird(withTechnique('surveillance'))
    // High, behind her, and — the whole of the technique — perfectly still.
    expect(attached.y).toBeGreaterThan(floor + 2)
    expect(attached.at[1]).toBeLessThan(DEALER_AT[1])
    expect(attached.spread).toBe(0)

    // Nothing about it moves when the tape is reviewed: what a camera bolted to
    // a wall does when somebody watches its footage is nothing.
    const reviewed = bird(playTechnique(withTechnique('surveillance'), { random: clean }))
    expect(reviewed.at).toEqual(attached.at)
    expect(reviewed.y).toBe(attached.y)
  })

  it('hands over a recording rather than a feed, and only once it is asked for', () => {
    // Attached and not yet reviewed: the bird is filming, and nobody is
    // watching it. That is the difference between this and the insect.
    expect(owlFilm(dealTheGame(), floor)).toBeNull()
    expect(owlFilm(withTechnique('scout'), floor)).toBeNull()
    expect(owlFilm(withTechnique('surveillance'), floor)).toBeNull()

    const film = owlFilm(playTechnique(withTechnique('surveillance'), { random: clean }), floor)!
    // From the bulkhead, over her shoulder, pointed down at her fan.
    expect(film.y).toBeGreaterThan(floor + 2)
    expect(film.at[1]).toBeLessThan(DEALER_AT[1])
    expect(film.look[1]).toBeLessThan(TABLE_AT[1])
    expect(film.lookY).toBeLessThan(film.y)
  })

  it('keeps in the record the questions she has spent since it was taken', () => {
    expect(owlSaw(withTechnique('surveillance'))).toBeNull()
    expect(owlSaw(playTechnique(withTechnique('scout'), { random: clean }))).toBeNull()

    const filmed = playTechnique(withTechnique('surveillance'), { random: clean })
    expect(owlSaw(filmed)).toEqual([...QUESTION_CARDS])

    // Two questions spent afterwards. Her fan is down to five and the footage
    // is still seven: a recording does not update, which is the one thing it
    // has over the live picture at the other end of the table.
    const later = askMorena(askMorena(filmed, QUESTION_CARDS[0]), QUESTION_CARDS[3])
    expect(later.questions).toHaveLength(5)
    expect(owlSaw(later)).toEqual([...QUESTION_CARDS])
  })

  it('leaves the nick showing rather than the foresight when a card is both', () => {
    const over: MorenaGame = {
      ...dealTheGame(),
      phase: 'over',
      hand: ['back'],
      foreseen: 'back',
      verdict: 'forced',
    }
    expect(tableauOf(over, floor).find((thing) => thing.id === 'hand-back')!.stage).toBe(3)
  })
})

describe('the woman opposite', () => {
  it('deals, leans in for the kiss, and sits back when it is played out', () => {
    expect(dealerStage(dealTheGame())).toBe(0)
    expect(dealerStage({ ...dealTheGame(), phase: 'deal' })).toBe(1)
    expect(dealerStage({ ...dealTheGame(), phase: 'over' })).toBe(2)
  })

  it('reacts to the one thing the table never showed: being seen', () => {
    const caught = playTechnique(withTechnique('dowsing'), { random: caught_ })
    expect(caught.log.at(-1)).toMatchObject({ kind: 'narrowed' })
    // The narrowing is the last beat, so the reaction has to survive it: what
    // she answers to is having been told, not the sanction that followed.
    expect(dealerStage({ ...caught, log: caught.log.slice(0, -1) })).toBe(3)

    const unseen = playTechnique(withTechnique('dowsing'), { random: clean })
    expect(dealerStage(unseen)).toBe(0)
  })

  it('reacts to a forged card given away by the kiss', () => {
    const forged = playTechnique(withTechnique('disguise'), { random: clean })
    // Put the hand at the offer rather than playing to it: what is under test
    // is the touch, and three rounds of shuffling are three chances for her to
    // take the forged card back off the table before anybody touches anything.
    const offered: MorenaGame = {
      ...forged,
      phase: 'deal',
      hand: ['yes', forged.forged!],
      graveyard: ['joker'],
    }
    const exposed = takeTheDeal(offered, 'joker')
    expect(exposed.log.some((beat) => beat.kind === 'exposed')).toBe(true)
    const told = exposed.log.slice(0, exposed.log.findIndex((beat) => beat.kind === 'exposed') + 1)
    expect(dealerStage({ ...exposed, log: told })).toBe(3)
  })

  it('stops finding whoever sat down once her senses are taken', () => {
    const blinded = playTechnique(withTechnique('senses'), { random: clean })
    expect(blinded.phase).toBe('over')
    // Over, and still not sat back: the loss outlasts the hand it ended.
    expect(dealerStage(blinded)).toBe(4)
  })
})

describe("Cross Game's card, on a table rather than over a room", () => {
  const office = ship.spaces.get(HIDEOUT_OFFICE)!
  const floor = floorOf(office, ship.plans.get(HIDEOUT_TIER)!.tier)
  const cardIn = (game: MorenaGame) =>
    tableauOf(game, floor).find((thing) => thing.id === 'tribunal-card')

  it('is shown to nobody who did not sit down with it', () => {
    expect(cardIn(dealTheGame())).toBeUndefined()
    expect(cardIn(withTechnique('dowsing'))).toBeUndefined()
  })

  it('turns blue, then yellow, then red', () => {
    const seated = withTechnique('tribunal')
    expect(cardIn(seated)!.stage).toBe(1)

    let warned = askMorena(seated, 'goal', { random: first })
    expect(cardIn(warned)!.stage).toBe(1)
    warned = askMorena(warned, 'power', { random: first })
    expect(cardIn(warned)!.stage).toBe(2)

    const expelled = playTechnique(warned, { random: clean })
    expect(expelled.aftermath).toContain('evicted')
    expect(cardIn(expelled)!.stage).toBe(3)
  })
})
