import type { TourWorld } from './hatsu'

export const HOURS_PER_SECOND = 1
export const HOURS_IN_A_YEAR = 8760

export interface ScarletEyes {
  /** A cast character pays separately from the visitor. */
  by: string | null
  hours: number
  /** Wall time of activation. A scripted simulation can supply its own beat. */
  since?: number
}

export const eyesTurn = (by: string | null = null, since?: number): ScarletEyes => ({
  by,
  hours: 0,
  ...(since === undefined ? {} : { since }),
})

export const isTheVisitors = (eyes: ScarletEyes | null): boolean =>
  eyes !== null && eyes.by === null

export const dolphinKeepsEmperorTime = (world: TourWorld): boolean =>
  isTheVisitors(world.scarlet) && world.book.loan !== null

/** Accumulate elapsed time, including a partial second when an activation ends. */
export function accrueEmperorTime(world: TourWorld, now?: number): TourWorld {
  const { scarlet } = world
  if (!scarlet) return world
  const hours =
    scarlet.since !== undefined && now !== undefined
      ? Math.max(scarlet.hours, ((now - scarlet.since) / 1000) * HOURS_PER_SECOND)
      : scarlet.hours + HOURS_PER_SECOND
  if (hours === scarlet.hours) return world
  return {
    ...world,
    scarlet: { ...scarlet, hours },
    emperorLifeHours:
      (world.emperorLifeHours ?? 0) + (isTheVisitors(scarlet) ? hours - scarlet.hours : 0),
  }
}

/** Only an active Gyo or an authored reveal makes concealed aura visible. */
export const seesTheHidden = (gyo: boolean, world: TourWorld): boolean => gyo || world.laidOpen

/** Leaving the visitor's Emperor Time settles its cost before the world is replaced. */
export function settleEmperorLifespan(
  previous: TourWorld,
  next: TourWorld,
  now: number,
): TourWorld {
  const leaving = isTheVisitors(previous.scarlet) && !isTheVisitors(next.scarlet)
  const hours = (leaving ? accrueEmperorTime(previous, now) : previous).emperorLifeHours ?? 0
  return hours > (next.emperorLifeHours ?? 0) ? { ...next, emperorLifeHours: hours } : next
}
