import { describe, expect, it } from 'vitest'
import {
  CAPACITY,
  EMPTY_WORLD,
  RESTING_BODY,
  SUN_FLARE_METRES_PER_HIT,
  arriveInTour,
  castInTour,
  detachedOn,
  eyesOf,
  paceOf,
  selfInflictTourInjury,
  solidWalls,
  reachOf,
  wormExit,
  worldIsQuiet,
} from './hatsu'
import { ship, elsewhere, cast, busiest, solidA, roomA, roomB, door, on } from './hatsu.fixtures'

describe('what waits at a threshold', () => {
  it('expels an intruder back where they came from, and does not injure them', () => {
    const world = door(EMPTY_WORLD, 'legal-defense', { targetId: roomA.id }).world
    const arrival = arriveInTour({ ...world, cameFrom: roomB.id }, ship, roomA.id)
    expect(arrival.travelTo).toBe(roomB.id)
    expect(arrival.report).toMatchObject({ kind: 'expelled', spaceId: roomA.id })
    expect(arrival.punished).toBeFalsy()
  })

  it('lets the double take one punishment, and only one', () => {
    let world = door(EMPTY_WORLD, 'legal-defense', { targetId: roomA.id }).world
    world = door(world, 'guardian', { targetId: roomB.id }).world

    const first = arriveInTour({ ...world, cameFrom: roomB.id }, ship, roomA.id)
    expect(first.travelTo).toBeUndefined()
    expect(first.report).toMatchObject({ kind: 'double-spent' })
    expect(first.world.double).toBeNull()

    const second = arriveInTour({ ...first.world, cameFrom: roomB.id }, ship, roomA.id)
    expect(second.travelTo).toBe(roomB.id)
  })

  it('punishes the vow only when the rule is actually broken', () => {
    const world = door(cast(EMPTY_WORLD, 'scarlet', null).world, 'heart-vow', {
      targetId: roomA.id,
    }).world
    expect(arriveInTour({ ...world, cameFrom: roomB.id }, ship, roomB.id).punished).toBeFalsy()
    const broken = arriveInTour({ ...world, cameFrom: roomB.id }, ship, roomA.id)
    expect(broken.punished).toBe(true)
    expect(broken.report).toMatchObject({ kind: 'vow-broken' })
  })

  it('requires Emperor Time to implant a new Judgment Chain', () => {
    const refused = door(EMPTY_WORLD, 'heart-vow', { targetId: null })
    expect(refused.report).toEqual({ kind: 'needs-emperor-time' })
    expect(refused.world).toBe(EMPTY_WORLD)
  })

  it('lets the vow be sworn on the visitor own heart', () => {
    const sworn = door(cast(EMPTY_WORLD, 'scarlet', null).world, 'heart-vow', { targetId: null })
    expect(sworn.report).toMatchObject({ kind: 'vow-declared', subjectId: 'self' })
    expect(sworn.world.body.vowed).toEqual({
      subjectId: 'self',
      rules: ['do not enter self', 'do not lay a hand on self'],
      violated: false,
    })
  })

  it('refuses to amend a contract once it has been spoken', () => {
    const first = door(cast(EMPTY_WORLD, 'scarlet', null).world, 'heart-vow', {
      targetId: roomA.id,
    })
    const second = door(first.world, 'heart-vow', { targetId: roomA.id })
    expect(second.report).toMatchObject({ kind: 'vow-locked', subjectId: roomA.id })
    expect(second.world.vows).toEqual(first.world.vows)
  })

  it('closes the contract on its terms, and releases what was shut', () => {
    let world = door(EMPTY_WORLD, 'legal-defense', { targetId: roomB.id }).world
    world = door(world, 'paper-spy', { targetId: roomB.id }).world
    world = door(
      door(
        door(world, 'tribunal', { targetId: roomB.id, standingIn: roomB.id }).world,
        'tribunal',
        { targetId: roomB.id, standingIn: roomB.id },
      ).world,
      'tribunal',
      { targetId: roomB.id, standingIn: roomB.id },
    ).world
    world = door(world, 'contract', { targetId: roomA.id }).world

    const met = arriveInTour({ ...world, cameFrom: roomB.id }, ship, roomA.id)
    if (met.report?.kind !== 'pact-met') throw new Error('unreachable')
    expect(met.report.released).toBe(2)
    expect(met.world.shut).toEqual([])
    expect(met.world.guarded).toEqual([])
  })

  it('holds the visitor where the yellow card found them, until it is dismissed', () => {
    const blue = door(EMPTY_WORLD, 'tribunal', { targetId: roomA.id, standingIn: roomA.id })
    expect(blue.report).toMatchObject({ kind: 'card-blue' })
    const yellow = door(blue.world, 'tribunal', { targetId: roomA.id, standingIn: roomA.id })
    expect(yellow.world.pinned).toBe(roomA.id)

    const leaving = arriveInTour({ ...yellow.world, cameFrom: roomA.id }, ship, roomB.id)
    expect(leaving.travelTo).toBe(roomA.id)
    expect(leaving.report).toMatchObject({ kind: 'held-fast' })

    const red = door(yellow.world, 'tribunal', { targetId: roomA.id, standingIn: roomA.id })
    expect(red.world.pinned).toBeNull()
    expect(red.world.shut).toContain(roomA.id)
  })

  it('materializes the bait, and closes once it is taken', () => {
    const trap = door(EMPTY_WORLD, 'desire-trap', {
      targetId: roomA.id,
      standingIn: busiest.space.id,
    })
    expect(trap.world.copies).toHaveLength(1)
    expect(trap.world.copies[0].spaceId).toBe(roomA.id)
    const taken = arriveInTour({ ...trap.world, cameFrom: roomB.id }, ship, roomA.id)
    expect(taken.report).toMatchObject({ kind: 'trapped' })
    expect(taken.world.pinned).toBe(roomA.id)
  })

  it('lets the fish take one thing each time the room is walked out of', () => {
    let world = door(EMPTY_WORLD, 'paper-spy', { targetId: busiest.space.id }).world
    world = door(
      door(
        door(world, 'tribunal', { targetId: busiest.space.id, standingIn: busiest.space.id }).world,
        'tribunal',
        { targetId: busiest.space.id, standingIn: busiest.space.id },
      ).world,
      'tribunal',
      { targetId: busiest.space.id, standingIn: busiest.space.id },
    ).world
    const loosed = door(world, 'devour', { targetId: busiest.space.id })
    expect(loosed.report).toMatchObject({ kind: 'fish-loosed' })

    // Nothing at all while the visitor is inside.
    const inside = arriveInTour({ ...loosed.world, cameFrom: null }, ship, busiest.space.id)
    expect(inside.report?.kind).not.toBe('fish-fed')

    const out = arriveInTour({ ...loosed.world, cameFrom: busiest.space.id }, ship, roomB.id)
    expect(out.report).toMatchObject({ kind: 'fish-fed' })
    expect(Object.values(out.world.solids).filter((hold) => hold.gone)).toHaveLength(1)
  })

  it('looses the fish without taking the doorways with them', () => {
    // The room they are loosed in is the room they stay in, and that is how the
    // closed-room rule is kept: chaining the doorways shut takes the openings
    // out of the geometry, which reads as fish eating the doors.
    const loosed = door(EMPTY_WORLD, 'devour', { targetId: roomA.id })
    expect(loosed.report).toMatchObject({ kind: 'fish-loosed', spaceId: roomA.id })
    expect(loosed.world.devouring).toContain(roomA.id)
    expect(loosed.world.shut).toEqual([])
  })
})

