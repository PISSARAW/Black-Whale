import { describe, expect, it } from 'vitest'
import {
  EMPTY_WORLD,
  FAKE_HOURS,
  ageTheCopies,
  castInTour,
  PADAILLE_TOOLS,
  type TourWorld,
} from './hatsu'
import { ship, cast, solidA } from './hatsu.fixtures'

/**
 * Ch. 371 closes Gallery Fake twice over: the copies last a day, and the page
 * went out with Kortopi along with everything it had made. The walk had neither
 * — a copy made in the first minute of a visit was still standing an hour
 * later, which turns a technique whose whole character is that it is temporary
 * into a way of furnishing the ship.
 */
describe('the copies, which last a day', () => {
  const copy = (world: TourWorld) =>
    castInTour(world, 'clone', {
      ship,
      targetId: null,
      targetSolidId: solidA.id,
      standingIn: solidA.spaceId,
      at: solidA.at,
    })

  it('gives each copy the one duration the archive puts on it', () => {
    const made = copy(EMPTY_WORLD)
    expect(made.report).toMatchObject({ kind: 'copied', hours: FAKE_HOURS })
    expect(made.world.copies).toHaveLength(1)
    expect(made.world.solids[made.world.copies[0]!.id]?.life).toBe(FAKE_HOURS)
  })

  it('ages them on the walk’s own beat and takes them back at the day', () => {
    let world = copy(EMPTY_WORLD).world
    const id = world.copies[0]!.id
    for (let hour = 0; hour < FAKE_HOURS - 1; hour += 1) {
      world = ageTheCopies(world)!.world
      expect(world.copies).toHaveLength(1)
    }
    const last = ageTheCopies(world)!
    expect(last.report).toEqual({ kind: 'copies-faded', solids: 1 })
    expect(last.world.copies).toHaveLength(0)
    // Nothing left behind: a fake that left a hold behind left something real.
    expect(last.world.solids[id]).toBeUndefined()
  })

  it('has nothing to age before anything has been copied', () => {
    expect(ageTheCopies(EMPTY_WORLD)).toBeNull()
  })
})

/**
 * Ch. 383 draws Padaille's own arm becoming the tool. The walk forged tools as
 * solids standing about the place and had nowhere to put the transformation
 * itself, which is the half of the ability the chapter is actually about.
 */
describe('the limb, which becomes the tool', () => {
  const arm = (world: TourWorld) => cast(world, 'weapon-body', null)

  it('transforms with nothing under the reticle, and does not let you pick', () => {
    const armed = arm(EMPTY_WORLD)
    expect(armed.report?.kind).toBe('limb-armed')
    expect(PADAILLE_TOOLS).toContain(armed.world.body.armed)
  })

  // The fight stops and the tool goes back in — the same gesture, because the
  // walk has no second key for it and the chapter has no second act.
  it('takes the tool back into the body when the arm is already one', () => {
    const armed = arm(EMPTY_WORLD).world
    const human = arm(armed)
    expect(human.report).toEqual({ kind: 'limb-human' })
    expect(human.world.body.armed).toBeNull()
  })

  it('never carries more than the one armed limb the technique allows', () => {
    let world = EMPTY_WORLD
    for (let go = 0; go < 5; go += 1) world = arm(world).world
    expect(typeof world.body.armed === 'string' || world.body.armed === null).toBe(true)
  })
})
