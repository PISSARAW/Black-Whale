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
