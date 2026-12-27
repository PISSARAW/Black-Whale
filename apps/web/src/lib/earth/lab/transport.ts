import { conflict } from '../history/conflicts'
import { km, type Constraint } from './constraints'
export const vehicles = ['walk', 'ship', 'air', 'nen'] as const
export type Budget = { vehicle: (typeof vehicles)[number]; hours: number; speed: number }
export function travel(b: Budget): Constraint[] {
  if (!Number.isFinite(b.hours * b.speed) || b.hours < 0 || b.speed <= 0)
    throw Error('Invalid travel budget')
  if (b.vehicle === 'nen') return []
  return [
    {
      id: 'time',
      reference: b.vehicle + ' · ' + b.hours + ' h × ' + b.speed + ' km/h',
      accept: (p) =>
        conflict(
          {
            from: 'origin',
            to: 'cell',
            mode: b.vehicle === 'ship' ? 'sea' : b.vehicle,
            chapter: 0,
          },
          { depart: { from: 0, to: 0 }, arrive: { from: b.hours, to: b.hours } },
          { minimumKm: km(p), maximumKph: b.speed },
        ) === 'possible',
    },
  ]
}
