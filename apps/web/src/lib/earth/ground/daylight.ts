import { sunlight, type SkyFrame } from '../life/solar'
import { seconds } from '../life/clock'
import type { XY } from '../types'
import type { LocatedCity } from '../urban/cache'
import { smooth } from '../urban/approach'
import { hash } from '../nature/field'

export function conditions(
  seconds: number,
  seed: number,
  manual: { night: boolean; rain: boolean; auto: boolean },
) {
  let darkness = Number(manual.night),
    mist = Number(manual.rain)
  if (manual.auto) {
    const sun = Math.cos((seconds * Math.PI) / 90)
    darkness = 1 - smooth(-0.46, 0.46, sun)
    mist = smooth(0.14, 0.92, Math.sin(seconds * 0.086 + hash(seed, 74) * Math.PI * 2))
  }
  return { seconds, darkness, mist, night: darkness > 0.5, rain: mist > 0.5 }
}
export function approachLevel(current: number, target: number, dt: number) {
  const delta = target - current
  if (Math.abs(delta) < 0.04) return target
  return current + Math.sign(delta) * Math.min(dt * 95, Math.abs(delta) * (1 - Math.exp(-dt * 22)))
}

export function localWeather(
  city: LocatedCity,
  time: { seconds: number; dt: number },
  controls: Parameters<typeof conditions>[2],
) {
  const anchor = city.anchor
  if (!anchor) return conditions(time.seconds, city.s.seed, controls)
  const { region, at } = anchor
  Object.assign(region, controls)
  return climate(seconds(region, time.dt), at, region)
}
export function climate(
  elapsed: number,
  at: XY,
  controls: Parameters<typeof conditions>[2] & SkyFrame,
) {
  const weather = conditions(elapsed, 0, controls)
  if (controls.auto || controls.voyage != null) {
    weather.darkness = 1 - smooth(-0.12, 0.12, sunlight(elapsed, at, controls))
    weather.night = weather.darkness > 0.5
  }
  if (controls.auto) {
    const front = Math.sin(elapsed * 0.086 + at[0] * 22 + at[1] * 14)
    weather.mist = smooth(0.14, 0.92, front)
    weather.rain = weather.mist > 0.5
  }
  return weather
}
