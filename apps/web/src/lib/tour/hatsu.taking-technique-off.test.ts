import { describe, expect, it } from 'vitest'
import {
  EMPTY_WORLD,
  RESTING_BODY,
  arriveInTour,
  castInTour,
  solidNow,
  worldIsQuiet,
  holdsInWorld,
  type TourWorld,
} from './hatsu'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { apparitionsOn } from './apparitions'
import { ship, solidA, solidB, hit, roomA, roomB } from './hatsu.fixtures'

// ── The book ──────────────────────────────────────────────────────────────

describe('taking a technique off the ship', () => {
  describe('Bungee Gum (elastic)', () => {
    // The use the manga draws first: the filament leaves the wrist, takes hold
    // at a distance, and what it is stuck to crosses the room when it contracts.
    describe('the filament on a solid', () => {
      const stick = (world = EMPTY_WORLD) =>
        hit(world, 'elastic', { solidId: solidA.id, extra: { at: solidNow(solidA, undefined).at } })

      it('goes out of the wrist and remembers how far it reached', () => {
        const set = stick()
        expect(set.report).toMatchObject({ kind: 'gum-set', solidId: solidA.id })
        expect(set.world.gum).toMatchObject({ solidId: solidA.id })
        expect(set.world.gum!.rest).toBeCloseTo(0, 5)
      })

      it('brings the thing across the room when the same anchor is cast at again', () => {
        const stuck = stick().world
        const pulled = hit(stuck, 'elastic', {
          solidId: solidA.id,
          extra: { at: [solidA.at[0] + 3, solidA.at[1]] },
        })
        expect(pulled.report).toMatchObject({ kind: 'gum-reeled', solidId: solidA.id })
        expect(pulled.world.gum).toBeNull()
        expect(pulled.world.solids[solidA.id]).toBeTruthy()
      })

      it('goes taut rather than dragging a thing through a bulkhead', () => {
        const stuck = stick().world
        const elsewhere = [...ship.spaces.values()].find((space) => space.id !== solidA.spaceId)!
        const taut = hit(stuck, 'elastic', {
          solidId: solidA.id,
          extra: { standingIn: elsewhere.id },
        })
        expect(taut.report).toMatchObject({ kind: 'gum-taut', solidId: solidA.id })
        // Still attached: saying so is the point of not doing nothing.
        expect(taut.world.gum).toMatchObject({ solidId: solidA.id })
      })

      it('joins the two when a second thing is aimed at, and lets go of both', () => {
        const stuck = stick().world
        const joined = hit(stuck, 'elastic', { solidId: solidB.id })
        expect(joined.report).toMatchObject({ kind: 'gum-pulled', otherId: solidA.id })
        expect(joined.world.gum).toBeNull()
      })

      // A strand out is aura still being spent, so everything that asks "is
      // anything up?" has to count it.
      it('counts a strand among what the aura is holding', () => {
        const stuck = stick().world
        expect(worldIsQuiet(stuck)).toBe(false)
        expect(holdsInWorld(stuck)).toContain(`strand:${solidA.id}`)
      })
    })

    it('increases walking pace when cast on the body without damage', () => {
      const cast = castInTour(EMPTY_WORLD, 'elastic', {
        ship,
        targetSolidId: null,
        targetId: null,
        standingIn: roomA.id,
        at: [0, 0],
      })
      expect(cast.report).toMatchObject({ kind: 'gum-propulsion', tension: 0 })
      expect(cast.world.body.enhance).toBeGreaterThan(0)
    })

    // Propulsion is the contraction turned on its own user, so it reads the
    // same gauge: pulled towards an anchor nine metres off, the gum is holding
    // more than at rest against it, and it has to shove harder. A propulsion
    // that gave the same push from one metre and from nine would be a winch.
    it('pulls the visitor harder the further they have backed off the anchor', () => {
      const propel = (from: TourWorld, at: Vec2) =>
        castInTour(from, 'elastic', {
          ship,
          targetSolidId: null,
          targetId: null,
          standingIn: roomA.id,
          at,
        })
      const anchor = solidNow(solidA, undefined).at
      const stuck = hit(EMPTY_WORLD, 'elastic', { solidId: solidA.id, extra: { at: anchor } }).world
      const close = propel(stuck, [anchor[0] + 1, anchor[1]])
      const far = propel(stuck, [anchor[0] + 9, anchor[1]])
      const tensionOf = (cast: typeof close) =>
        cast.report.kind === 'gum-propulsion' ? cast.report.tension : -1
      expect(tensionOf(far)).toBeGreaterThan(tensionOf(close))
      expect(far.world.body.enhance).toBeGreaterThan(close.world.body.enhance)
    })

    it('heals damage when cast on the body if pain packer has packed damage', () => {
      const wounded = { ...EMPTY_WORLD, body: { ...RESTING_BODY, packed: 2 } }
      const cast = castInTour(wounded, 'elastic', {
        ship,
        targetSolidId: null,
        targetId: null,
        standingIn: roomA.id,
        at: [0, 0],
      })
      expect(cast.report).toMatchObject({ kind: 'gum-healed', healed: 1 })
      expect(cast.world.body.packed).toBe(1)
    })

    it('sets a trap when cast on a room', () => {
      const cast = castInTour(EMPTY_WORLD, 'elastic', {
        ship,
        targetId: roomA.id,
        targetSolidId: undefined,
        standingIn: roomB.id,
        at: [0, 0],
      })
      expect(cast.report).toMatchObject({ kind: 'gum-trap-set', spaceId: roomA.id })
      expect(cast.world.gumTraps).toContain(roomA.id)
    })

    it('rebounds a visitor who steps into a trapped room', () => {
      const trapped = { ...EMPTY_WORLD, gumTraps: [roomA.id] }
      const arrival = arriveInTour({ ...trapped, cameFrom: roomB.id }, ship, roomA.id)
      expect(arrival.report).toMatchObject({ kind: 'gum-rebound', spaceId: roomA.id })
      expect(arrival.travelTo).toBe(roomB.id)
    })

    // A trap is aura left standing, so everything that answers "is anything
    // still up?" has to count it — the panel lists it, and Predator can name it.
    it('counts a set trap among what the aura is holding', () => {
      const trapped = { ...EMPTY_WORLD, gumTraps: [roomA.id] }
      expect(worldIsQuiet(EMPTY_WORLD)).toBe(true)
      expect(worldIsQuiet(trapped)).toBe(false)
      expect(holdsInWorld(trapped)).toContain(`gum:${roomA.id}`)
    })

    // In is what the trap is: the strand is drawn, but faintly and only once
    // the ship is laid open.
    it('shows the strand to Gyo and to nothing else', () => {
      const trapped = { ...EMPTY_WORLD, gumTraps: [roomA.id] }
      const strand = apparitionsOn(ship, trapped).find((seen) => seen.kind === 'gum')
      expect(strand).toMatchObject({ spaceId: roomA.id, hidden: true })
      const open = apparitionsOn(ship, { ...trapped, laidOpen: true }).find(
        (seen) => seen.kind === 'gum',
      )
      expect(open?.hidden).toBe(false)
    })
  })
})
