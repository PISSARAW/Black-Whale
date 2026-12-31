import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import { type TourCastInput, type TourCastResult, type TourWorld } from '../cast/types'
import { accrueEmperorTime, dolphinKeepsEmperorTime, eyesTurn, isTheVisitors } from '../emperor'

/**
 * The sleeping body has to be somewhere the walk still leaves alone.
 *
 * Shut it, guard it or empty it and Hanzo is pulled back into it, whatever he
 * was in the middle of — so this is answered before the cast is even read.
 */
export function pullBackTheBody(world: TourWorld): TourCastResult | null {
  const projection = world.body.projected
  if (!projection) return null
  const { spaceId } = projection
  const disturbed =
    world.shut.includes(spaceId) ||
    world.guarded.includes(spaceId) ||
    world.emptied.includes(spaceId)
  return disturbed ? disturbTourProjection(world) : null
}

export function disturbTourProjection(world: TourWorld): TourCastResult | null {
  const projection = world.body.projected
  if (!projection) return null
  return {
    world: { ...world, body: { ...world.body, projected: null } },
    travelTo: projection.spaceId,
    landing: projection.at,
    report: { kind: 'body-disturbed', spaceId: projection.spaceId },
  }
}

/**
 * The four casts that need nothing to aim at.
 *
 * Emperor Time sweeps the whole ship, the monkeys work on the visitor's own
 * senses, phasing is a state rather than a place, and Chrollo's teleport draws
 * its destination rather than being pointed at one.
 */
export function castWithoutARoom(
  world: TourWorld,
  kind: HatsuInteractionKind,
  input: TourCastInput,
): TourCastResult | null {
  const { ship, standingIn } = input

  function scarletEyes(): TourCastResult {
    const by = input.caster ?? null
    if (world.scarlet?.by === by) {
      const releaseEmperorTime = (): TourCastResult => {
        const accounted = input.now === undefined ? world : accrueEmperorTime(world, input.now)
        if (dolphinKeepsEmperorTime(accounted))
          return { world: accounted, report: { kind: 'dolphin-loaded' } }
        return {
          world: { ...accounted, scarlet: null },
          report: { kind: 'eyes-out', hours: accounted.scarlet?.hours ?? 0 },
        }
      }
      return releaseEmperorTime()
    }
    const accounted =
      world.scarlet && input.now !== undefined ? accrueEmperorTime(world, input.now) : world
    if (isTheVisitors(accounted.scarlet) && by)
      return { world: accounted, report: { kind: 'eyes-turned', by } }
    return {
      world: { ...accounted, scarlet: eyesTurn(by, input.now) },
      report: { kind: 'eyes-turned', by },
    }
  }
  if (kind === 'scarlet') return scarletEyes()

  if (kind === 'senses') {
    const sealed = (world.sealed + 1) % 4
    return { world: { ...world, sealed }, report: { kind: 'sealed', stage: sealed } }
  }

  if (kind === 'spatial') {
    const phasing = !world.phasing
    return { world: { ...world, phasing }, report: { kind: 'phasing', on: phasing } }
  }

  if (kind === 'teleport') {
    const random = input.random ?? Math.random
    const elsewhere = [...ship.spaces.keys()].filter((id) => id !== standingIn)
    if (!elsewhere.length) return { world, report: { kind: 'no-target' } }
    const spaceId =
      elsewhere[Math.min(elsewhere.length - 1, Math.floor(random() * elsewhere.length))]
    return { world, report: { kind: 'teleported', spaceId }, travelTo: spaceId }
  }

  return null
}
