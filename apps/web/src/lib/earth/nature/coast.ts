import { noise, unit, type Field } from './field'
export const shore = { sea: 0, inland: 1, beach: 2, cliff: 3, shelf: 4 } as const
// Two chamfer sweeps propagate distance without connecting opposite row edges.
function sweep(f: Field, d: Float32Array, step: number) {
  const w = f.width
  for (let k = 0; k < d.length; k++) {
    const i = step === 1 ? k : d.length - 1 - k
    const j = i - step * w,
      x = i % w
    const left = x > 0,
      right = x < w - 1
    const back = step > 0 ? left : right
    if (back) relax(d, i, [i - step, 1])
    if (j < 0 || j >= d.length) continue
    relax(d, i, [j, 1])
    if (left) relax(d, i, [j - 1, Math.SQRT2])
    if (right) relax(d, i, [j + 1, Math.SQRT2])
  }
  function relax(values: Float32Array, i: number, [j, cost]: [number, number]) {
    values[i] = Math.min(values[i]!, f.mask[i] === f.mask[j] ? values[j]! + cost : cost / 2)
  }
}
export function coast(f: Field) {
  const distance = new Float32Array(f.mask.length).fill(1000)
  const kind = new Uint8Array(distance.length)
  sweep(f, distance, 1)
  sweep(f, distance, -1)
  for (let i = 0; i < distance.length; i++) {
    const d = distance[i]!
    if (!f.mask[i]) {
      kind[i] = d < 7 ? shore.shelf : shore.sea
      const rock = noise((i % f.width) / 33, Math.floor(i / f.width) / 33)
      f.elevation[i] = -unit(0.015 + d * (0.016 + 0.021 * rock))
      continue
    }
    const cliff = f.elevation[i]! > 0.32
    kind[i] = d > 1.55 ? shore.inland : cliff ? shore.cliff : shore.beach
    if (!cliff) f.elevation[i] = f.elevation[i]! * unit(d / 5)
  }
  return { distance, kind }
}
export type Coast = ReturnType<typeof coast>
