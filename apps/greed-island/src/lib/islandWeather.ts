const dayDuration = 12 * 60_000
const weatherDuration = 5 * 60_000

export function smooth(min: number, max: number, value: number) {
  const t = Math.max(0, Math.min(1, (value - min) / (max - min)))
  return t * t * (3 - 2 * t)
}

function windowBetween(phase: number, start: number, end: number) {
  return smooth(start, start + 0.045, phase) * (1 - smooth(end - 0.045, end, phase))
}

export function islandWeather(now: number) {
  const angle = ((now % dayDuration) / dayDuration - 0.25) * 2 * Math.PI
  const phase = (now % weatherDuration) / weatherDuration
  const sunHeight = Math.sin(angle)
  return {
    angle,
    daylight: smooth(-0.2, 0.27, sunHeight),
    twilight: 1 - smooth(0.01, 0.34, Math.abs(sunHeight)),
    overcast: 0.24 + 0.73 * windowBetween(phase, 0.16, 0.91),
    rain: windowBetween(phase, 0.27, 0.51),
    snow: windowBetween(phase, 0.61, 0.85),
  }
}

export type IslandWeather = ReturnType<typeof islandWeather>
