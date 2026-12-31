import { describe, expect, it } from 'vitest'
import { activateTourWorld } from './pageWorldCommands'
import { performTourCast } from './pageCasting'
import { doubleFacePair } from './hatsuBook'
import {
  CLOSED_BOOK,
  DOUBLE_FACE_PAGES,
  EMPTY_WORLD,
  TOUR_HATSU_KINDS,
  TWO_HANDED_KINDS,
  arriveInTour,
  castInTour,
  castablePages,
  centroid,
  identityOf,
  openTheBook,
  otherHand,
  spendPage,
  techniqueHolding,
  turnTheBook,
  twoPages,
  worldIsQuiet,
  type TourWorld,
} from './hatsu'
import {
  ship,
  cast,
  busiest,
  solidA,
  solidB,
  hit,
  roomA,
  roomB,
  door,
  centreOf,
} from './hatsu.fixtures'

describe('the arrow, the cat and the curse', () => {
  it('exchanges the archer and what it fell on, and carries the archer there', () => {
    // Loosed from nowhere in particular, there is nobody to exchange with: the
    // bow is drawn and nothing is shot.
    expect(door(EMPTY_WORLD, 'arrow', { targetId: roomB.id }).report).toMatchObject({
      kind: 'arrow-drawn',
    })

    const swapped = door(EMPTY_WORLD, 'arrow', { targetId: roomB.id, standingIn: roomA.id })
    expect(swapped.report).toMatchObject({ kind: 'souls-swapped', a: roomA.id, b: roomB.id })
    // Where the arrow fell is where the archer ends up.
    expect(swapped.travelTo).toBe(roomB.id)

    const worn = identityOf(ship, swapped.world, roomA)
    expect(worn.name).toBe(roomB.name)
    expect(worn.provenance).toBe(roomB.provenance)
    expect(worn.footprint).toEqual(roomA.footprint)
    expect(identityOf(ship, swapped.world, roomB).name).toBe(roomA.name)
  })

  it('answers a killing with everything the killer was holding', () => {
    let world = door(EMPTY_WORLD, 'resurrection', { targetId: busiest.space.id }).world
    world = door(world, 'paper-spy', { targetId: roomA.id }).world
    world = door(world, 'scout', { targetId: roomB.id }).world

    const killed = door(world, 'vacuum', { targetId: busiest.space.id })
    if (killed.report.kind !== 'counterattack') throw new Error('unreachable')
    expect(killed.report.released).toBeGreaterThan(0)
    expect(worldIsQuiet(killed.world)).toBe(true)
  })

  it('lets everything short of a killing pass by', () => {
    const world = door(EMPTY_WORLD, 'resurrection', { targetId: busiest.space.id }).world
    const solid = ship.structures.find((s) => s.spaceId === busiest.space.id)!
    const shoved = castInTour(world, 'command', {
      ship,
      targetId: busiest.space.id,
      targetSolidId: solid.id,
      standingIn: busiest.space.id,
      at: centreOf(busiest.space),
      heading: 0,
    })
    expect(shoved.report.kind).not.toBe('counterattack')
    expect(shoved.world.ninelives).toEqual([busiest.space.id])
  })

  it("hides the sacrifice among the victim's own, and spends it on arrival", () => {
    const marked = door(EMPTY_WORLD, 'curse', { targetId: roomA.id })
    expect(marked.report).toMatchObject({ kind: 'marked-victim', spaceId: roomA.id })
    const sacrifice = marked.world.curse!.sacrifice
    expect(ship.adjacency.get(roomA.id)).toContain(sacrifice)

    const fell = arriveInTour({ ...marked.world, cameFrom: null }, ship, sacrifice)
    expect(fell.report).toMatchObject({ kind: 'curse-fell', victim: roomA.id })
    expect(fell.world.emptied).toContain(roomA.id)
    expect(fell.world.curse).toBeNull()
  })
})

// ── The book ──────────────────────────────────────────────────────────────

