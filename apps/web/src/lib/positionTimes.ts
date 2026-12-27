/** Seconds since midnight aboard the ship. A model can change the day as well as the hour. */
export interface ShipTimeRange {
  day: number
  lo: number
  hi: number
}

export function positionTimes(scene: {
  id: string
  day: number | null
  lo: number
  hi: number
  model?: { day?: number; lo: number; hi: number }
}) {
  const { id, day, lo, hi, model } = scene
  if (!day) return null
  return {
    id,
    reference: { day, lo, hi },
    simulation: model ? { day: model.day ?? day, lo: model.lo, hi: model.hi } : null,
  }
}

export function formatShipTime({ day, lo, hi }: ShipTimeRange, locale = 'fr') {
  const clock = (seconds: number) => new Date(seconds * 1000).toISOString().slice(11, 19)
  const date = (locale === 'fr' ? 'J' : 'D') + day
  if (lo === 0 && hi === 86399)
    return date + (locale === 'fr' ? ' · heure inconnue' : ' · time unknown')
  return date + ' ' + clock(lo) + (lo === hi ? '' : ' – ' + clock(hi))
}
