import { noise, unit, type Field } from './field'
function crest(x: number, y: number) {
  const v = 1 - Math.abs(2 * noise(x, y) - 1)
  return v * v * v
}
// Warp the fault lines before adding finer spurs so neighboring peaks share a spine.
export function ranges(f: Field) {
  for (let i = 0; i < f.mask.length; i++) {
    if (!f.mask[i]) continue
    const x = i % f.width,
      y = Math.floor(i / f.width)
    const u = x + 0.46 * y + 29 * noise(x / 39, y / 39)
    const v = y - 0.46 * x + 22 * noise(x / 53, y / 53)
    const belt = crest(u / 65, v / 124)
    const rough =
      0.52 * crest(u / 24, v / 46) + 0.31 * crest(u / 11, v / 15) + 0.17 * crest(x / 4, y / 5)
    const base = f.elevation[i]!
    f.elevation[i] = unit(
      0.09 + 0.26 * base + (0.4 + 0.6 * base) * belt * (0.33 + 0.63 * rough) + 0.11 * rough,
    )
  }
  return f
}
