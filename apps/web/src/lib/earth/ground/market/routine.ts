import { lane } from './circuit'
// Each resident is one storefront apart. Ease in and out of a two second stop.
export function routine(seconds: number, index: number) {
  const clock = seconds / 12
  const t = seconds % 12
  const travel = t < 2 ? 0 : t < 3 ? (t - 2) ** 2 / 2 : t < 11 ? t - 2.5 : 9 - (12 - t) ** 2 / 2
  const metres = 12 * (Math.floor(clock) + index + travel / 9)
  const p = lane(metres)
  const browse = t < 2 ? Math.sin((t * Math.PI) / 2) : 0
  return {
    ...p,
    yaw: p.yaw + (Math.PI / 2) * browse,
    metres,
    pace: Math.max(0, Math.min(t - 2, 12 - t, 1)),
  }
}
