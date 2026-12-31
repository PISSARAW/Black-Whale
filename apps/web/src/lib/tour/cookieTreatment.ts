import type { TourCastInput, TourCastResult, TourWorld } from './cast/types'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { RESERVE_MAX, type AuraPressure } from './auraReserve'

export interface Treatment {
  room: string | null
  at: Vec2
  until: number
}
export function startTreatment({
  world,
  input,
}: {
  world: TourWorld
  input: TourCastInput
}): TourCastResult {
  const treatment = world.treatment ?? {
    room: input.standingIn,
    at: input.at,
    until: (input.now ?? Date.now()) + 3000,
  }
  return { world: { ...world, treatment }, report: { kind: 'massage', interrupted: false } }
}

interface Check {
  world: TourWorld
  spaceId: string | null
  position: Vec2
  hasAura: boolean
}
export function stepTreatment(scene: Check, pressure: AuraPressure, now: number) {
  const { world, position, spaceId } = scene
  const session = world.treatment
  if (!session) return null
  const moved =
    spaceId !== session.room ||
    Math.hypot(position[0] - session.at[0], position[1] - session.at[1]) > 0.01
  const interrupted = moved || pressure !== 'none' || !scene.hasAura || world.forcedZetsu > 0
  if (!interrupted && now < session.until) return null
  const next = { ...world, treatment: undefined }
  if (interrupted)
    return { world: next, report: { kind: 'massage' as const, interrupted: true }, reserve: null }
  return { world: next, report: { kind: 'rested' as const, hours: 8 }, reserve: RESERVE_MAX }
}
export function treatmentMessage(interrupted: boolean, locale: string) {
  if (locale === 'fr')
    return interrupted
      ? 'Massage interrompu'
      : 'Cookie commence le massage. Restez immobile trois secondes.'
  return interrupted
    ? 'Massage interrupted'
    : 'Cookie starts the massage. Stay still for three seconds.'
}
