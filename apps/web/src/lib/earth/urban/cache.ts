import { region, type Anchor } from '../nature/region'
import type { Atlas, Pin } from '../types'
import { seedId } from '../terrain'
import { generate, type City } from './city'
// Generated geometry only, never events or reader-specific data.
const plans = new Map<string, City>()
export function plan(id: string) {
  const city = plans.get(id) ?? generate(id)
  plans.delete(id)
  plans.set(id, city)
  if (plans.size > 3) plans.delete(plans.keys().next().value!)
  return city
}

export type LocatedCity = City & { anchor?: Anchor }
export function located(atlas: Atlas, pin: Pick<Pin, 'id' | 'at' | 'island'>): LocatedCity {
  const { at, id } = pin
  return { ...plan(seedId(id)), anchor: { at, id, island: pin.island, region: region(atlas) } }
}
