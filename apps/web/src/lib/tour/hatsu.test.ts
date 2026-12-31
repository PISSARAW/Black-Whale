import { describe, expect, it } from 'vitest'
import {
  CLOSED_BOOK,
  EMPTY_WORLD,
  TOUR_HATSU_KINDS,
  TOUR_KINDS,
  castInTour,
  hatsuKeys,
  doorExit,
  emptiedOn,
  openTheBook,
  shellsFor,
  worksInTour,
  worldIsQuiet,
  type TourBook,
  type TourWorld,
} from './hatsu'
import { HATSU_PROFILES } from '$lib/nen/hatsuRegistry'
import { ship, furnished, elsewhere, cast } from './hatsu.fixtures'

describe('the technique roster', () => {
  it('names only kinds the archive actually holds', () => {
    const known = new Set(HATSU_PROFILES.map((profile) => profile.kind))
    for (const kind of TOUR_HATSU_KINDS) expect(known).toContain(kind)
  })

  it('carries a technique across only when the walk can honour it', () => {
    const teleport = HATSU_PROFILES.find((profile) => profile.kind === 'teleport')!
    // Black Voice takes a mind, and the walk has none — but it has things, and
    // it has the visitor, and the needle goes into either of those.
    const puppet = HATSU_PROFILES.find((profile) => profile.kind === 'puppet')!
    const unheld = HATSU_PROFILES.find((profile) => !TOUR_KINDS.has(profile.kind))!
    expect(worksInTour(teleport)).toBe(true)
    expect(worksInTour(puppet)).toBe(true)
    expect(worksInTour(unheld)).toBe(false)
    expect(worksInTour(null)).toBe(false)
  })

  it('opens the seven body-facing families from the catalogue in the walk', () => {
    for (const kind of [
      'training-shot',
      'needle',
      'postmortem-curse',
      'truth-punch',
      'damage-transfer',
      'ability-lending',
      'postmortem-host-succession',
    ] as const) {
      const profile = HATSU_PROFILES.find((candidate) => candidate.kind === kind)
      expect(profile, kind).toBeTruthy()
      expect(worksInTour(profile ?? null), kind).toBe(true)
    }
  })
})

