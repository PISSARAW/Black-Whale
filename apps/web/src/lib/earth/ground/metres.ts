import type { City } from '../urban/city'
import { x, y } from '../urban/site'
export const scale = 40
export type Point = { x: number; z: number }
export type Box = Point & { w: number; d: number }
export function node(i: number): Point {
  return { x: x(i) * scale, z: y(i) * scale }
}
export function local(city: City) {
  return city.pads.flatMap((p) =>
    p.houses.map((h) => {
      const { front, i } = p.block
      const a = node(front.a),
        b = node(front.b)
      const box = { x: h.x * scale, z: h.y * scale, w: h.w * scale, d: h.h * scale }
      const axis = a.x === b.x ? 'x' : 'z'
      const sign = a[axis] === node(i)[axis] ? 1 : -1
      const center = { x: box.x + box.w / 2, z: box.z + box.d / 2 }
      const door = {
        ...center,
        [axis]: box[axis] + (sign === 1 ? 0 : axis === 'x' ? box.w : box.d),
      }
      const approach = { ...door, [axis]: a[axis] + sign * 0.75 }
      return { box, door, axis, sign, approach, floors: h.floors, front } as const
    }),
  )
}
export type Home = ReturnType<typeof local>[number]
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)
