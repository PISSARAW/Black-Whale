import { expect, it } from 'vitest'
import { theShip } from './blueprint'
import { castInTour, EMPTY_WORLD } from './hatsu'
import { stepTreatment } from './cookieTreatment'
import { RESERVE_MAX } from './auraReserve'
const input = {
  ship: theShip(),
  standingIn: 'room',
  targetId: null,
  at: [0, 0] as const,
  now: 1000,
}
const start = castInTour(EMPTY_WORLD, 'restoration', input)
const scene = { world: start.world, position: input.at, spaceId: 'room', hasAura: true }
it('restores eight hours only after three uninterrupted seconds and only once', () => {
  expect(start.report).toEqual({ kind: 'massage', interrupted: false })
  expect(stepTreatment(scene, 'none', 3999)).toBeNull()
  const finish = stepTreatment(scene, 'none', 4000)!
  expect(finish.report).toEqual({ kind: 'rested', hours: 8 })
  expect(finish.reserve).toBe(RESERVE_MAX)
  expect(stepTreatment({ ...scene, world: finish.world }, 'none', 5000)).toBeNull()
})
it('interrupts without a reward on the last tick', () => {
  const interrupted = { report: { kind: 'massage', interrupted: true }, reserve: null }
  expect(stepTreatment(scene, 'ren', 4000)).toMatchObject(interrupted)
  expect(stepTreatment({ ...scene, position: [1, 0] }, 'none', 4000)).toMatchObject(interrupted)
  expect(stepTreatment({ ...scene, hasAura: false }, 'none', 4000)).toMatchObject(interrupted)
  expect(
    stepTreatment({ ...scene, world: { ...scene.world, forcedZetsu: 1 } }, 'none', 4000),
  ).toMatchObject(interrupted)
})
