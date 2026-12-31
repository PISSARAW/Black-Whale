import { hash, mix, unit, type Field } from './field'
import { shore, type Coast } from './coast'
import type { Climate } from './climate'
import type { Drainage } from './drainage'
import { seabed, type RGB } from './water'

export const colors = {
  snow: [229, 233, 221],
  rock: [151, 145, 124],
  sand: [216, 190, 135],
  cliff: [149, 141, 123],
  desert: [198, 155, 91],
  steppe: [161, 151, 87],
  grass: [112, 143, 80],
  savanna: [174, 159, 80],
  forest: [48, 103, 71],
  marsh: [66, 125, 108],
  taiga: [62, 96, 81],
  rainforest: [32, 90, 68],
} as const
export function biome(z: number, heat: number, wet: number): keyof typeof colors {
  // A low heat index approximates freezing. Dry slopes can expose rock
  // below the permanent summit cap even when neighbouring slopes are white.
  if (z > 0.82 || heat < 0.12 || (heat < 0.25 && wet > 0.4)) return 'snow'
  if (z > 0.65 || (z > 0.48 && wet < 0.32)) return 'rock'
  return lowland(z, heat, wet)
}
function lowland(z: number, heat: number, wet: number): keyof typeof colors {
  if (z < 0.13 && wet > 0.76) return 'marsh'
  if (heat < 0.38) return wet < 0.34 ? 'steppe' : 'taiga'
  return vegetation(heat, wet)
}
function vegetation(heat: number, wet: number): keyof typeof colors {
  if (wet < 0.27) return 'desert'
  if (wet < 0.41) return 'steppe'
  if (wet < 0.55) return heat > 0.69 ? 'savanna' : 'grass'
  if (heat > 0.69) return 'rainforest'
  return 'forest'
}
type Surface = { f: Field; c: Coast; weather: Climate; rivers: Drainage }
function landColor(s: Surface, i: number) {
  const kind = s.c.kind[i]!
  if (kind === shore.beach) return colors.sand
  if (kind === shore.cliff) return colors.cliff
  const z = s.f.elevation[i]!,
    heat = s.weather.heat[i]!,
    wet = s.weather.moisture[i]!
  // Integrate a narrow band around climate boundaries instead of a hard
  // switch from desert to steppe or from bare rock to permanent snow.
  const centre = colors[biome(z, heat, wet)]
  const low = colors[biome(z - 0.025, heat + 0.022, wet - 0.036)]
  const high = colors[biome(z + 0.025, heat - 0.022, wet + 0.036)]
  if (low === high && high === centre) return centre
  return centre.map((value, k) => 0.5 * value + 0.25 * (low[k]! + high[k]!))
}
function light(f: Field, i: number) {
  const z = f.elevation,
    w = f.width
  const dx = z[i + (i % w < w - 1 ? 1 : 0)]! - z[i - (i % w ? 1 : 0)]!
  const dy = (z[i + w] ?? z[i]!) - (z[i - w] ?? z[i]!)
  const slope = dx + dy * 0.82
  return 0.56 + 0.85 * unit(0.53 + 2.7 * slope) + 0.16 * (hash(i % w, Math.floor(i / w)) - 0.5)
}
const channel: RGB = [49, 112, 121]
export function texture(s: Surface) {
  const { width, height, mask, elevation } = s.f
  const rgba = new Uint8ClampedArray(mask.length * 4)
  for (let i = 0; i < mask.length; i++) {
    const color = mask[i]
      ? landColor(s, i)
      : seabed(-elevation[i]!, i % width, Math.floor(i / width))
    const brightness = mask[i] ? light(s.f, i) : 1
    const river = mask[i] ? unit((s.rivers.flow[i]! - 95) / 360) * 0.67 : 0
    for (let k = 0; k < 3; k++) rgba[4 * i + k] = mix(color[k]! * brightness, channel[k]!, river)
    // Alpha is an internal water flag, never sent directly to the display.
    rgba[4 * i + 3] = mask[i] ? 0 : 255
  }
  return { width, height, rgba }
}
export type Texture = ReturnType<typeof texture>
