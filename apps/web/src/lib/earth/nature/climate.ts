import { temperatureC, terrainMetres } from './thermal'
import { geographic } from '../geography'
import { unit, noise, type Field } from './field'
import type { Coast } from './coast'
import type { Drainage } from './drainage'
// Relative wetness and temperature, not observed climate or terrestrial degrees.
export function climate(
  f: Field,
  c: Coast,
  { rivers, outer = false, centre = 30 }: { rivers: Drainage; outer?: boolean; centre?: number },
) {
  const heat = new Float32Array(f.mask.length),
    moisture = new Float32Array(f.mask.length)
  for (let i = 0; i < f.mask.length; i++) {
    if (!f.mask[i]) continue
    const x = i % f.width,
      y = Math.floor(i / f.width)
    const latitude = Math.abs(
      geographic([(x + 0.5) / f.width, (y + 0.5) / f.height], outer, centre)[1],
    )
    const upstream = f.elevation[i - Math.min(x, 12)]!
    const rainShadow = unit(upstream - f.elevation[i]!)
    const river = unit(rivers.flow[i]! / 110)
    const celsius = temperatureC(latitude, terrainMetres(f.elevation[i]!))
    heat[i] = unit((celsius + 10) / 40 + 0.12 * (noise(x / 80, y / 72) - 0.5))
    moisture[i] = unit(
      noise(x / 74 + 71, y / 62) * 0.91 +
        0.2 * Math.exp(-c.distance[i]! / 10) +
        0.3 * river -
        0.42 * rainShadow,
    )
  }
  return { heat, moisture }
}
export type Climate = ReturnType<typeof climate>
