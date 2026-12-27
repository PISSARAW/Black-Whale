import { harbour } from './profiles'
import { timber } from './landmarks'
import { roof, avenues } from './detail'
import { node, type Box, type Home, type Point } from './metres'
import { layout } from './doors'
import type { City } from '../urban/city'
import type { traffic } from './traffic'
export type Solid = Box & { base: number; height: number; color: string }
export function prism(box: Box, span: [number, number], color: string): Solid {
  return { ...box, base: span[0], height: span[1], color }
}
function finishRoof(h: Home, city: City, solids: Solid[]) {
  const finish = city.s.village ? timber : roof
  const top = 3.74 + 3 * (h.floors - 1)
  finish(h, top, solids)
  if (city.s.village) return
  const { x, z, w, d } = h.box
  const choice = Math.floor(city.s.random(Math.floor(x * 401 + z)) * 3)
  const tiers = city.style.tier ? 3 : 1
  for (let i = 0; i < tiers; i++) {
    const scale = 0.8 - i * 0.2
    const rise = choice === 0 ? 1.1 : choice === 1 ? 0.42 : 0.72
    const width = w * scale,
      depth = d * (choice === 2 ? 0.44 : scale)
    const cap = { x: x + (w - width) / 2, z: z + (d - depth) / 2, w: width, d: depth }
    solids.push(prism(cap, [top + 0.35 + i * rise, rise], i % 2 ? city.style.lit : city.style.roof))
  }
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
  const palette = [style.lit, '#b1a597', '#889da5', '#d1c5ae', '#74899a']
  const stone = palette[Math.floor(box.x + box.z) % palette.length]!
  solids.push(prism(box, [3.74, height - 3.74], stone))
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
  for (let level = 0; level < h.floors - 1; level++) {
    const lit = (level + Math.floor(box.x)) % 4 === 0
    const glass = lit ? '#ffe19a' : '#35576a'
    for (let i = 1; i <= 3; i++) {
      const strip = { x: box.x + (box.w * i) / 4 - 0.5, z: box.z - 0.055, w: 1, d: box.d + 0.11 }
      solids.push(prism(strip, [4.7 + level * 3, 0.86], glass))
      const side = { x: box.x - 0.055, z: box.z + (box.d * i) / 4 - 0.5, w: box.w + 0.11, d: 1 }
      solids.push(prism(side, [4.7 + level * 3, 0.86], glass))
    }
  }
  finishRoof(h, city, solids)
  const across = h.axis === 'x'
  const balcony = {
    x: h.door.x - (across ? 0.6 : 1.65),
    z: h.door.z - (across ? 1.65 : 0.6),
    w: across ? 1.2 : 3.3,
    d: across ? 3.3 : 1.2,
  }
  solids.push(prism(balcony, [3.12, 0.15], h.floors > 5 ? '#ce8551' : '#24756c'))
  solids.push(
    prism(
      {
        ...balcony,
        x: balcony.x + 0.08,
        z: balcony.z + 0.08,
        w: balcony.w - 0.16,
        d: balcony.d - 0.16,
      },
      [3.04, 0.08],
      '#ffe19a',
    ),
  )
  const inset = { x: box.x + 0.3, z: box.z + 0.3, w: box.w - 0.6, d: box.d - 0.6 }
  solids.push(prism(inset, [0.54, 0.015], '#977357'))
  solids.push(
    prism(
      { x: box.x + box.w / 2 - 0.65, z: box.z + box.d / 2 - 0.65, w: 1.3, d: 1.3 },
      [3.58, 0.12],
      '#ffe19a',
    ),
  )
  return solids
}
export function district(city: City, homes: Home[]) {
  const forest = city.s.village
  const solids = homes.flatMap((h) => facade(h, city))
  for (const edge of city.roads) {
    const a = node(edge.a),
      b = node(edge.b)
    const w = b.x - a.x,
      d = b.z - a.z
    solids.push(
      prism(
        { x: a.x - 2.7, z: a.z - 2.7, w: w + 5.4, d: d + 5.4 },
        [-0.08, 0.1],
        forest ? '#ae9063' : '#39424a',
      ),
    )
    if (forest) continue
    for (let i = 0; i < 8; i++)
      solids.push(
        prism(
          { x: a.x + (w * i) / 8, z: a.z + (d * i) / 8, w: w ? 2 : 0.12, d: d ? 2 : 0.12 },
          [0.02, 0.01],
          '#e8c67c',
        ),
      )
  }
  avenues(city, solids)
  return ground(city, solids)
}
function ground(city: City, solids: Solid[]) {
  const forest = city.s.village
  const start = city.s.maritime ? 80 : 0
  solids.push(
    prism(
      { x: start, z: 0, w: 400 - start, d: 400 },
      [-1, 1],
      forest ? '#456738' : [60, 61, 62].includes(city.s.seed) ? '#857665' : '#738068',
    ),
  )
  if (start) harbour(solids, city.s.seed, start)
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
