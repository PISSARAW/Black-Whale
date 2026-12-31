import { planting } from './planting'
import type { City } from '../urban/city'
import { node, type Home } from './metres'
import { prism, type Solid } from './solids'
import { hash } from '../nature/field'

export function roof(h: Home, height: number, solids: Solid[]) {
  const { x, z, w, d } = h.box
  const r = hash(Math.floor(x), Math.floor(z))
  const top = height + 0.35
  solids.push(
    prism(
      { x: x + w * 0.23, z: z + d * 0.23, w: w * 0.35, d: d * 0.3 },
      [top, 1 + r * 2],
      '#65747b',
    ),
  )
  if (h.floors > 10) {
    solids.push(
      prism({ x: x + w / 2, z: z + d / 2, w: 0.22, d: 0.22 }, [top, 6 + r * 8], '#485760'),
    )
    solids.push(
      prism({ x: x + w / 2, z: z + d / 2, w: 0.24, d: 0.24 }, [top + 6 + r * 8, 0.28], '#ffe19a'),
    )
  }
  for (const u of [0.22, 0.78]) {
    const across = h.axis === 'x'
    const panel = {
      x: across ? h.door.x - 0.06 : x + w * u - 0.8,
      z: across ? z + d * u - 0.8 : h.door.z - 0.06,
      w: across ? 0.12 : 1.6,
      d: across ? 1.6 : 0.12,
    }
    solids.push(prism(panel, [1.15, 1.48], '#264250'))
    solids.push(prism({ ...panel, w: panel.w + 0.04, d: panel.d + 0.04 }, [1.1, 0.09], '#e1d4b8'))
  }
}
export function avenues(city: City, solids: Solid[]) {
  for (const { a, b } of city.s.village ? [] : city.roads) {
    const p = node(a),
      q = node(b)
    const cross = p.x === q.x
    const box = (along: number, side: number, length: number) => ({
      x: p.x + (cross ? side : along),
      z: p.z + (cross ? along : side),
      w: cross ? 1.6 : length,
      d: cross ? length : 1.6,
    })
    for (const side of [-4.3, 2.7]) solids.push(prism(box(3, side, 34), [0, 0.13], '#b1aa9c'))
    for (let i = 0; i < 6; i++) {
      const strip = box(3.2, i * 0.82 - 2.25, 1.25)
      solids.push(
        prism(
          { ...strip, w: cross ? 0.38 : 1.25, d: cross ? 1.25 : 0.38 },
          [0.035, 0.012],
          '#e6e3d8',
        ),
      )
    }
    const post = box(9, -3.6, 0.12)
    solids.push(prism({ ...post, w: 0.12, d: 0.12 }, [0, 5.6], '#374955'))
    solids.push(prism(box(9, -3.6, 0.2), [5.5, 0.14], '#ffe19a'))
  }
  for (const { x, z } of planting(city)) {
    solids.push(prism({ x: x - 0.11, z: z - 0.11, w: 0.22, d: 0.22 }, [0, 3.8], '#654936'))
  }
}
