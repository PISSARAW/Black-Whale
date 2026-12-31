import type { Atlas, Patch, XY } from '../types'
import { field, noise, unit } from './field'
import { ranges } from './ridges'
import { landforms } from './landforms'
import { coast } from './coast'
import { drainage } from './drainage'
import { climate } from './climate'
import { texture } from './biomes'

export function landscape(
  width: number,
  patches: Patch[],
  { outer, centre = 30 }: { outer: boolean; centre?: number },
) {
  const height = Math.round(width * (outer ? 0.6 : 179 / 256))
  const f = landforms(ranges(field({ width, height }, patches, outer)))
  const c = coast(f)
  const rivers = drainage(f)
  const weather = climate(f, c, { rivers, outer, centre })
  const clouds = new Uint8Array(width * height)
  for (let i = 0; i < clouds.length; i++) {
    const x = (i % width) / width,
      y = Math.floor(i / width) / height
    const u = x * 8 + noise(x * 5, y * 4),
      v = y * 11 + noise(x * 3, y * 6) * 2
    const density = 0.53 * noise(u, v) + 0.27 * noise(u * 3, v * 4) + 0.2 * noise(u * 11, v * 15)
    clouds[i] = Math.round(155 * unit((density - 0.54) * 3.3) ** 2)
  }
  const runoff = Uint8Array.from(rivers.flow, (flow, i) =>
    f.mask[i] ? Math.round(255 * unit((flow - 24) / 185)) : 0,
  )
  return { ...texture({ f, c, rivers, weather }), clouds, elevation: f.elevation, runoff }
}
export type Tile = ReturnType<typeof landscape>
export function layers(atlas: Atlas, width = 768) {
  const box = atlas.inset
  const base: Patch[] = [],
    local: Patch[] = []
  function unpack([x, y]: XY): XY {
    // Remove round-trip noise before a shoreline exactly on a pixel centre
    // is classified. Both chapter frames must rasterize the same cells.
    const stable = (v: number) => Math.round(v * 1e12) / 1e12
    if (!box) return [stable(x), stable(y)]
    const { start, end } = box
    return [
      stable((x - start[0]) / (end[0] - start[0])),
      stable((y - start[1]) / (end[1] - start[1])),
    ]
  }
  for (const p of atlas.patches) {
    if (p.band === 'ocean' || p.id === 'he-120') base.push(p)
    else if (p.band === 'land' || p.band === 'isle') local.push({ ...p, ring: p.ring.map(unpack) })
  }
  return {
    box,
    local: landscape(width, local, { outer: false, centre: atlas.centre }),
    outer: box ? landscape(width, base, { outer: true, centre: atlas.centre }) : null,
  }
}
export type Layers = ReturnType<typeof layers>
