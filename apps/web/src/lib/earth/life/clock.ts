import { secondsPerHour } from './solar'
import type { Region } from '../nature/region'
const clocks = new WeakMap<Region, ReturnType<typeof create>>()
export function create(region: Region) {
  let last: number | undefined, fixed: number | undefined
  return {
    get time() {
      return fixed ?? region.elapsed
    },
    get synchronized() {
      return fixed !== undefined
    },
    seek(hours?: number) {
      fixed =
        hours !== undefined && Number.isFinite(hours) && hours >= 0
          ? hours * secondsPerHour
          : undefined
      region.voyage = fixed
    },
    tick(now: number, paused: boolean) {
      if (!paused && last !== undefined && fixed === undefined)
        region.elapsed += Math.max(0, Math.min(0.5, (now - last) / 1000))
      last = paused ? undefined : now
    },
  }
}
export function clock(region: Region) {
  let value = clocks.get(region)
  if (!value) {
    value = create(region)
    clocks.set(region, value)
  }
  return value
}
export function release(region: Region) {
  delete region.voyage
  clocks.delete(region)
}
export function seconds(region: Region, dt: number) {
  const managed = clocks.get(region)
  if (managed) return managed.time
  region.elapsed += dt
  return region.elapsed
}
