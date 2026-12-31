import { bays, furniture } from '../neighborhood/streetscape'
import { hash } from '../../nature/field'
import type { District } from './city'

const stone = [0x887968, 0x9b8a78, 0x6a7981, 0x607786, 0x91746a, 0x7d837f]

// Keep rooftop machinery in the existing instanced batches and out of the street collision map.
export function roof(p: District, [x, h, z]: [number, number, number], width: number) {
  const style = hash(z + 71, x)
  const offset = (hash(x, z) - 0.5) * 7
  const concrete = style < 0.4 ? 0x8d8982 : 0x646869
  p.box([x, h + 0.12, z], [width + 0.25, 0.24, 14.5], 0x99978c)
  p.box([x, h + 0.27, z], [width - 0.65, 0.1, 13.6], concrete)
  if (style < 0.24) {
    for (const side of [-1, 1]) {
      p.box([x + side * 3, h + 0.55, z], [4.1, 0.46, 9.2], 0x374956)
      for (let j = -2; j <= 2; j++)
        p.box([x + side * 3, h + 0.8, z + j * 1.8], [4.1, 0.06, 0.09], 0x7d9196)
    }
    return
  }
  p.box([x + offset, h + 1.65, z + 3], [4.1, 2.7, 3.8], 0x88877e)
  p.box([x + offset, h + 3.09, z + 3], [4.4, 0.17, 4], 0xbbb9af)
  if (style > 0.7) {
    p.add('pole', [x - offset, h + 2.4, z - 2.8], { size: [1.65, 4.1, 1.65], color: 0x716050 })
    p.add('cone', [x - offset, h + 5.1, z - 2.8], { size: [1.86, 1.3, 0.08], color: 0x505b5e })
    return
  }
  p.box([x, h + 0.58, z - 1], [width * 0.65, 0.5, 0.63], 0xa2a9a7)
  for (const side of [-1, 1]) {
    const u = x + side * width * 0.28
    p.box([u, h + 0.88, z - 2.7], [2.4, 1.16, 3.1], 0xb9b8ad)
    p.add('pole', [u, h + 1.5, z - 2.7], { size: [0.83, 0.1, 0.83], color: 0x374149 })
  }
}

export function blocks(p: District) {
  p.mist = 315
  p.base(0x56595b, -0.06, 680)
  parks(p)
  perimeter(p)
  for (let i = -7; i <= 7; i++) {
    const z = i * 41
    for (const sign of [-1, 1]) p.box([sign * 170, 0.009, z + 20.5], [280, 0.018, 8], 0x535759)
    for (const sign of [-1, 1]) {
      for (let j = 0; j < 8; j++) {
        const x = sign * (22 + j * 38)
        if (!j && Math.abs(i) < 2) continue
        lot(p, x, z)
      }
    }
  }
  for (let j = -7; j <= 7; j++) {
    if (!j) continue
    const x = Math.sign(j) * (3 + 38 * Math.abs(j))
    p.box([x, 0.012, 0], [9, 0.024, 620], 0x484f55)
    p.box([x, 0.027, 0], [0.14, 0.005, 620], 0xb49b65)
  }
}

function parks(p: District) {
  for (const sign of [-1, 1]) {
    const x = sign * 22
    p.box([x, 0.06, -51], [24, 0.12, 21], 0x5d7349)
    for (let k = 0; k < 15; k++) {
      const u = x + (hash(k, x) - 0.5) * 20
      const v = -51 + (hash(x, k) - 0.5) * 17
      const h = 3 + hash(x, k + 50) * 5
      p.add('pole', [u, h / 2, v], { size: [0.19, h, 0.19], color: 0x554838 })
      p.add('leaf', [u, h, v], { size: [2.4, 3.2, 2.4], color: k % 2 ? 0x3b6445 : 0x647b41 })
      p.block([u, v], [0.24, 0.24])
    }
  }
}

function lot(p: District, x: number, z: number) {
  p.box([x, 0.04, z], [28, 0.08, 32], 0xaaa79e)
  for (const side of [-1, 1]) {
    const v = z + side * 7.7
    const density = 1 - 0.72 * Math.max(0, Math.min(1, (Math.hypot(x, v) - 120) / 210))
    const h = 9 + Math.floor(hash(x, v) ** 2 * 22 * density) * 3.15
    const width = 17 + hash(v, x) * 9
    const tint = stone[Math.floor(hash(x + 3, v) * stone.length)]!
    p.high([x, h / 2, v], [width, h, 14.4], tint)
    if (Math.abs(x) < 100 && Math.abs(v) < 120) {
      roof(p, [x, h, v], width)
      if (side * v < 0) bays(p, { x, z: v, h, w: width, seed: hash(x, v + 17) }, tint)
      if (Math.abs(x) > 50 && side > 0) furniture(p, x + 3, z + 15.52)
    }
  }
}

// Stagger the embankment between the last street and the atlas terrain.
// All four sides use the same metre grid as the traffic lanes.
function perimeter(p: District) {
  for (const sign of [-1, 1])
    for (const across of [true, false]) {
      const point = (u: number, y: number, v: number): [number, number, number] =>
        across ? [u, y, sign * v] : [sign * v, y, u]
      for (let i = -8; i <= 8; i++) {
        const u = i * 40
        const depth = 22 + hash(i, sign + (across ? 12 : 2)) * 27
        const w = depth / 2 + 318
        p.box(point(u, -1.07, w), across ? [40, 2.1, depth] : [depth, 2.1, 40], 0x68784a)
        p.box(point(u, 0.015, 321), across ? [40, 0.06, 4] : [4, 0.06, 40], 0xbaa98c)
        for (let j = 0; j < 6; j++) {
          const along = u - 16 + j * 6.4
          const border = 327 + hash(i + j, sign) * 9
          const height = 3 + hash(j, u) * 4
          p.add('pole', point(along, height / 2, border), {
            size: [0.18, height, 0.18],
            color: 0x544134,
          })
          p.add('leaf', point(along, height, border), {
            size: [3.3, 3.8, 3.1],
            color: j % 2 ? 0x446338 : 0x5c753f,
          })
        }
      }
    }
}
