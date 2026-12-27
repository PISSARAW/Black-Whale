import { noise } from '../nature/field'
import { biome } from '../nature/biomes'
import type { Location } from './constraints'
// Simulated climatic hints affect colour only. They never rule out a site.
export function environment(p: Location, extent: number) {
  const u = (4 * p.east) / extent,
    v = (4 * p.north) / extent
  const moisture = noise(54 + u, 82 + v)
  const heat = 0.76 - 0.35 * Math.abs(p.north / extent)
  const elevation = noise(u + 82, v + 36) * 0.63
  return { moisture, heat, cover: biome(elevation, heat, moisture) }
}