describe("Fugetsu's tunnel", () => {
  it('opens on the second end and closes after Kacho’s return trip', () => {
    const set = door(EMPTY_WORLD, 'portal', { targetId: roomA.id })
    expect(set.report).toMatchObject({ kind: 'worm-set' })
    let world = door(set.world, 'portal', { targetId: roomB.id }).world
    expect(world.worm).toMatchObject({ a: roomA.id, b: roomB.id, crossings: 0 })

    const first = wormExit(world, roomA.id, null)!
    expect(first.to).toBe(roomB.id)
    world = first.world
    expect(wormExit(world, roomA.id, null)).toBeNull()
    const back = wormExit(world, roomB.id, null)!
    expect(back.to).toBe(roomA.id)
    expect(back.report).toEqual({ kind: 'worm-spent' })
    expect(back.world.worm).toBeNull()
  })

  it('does nothing for someone walking past, or just delivered', () => {
    const world = { ...EMPTY_WORLD, worm: { a: roomA.id, b: roomB.id, crossings: 0 } }
    expect(wormExit(world, roomA.id, roomA.id)).toBeNull()
    expect(wormExit(world, busiest.space.id, null)).toBeNull()
    expect(
      wormExit({ ...EMPTY_WORLD, worm: { a: roomA.id, b: '', crossings: 0 } }, roomA.id, null),
    ).toBeNull()
  })
})