describe('the keys a technique answers to', () => {
  const profileFor = (kind: string) => HATSU_PROFILES.find((profile) => profile.kind === kind)!
  const under = (kind: string, book = CLOSED_BOOK) => hatsuKeys(profileFor(kind), book)

  it('gives every Hatsu carried by the tour at least one unambiguous interaction', () => {
    for (const profile of HATSU_PROFILES.filter(worksInTour)) {
      const controls = hatsuKeys(
        profile,
        profile.kind === 'bookmark' ? openTheBook(() => 0) : CLOSED_BOOK,
      )
      expect(controls.length, profile.id).toBeGreaterThan(0)
      expect(new Set(controls.map((control) => control.key)).size, profile.id).toBe(controls.length)
      expect(controls[0].key, profile.id).toBe('H')
    }
  })

  it('says nothing for a technique the walk cannot honour', () => {
    const unheld = HATSU_PROFILES.find((profile) => !TOUR_KINDS.has(profile.kind))!
    expect(hatsuKeys(unheld, CLOSED_BOOK)).toEqual([])
    expect(hatsuKeys(null, CLOSED_BOOK)).toEqual([])
  })

  it('gives the plain techniques one key, and the click that does the same', () => {
    expect(under('teleport')).toEqual([{ key: 'H', action: 'cast', click: true }])
    expect(under('impact')).toEqual([{ key: 'H', action: 'castSolid', click: true }])
    expect(under('enhance')).toEqual([{ key: 'H', action: 'castSelf', click: true }])
  })

  it("spends the wheel's second place wherever the walk has one", () => {
    // The three that take orders, the two hands, and the ones the reticle
    // decides for — every technique with more than one key, and no other.
    expect(under('guardian')[1]).toEqual({ key: 'H 2', action: 'doubleWatch', click: false })
    expect(under('surveillance')[1]).toEqual({ key: 'H 2', action: 'owlFlight', click: false })
    expect(under('scout')[1]).toEqual({ key: 'H 2', action: 'insectOrders', click: false })
    expect(under('polarity')).toEqual([
      { key: 'H', action: 'sun', click: true },
      { key: 'H 2', action: 'moon', click: false },
    ])
    expect(under('puppet')[1]).toEqual({ key: 'H 2', action: 'castOnSelfInstead', click: false })
    expect(under('elastic')[1]).toEqual({ key: 'H 2', action: 'castOnSelfInstead', click: false })
    expect(under('heart-vow')).toEqual([
      { key: 'H', action: 'castSelf', click: true },
      { key: 'H 2', action: 'castOnSelfInstead', click: false },
    ])
  })

  it('gives the flute three places, because three airs need three', () => {
    expect(under('melody').map((control) => control.key)).toEqual(['H', 'H 2', 'H 3'])
    expect(under('melody').map((control) => control.action)).toEqual([
      'airDance',
      'airBloom',
      'airScatter',
    ])
  })

  it('reads the book rather than the bookmark, and alternates the two-handed page', () => {
    const book: TourBook = {
      ...CLOSED_BOOK,
      pages: ['teleport', 'polarity'],
      open: 'teleport',
      bookmark: 'polarity',
    }
    expect(under('bookmark', book)).toEqual([
      { key: 'H', action: 'openPage', click: true },
      { key: 'H 2', action: 'alternate', click: false },
    ])
    // Turned the other way, the alternating page is the one under a quick H.
    const turned: TourBook = { ...book, open: 'polarity', bookmark: 'teleport' }
    expect(under('bookmark', turned)).toEqual([
      { key: 'H', action: 'alternate', click: true },
      { key: 'H 2', action: 'markedPage', click: false },
    ])
  })

  it('falls back to the plain cast while the book holds only one page', () => {
    expect(under('bookmark')).toEqual([{ key: 'H', action: 'cast', click: true }])
  })
})

describe('casting reaches the whole ship', () => {
  it('takes a room on another deck without asking where the visitor stands', () => {
    const result = castInTour(EMPTY_WORLD, 'paper-spy', {
      ship,
      targetId: elsewhere.id,
      standingIn: furnished.id,
      at: [0, 0],
    })
    expect(result.world.watched).toEqual([{ spaceId: elsewhere.id, visits: 0 }])
  })

  it('reports how far off and how many levels down the chain swung', () => {
    const result = castInTour(EMPTY_WORLD, 'dowsing', {
      ship,
      targetId: elsewhere.id,
      standingIn: furnished.id,
      at: [0, 0],
    })
    expect(result.report).toMatchObject({ kind: 'dowsed', spaceId: elsewhere.id })
    if (result.report.kind !== 'dowsed') throw new Error('unreachable')
    expect(result.report.decks).toBeGreaterThan(0)
    expect(result.world.dowsing).toBe(elsewhere.id)
  })

  it('sends the teleport somewhere the visitor is not, without being asked where', () => {
    const result = castInTour(EMPTY_WORLD, 'teleport', {
      ship,
      targetId: null,
      standingIn: furnished.id,
      at: [0, 0],
      random: () => 0,
    })
    expect(result.travelTo).toBeTruthy()
    expect(result.travelTo).not.toBe(furnished.id)
  })
})