describe('taking a technique off the ship', () => {
  it('reads back exactly the hold the panel would list', () => {
    const isolated = door(EMPTY_WORLD, 'room-isolation', { targetId: roomA.id }).world
    expect(techniqueHolding(isolated, roomA.id)).toBe('room-isolation')
    expect(techniqueHolding(isolated, roomB.id)).toBeNull()
    expect(
      techniqueHolding(door(EMPTY_WORLD, 'scout', { targetId: roomA.id }).world, roomA.id),
    ).toBe('scout')
  })

  it('takes the ability and lets go of the room in the same movement', () => {
    const watched = door(EMPTY_WORLD, 'paper-spy', { targetId: roomA.id }).world
    const stolen = door(watched, 'theft', { targetId: roomA.id })
    expect(stolen.report).toMatchObject({ kind: 'taken-into-the-book', technique: 'paper-spy' })
    expect(stolen.world.book.pages).toEqual(['paper-spy'])
    expect(stolen.world.book.open).toBe('paper-spy')
    // The owner cannot use it while the book has it.
    expect(stolen.world.watched).toEqual([])
    expect(techniqueHolding(stolen.world, roomA.id)).toBeNull()
  })

  it('says so when there is nothing on the room to take', () => {
    expect(door(EMPTY_WORLD, 'theft', { targetId: roomA.id }).report).toMatchObject({
      kind: 'nothing-to-steal',
    })
  })

  it('keeps a second page live beside the open one, which is the whole point', () => {
    let world = door(EMPTY_WORLD, 'paper-spy', { targetId: roomA.id }).world
    world = door(world, 'theft', { targetId: roomA.id }).world
    expect(door(world, 'bookmark', { targetId: roomA.id }).report).toEqual({
      kind: 'needs-two-pages',
    })

    world = door(world, 'scout', { targetId: roomB.id }).world
    world = door(world, 'theft', { targetId: roomB.id }).world
    const marked = door(world, 'bookmark', { targetId: roomA.id })
    expect(marked.report).toMatchObject({ kind: 'bookmarked' })
    expect(castablePages(marked.world.book)).toHaveLength(2)
  })

  it('pins the stolen page and keeps both acquired effects active in Double Face', () => {
    let world = door(EMPTY_WORLD, 'surveillance', { targetId: roomA.id }).world
    world = door(world, 'theft', { targetId: roomA.id }).world
    world = door(world, 'devour', { targetId: roomA.id }).world
    world = door(world, 'theft', { targetId: roomA.id }).world
    const active = activateTourWorld({
      world,
      kind: 'bookmark',
      ship,
      position: centroid(roomA),
      spaceId: roomA.id,
    })!
    expect(active.book.pages).toEqual(['surveillance', 'devour'])
    expect(twoPages(active.book)).toEqual(['surveillance', 'devour'])

    const play = (state: typeof active, hand: 'first' | 'second') =>
      performTourCast({
        world: state,
        ship,
        activeKind: 'bookmark',
        pages: twoPages(state.book),
        hand,
        hands: { first: 'sun', second: 'sun', third: 'sun' },
        targetId: roomA.id,
        targetSolidId: null,
        standingIn: roomA.id,
        at: centroid(roomA),
        heading: 0,
      })!.result.world
    const both = play(play(active, 'second'), 'first')
    expect(both.devouring).toContain(roomA.id)
    expect(both.owl).toBe(roomA.id)
  })

  it('deals the starting page of a practice pair and pins the page actually stolen', () => {
    const bookPair = doubleFacePair('fish-teleport')
    const visit = { ship, position: centroid(roomA), spaceId: roomA.id, bookPair }
    const withFish = door(EMPTY_WORLD, 'devour', { targetId: roomA.id }).world
    const hunter = activateTourWorld({ ...visit, kind: 'theft', world: withFish })!
    expect(hunter.book.pages).toEqual(['teleport'])
    const taken = door(hunter, 'theft', { targetId: roomA.id }).world
    expect(taken.devouring).not.toContain(roomA.id)
    const marked = activateTourWorld({ ...visit, kind: 'bookmark', world: taken })!
    expect(twoPages(marked.book)).toEqual(['teleport', 'devour'])
    expect(doubleFacePair('constructor')).toBeNull()
  })

  it('starts Black Voice autopilot from the open page while Gallery Fake stays active', () => {
    const space = busiest.space
    const active = activateTourWorld({
      world: EMPTY_WORLD,
      kind: 'bookmark',
      ship,
      position: centroid(space),
      spaceId: space.id,
      bookPair: doubleFacePair('gallery-autopilot'),
    })!
    const world = { ...active, book: turnTheBook(active.book) }
    const cast = {
      ship,
      activeKind: 'bookmark',
      pages: twoPages(world.book),
      hands: { first: 'sun', second: 'sun', third: 'sun' },
      targetId: space.id,
      targetSolidId: solidA.id,
      standingIn: space.id,
      at: solidA.at,
      heading: 0,
    } as const
    const copy = performTourCast({ ...cast, world, hand: 'second' })!.result
    expect(copy.report.kind).toBe('copied')
    const auto = performTourCast({ ...cast, world: copy.world, hand: 'first' })!.result
    expect(auto.report.kind).toBe('autopilot-started')
    expect(auto.world.copies).toEqual(copy.world.copies)
    expect(auto.world.puppet).toBeNull()
  })

  it('uses Love Dial from the open page while Fun Fun Cloth holds the packed object', () => {
    const world = activateTourWorld({
      world: EMPTY_WORLD,
      kind: 'bookmark',
      ship,
      position: solidA.at,
      spaceId: solidA.spaceId,
      bookPair: doubleFacePair('cloth-dial'),
    })!
    const cast = {
      ship,
      activeKind: 'bookmark',
      pages: twoPages(world.book),
      hands: { first: 'sun', second: 'sun', third: 'sun' },
      targetId: solidA.spaceId,
      targetSolidId: solidA.id,
      standingIn: solidA.spaceId,
      at: solidA.at,
      heading: 0,
    } as const
    const packed = performTourCast({ ...cast, world, hand: 'second' })!.result
    expect(packed.report.kind).toBe('wrapped')
    const called = performTourCast({ ...cast, world: packed.world, hand: 'first' })!.result
    expect(called.report.kind).toBe('dial-read')
    expect(called.world.solids[solidA.id]?.pocketed).toBe(true)
    const unpacked = performTourCast({
      ...cast,
      targetSolidId: null,
      world: called.world,
      hand: 'second',
    })!.result
    expect(unpacked.report.kind).toBe('unwrapped')
    expect(unpacked.world.solids[solidA.id]?.pocketed).toBe(false)
  })

  it('deals Double Face two pages, so the bookmark has something to hold', () => {
    // A bookmark with one page under it is not an ability, and the walk cannot
    // ask for two thefts before it does anything — so the book arrives dealt.
    const dealt = openTheBook(() => 0)
    expect(dealt.pages).toEqual([DOUBLE_FACE_PAGES[0], DOUBLE_FACE_PAGES[1]])
    expect(twoPages(dealt)).toEqual([dealt.open, dealt.bookmark])
    expect(castablePages(dealt)).toHaveLength(2)
    // Both of them are techniques the walk can honour: half an ability doing
    // nothing would be worse than a bookmark that was never dealt.
    for (const page of DOUBLE_FACE_PAGES) expect(TOUR_HATSU_KINDS).toContain(page)

    // The ribbon moves, and moving it swaps what the two keys play.
    expect(twoPages(turnTheBook(dealt))).toEqual([dealt.bookmark, dealt.open])
    // And a book with nothing in it has no second key at all.
    expect(twoPages(CLOSED_BOOK)).toBeNull()
  })

  it('takes The Sun and Moon in turn off one key rather than two', () => {
    // The pair needs both marks out, and Double Face has already claimed the
    // second key — so the hand alternates, and the walk is what remembers.
    expect(TWO_HANDED_KINDS.has('polarity')).toBe(true)
    expect(otherHand('sun')).toBe('moon')
    expect(otherHand('moon')).toBe('sun')

    let hand: 'sun' | 'moon' = 'sun'
    let world = EMPTY_WORLD
    for (const solid of [solidA, solidB]) {
      const cast = hit(world, 'polarity', { solidId: solid.id, extra: { mark: hand } })
      expect(cast.report).toMatchObject({ kind: 'marked', mark: hand })
      world = cast.world
      hand = otherHand(hand)
    }
    expect(world.solids[solidA.id].mark).toBe('sun')
    expect(world.solids[solidB.id].mark).toBe('moon')
  })

  it('cards an ability without taking it, and the arrow makes that fail', () => {
    const watched = door(EMPTY_WORLD, 'paper-spy', { targetId: roomA.id }).world
    const carded = door(watched, 'capture', { targetId: roomA.id })
    expect(carded.report).toMatchObject({ kind: 'carded', technique: 'paper-spy' })
    expect(carded.world.book.cards).toEqual(['paper-spy'])
    // Acquired, not taken: the doll is still there.
    expect(carded.world.watched).toHaveLength(1)

    const pierced = { ...watched, souls: [[roomA.id, roomB.id]] as [string, string][] }
    expect(door(pierced, 'capture', { targetId: roomA.id }).report).toMatchObject({
      kind: 'acquisition-failed',
    })
  })

  it('inherits only from a room that was actually killed', () => {
    expect(door(EMPTY_WORLD, 'inherit', { targetId: roomA.id }).report).toMatchObject({
      kind: 'not-eligible',
    })
    const killed = door(EMPTY_WORLD, 'vacuum', { targetId: roomA.id }).world
    const passed = door(killed, 'inherit', { targetId: roomA.id })
    expect(passed.report).toMatchObject({ kind: 'inherited', technique: 'vacuum' })
    expect(passed.world.book.pages).toEqual(['vacuum'])
  })

  it('drains the room it steals from, and nothing reaches it after', () => {
    const watched = door(EMPTY_WORLD, 'paper-spy', { targetId: roomA.id }).world
    const drained = door(watched, 'chain-rule', { targetId: roomA.id })
    expect(drained.report).toMatchObject({ kind: 'drained', technique: 'paper-spy' })
    expect(drained.world.book.zetsu).toEqual([roomA.id])

    // Every technique but the one that can take it back is refused.
    expect(door(drained.world, 'scout', { targetId: roomA.id }).report).toEqual({
      kind: 'in-zetsu',
      spaceId: roomA.id,
    })
    expect(door(drained.world, 'scout', { targetId: roomB.id }).report).not.toMatchObject({
      kind: 'in-zetsu',
    })
  })

  it('lends a page only while Emperor Time is up, and the loan is spent by use', () => {
    let world = door(EMPTY_WORLD, 'paper-spy', { targetId: roomA.id }).world
    world = door(world, 'theft', { targetId: roomA.id }).world
    expect(door(world, 'ability-loan', { targetId: roomA.id }).report).toEqual({
      kind: 'needs-emperor-time',
    })

    const lent = door(cast(world, 'scarlet', null).world, 'ability-loan', { targetId: roomA.id })
    expect(lent.report).toMatchObject({ kind: 'lent', technique: 'paper-spy' })
    expect(castablePages(lent.world.book)).toContain('paper-spy')
    expect(spendPage(lent.world, 'paper-spy').book.loan).toBeNull()
  })

  it('locks Emperor Time while the dolphin is loaded and returns a borrowed ability after use', () => {
    const scarlet = door(EMPTY_WORLD, 'scarlet', { targetId: null }).world
    const loaded: TourWorld = {
      ...scarlet,
      book: {
        ...scarlet.book,
        open: 'scout',
        pages: ['scout'],
        stolenFrom: 'sayird',
        loan: 'scout',
      },
    }
    expect(door(loaded, 'scarlet', { targetId: null }).report).toEqual({ kind: 'dolphin-loaded' })
    const spent = spendPage(loaded, 'scout')
    expect(spent.book).toMatchObject({ pages: [], open: null, stolenFrom: null, loan: null })
    expect(door(spent, 'scarlet', { targetId: null }).report.kind).toBe('eyes-out')
  })

  it('spends a card when it is played and leaves a stolen page alone', () => {
    const world = door(door(EMPTY_WORLD, 'paper-spy', { targetId: roomA.id }).world, 'capture', {
      targetId: roomA.id,
    }).world
    expect(spendPage(world, 'paper-spy').book.cards).toEqual([])

    const stolen = door(door(EMPTY_WORLD, 'scout', { targetId: roomA.id }).world, 'theft', {
      targetId: roomA.id,
    }).world
    expect(spendPage(stolen, 'scout').book.pages).toEqual(['scout'])
  })

  it('is quiet again once the book is shut', () => {
    const world = door(door(EMPTY_WORLD, 'paper-spy', { targetId: roomA.id }).world, 'theft', {
      targetId: roomA.id,
    }).world
    expect(worldIsQuiet(world)).toBe(false)
    expect(worldIsQuiet({ ...world, book: CLOSED_BOOK })).toBe(true)
  })
})