describe('Silent Majority', () => {
  it('takes the ten rooms nearest the visitor, and remembers whether it fed', () => {
    const loosed = castInTour(EMPTY_WORLD, 'snakes', {
      ship,
      targetId: roomA.id,
      standingIn: roomA.id,
      at: [0, 0],
    })
    expect(loosed.world.snakes?.rooms).toHaveLength(10)
    expect(loosed.world.snakes?.fed).toBe(false)

    const victim = loosed.world.snakes!.rooms[3]
    const fed = arriveInTour({ ...loosed.world, cameFrom: null }, ship, victim)
    expect(fed.world.snakes?.fed).toBe(true)
    expect(fed.report).toMatchObject({ kind: 'snakes-fed' })
  })
})

describe('what the techniques make of the visitor', () => {
  it('buys speed and reach with the aura committed, and stops buying', () => {
    let world = EMPTY_WORLD
    expect(paceOf(world.body)).toBe(1)
    for (let cast = 0; cast < 9; cast++) world = on(world, 'enhance').world
    expect(world.body.enhance).toBe(6)
    expect(paceOf(world.body)).toBeGreaterThan(1)
    expect(reachOf(world.body)).toBeGreaterThan(reachOf(RESTING_BODY))
  })

  it('changes the height of the eyes and leaves the walk its own', () => {
    // The ring starts on the visitor's own body, which is where it belongs.
    const child = on(EMPTY_WORLD, 'transformation')
    expect(eyesOf(child.world.body)).toBeCloseTo(0.95)
    const tall = on(child.world, 'transformation')
    expect(eyesOf(tall.world.body)).toBeCloseTo(3.4)
    const own = on(tall.world, 'transformation')
    expect(own.world.body.eyes).toBeNull()
    expect(eyesOf(own.world.body)).toBe(1.7)
  })

  it('carries five and no more, and sets them down where it stops', () => {
    let world = on(EMPTY_WORLD, 'vehicle').world
    expect(world.body.riding).toBe(true)

    // Kurton's own technique loads what it is aimed at, and so does anything
    // else aimed at a solid while he is being ridden.
    const room = ship.structures.filter((solid) => solid.spaceId === busiest.space.id)
    world = on(world, 'vehicle', { targetSolidId: room[0].id }).world
    expect(world.body.passengers).toEqual([room[0].id])
    for (const solid of room.slice(1, CAPACITY)) {
      world = on(world, 'impact', { targetSolidId: solid.id }).world
    }
    expect(world.body.passengers).toHaveLength(CAPACITY)
    expect(on(world, 'impact', { targetSolidId: room[CAPACITY].id }).report).toEqual({
      kind: 'hold-full',
    })

    // Carried is not walked around: a passenger stops being an obstacle.
    expect(
      solidWalls(ship, world, { tierId: busiest.space.tierId }).some((wall) =>
        world.body.passengers.includes(wall.structureId ?? ''),
      ),
    ).toBe(false)

    // Aimed at nothing, the same technique is the one that lets you off.
    const down = on(world, 'vehicle', { standingIn: elsewhere.id, targetSolidId: null })
    expect(down.report).toMatchObject({ kind: 'alighted', passengers: CAPACITY })
    expect(down.world.body.passengers).toEqual([])
  })

  it('rides the passengers around the vehicle rather than where they were picked up', () => {
    let world = on(EMPTY_WORLD, 'vehicle').world
    const solid = ship.structures.find((s) => s.spaceId === busiest.space.id)!
    world = on(world, 'impact', { targetSolidId: solid.id }).world

    const parked = detachedOn(ship, world, { tierId: busiest.space.tierId })[0].structure.at
    const carried = detachedOn(ship, world, {
      tierId: busiest.space.tierId,
      seconds: 0,
      carrier: [999, 999],
    })[0].structure.at
    expect(parked).not.toEqual(carried)
  })
})

