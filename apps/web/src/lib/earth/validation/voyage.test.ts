import { duration } from '../journey/waters'
import { it, expect } from 'vitest'
import { edition } from './edition'
import { course } from '../styles/expedition'
import { corridors } from '../journey/corridors'
import { sail } from '../journey/sail'
import { vector } from '../export/map'
it.each([344, 358, 359, 360, 374, 390, 400, 410, 420, null])(
  'checks crossing at chapter %s',
  (cap) => {
    const { atlas, journey } = edition(cap)
    const ship = atlas.pins.find((p) => p.id === 'he-115')
    const trip = course(atlas)
    const active = cap === null || cap >= 359
    expect(Boolean(ship)).toBe(active)
    expect(Boolean(trip)).toBe(active)
    expect(vector(atlas, { scope: 'world' }, true).includes('<polyline')).toBe(active)
    if (!trip) return
    const route = corridors(atlas)[0]!
    expect(trip.points[0]).toEqual(route[0])
    expect(trip.points.at(-1)).toEqual(route.at(-1))
    const hours = Math.max(1, journey.log.at(-1)?.from ?? 0)
    expect(trip.ship).toEqual(sail(route, hours).at)
    expect(trip.ship).toEqual(ship!.at)
    expect(
      journey.log.every((row) => row.chapter <= (cap ?? 420) && row.from <= (row.to ?? duration)),
    ).toBe(true)
  },
)