describe('the hideout doors', () => {
  it('arms one frame, then pairs the second', () => {
    const first = cast(EMPTY_WORLD, 'door-network', furnished.id)
    expect(first.report.kind).toBe('door-armed')
    const paired = cast(first.world, 'door-network', elsewhere.id)
    expect(paired.report.kind).toBe('doors-paired')
    expect(paired.world.doors).toEqual([furnished.id, elsewhere.id])
  })

  it('starts a new pair rather than growing a network', () => {
    const paired = cast(
      cast(EMPTY_WORLD, 'door-network', furnished.id).world,
      'door-network',
      elsewhere.id,
    )
    const third = cast(paired.world, 'door-network', [...ship.spaces.keys()][3])
    expect(third.world.doors).toHaveLength(1)
  })

  it('comes out at the other frame, and does not fall straight back', () => {
    const world: TourWorld = { ...EMPTY_WORLD, doors: ['a', 'b'] }
    expect(doorExit(world, { spaceId: 'a', arrivedFrom: null })).toBe('b')
    expect(doorExit(world, { spaceId: 'b', arrivedFrom: 'b' })).toBeNull()
    expect(doorExit(world, { spaceId: 'c', arrivedFrom: null })).toBeNull()
    expect(
      doorExit({ ...EMPTY_WORLD, doors: ['a'] }, { spaceId: 'a', arrivedFrom: null }),
    ).toBeNull()
  })

  it('sends the visitor somewhere else through every frame while no route is armed', () => {
    // Passive: nothing has been aimed and nothing has been cast, and the whole
    // hideout is wired. Only for the technique whose hideout it is.
    const wired: TourWorld = { ...EMPTY_WORLD, holding: 'door-network' }
    const out = doorExit(
      wired,
      { spaceId: furnished.id, arrivedFrom: null },
      { ship, random: () => 0 },
    )
    expect(out).not.toBeNull()
    expect(out).not.toBe(furnished.id)
    // Arriving where it just put you is not a second crossing.
    expect(
      doorExit(
        wired,
        { spaceId: furnished.id, arrivedFrom: furnished.id },
        { ship, random: () => 0 },
      ),
    ).toBeNull()
    // And any other aura leaves the doors as doors.
    expect(
      doorExit(
        EMPTY_WORLD,
        { spaceId: furnished.id, arrivedFrom: null },
        { ship, random: () => 0 },
      ),
    ).toBeNull()
    // A prepared pair is still a prepared pair rather than a lottery.
    expect(
      doorExit(
        { ...wired, doors: ['a', 'b'] },
        { spaceId: 'a', arrivedFrom: null },
        { ship, random: () => 0 },
      ),
    ).toBe('b')
  })
})

describe('Blinky and what refuses to be swallowed', () => {
  it('empties a room of what stands in it', () => {
    const result = cast(EMPTY_WORLD, 'vacuum', furnished.id)
    expect(result.world.emptied).toEqual([furnished.id])
    if (result.report.kind !== 'emptied') throw new Error('unreachable')
    expect(result.report.structures).toBeGreaterThan(0)
  })

  it('refuses a room another technique is holding, which is how the trap shows', () => {
    const isolated = cast(EMPTY_WORLD, 'room-isolation', furnished.id)
    const result = cast(isolated.world, 'vacuum', furnished.id)
    expect(result.report).toEqual({ kind: 'refused', spaceId: furnished.id })
    expect(result.world.emptied).toEqual([])
  })

  it('swallows a thing at a time, and gives them back last in first out', () => {
    const there = ship.structures.filter((solid) => solid.spaceId === furnished.id).slice(0, 2)
    expect(there.length).toBe(2)

    let world = EMPTY_WORLD
    for (const solid of there) {
      const swallowed = castInTour(world, 'vacuum', {
        ship,
        targetId: furnished.id,
        targetSolidId: solid.id,
        standingIn: furnished.id,
        at: [0, 0],
      })
      expect(swallowed.report).toMatchObject({ kind: 'swallowed', solidId: solid.id })
      world = swallowed.world
      expect(world.solids[solid.id]?.gone).toBe(true)
    }
    expect(world.hoover).toEqual(there.map((solid) => solid.id))

    // Aimed at no thing, the bag gives back what went in last.
    const first = cast(world, 'vacuum', elsewhere.id)
    expect(first.report).toMatchObject({ kind: 'coughed-up', solidId: there[1].id, held: 1 })
    expect(first.world.solids[there[1].id]?.gone).toBe(false)
    const second = cast(first.world, 'vacuum', elsewhere.id)
    expect(second.report).toMatchObject({ kind: 'coughed-up', solidId: there[0].id, held: 0 })
    expect(second.world.hoover).toEqual([])

    // And an empty bag is Blinky as he was: the room, swallowed whole.
    expect(cast(second.world, 'vacuum', elsewhere.id).report).toMatchObject({ kind: 'emptied' })
  })
})

