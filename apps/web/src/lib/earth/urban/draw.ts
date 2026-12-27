import { side, x, y } from './site'
import { detail, type Building } from './buildings'
import type { City } from './city'
import type { Facility } from './facilities'
type Point = [number, number]
type Pen = CanvasRenderingContext2D
export const project = (a: number, b: number, z: number): Point => [
  (a - b) * 42,
  (a + b - 10) * 22 - z * 1.45,
]
type Box = { a: number; b: number; z: number; w: number; h: number }
function corners({ a, b, z, w, h }: Box) {
  return [
    project(a, b, z),
    project(a + w, b, z),
    project(a + w, b + h, z),
    project(a, b + h, z),
  ] as const
}
function path(c: Pen, points: readonly Point[], ink: string | [string, number]) {
  c.beginPath()
  for (const p of points) c.lineTo(...p)
  if (typeof ink === 'string') {
    c.fillStyle = ink
    c.fill()
  } else {
    c.strokeStyle = ink[0]
    c.lineWidth = ink[1]
    c.stroke()
  }
}
function solid(
  c: Pen,
  box: Box,
  paint: { height: number; lit: string; dark: string; roof: string },
) {
  const [, r, f, l] = corners(box)
  const top = corners({ ...box, z: box.z + paint.height })
  path(c, [l, f, top[2], top[3]], paint.lit)
  path(c, [r, f, top[2], top[1]], paint.dark)
  path(c, top, paint.roof)
}
function inset(b: Box, k: number) {
  return { ...b, a: b.a + k, b: b.b + k, w: b.w - 2 * k, h: b.h - 2 * k }
}
function house(c: Pen, t: Building, v: { city: City; level: number }) {
  const { style } = v.city
  const box = { a: t.x, b: t.y, z: t.base, w: t.w, h: t.h }
  const height = t.floors * style.scale * 2
  solid(c, box, { ...style, height })
  if (t.floors % 3 === 0) path(c, corners({ ...box, z: box.z + height }), '#142b3b40')
  if (v.level === 0) return
  if (v.level === 1 && !style.tier) return
  if (style.tier) solid(c, inset({ ...box, z: box.z + height }, 0.03), { ...style, height: 1.65 })
  if (v.level < 2) return
  c.setLineDash([1.3, 1])
  for (let z = box.z + 1; z < box.z + height - 1; z += 2.4) {
    const [, r, f, l] = corners({ ...box, z })
    path(c, [l, f, r], ['#182d41a6', 0.85])
  }
  c.setLineDash([])
}
const hues = { housing: '#617865', core: '#737d7a', works: '#86765e', quay: '#6c8481' }
export const flags = { airport: '✈', port: '⚓', station: 'S', industry: 'I' }
function facility(c: Pen, box: Box, f: Facility) {
  const pad = inset(box, 0.1)
  path(c, corners(pad), '#324952')
  const n = f === 'airport' ? 1 : 3
  for (let j = 0; j < n; j++) {
    const shed = {
      ...pad,
      a: pad.a + 0.05 + j * 0.24,
      w: f === 'airport' ? 0.13 : 0.19,
      h: f === 'port' ? 0.36 : 0.7,
    }
    solid(c, shed, {
      lit: '#cbac73',
      dark: '#774b35',
      roof: '#e8c682',
      height: f === 'airport' ? 1 : 5,
    })
  }
  if (f === 'airport')
    path(
      c,
      [project(box.a + 0.6, box.b + 0.14, box.z), project(box.a + 0.6, box.b + 0.86, box.z)],
      ['#efdeaf', 3],
    )
}
export function marker(city: City, i: number) {
  return project(x(i) + 0.5, y(i) + 0.5, city.s.relief[i]!)
}
function pin(c: Pen, p: Point, label: string) {
  const [a, b] = p
  path(c, [p, [a, b - 24]], ['#ffd279', 1.8])
  c.fillStyle = '#ffda89'
  c.beginPath()
  c.arc(a, b - 26, 10, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#11202a'
  c.font = 'bold 13px sans-serif'
  c.textAlign = 'center'
  c.fillText(label, a, b - 21.5)
}
function ground(c: Pen, city: City) {
  const point = (i: number) => project(x(i), y(i), Math.max(0, city.s.relief[i]!))
  for (let i = 0; i < side * (side - 1); i++) {
    if (x(i) === side - 1) continue
    const z = city.s.relief[i]!
    const color = z < 0 ? '#16536a' : 'hsl(146 23% ' + (20 + z) + '%)'
    const tile = [i, i + 1, i + 1 + side, i + side, i].map(point)
    path(c, tile, color)
    path(c, tile, [color, 1])
  }
  c.lineCap = 'round'
  for (const { a, b, main } of city.roads) {
    const line = [point(a), point(b)]
    path(c, line, ['#263840', main ? 6 : 4])
    path(c, line, [main ? '#d8b374' : '#96afa3', main ? 3 : 1.6])
  }
}
function garden(c: Pen, box: Box, seed: number) {
  for (let j = 0; j < 4; j++) {
    const a = box.a + 0.14 + j * 0.23
    const b = box.b + (seed > 0.5 ? 0.14 : 0.86)
    const [u, v] = project(a, b, box.z)
    path(
      c,
      [
        [u, v],
        [u, v - 4],
      ],
      ['#40372c', 1],
    )
    c.fillStyle = j % 2 ? '#37674a' : '#528359'
    c.beginPath()
    c.arc(u, v - 5, 3.8, 0, Math.PI * 2)
    c.fill()
  }
}
export function draw(c: Pen, city: City, zoom: number) {
  ground(c, city)
  const level = detail(zoom)
  const order = (i: number) => x(i) + y(i)
  for (const { block: b, facility: f, houses } of [...city.pads].sort(
    (a, b) => order(a.block.i) - order(b.block.i),
  )) {
    const box = { a: x(b.i), b: y(b.i), z: b.z, w: 1, h: 1 }
    const floor = Math.min(...b.corners.map((i) => city.s.relief[i]!))
    solid(c, inset({ ...box, z: floor }, 0.07), {
      lit: '#43544d',
      dark: '#293c39',
      roof: hues[b.district],
      height: b.z - floor,
    })
    if (f) facility(c, box, f)
    if (!f && b.district === 'housing') garden(c, box, city.s.random(b.i))
    for (const h of houses) house(c, h, { city, level })
  }
  for (const [i, f] of city.hubs) pin(c, marker(city, i), flags[f])
}
