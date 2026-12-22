import { it, expect } from 'vitest'
import { theShip } from './blueprint'
import { castInTour, EMPTY_WORLD, type TourWorld } from './hatsu'
import { stepConsole } from './pageWorldSteps'
import { daysNeeded } from './decipher'

const ship = theShip()
const solid = ship.structures.find((s) => s.spaceId && ship.spaces.has(s.spaceId))!
const room = solid.spaceId!
function use(world: TourWorld, kind: Parameters<typeof castInTour>[1], object = false) {
  return castInTour(world, kind, {
    ship,
    targetId: room,
    standingIn: room,
    targetSolidId: object ? solid.id : null,
    at: solid.at,
  })
}
it('touches the original before copying it and mends physical damage', () => {
  expect(use(EMPTY_WORLD, 'clone', true).report.kind).toBe('copied')
  const crushed = use(EMPTY_WORLD, 'impact', true)
  expect(use(crushed.world, 'stitch', true).report.kind).toBe('stitched')
})
it('refuses Chain Jail even when the targeted room holds Nen', () => {
  const watched = use(EMPTY_WORLD, 'paper-spy').world
  expect(use(watched, 'chain-bind').report.kind).toBe('jail-refused')
  expect(use(watched, 'chain-bind').world.shut).toEqual([])
})
it('spends 365 days analysing the curse and 700 days preparing its counter', () => {
  let world: TourWorld = {
    ...EMPTY_WORLD,
    decipher: { reading: 'decodeCurse', characterId: 'victim', spaceId: room, days: 0 },
  }
  function advance(days: number) {
    for (let day = 0; day < days; day++) world = stepConsole({ world, standingIn: room })!.world
  }
  advance(daysNeeded('decodeCurse') - 1)
  expect(use(world, 'decipher').report.kind).toBe('console-locked')
  advance(1)
  const start = use(world, 'decipher')
  expect(start.report).toMatchObject({ kind: 'fabrication-started', days: 700 })
  world = start.world
  advance(699)
  expect(use(world, 'decipher').report.kind).toBe('fabrication-lost')
  advance(1)
  expect(use(world, 'decipher').report.kind).toBe('fabricated')
})
