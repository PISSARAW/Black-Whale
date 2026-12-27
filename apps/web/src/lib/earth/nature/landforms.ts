import { mix, noise, unit, type Field } from './field'
export function landforms(f: Field) {
  for (let i = 0; i < f.mask.length; i++) {
    if (!f.mask[i]) continue
    const x = i % f.width,
      y = Math.floor(i / f.width),
      z = f.elevation[i]!
    const floor = 0.08 + 0.08 * noise(x / 62, y / 62)
    const upland = unit((z - 0.24) * 3.2)
    const plains = mix(floor, z, upland)
    const table = unit((noise(x / 44 + 81, y / 38) - 0.57) * 6)
    const valley = unit(1 - 11 * Math.abs(noise(x / 24 + 3, y / 51) - 0.5))
    const terrace = 0.32 + 0.14 * (z - 0.32)
    f.elevation[i] = unit(mix(plains, terrace, table * 0.86) * (1 - 0.59 * valley))
  }
  return f
}