describe('the isolated room', () => {
  it('is cast from anywhere and leaves you inside it, with the beast in the doorway', () => {
    // Marayam's beast does not put a boundary up around a room you are looking
    // at: it takes you into the room and then stands between you and the door.
    // So the cast delivers — you are the occupant whatever you were before —
    // and the room you are shut into is never the empty copy.
    const shut = cast(EMPTY_WORLD, 'room-isolation', furnished.id)
    expect(shut.world.isolated).toEqual({ spaceId: furnished.id, occupant: true })
    expect(shut.travelTo).toBe(furnished.id)
    expect(shut.world.dragon).toBe(furnished.id)
    expect(shut.world.pinned).toBe(furnished.id)
    expect(emptiedOn(shut.world, furnished.tierId, ship)).not.toContain(furnished.id)

    // Cast again on the room you are shut in and the beast stands down.
    const let_out = cast(shut.world, 'room-isolation', furnished.id)
    expect(let_out.world.dragon).toBeNull()
    expect(let_out.world.pinned).toBeNull()
    expect(worldIsQuiet(let_out.world)).toBe(true)
  })

  it('shows anyone who is not an occupant the empty copy', () => {
    // The boundary itself is unchanged: what an outsider reaches is a duplicate
    // with nothing in it. No cast produces this any more — the beast always
    // takes the caster inside — but it is what the room does to everyone else.
    const outside = {
      ...EMPTY_WORLD,
      isolated: { spaceId: furnished.id, occupant: false },
    }
    expect(emptiedOn(outside, furnished.tierId, ship)).toContain(furnished.id)
  })

  it('only empties rooms on the deck being drawn', () => {
    const world = cast(EMPTY_WORLD, 'vacuum', elsewhere.id).world
    expect(emptiedOn(world, furnished.tierId, ship)).toEqual([])
    expect(emptiedOn(world, elsewhere.tierId, ship)).toEqual([elsewhere.id])
  })
})

describe('Air Blow', () => {
  it('keeps isolation and surveillance intact after the interrupted gesture', () => {
    let world = cast(EMPTY_WORLD, 'room-isolation', furnished.id).world
    world = cast(world, 'paper-spy', furnished.id).world
    world = cast(world, 'scout', furnished.id).world

    const result = cast(world, 'blast', furnished.id)
    if (result.report.kind !== 'stripped') throw new Error('unreachable')
    expect(result.report.count).toBe(0)
    expect(result.world).toEqual(world)
  })

  it('reports no dispelled effect in an empty room', () => {
    const result = cast(EMPTY_WORLD, 'blast', furnished.id)
    expect(result.report).toEqual({ kind: 'stripped', spaceId: furnished.id, count: 0 })
  })
})

describe('the senses', () => {
  it('seals sight, then hearing, then speech, and the fourth releases', () => {
    let world = EMPTY_WORLD
    for (const stage of [1, 2, 3, 0]) {
      const result = cast(world, 'senses', null)
      expect(result.world.sealed).toBe(stage)
      world = result.world
    }
  })
})

describe('what the aura draws through the hull', () => {
  it('starts Emperor Time without revealing the ship or concealed aura', () => {
    const result = cast(EMPTY_WORLD, 'scarlet', null)
    expect(result.world.scarlet).toMatchObject({ by: null, hours: 0 })
    expect(result.world.laidOpen).toBe(false)
    expect(shellsFor(result.world, ship)).toEqual([])
  })

  it('keeps the room a doll sits in outlined from anywhere', () => {
    const world = cast(EMPTY_WORLD, 'paper-spy', elsewhere.id).world
    expect(shellsFor(world, ship)).toEqual([elsewhere.id])
  })
})
