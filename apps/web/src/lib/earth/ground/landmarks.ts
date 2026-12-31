import type { City } from '../urban/city'
import { node, type Home, type Point } from './metres'
import { prism, type Solid } from './solids'
import { hash } from '../nature/field'

export function timber({ box, axis, door }: Home, height: number, solids: Solid[]) {
  const { x, z, w, d } = box
  for (let i = 0; i < 10; i++) {
    const inset = (i * w) / 20
    solids.push(
      prism(
        { x: x + inset - 0.7, z: z - 0.7, w: w + 1.4 - 2 * inset, d: d + 1.4 },
        [height + 0.35 + i * 0.42, 0.43],
        i % 2 ? '#694830' : '#745239',
      ),
    )
  }
  for (const u of [0.15, 0.85]) {
    const panel =
      axis === 'x'
        ? { x: door.x - 0.08, z: z + u * d - 1, w: 0.16, d: 2 }
        : { x: x + u * w - 1, z: door.z - 0.08, w: 2, d: 0.16 }
    solids.push(prism(panel, [1.1, 1.35], '#ffe19a'))
    solids.push(
      prism(
        {
          ...panel,
          x: panel.x + panel.w * 0.45,
          z: panel.z + panel.d * 0.45,
          w: axis === 'x' ? 0.2 : 0.12,
          d: axis === 'x' ? 0.12 : 0.2,
        },
        [1.1, 1.36],
        '#593c28',
      ),
    )
  }
}
function chapel(p: Point, result: Solid[]) {
  const x = 0,
    z = 0,
    solids: Solid[] = []
  solids.push(prism({ x: x + 10, z: z + 7, w: 20, d: 26 }, [0, 10], '#b8aa91'))
  for (let i = 0; i < 10; i++)
    solids.push(
      prism({ x: x + 9 + i, z: z + 6, w: 22 - i * 2, d: 28 }, [10 + i * 0.65, 0.66], '#553d38'),
    )
  solids.push(prism({ x: x + 17, z: z + 5, w: 6, d: 7 }, [0, 22], '#cec1a8'))
  for (let i = 0; i < 7; i++)
    solids.push(
      prism(
        { x: x + 16.5 + i * 0.5, z: z + 5 + i * 0.5, w: 7 - i, d: 7 - i },
        [22 + i, 1],
        '#4b4746',
      ),
    )
  solids.push(
    prism({ x: x + 19.8, z: z + 8, w: 0.4, d: 0.4 }, [29, 4], '#46332a'),
    prism({ x: x + 18.6, z: z + 8, w: 2.8, d: 0.4 }, [31.5, 0.4], '#46332a'),
    prism({ x: x + 18.5, z: z + 4.9, w: 3, d: 0.2 }, [0, 5], '#514035'),
  )
  for (let i = 0; i < 5; i++)
    solids.push(prism({ x: x + 9.9, z: z + 10 + i * 4, w: 20.2, d: 1.6 }, [3, 5], '#34505b'))
  for (const s of solids)
    result.push({
      ...s,
      x: p.x + 9 + s.x * 0.64,
      z: p.z + 14 + s.z * 0.64,
      w: s.w * 0.64,
      d: s.d * 0.64,
      base: s.base * 0.64,
      height: s.height * 0.64,
    })
}
function scrapyard(p: Point, solids: Solid[]) {
  const colors = ['#80452e', '#5a6062', '#a16e51', '#b3ac92', '#464541']
  for (let i = 0; i < 260; i++) {
    const a = hash(i, 8) * 24,
      b = hash(i, 19) * 24
    const h = Math.max(1, 13 - Math.hypot(a - 12, b - 12))
    solids.push(
      prism(
        { x: p.x + 6 + a, z: p.z + 6 + b, w: 1 + 3 * hash(i, 6), d: 1 + 3 * hash(i, 3) },
        [0, h * (0.45 + hash(i, 10))],
        colors[i % 5]!,
      ),
    )
  }
}
export function landmarks(city: City) {
  const solids: Solid[] = []
  if ([60, 61, 62].includes(city.s.seed))
    for (const [id, type] of city.hubs) {
      if (type === 'station') chapel(node(id), solids)
      if (type === 'industry') scrapyard(node(id), solids)
    }
  return solids
}

// Turn along the street on arrival. In Meteor City the forecourt faces
// the chapel, while the chapel itself stays behind the reading gate.
export function orient(city: City, v: Point & { yaw: number }, historic: boolean) {
  if ([60, 61, 62].includes(city.s.seed) && historic) {
    const kind = city.s.seed === 62 ? 'industry' : 'station'
    const station = city.pads.find((p) => p.facility === kind)!
    const p = node(station.block.i)
    v.x = p.x + 6
    v.z = p.z + 5
    v.yaw = Math.atan2(15, 17)
  } else if (city.s.maritime && city.s.seed !== 47) {
    v.x = 82
    v.z = 200
    v.yaw = -0.48
  } else if (city.s.seed !== 47) {
    v.yaw += Math.PI * 0.42
  }
}
