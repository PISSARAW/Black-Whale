import { writable, type Writable } from 'svelte/store'
import type { Region } from '../nature/region'
type Controls = Pick<Region, 'night' | 'rain' | 'auto'> & { activity: boolean }
const states = new WeakMap<Region, Writable<Controls>>()
export function settings(region?: Region) {
  const known = region && states.get(region)
  if (known) return known
  const state = writable({
    auto: region?.auto ?? false,
    night: region?.night ?? false,
    rain: region?.rain ?? false,
    activity: true,
  })
  if (region) {
    states.set(region, state)
    state.subscribe(({ night, auto, rain }) => Object.assign(region, { night, auto, rain }))
  }
  return state
}