describe('the wrapping and the sun', () => {
  it('turns a physical injury into a single-use packet without healing it', () => {
    const injured = selfInflictTourInjury(EMPTY_WORLD, 'severe')
    expect(injured.world.body).toMatchObject({ injuries: 3, availablePain: 3, packed: null })
    expect(paceOf(injured.world.body)).toBeLessThan(1)

    const worn = on(injured.world, 'pain-armour')
    expect(worn.report).toEqual({ kind: 'armour-worn', packed: 3 })
    expect(worn.world.body).toMatchObject({ injuries: 3, availablePain: 0, packed: 3 })
  })

  it('adds a new physical injury directly to armour that is already worn', () => {
    const injured = selfInflictTourInjury(EMPTY_WORLD, 'light').world
    const worn = on(injured, 'pain-armour').world
    const again = selfInflictTourInjury(worn, 'medium')
    expect(again.world.body).toMatchObject({ injuries: 3, availablePain: 0, packed: 3 })
    expect(again.report).toMatchObject({ kind: 'self-injured', packed: true })
  })

  it('uses Holy Chain to heal one injury, or the whole injury under Emperor Time', () => {
    const injured = selfInflictTourInjury(EMPTY_WORLD, 'severe').world
    const ordinary = on(injured, 'healing')
    expect(ordinary.report).toMatchObject({ kind: 'mended', healed: 1 })
    expect(ordinary.world.body).toMatchObject({ injuries: 2, availablePain: 2 })
    const scarlet = on(cast(injured, 'scarlet', null).world, 'healing')
    expect(scarlet.report).toMatchObject({ kind: 'mended', healed: 3 })
    expect(scarlet.world.body).toMatchObject({ injuries: 0, availablePain: 0 })
  })

  it('does not disguise a navigation sanction as damage', () => {
    const injured = selfInflictTourInjury(EMPTY_WORLD, 'light').world
    let world = on(injured, 'pain-armour').world
    world = door(world, 'legal-defense', { targetId: roomA.id }).world
    const arrival = arriveInTour({ ...world, cameFrom: roomB.id }, ship, roomA.id)
    expect(arrival.travelTo).toBe(roomB.id)
    expect(arrival.world.body.packed).toBe(1)
  })

  it('does not let Pain Packer cancel a broken vow', () => {
    const injured = selfInflictTourInjury(EMPTY_WORLD, 'light').world
    const armoured = on(injured, 'pain-armour').world
    const world = door(cast(armoured, 'scarlet', null).world, 'heart-vow', {
      targetId: roomA.id,
    }).world
    const broken = arriveInTour({ ...world, cameFrom: roomB.id }, ship, roomA.id)
    expect(broken.punished).toBe(true)
    expect(broken.world.body.packed).toBe(1)
  })

  it('requires actual packed damage and never spends the same injury twice', () => {
    expect(on(EMPTY_WORLD, 'sun-flare').report).toEqual({ kind: 'no-packet' })
    expect(on(EMPTY_WORLD, 'pain-armour').report).toEqual({ kind: 'no-injury' })

    const injured = selfInflictTourInjury(EMPTY_WORLD, 'medium').world
    const worn = on(injured, 'pain-armour').world
    const risen = on(worn, 'sun-flare')
    expect(risen.report).toMatchObject({ kind: 'sun-risen', metres: 8 })
    expect(risen.world.body).toMatchObject({ injuries: 2, availablePain: 0, packed: null })
    expect(on(risen.world, 'pain-armour').report).toEqual({ kind: 'no-injury' })
  })

  it('burns outward from where the visitor stands, as far as it was hurt', () => {
    // Two packed blows, and a solid Snake Arm is holding fast beside them: the
    // burst does not pick what it catches.
    const injured = selfInflictTourInjury(EMPTY_WORLD, 'medium').world
    let world = on(injured, 'pain-armour').world
    world = on(world, 'serpent', { targetSolidId: solidA.id }).world
    expect(world.solids[solidA.id]?.bound).toBe(true)

    const risen = on(world, 'sun-flare', { at: solidA.at })
    if (risen.report?.kind !== 'sun-risen') throw new Error('unreachable')
    expect(risen.report.metres).toBe(2 * SUN_FLARE_METRES_PER_HIT)
    expect(risen.report.solids).toBeGreaterThan(0)
    expect(risen.world.solids[solidA.id]?.gone).toBe(true)
    expect(risen.world.body.packed).toBeNull()
    expect(on(risen.world, 'sun-flare').report).toEqual({ kind: 'no-packet' })
    expect(on(risen.world, 'pain-armour').report).toEqual({ kind: 'no-injury' })
  })

  it('reaches only the deck the visitor is standing on', () => {
    const world = {
      ...EMPTY_WORLD,
      body: { ...RESTING_BODY, packed: 40 },
    }
    const risen = on(world, 'sun-flare', { at: solidA.at })
    const burnt = Object.keys(risen.world.solids)
    const decks = new Set(
      burnt.map((id) => ship.spaces.get(ship.structures.find((s) => s.id === id)!.spaceId)!.tierId),
    )
    expect(burnt.length).toBeGreaterThan(0)
    expect([...decks]).toEqual([busiest.space.tierId])
  })

  it('leaves nothing behind: the walk is quiet again once the aura is released', () => {
    const packed = { ...EMPTY_WORLD, body: { ...RESTING_BODY, packed: 3 } }
    expect(worldIsQuiet(packed)).toBe(false)
    expect(worldIsQuiet(EMPTY_WORLD)).toBe(true)
  })
})
