import { describe, expect, it } from 'vitest'
import { HATSU_PROFILES } from '$lib/nen/hatsuRegistry'
import { BUNGEE_STEP } from '$lib/components/home/bungeeSimulation'
import type { BayEntity } from './bayEntities'
import { voyageHatsuExercises, voyageHatsuExercise } from './catalogue'
import { createHatsuBay, gateX, type HatsuBay } from './baySimulation'

function advance(game: HatsuBay, seconds: number) {
  for (let tick = 0; tick < Math.ceil(seconds / BUNGEE_STEP); tick++) game.step()
}

function hit(game: HatsuBay, target: BayEntity) {
  expect(game.cast(target), target).toBe(true)
  advance(game, (game.pending?.action.seconds ?? 0) + BUNGEE_STEP)
}

function start(id: string) {
  return createHatsuBay(voyageHatsuExercise(id)!)
}

describe('Free targeting in the launch bay', () => {
  it('associates every generated profile with a scene and every authored action with an entity', () => {
    const ids = HATSU_PROFILES.map(({ id }) => id).filter((id) => id !== 'bungee-gum')
    expect(Object.keys(voyageHatsuExercises).sort()).toEqual(ids.sort())
    for (const id of ids.filter((id) => id !== 'blinky')) {
      const exercise = voyageHatsuExercise(id)!
      expect(exercise.bindings?.length, id).toBeGreaterThanOrEqual(exercise.steps.flat().length)
      expect(
        exercise.bindings?.every(({ target, action }) => target && action.label.every(Boolean)),
        id,
      ).toBe(true)
    }
  })

  it('Blinky rejects a live target and clears each piece independently', () => {
    const game = start('blinky')
    advance(game, 2)
    const blockedSpeed = game.world.boat.vx
    game.vacuum('fish')
    expect(game.notice?.[1]).toContain('living fish')
    expect(game.world.systems.intake).toBeCloseTo(0.18)
    game.vacuum('rope')
    advance(game, 0.3)
    expect(game.intake?.has('rope')).toBe(true)
    expect(game.world.systems.intake).toBeCloseTo(0.18)
    advance(game, 0.4)
    expect(game.intake?.has('rope')).toBe(false)
    expect(game.intake?.has('driftwood')).toBe(true)
    expect(game.world.systems.intake).toBeCloseTo(0.63)
    game.vacuum('rope')
    expect(game.intake?.draw).toBeUndefined()
    game.vacuum('driftwood')
    advance(game, 2.7)
    expect(game.intake?.clear).toBe(true)
    expect(game.world.boat.vx).toBeGreaterThan(blockedSpeed + 1)
    expect(game.wake.at(-1)!.speed).toBeGreaterThan(1)
  })

  it('Black Voice lets either person take the helm independently and accepts repeated orders', () => {
    const game = start('black-voice')
    const targets = game.targets.slice()
    expect(game.cast('hull')).toBe(false)
    expect(game.cast('starboard')).toBe(false)
    hit(game, 'relief')
    expect(game.cast('port')).toBe(false)
    hit(game, 'starboard')
    advance(game, 3)
    expect(game.world.boat.z).toBeGreaterThan(0.2)
    hit(game, 'pilot')
    hit(game, 'port')
    expect(game.world.systems.rudder).toBeLessThan(0)
    hit(game, 'starboard')
    expect(game.world.systems.rudder).toBeGreaterThan(0)
    hit(game, 'antenna')
    expect(game.cast('port')).toBe(false)
    hit(game, 'pilot')
    hit(game, 'port')
    expect(game.targets).toEqual(targets)
  })

  it('Air Blow signals the crew without opening a Nen lock', () => {
    const game = start('air-blow')
    expect(game.cast('crew')).toBe(false)
    hit(game, 'winch')
    expect(game.world.systems.signal).toBe(0)
    const lock = game.world.systems.nenLock
    hit(game, 'lock')
    expect(game.world.systems.signal).toBe(1)
    expect(game.world.systems.nenLock).toBe(lock)
    expect(game.world.boat.height).toBe(2.6)
    hit(game, 'crew')
    advance(game, 2.2)
    expect(game.world.boat.height).toBe(0)
    expect(game.wake.length).toBeGreaterThan(0)
  })

  it('Texture Surprise only opens the gate after an accepted visual check', () => {
    const game = start('texture-surprise')
    expect(game.cast('lookout')).toBe(false)
    hit(game, 'plate')
    hit(game, 'officer')
    advance(game, 6)
    expect(game.world.boat.x).toBeLessThan(gateX)
    expect(game.cast('lookout')).toBe(false)
    hit(game, 'plate')
    hit(game, 'lookout')
    advance(game, 5)
    expect(game.world.boat.x).toBeGreaterThan(gateX)
  })

  it('the ordinary helm remains usable during a Timed Zetsu trial', () => {
    const trial = start('theta-aura-projectile')
    expect(trial.cast('pilot')).toBe(true)
    advance(trial, 1)
    trial.cancel()
    advance(trial, 3)
    expect(trial.world.systems.charge).toBe(0)
    hit(trial, 'port')
    expect(trial.world.systems.rudder).toBe(-0.25)
    hit(trial, 'pilot')
    hit(trial, 'port')
    expect(trial.world.systems.rudder).toBe(-0.25)
  })

  it('forecasts the current course even when the player aims at the helm first', () => {
    const game = start('parallel-future')
    hit(game, 'starboard')
    const stateBeforeForecast = { ...game.world.boat }
    expect(game.cast('hull')).toBe(true)
    expect(game.world.boat).toEqual(stateBeforeForecast)
    hit(game, 'port')
    advance(game, 10)
    expect(game.world.boat.z).toBeLessThan(game.forecast.at(-1)!.z - 1)
  })

  it('lets the two Paper Dolls be placed in either order', () => {
    for (const first of ['port', 'winch'] as const) {
      const game = start('surveillance-paper-dolls')
      hit(game, first)
      expect(game.cast('crew')).toBe(first === 'port')
      advance(game, 1.2)
      hit(game, first === 'port' ? 'winch' : 'port')
      hit(game, 'crew')
      expect(game.world.systems.thrust).toBe(0.45)
    }
  })

  it('allows independent timed casts; either puppet can be stamped first', () => {
    for (const first of ['puppet', 'puppet2'] as const) {
      const game = start('order-stamp')
      expect(game.cast('winch')).toBe(false)
      expect(game.cast(first)).toBe(true)
      expect(game.cast(first === 'puppet' ? 'puppet2' : 'puppet')).toBe(true)
      advance(game, 1.2)
      hit(game, 'winch')
      expect(game.world.systems.coupling).toBe(0.9)
    }
  })

  it('allows both assignments and deactivates the marks after contact', () => {
    const normal = start('sun-and-moon')
    hit(normal, 'buoyStarboard')
    hit(normal, 'buoyPort')
    hit(normal, 'buoyStarboard')
    expect(normal.cast('mooring')).toBe(false)
    hit(normal, 'buoyPort')
    hit(normal, 'mooring')
    expect(normal.world.boat.vz).toBeGreaterThan(1)
    expect(normal.cast('mooring')).toBe(false)

    const standard = start('sun-and-moon')
    hit(standard, 'buoyPort')
    expect(standard.cast('mooring')).toBe(false)
    hit(standard, 'buoyStarboard')
    hit(standard, 'mooring')
    expect(standard.world.boat.vz).toBeGreaterThan(1)
  })

  it('allows returning the cargo before unbookmarking, and vice versa', () => {
    for (const first of ['book', 'cargo'] as const) {
      const game = start('double-face')
      hit(game, first)
      hit(game, first === 'book' ? 'cargo' : 'book')
      expect(game.world.systems.cargo).toBe(0.12)
      expect(game.world.systems.tow).toBe(0.6)
      const release = first === 'book' ? 'card' : 'drydock'
      hit(game, release)
      hit(game, release === 'card' ? 'drydock' : 'card')
      expect(game.world.systems.cargo).toBe(0.9)
      expect(game.world.systems.tow).toBe(0)
    }
  })

  it('lets the three monkeys affect independent senses and clear all three', () => {
    const game = start('saiyu-three-monkeys')
    hit(game, 'speechMonkey')
    hit(game, 'hearingMonkey')
    hit(game, 'sightMonkey')
    expect(game.world.systems.moored).toBe(1)
    expect(game.world.systems.thrust).toBe(0.82)
    expect(game.world.systems.rudder).toBe(0.38)
    hit(game, 'pilot')
    expect(game.world.systems.moored).toBe(0)
    hit(game, 'speechMonkey')
    expect(game.world.systems.moored).toBe(1)
  })

  it('lets the player unwrap the lifeboat without moving the bundle to the ramp', () => {
    const game = start('fun-fun-cloth')
    hit(game, 'hull')
    expect(game.world.systems.stored).toBe(1)
    hit(game, 'bundle')
    expect(game.world.systems.stored).toBe(0)
  })

  it('Padaille draws three distinct outcomes with different rail resistance', () => {
    const heights = [0.1, 0.5, 0.9].map((seed) => {
      const game = createHatsuBay(
        voyageHatsuExercise('padaille-weapon-transformation')!,
        () => seed,
      )
      hit(game, 'kit')
      hit(game, 'rail')
      advance(game, 0.5)
      return game.world.boat.height
    })
    expect(heights[0]).toBeGreaterThan(heights[1]!)
    expect(heights[1]).toBeGreaterThan(heights[2]!)
  })

  it('Damage: Sweet Home preserves buoyancy if the transfer precedes impact', () => {
    const protectedBoat = start('damage-sweet-home')
    const unprotected = start('damage-sweet-home')
    hit(protectedBoat, 'sample')
    hit(unprotected, 'rail')
    for (const game of [protectedBoat, unprotected]) {
      advance(game, 9)
      expect(game.world.boat.impact).toBeGreaterThan(0)
    }
    expect(protectedBoat.world.systems.deformation).toBeGreaterThan(0)
    expect(protectedBoat.world.boat.flood).toBe(0)
    expect(unprotected.world.boat.flood).toBeGreaterThan(0)
  })
})
