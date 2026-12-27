import type { Scenario } from './compare'
import { vehicles } from './transport'
export const defaults: Scenario[] = [
  { vehicle: 'walk', hours: 72, speed: 5, tolerance: 0.1 },
  { vehicle: 'air', hours: 4, speed: 120, tolerance: 0.05 },
]
export function encode(s: Scenario) {
  return [s.vehicle, s.hours, s.speed, s.tolerance].join(',')
}
function validBudget(hours: number, speed: number) {
  return hours >= 0 && hours <= 1344 && speed >= 1 && speed <= 1500
}
export function decode(value: string | null, index: number): Scenario {
  const fallback = defaults[index]!
  if (!value) return { ...fallback }
  if (value.split(',').length !== 4 || value.split(',').some((v) => !v.trim()))
    return { ...fallback }
  const [name, h, s, t] = value.split(',')
  const vehicle = vehicles.find((v) => v === name)
  const hours = Number(h),
    speed = Number(s),
    tolerance = Number(t)
  if (!vehicle || !validBudget(hours, speed)) return { ...fallback }
  if (!(tolerance >= 0 && tolerance <= 0.5)) return { ...fallback }
  return { vehicle, hours, speed, tolerance }
}
