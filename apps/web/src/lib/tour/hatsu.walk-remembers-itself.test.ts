import { describe, expect, it } from 'vitest'
import {
  EMPTY_WORLD,
  arriveInTour,
  castInTour,
  dialReading,
  ageTheOwl,
  flyTheEye,
  flyTheOwl,
  nextEyeMode,
  nextOwlMode,
  OWL_SECONDS,
  verseFor,
  worldIsQuiet,
  type TourWorld,
} from './hatsu'
import { apparitionsOn } from './apparitions'
import { ship, furnished, elsewhere, busiest, roomA, roomB, door, centreOf } from './hatsu.fixtures'

// ── The record ────────────────────────────────────────────────────────────

describe('what the walk remembers of itself', () => {
  it('keeps the trail whether or not anything is watching, and never counts it as a hold', () => {
    const walked = arriveInTour(EMPTY_WORLD, ship, roomA.id)
    expect(walked.world.trail).toEqual([roomA.id])
    expect(worldIsQuiet(walked.world)).toBe(true)

    const owl = door(walked.world, 'surveillance', { targetId: roomA.id })
    expect(owl.report).toMatchObject({ kind: 'owl-attached', rooms: 1 })
    expect(worldIsQuiet(owl.world)).toBe(false)
  })

  describe('the three birds of Secret Window', () => {
    it('walks R round the three and back to the first', () => {
      expect(nextOwlMode('wander')).toBe('shoulder')
      expect(nextOwlMode('shoulder')).toBe('random')
      expect(nextOwlMode('random')).toBe('wander')
    })

    it('perches the free bird on the room it was aimed at', () => {
      const sent = door(EMPTY_WORLD, 'surveillance', { targetId: roomB.id, standingIn: roomA.id })
      expect(sent.world.owl).toBe(roomB.id)
    })

    it('sends the shoulder bird to the visitor whatever the reticle says', () => {
      const shouldered: TourWorld = { ...EMPTY_WORLD, owlMode: 'shoulder' }
      const sent = door(shouldered, 'surveillance', { targetId: roomB.id, standingIn: roomA.id })
      expect(sent.world.owl).toBe(roomA.id)

      // And it goes where the walk goes, room for room.
      const walked = arriveInTour(sent.world, ship, roomB.id)
      expect(walked.world.owl).toBe(roomB.id)
    })

    it('leaves the other two birds where they were put when the walk moves on', () => {
      const perched = door(EMPTY_WORLD, 'surveillance', {
        targetId: roomB.id,
        standingIn: roomA.id,
      })
      expect(arriveInTour(perched.world, ship, roomA.id).world.owl).toBe(roomB.id)
    })

    it('lets the third bird go into a room nobody aimed at', () => {
      const loose: TourWorld = { ...EMPTY_WORLD, owlMode: 'random' }
      const sent = castInTour(loose, 'surveillance', {
        ship,
        targetId: roomB.id,
        standingIn: roomA.id,
        at: [0, 0],
        random: () => 0,
      })
      expect(sent.report).toMatchObject({ kind: 'owl-attached' })
      expect(sent.world.owl).toBe([...ship.spaces.keys()][0])
    })

    it('takes a door with the free bird, and only with the free bird', () => {
      const perched: TourWorld = { ...EMPTY_WORLD, owl: roomA.id }
      const flown = flyTheOwl(perched, ship, () => 0)
      expect(flown?.world.owl).toBe(ship.adjacency.get(roomA.id)![0])
      expect(flown?.report).toMatchObject({ kind: 'owl-flown' })

      expect(flyTheOwl({ ...perched, owlMode: 'shoulder' }, ship, () => 0)).toBeNull()
      expect(flyTheOwl({ ...perched, owlMode: 'random' }, ship, () => 0)).toBeNull()
      // And a bird that was never sent has nowhere to fly from.
      expect(flyTheOwl(EMPTY_WORLD, ship, () => 0)).toBeNull()
    })

    it('keeps the free bird out of a room the chain has shut', () => {
      const ways = ship.adjacency.get(roomA.id)!
      const shut: TourWorld = { ...EMPTY_WORLD, owl: roomA.id, shut: [...ways] }
      expect(flyTheOwl(shut, ship, () => 0)).toBeNull()
    })

    it('recalls the bird from the room it is actually in, whichever bird it is', () => {
      const shouldered: TourWorld = { ...EMPTY_WORLD, owlMode: 'shoulder', owl: roomA.id }
      const recalled = door(shouldered, 'surveillance', {
        targetId: roomA.id,
        standingIn: roomA.id,
      })
      expect(recalled.report).toMatchObject({ kind: 'owl-recalled' })
      expect(recalled.world.owl).toBeNull()
    })
  })

  describe('the twenty seconds a bird holds, and the ten it hands back', () => {
    /** A bird just sent, with its whole life ahead of it. */
    const sent = door(EMPTY_WORLD, 'surveillance', {
      targetId: roomA.id,
      standingIn: roomA.id,
    }).world

    it('materializes for twenty seconds and opens a film on the room it landed in', () => {
      expect(sent.owlLife).toBe(OWL_SECONDS)
      expect(sent.owlFilm).toEqual([{ spaceId: roomA.id, second: 0 }])
    })

    it('counts the seconds down without saying anything until they run out', () => {
      let world = sent
      for (let second = 1; second < OWL_SECONDS; second++) {
        const aged = ageTheOwl(world)!
        expect(aged.report).toBeNull()
        world = aged.world
      }
      expect(world.owlLife).toBe(1)

      const gone = ageTheOwl(world)!
      expect(gone.report).toMatchObject({ kind: 'owl-expired' })
      expect(gone.world.owl).toBeNull()
      expect(gone.world.owlLife).toBe(0)
    })

    it('has nothing to count down when no bird is out', () => {
      expect(ageTheOwl(EMPTY_WORLD)).toBeNull()
    })

    it('writes each room it reaches into the film, stamped with the second', () => {
      // Ten seconds into the flight, the bird takes a door.
      const halfway: TourWorld = { ...sent, owlLife: OWL_SECONDS - 10 }
      const flown = flyTheOwl(halfway, ship, () => 0)!
      expect(flown.world.owlFilm).toEqual([
        { spaceId: roomA.id, second: 0 },
        { spaceId: flown.world.owl, second: 10 },
      ])
    })

    it('hands back the last ten seconds only, told from zero', () => {
      // A bird that spent its first half in one room and its second in another.
      const flown: TourWorld = {
        ...sent,
        owlLife: 1,
        owl: roomB.id,
        owlFilm: [
          { spaceId: roomA.id, second: 0 },
          { spaceId: roomB.id, second: 15 },
        ],
      }
      const gone = ageTheOwl(flown)!
      // The first room is outside the ten, but it is what the film opens on:
      // the cut falls while the bird is still standing in it.
      expect(gone.world.owlFilm).toEqual([
        { spaceId: roomA.id, second: 0 },
        { spaceId: roomB.id, second: 5 },
      ])
      expect(gone.report).toMatchObject({ kind: 'owl-expired', rooms: 2 })
    })

    it('hands back what it managed to record when it is called in early', () => {
      const early: TourWorld = { ...sent, owlLife: OWL_SECONDS - 3 }
      const recalled = door(early, 'surveillance', { targetId: roomA.id, standingIn: roomA.id })
      expect(recalled.world.owl).toBeNull()
      // Three seconds in, the whole flight is inside the ten.
      expect(recalled.world.owlFilm).toEqual([{ spaceId: roomA.id, second: 0 }])
    })

    it('opens a new film rather than adding to the last bird’s', () => {
      const gone = ageTheOwl({ ...sent, owlLife: 1 })!
      const again = door(gone.world, 'surveillance', { targetId: roomB.id, standingIn: roomB.id })
      expect(again.world.owlFilm).toEqual([{ spaceId: roomB.id, second: 0 }])
      expect(again.world.owlLife).toBe(OWL_SECONDS)
    })

    it('records the rooms the shoulder bird is carried through', () => {
      const shouldered: TourWorld = { ...sent, owlMode: 'shoulder', owlLife: OWL_SECONDS - 4 }
      const walked = arriveInTour(shouldered, ship, roomB.id)
      expect(walked.world.owlFilm).toEqual([
        { spaceId: roomA.id, second: 0 },
        { spaceId: roomB.id, second: 4 },
      ])
    })
  })

  describe("Little Eye's three orders", () => {
    /** How much is standing in a room, as the insect would film it. */
    const seenIn = (spaceId: string) =>
      ship.structures.filter((solid) => solid.spaceId === spaceId).length

    it('puts the sphere on a host, and opens a film on the room it landed in', () => {
      const sent = door(EMPTY_WORLD, 'scout', { targetId: roomA.id, standingIn: roomA.id })
      expect(sent.report).toMatchObject({ kind: 'eye-sent', spaceId: roomA.id })
      expect(sent.world.eye).toBe(roomA.id)
      expect(sent.world.eyeFilm).toEqual([{ spaceId: roomA.id, seen: seenIn(roomA.id) }])
    })

    it('flies the insect on rather than making a second one', () => {
      const sent = door(EMPTY_WORLD, 'scout', { targetId: roomA.id, standingIn: roomA.id }).world
      const flown = door(sent, 'scout', { targetId: roomB.id, standingIn: roomA.id })
      expect(flown.report).toMatchObject({ kind: 'eye-piloted', spaceId: roomB.id })
      expect(flown.world.eye).toBe(roomB.id)
      expect(flown.world.eyeFilm).toHaveLength(2)
    })

    it('calls the insect in from the room it is actually in', () => {
      const sent = door(EMPTY_WORLD, 'scout', { targetId: roomA.id, standingIn: roomA.id }).world
      const recalled = door(sent, 'scout', { targetId: roomA.id, standingIn: roomA.id })
      expect(recalled.report).toMatchObject({ kind: 'eye-recalled', rooms: 1 })
      expect(recalled.world.eye).toBeNull()
      // What it filmed is not called in with it.
      expect(recalled.world.eyeFilm).toHaveLength(1)
    })

    it('records the room instead of calling the insect in while it is filming', () => {
      const filming: TourWorld = { ...EMPTY_WORLD, eyeMode: 'film', eye: furnished.id }
      const recorded = door(filming, 'scout', { targetId: furnished.id, standingIn: furnished.id })
      expect(recorded.report).toMatchObject({
        kind: 'eye-filmed',
        spaceId: furnished.id,
        seen: seenIn(furnished.id),
      })
      expect(recorded.world.eye).toBe(furnished.id)
      expect(recorded.world.eyeFilm).toHaveLength(1)
    })

    it('films what is left standing rather than what the blueprint had', () => {
      // Blinky swallows the room first: an insect cannot film what is not there.
      const emptied = door(EMPTY_WORLD, 'vacuum', {
        targetId: furnished.id,
        standingIn: furnished.id,
      }).world
      const sent = door({ ...emptied, holding: null }, 'scout', {
        targetId: furnished.id,
        standingIn: furnished.id,
      })
      expect(sent.world.eyeFilm[0].seen).toBe(0)
    })

    it('takes a door on its own only while it is scouting', () => {
      const scouting: TourWorld = { ...EMPTY_WORLD, eye: roomA.id, eyeMode: 'scout' }
      const flown = flyTheEye(scouting, ship, () => 0)!
      expect(flown.world.eye).toBe(ship.adjacency.get(roomA.id)![0])
      expect(flown.report).toMatchObject({ kind: 'eye-flown' })
      expect(flown.world.eyeFilm).toHaveLength(1)

      expect(flyTheEye({ ...scouting, eyeMode: 'pilot' }, ship, () => 0)).toBeNull()
      expect(flyTheEye({ ...scouting, eyeMode: 'film' }, ship, () => 0)).toBeNull()
      // And an insect that was never sent has nowhere to fly from.
      expect(flyTheEye(EMPTY_WORLD, ship, () => 0)).toBeNull()
    })

    it('keeps the insect out of a room the chain has shut', () => {
      const ways = ship.adjacency.get(roomA.id)!
      const shut: TourWorld = { ...EMPTY_WORLD, eye: roomA.id, eyeMode: 'scout', shut: [...ways] }
      expect(flyTheEye(shut, ship, () => 0)).toBeNull()
    })

    it('walks R round the three orders and back to the first', () => {
      expect(nextEyeMode('pilot')).toBe('scout')
      expect(nextEyeMode('scout')).toBe('film')
      expect(nextEyeMode('film')).toBe('pilot')
      expect(nextEyeMode(null)).toBe('scout')
    })

    it('draws the insect in the room the sphere is in', () => {
      const sent = door(EMPTY_WORLD, 'scout', { targetId: roomA.id, standingIn: roomA.id }).world
      const insect = apparitionsOn(ship, sent).find((seen) => seen.kind === 'insect')
      expect(insect?.spaceId).toBe(roomA.id)
      // Piloted it keeps close; told to work the room it ranges further.
      const ranging = apparitionsOn(ship, { ...sent, eyeMode: 'scout' }).find(
        (seen) => seen.kind === 'insect',
      )
      expect(ranging!.spread!).toBeGreaterThan(insect!.spread!)
    })
  })

  it('takes the ten seconds once and does not revise them', () => {
    const seen = castInTour(EMPTY_WORLD, 'future', {
      ship,
      targetId: busiest.space.id,
      standingIn: busiest.space.id,
      at: centreOf(busiest.space),
      heading: 0,
    })
    expect(seen.report).toMatchObject({ kind: 'foreseen' })
    const foreseen = seen.world.foreseen
    // Walking somewhere else leaves the prediction exactly as it was.
    const walked = arriveInTour(seen.world, ship, elsewhere.id)
    expect(walked.world.foreseen).toEqual(foreseen)
  })

  it("writes a verse off the room's own record, and the same one twice", () => {
    const written = door(EMPTY_WORLD, 'prophecy', { targetId: roomA.id })
    expect(written.world.verses[0].spaceId).toBe(roomA.id)
    expect(written.world.verses[0].lines).toHaveLength(4)
    expect(verseFor(ship, roomA)).toEqual(written.world.verses[0].lines)
  })

  it('reads the dial higher the closer the visitor is', () => {
    const world = door(EMPTY_WORLD, 'divination', { targetId: roomA.id }).world
    const near = dialReading(ship, world, { at: centreOf(roomA), standingIn: roomA.id })!
    const farRoom = [...ship.spaces.values()].find(
      (space) => space.id !== roomA.id && space.tierId !== roomA.tierId,
    )!
    const far = dialReading(ship, world, { at: [900, 900], standingIn: farRoom.id })!
    expect(near.reading).toBe(100)
    expect(far.reading).toBeLessThan(near.reading)
  })

  it('sends a droplet to the nearest room never walked into, and lets it dry up', () => {
    const sent = castInTour(EMPTY_WORLD, 'blood-search', {
      ship,
      targetId: roomA.id,
      standingIn: roomA.id,
      at: centreOf(roomA),
    })
    if (sent.report.kind !== 'droplet-sent') throw new Error('unreachable')
    expect(sent.world.droplets).toHaveLength(1)
    expect(sent.world.trail).not.toContain(sent.report.spaceId)

    let world = sent.world
    for (let step = 0; step < 3; step++) {
      world = arriveInTour(world, ship, step % 2 ? roomA.id : roomB.id).world
    }
    expect(world.droplets).toEqual([])
  })

  it('takes three lines, then reads them as one route', () => {
    let world = door(EMPTY_WORLD, 'poetry', { targetId: roomA.id }).world
    world = door(world, 'poetry', { targetId: roomB.id }).world
    const read = door(world, 'poetry', { targetId: busiest.space.id })
    if (read.report.kind !== 'poem-read') throw new Error('unreachable')
    expect(read.world.poem).toHaveLength(3)
    expect(read.report.strength).toBeGreaterThanOrEqual(0)

    // And the route carries: stepping into a line comes out at the next.
    const carried = arriveInTour({ ...read.world, cameFrom: null }, ship, roomA.id)
    expect(carried.travelTo).toBe(roomB.id)
  })
})
