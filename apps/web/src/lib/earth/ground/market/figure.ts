import type { outfit } from './outfit'
export function figure(o: ReturnType<typeof outfit>) {
  const pieces: {
    x: number
    y: number
    z: number
    w: number
    h: number
    d: number
    color: number
    limb: number
  }[] = []
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    limb = 0,
  ) {
    pieces.push({ x, y, z, w, h, d, color, limb })
  }
  box(0, 1.13, 0, 0.42, 0.66, 0.31, o.coat)
  box(0, 1.61, 0, 0.31, 0.34, 0.29, o.skin)
  box(0, 1.77, -0.025, 0.35, 0.13, 0.35, o.hair)
  box(0, 1.63, -0.14, 0.33, 0.23, 0.09, o.hair)
  if (o.hat) {
    box(0, 1.83, 0, 0.45, 0.05, 0.44, o.coat)
    box(0, 1.91, 0, 0.34, 0.13, 0.32, o.coat)
  }
  if (o.bag) {
    box(0, 1.13, -0.24, 0.35, 0.47, 0.19, 0x714832)
    for (const x of [-0.14, 0.14]) box(x, 1.26, 0, 0.044, 0.43, 0.33, 0x754533)
  }
  for (const i of [-1, 1]) {
    box(i * 0.07, 1.63, 0.15, 0.035, 0.038, 0.02, 0x30292b)
    box(i * 0.11, 0.45, 0, 0.18, 0.77, 0.21, 0x2a3643, i)
    box(i * 0.11, 0.07, 0.045, 0.19, 0.14, 0.3, 0x322827, i)
    box(i * 0.285, 1.16, 0, 0.135, 0.5, 0.18, o.coat, 2 * i)
    box(i * 0.285, 0.86, 0, 0.13, 0.14, 0.15, o.skin, 2 * i)
  }
  return pieces
}
