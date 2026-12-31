import { describe, expect, it } from 'vitest'
import { floorOf } from './blueprint'
import {
  ANSWER_CARDS,
  EYE_HOLD,
  HIDEOUT_OFFICE,
  HIDEOUT_TIER,
  TABLE_AT,
  TABLE_HEIGHT,
  TABLE_KINDS,
  TABLE_PAGES,
  TABLE_TECHNIQUES,
  askMorena,
  castsItself,
  eyeFeed,
  dealTheGame,
  leaveTheTable,
  narrowTheAnswer,
  livePages,
  openTheBookHere,
  playTechnique,
  sitsAtTheTable,
  tableauOf,
  theLosingBranch,
  worksAtTheTable,
  type MorenaGame,
} from './morena'
import { HATSU_PROFILES } from '$lib/nen/hatsuRegistry'
import { ship, first, last, clean, withTechnique } from './morena.fixtures'

describe('the roster of what can be played across the table', () => {
  it('names an ability that exists for every one of them', () => {
    const known = new Set(HATSU_PROFILES.map((profile) => profile.id))
    for (const kind of TABLE_KINDS) {
      expect(known.has(TABLE_TECHNIQUES[kind].hatsuId), `${kind} names no ability`).toBe(true)
    }
  })

  it('gives every one of them the kind the registry gives it', () => {
    for (const kind of TABLE_KINDS) {
      const profile = HATSU_PROFILES.find(
        (candidate) => candidate.id === TABLE_TECHNIQUES[kind].hatsuId,
      )!
      expect(profile.kind, `${kind} is filed under the wrong ability`).toBe(kind)
    }
  })

  it('knows that most of the catalogue has nothing to say to a card table', () => {
    expect(worksAtTheTable('blast')).toBe(false)
    expect(worksAtTheTable('barrage')).toBe(false)
    expect(worksAtTheTable(null)).toBe(false)
    expect(worksAtTheTable('dowsing')).toBe(true)
  })

  it('prices a fraud with an exposure and a legal move without one', () => {
    for (const kind of TABLE_KINDS) {
      const move = TABLE_TECHNIQUES[kind]
      expect(move.exposure, `${kind} is priced outside 0 to 1`).toBeGreaterThanOrEqual(0)
      expect(move.exposure).toBeLessThanOrEqual(1)
      expect(move.uses, `${kind} can be played no times at all`).toBeGreaterThan(0)
      if (!move.fraud) expect(move.exposure, `${kind} is legal and still priced`).toBe(0)
    }
  })
})

describe('Double Face, which is two seats rather than one', () => {
  const floor = floorOf(ship.spaces.get(HIDEOUT_OFFICE)!, ship.plans.get(HIDEOUT_TIER)!.tier)

  /** A book open at Little Eye with Love Dial under the ribbon. */
  const book = (over: Partial<MorenaGame> = {}): MorenaGame => ({
    ...dealTheGame({ marked: null, technique: 'scout', bookmark: 'divination' }),
    ...over,
  })

  it('draws its two pages from what Chrollo is carrying, and never twice', () => {
    for (const page of TABLE_PAGES) expect(worksAtTheTable(page)).toBe(true)
    // A ribbon marking the open page is a bookmark doing nothing.
    for (const roll of [0, 0.3, 0.6, 0.999]) {
      const [open, second] = openTheBookHere(() => roll)
      expect(open).not.toBe(second)
    }
  })

  it('lets the ribbon in at the table, where a technique-only door would not', () => {
    expect(worksAtTheTable('bookmark')).toBe(false)
    expect(sitsAtTheTable('bookmark')).toBe(true)
    expect(sitsAtTheTable('scout')).toBe(true)
    expect(sitsAtTheTable('blast')).toBe(false)
  })

  it('holds both pages live, each on its own key', () => {
    expect(livePages(book()).map((seat) => seat.kind)).toEqual(['scout', 'divination'])
    expect(livePages(dealTheGame()).map((seat) => seat.kind)).toEqual([])
  })

  it('spends each page out of its own purse', () => {
    const played = playTechnique(book(), { random: clean, page: 'second' })
    // Love Dial is the one that went; the open page has spent nothing.
    expect(played.spent).toBe(0)
    expect(played.bookmark).toEqual({ kind: 'divination', spent: 1 })
    expect(played.log.at(-1)).toMatchObject({ kind: 'played', technique: 'divination' })

    // And a page with nothing left refuses, without touching the other one.
    const twice = playTechnique(played, { random: clean, page: 'second' })
    const spentOut = playTechnique(twice, { random: clean, page: 'second' })
    expect(spentOut).toBe(twice)
    expect(playTechnique(played, { random: clean }).spent).toBe(1)
  })

  it('puts a bookmarked technique in the room like any other', () => {
    // The insect is Little Eye's whether Little Eye is the open page or the one
    // under the ribbon: a table that drew the roster rather than the room would
    // leave a cast technique with nothing standing anywhere.
    const ribboned = dealTheGame({ marked: null, technique: 'tribunal', bookmark: 'scout' })
    expect(tableauOf(ribboned, floor).some((thing) => thing.kind === 'insect')).toBe(true)
    expect(eyeFeed(ribboned, floor)).not.toBeNull()

    const filming = playTechnique(ribboned, { random: clean, page: 'second' })
    expect(tableauOf(filming, floor).find((thing) => thing.kind === 'insect')!.spread).toBe(
      EYE_HOLD,
    )
  })
})

