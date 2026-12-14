import { describe, expect, it } from 'vitest'
import { EMPTY_WORLD } from './cast/types'
import { accrueEmperorTime, eyesTurn, HOURS_IN_A_YEAR, seesTheHidden } from './emperor'
import { castInTour } from './hatsu'
import { stepScarlet } from './pageWorldSteps'
import { activateTourWorld, releaseTourWorld } from './pageWorldCommands'
import { theShip } from './blueprint'

const ship = theShip()
const toggle = (world: typeof EMPTY_WORLD, now: number, caster?: string) =>
  castInTour(world, 'scarlet', { ship, now, caster, targetId: null, standingIn: null, at: [0, 0] })

describe('Emperor Time in Tour', () => {
  it('charges actual elapsed time and keeps it across reactivation', () => {
    const start = toggle(EMPTY_WORLD, 500).world
    expect(accrueEmperorTime(start, 500)).toBe(start)
    const stop = toggle(accrueEmperorTime(start, 1500), 1750)
    expect(stop.world.scarlet).toBeNull()
    expect(stop.world.emperorLifeHours).toBe(1.25)
    const restart = toggle(stop.world, 2000).world
    expect(toggle(restart, 2750).world.emperorLifeHours).toBe(2)
  })

  it('deducts the time even when browser ticks are throttled', () => {
    const started = toggle(EMPTY_WORLD, 1000).world
    const late = stepScarlet(started, 5100)?.world
    expect(late?.emperorLifeHours).toBeCloseTo(4.1)
    expect(late?.scarlet?.hours).toBeCloseTo(4.1)
  })

  it('continues past a full year of lifespan spent with a loaded dolphin', () => {
    const running = {
      ...EMPTY_WORLD,
      emperorLifeHours: HOURS_IN_A_YEAR - 1,
      scarlet: eyesTurn(null, 0),
      book: { ...EMPTY_WORLD.book, loan: 'scout' as const, open: 'scout' as const },
    }
    const after = stepScarlet(running, 2000)?.world ?? running
    expect(after.emperorLifeHours).toBe(HOURS_IN_A_YEAR + 1)
    expect(after.scarlet).toBeTruthy()
    expect(after.forcedZetsu).toBe(0)
    expect(toggle(after, 2500).report.kind).toBe('dolphin-loaded')
    const released = releaseTourWorld(after, undefined, 2800).world
    expect(released.book.loan).toBe('scout')
    expect(released.scarlet).toBeTruthy()
    const off = toggle({ ...released, book: { ...released.book, loan: null } }, 3000)
    expect(off.world.scarlet).toBeNull()
    expect(off.world.emperorLifeHours).toBe(HOURS_IN_A_YEAR + 2)
  })

  it('keeps the activation while a different Hatsu is equipped, and the ledger after release', () => {
    const started = toggle(EMPTY_WORLD, 0).world
    const equipped = activateTourWorld({
      world: started,
      kind: 'healing',
      ship,
      position: [0, 0],
      spaceId: null,
    })!
    expect(equipped.scarlet).toEqual(started.scarlet)
    const released = releaseTourWorld(equipped, undefined, 1750).world
    expect(released.scarlet).toBeNull()
    expect(released.emperorLifeHours).toBe(1.75)
  })

  it('does not charge the visitor for a character’s activation', () => {
    const npc = toggle(EMPTY_WORLD, 0, 'kurapika').world
    expect(stepScarlet(npc, 5000)?.world.emperorLifeHours).toBe(0)
    const started = toggle(EMPTY_WORLD, 0).world
    expect(toggle(started, 1200, 'kurapika').world.scarlet?.by).toBeNull()
  })

  it('keeps Gyo separate from Emperor Time', () => {
    const active = toggle(EMPTY_WORLD, 0).world
    expect(seesTheHidden(false, active)).toBe(false)
    expect(seesTheHidden(true, active)).toBe(true)
  })
})
