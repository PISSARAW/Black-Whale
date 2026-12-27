import { node, type Box, type Home, type Point } from './metres'
import { layout } from './doors'
import type { City } from '../urban/city'
import type { traffic } from './traffic'
export type Solid = Box & { base: number; height: number; color: string }
export function prism(box: Box, span: [number, number], color: string): Solid {
  return { ...box, base: span[0], height: span[1], color }
}
function facade(h: Home, city: City) {
  const { box, walls, stairs } = layout(h),
    style = city.style
  const solids = [
    prism(box, [0, 0.54], '#b3a68f'),
    ...walls.map((w) => prism(w, [0.54, 3.2], style.lit)),
  ]
  stairs.forEach((s, i) => solids.push(prism(s, [0, 0.18 * (i + 1)], '#cab997')))
  const height = 3.74 + 3 * (h.floors - 1)
  solids.push(prism(box, [3.74, height - 3.74], style.lit))
  for (let y = 4.5; y < height; y += 3) {
    solids.push(
      prism(
        { x: box.x - 0.03, z: box.z - 0.03, w: box.w + 0.06, d: box.d + 0.06 },
        [y, 1.35],
        style.dark,
      ),
    )
  }
  solids.push(
    prism(
      { x: box.x - 0.23, z: box.z - 0.23, w: box.w + 0.46, d: box.d + 0.46 },
      [height, 0.35],
      style.roof,
    ),
  )
  return solids
}
export function district(city: City, homes: Home[]) {
  const solids = homes.flatMap((h) => facade(h, city))
  for (const edge of city.roads) {
    const a = node(edge.a),
      b = node(edge.b)
    const w = b.x - a.x,
      d = b.z - a.z
    solids.push(
      prism({ x: a.x - 2.7, z: a.z - 2.7, w: w + 5.4, d: d + 5.4 }, [-0.08, 0.1], '#545f67'),
    )
    for (let i = 0; i < 8; i++)
      solids.push(
        prism(
          { x: a.x + (w * i) / 8, z: a.z + (d * i) / 8, w: w ? 2 : 0.12, d: d ? 2 : 0.12 },
          [0.02, 0.01],
          '#e8c67c',
        ),
      )
  }
  const start = city.s.maritime ? 80 : 0
  solids.push(prism({ x: start, z: 0, w: 400 - start, d: 400 }, [-1, 1], '#8a9482'))
  if (start) solids.push(prism({ x: -300, z: -200, w: 380, d: 800 }, [-2, 1.6], '#22637e'))
  return solids
}
function centered(p: Point, w: number, d: number) {
  return { x: p.x - w / 2, z: p.z - d / 2, w, d }
}
export function activity(t: ReturnType<ReturnType<typeof traffic>>) {
  const solids: Solid[] = []
  for (const p of t.walkers) {
    solids.push(
      prism(centered(p, 0.36, 0.25), [0, 0.74], '#303546'),
      prism(centered(p, 0.52, 0.33), [0.74, 0.72], p.color),
      prism(centered(p, 0.31, 0.31), [1.46, 0.32], '#af8666'),
    )
  }
  for (const v of t.vehicles) {
    const d = v.bus ? 5 : 3
    solids.push(
      prism(centered(v, 1.42, d), [0.1, 0.84], v.color),
      prism(centered(v, 1.34, d - 0.6), [0.94, v.bus ? 1.38 : 0.52], '#2d4453'),
    )
  }
  return solids
}
