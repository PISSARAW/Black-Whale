import type { Box } from './geometry'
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
  function box({
    at: [x, y, z],
    size: [w, h, d],
    color,
    limb = 0,
  }: Omit<Box, 'solid'> & { limb?: number }) {
    pieces.push({ x, y, z, w, h, d, color, limb })
  }
  box({ at: [0, 1.13, 0], size: [0.42, 0.66, 0.31], color: o.coat })
  box({ at: [0, 1.61, 0], size: [0.31, 0.34, 0.29], color: o.skin })
  box({ at: [0, 1.77, -0.025], size: [0.35, 0.13, 0.35], color: o.hair })
  box({ at: [0, 1.63, -0.14], size: [0.33, 0.23, 0.09], color: o.hair })
  if (o.hat) {
    box({ at: [0, 1.83, 0], size: [0.45, 0.05, 0.44], color: o.coat })
    box({ at: [0, 1.91, 0], size: [0.34, 0.13, 0.32], color: o.coat })
  }
  if (o.bag) {
    box({ at: [0, 1.13, -0.24], size: [0.35, 0.47, 0.19], color: 0x714832 })
    for (const x of [-0.14, 0.14])
      box({ at: [x, 1.26, 0], size: [0.044, 0.43, 0.33], color: 0x754533 })
  }
  for (const i of [-1, 1]) {
    box({ at: [i * 0.07, 1.63, 0.15], size: [0.035, 0.038, 0.02], color: 0x30292b })
    box({ at: [i * 0.11, 0.45, 0], size: [0.18, 0.77, 0.21], color: 0x2a3643, limb: i })
    box({ at: [i * 0.11, 0.07, 0.045], size: [0.19, 0.14, 0.3], color: 0x322827, limb: i })
    box({ at: [i * 0.285, 1.16, 0], size: [0.135, 0.5, 0.18], color: o.coat, limb: 2 * i })
    box({ at: [i * 0.285, 0.86, 0], size: [0.13, 0.14, 0.15], color: o.skin, limb: 2 * i })
  }
  return pieces
}