describe('Lovely Ghostwriter, which nobody plays', () => {
  const floor = floorOf(ship.spaces.get(HIDEOUT_OFFICE)!, ship.plans.get(HIDEOUT_TIER)!.tier)
  const beastIn = (game: MorenaGame) =>
    tableauOf(game, floor).find((thing) => thing.kind === 'ghost')

  it('sits the beast at the guest’s elbow from the deal', () => {
    expect(beastIn(dealTheGame())).toBeUndefined()
    const waiting = beastIn(withTechnique('prophecy'))!
    // The guest's side of the wood, and over it rather than on it.
    expect(waiting.at[1]).toBeGreaterThan(TABLE_AT[1])
    expect(waiting.y).toBeGreaterThan(floor + TABLE_HEIGHT)
    expect(waiting.stage).toBe(0)
  })

  it('writes the moment Morena reaches, without being asked', () => {
    expect(castsItself('prophecy')).toBe(true)
    expect(castsItself('scout')).toBe(false)

    const written = askMorena(withTechnique('prophecy'), 'goal', { random: first })
    expect(written.spent).toBe(1)
    expect(
      written.log.some((beat) => beat.kind === 'played' && beat.technique === 'prophecy'),
    ).toBe(true)
    expect(written.read).toBe(true)
    expect(beastIn(written)!.stage).toBe(1)

    // Once. A prophecy that revised itself would be worth nothing.
    const again = askMorena(written, 'power', { random: first })
    expect(again.spent).toBe(1)
    expect(again.log.filter((beat) => beat.kind === 'played')).toHaveLength(1)
  })

  it('writes about the branch the deal already decided', () => {
    // Nothing until it has written, and then the marked card: the branch that
    // loses was chosen before anybody sat down.
    expect(theLosingBranch(withTechnique('prophecy'))).toBeNull()
    const marked: MorenaGame = { ...dealTheGame({ technique: 'prophecy' }) }
    expect(theLosingBranch(askMorena(marked, 'goal', { random: last }))).toBe('back')
    // And on a clean deal, the plain one: a Yes is an infection freely given.
    const clean = askMorena(withTechnique('prophecy'), 'goal', { random: first })
    expect(clean.marked).toBeNull()
    expect(theLosingBranch(clean)).toBe('yes')
  })

  it('writes from under the ribbon as readily as from the open page', () => {
    const ribboned = dealTheGame({ marked: null, technique: 'dowsing', bookmark: 'prophecy' })
    const written = askMorena(ribboned, 'goal', { random: first })
    expect(written.spent).toBe(0)
    expect(written.bookmark).toEqual({ kind: 'prophecy', spent: 1 })
    expect(theLosingBranch(written)).toBe('yes')
  })
})

describe('Parallel Future, which is ten seconds twice', () => {
  it('has nothing to take back before anything has happened', () => {
    const fresh = withTechnique('future')
    expect(playTechnique(fresh, { random: clean })).toBe(fresh)
  })

  it('puts the table back an exchange and leaves the aura where it was', () => {
    const played = askMorena(withTechnique('future'), 'goal', { random: last })
    expect(played.graveyard).toEqual(['x'])
    expect(played.questions).toHaveLength(6)

    const back = playTechnique(played, { random: clean })
    // The table, as it was.
    expect(back.hand).toEqual([...ANSWER_CARDS])
    expect(back.graveyard).toEqual([])
    expect(back.questions).toHaveLength(7)
    expect(back.round).toBe(1)
    // The aura, as it is: the ten seconds were lived, and they cost a use.
    expect(back.spent).toBe(1)
    // And the transcript keeps both passes rather than cutting one out.
    expect(back.log.filter((beat) => beat.kind === 'asked')).toHaveLength(1)
    expect(back.log.at(-1)).toMatchObject({ kind: 'rewound', cards: 1 })
    // One step back, and it has been taken.
    expect(back.previous).toBeNull()
    expect(playTechnique(back, { random: clean })).toBe(back)
  })

  it('makes her spend the seconds again exactly as she spent them', () => {
    const played = askMorena(withTechnique('future'), 'goal', { random: last })
    const back = playTechnique(played, { random: clean })
    expect(back.forced).toEqual(['x'])

    // A different question this time, and a shuffle that would reach the other
    // end of the hand. She takes the card she took: the prediction is immutable
    // for everybody except the one person who saw it.
    const again = askMorena(back, 'price', { random: first })
    expect(again.graveyard).toEqual(['x'])
    expect(again.asked).toEqual(['price'])
    // Caught up. She is choosing again, and the room is its own colour.
    expect(again.forced).toEqual([])
    const free = askMorena(again, 'goal', { random: first })
    expect(free.graveyard).toEqual(['x', 'yes'])
  })

  it('outranks foresight, which is a technique and not her own hand', () => {
    const played = askMorena(withTechnique('future'), 'goal', { random: last })
    const back: MorenaGame = { ...playTechnique(played, { random: clean }), foreseen: 'yes' }
    // Two techniques disagreeing about what she does next: the one that already
    // happened wins, because it already happened.
    expect(askMorena(back, 'price', { random: first }).graveyard).toEqual(['x'])
  })
})

describe('the Manipulation, which is the only sanction the game has', () => {
  it('takes Back, Joker and X off the table and leaves Yes and No', () => {
    const narrowed = narrowTheAnswer(dealTheGame({ marked: null }), 'cheating')
    expect(narrowed.manipulated).toBe(true)
    expect(narrowed.hand).toEqual(['yes', 'no'])
    expect(narrowed.graveyard).toEqual([])
  })

  it('hands the two words back when narrowing would leave nothing to say', () => {
    // Everything wide is in the hand and everything narrow is buried: the
    // sanction limits the answer to Yes or No, so there has to be one.
    const cornered: MorenaGame = {
      ...dealTheGame({ marked: null }),
      hand: ['back', 'joker'],
      graveyard: ['yes', 'no', 'x'],
    }
    const narrowed = narrowTheAnswer(cornered, 'cheating')
    expect(narrowed.hand.sort()).toEqual(['no', 'yes'])
  })

  it('drops the hand straight to settling when one word is all that is left', () => {
    const cornered: MorenaGame = {
      ...dealTheGame({ marked: null }),
      hand: ['yes', 'back', 'x'],
      graveyard: ['no', 'joker'],
    }
    const narrowed = narrowTheAnswer(cornered, 'cheating')
    expect(narrowed.hand).toEqual(['yes'])
    expect(narrowed.phase).toBe('settling')
  })

  it('never lands twice, and never lands on a game that is over', () => {
    const once = narrowTheAnswer(dealTheGame({ marked: null }), 'cheating')
    expect(narrowTheAnswer(once, 'cheating')).toBe(once)
    const done: MorenaGame = { ...dealTheGame({ marked: null }), phase: 'over' }
    expect(narrowTheAnswer(done, 'cheating')).toBe(done)
  })

  it('punishes walking out exactly as it punishes cheating', () => {
    const left = leaveTheTable(dealTheGame({ marked: null }))
    expect(left.manipulated).toBe(true)
    expect(left.ending).toBe('abandoned')
    expect(left.hand).toEqual(['yes', 'no'])
    expect(left.log.at(-1)).toMatchObject({ kind: 'narrowed', because: 'leaving' })
  })
})
