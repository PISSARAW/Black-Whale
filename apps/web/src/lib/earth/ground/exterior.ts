import { features, harbour } from './profiles'
import { hash } from '../nature/field'
import type { GroundKind } from '../terrain'
import type { City } from '../urban/city'
import { prism, type Solid } from './solids'

export function openAir(kind: GroundKind) {
  return ['woods', 'deck', 'desert', 'marsh', 'tree', 'tower', 'palace'].includes(kind)
}
export function grove(city: City, kind: GroundKind) {
  const trees: { x: number; z: number; seed: number }[] = []
  if (!['woods', 'marsh', 'tree', 'palace'].includes(kind)) return trees
  for (let i = 0; i < 1800; i++) {
    const x = hash(i, city.s.seed) * 600 - 100,
      z = hash(i, city.s.seed + 87) * 600 - 100
    if (Math.abs(x - 200) < 6 || Math.hypot(x - 200, z - 230) < 35) continue
    if (kind === 'marsh' && Math.abs(x - 200) > 19) continue
    trees.push({ x, z, seed: hash(i, 77) })
  }
  return trees
}
function deck() {
  const items = [
    prism({ x: -1900, z: -1900, w: 4200, d: 4200 }, [-6, 1], '#236687'),
    prism({ x: 181, z: 103, w: 38, d: 194 }, [-5, 5], '#967759'),
  ]
  for (const x of [181, 218.8]) {
    items.push(prism({ x, z: 103, w: 0.2, d: 194 }, [0, 1.1], '#e1e3d8'))
    for (let z = 108; z < 294; z += 6) {
      items.push(prism({ x, z, w: 0.26, d: 0.26 }, [0, 1.55], '#566671'))
    }
  }
  for (const z of [103, 296.8]) items.push(prism({ x: 181, z, w: 38, d: 0.2 }, [0, 1.1], '#dae1e2'))
  for (let i = 0; i < 4; i++) {
    items.push(
      prism({ x: 184 + i, z: 121 + i * 3, w: 32 - 2 * i, d: 49 - 6 * i }, [i * 4, 4], '#efeee1'),
      prism(
        { x: 183.9 + i, z: 120.9 + i * 3, w: 32.2 - 2 * i, d: 49.2 - 6 * i },
        [i * 4 + 2, 1.4],
        '#315269',
      ),
    )
  }
  for (let z = 177; z < 295; z += 2)
    items.push(prism({ x: 182, z, w: 36, d: 0.045 }, [0.008, 0.01], '#624932'))
  return items
}
function monument(kind: GroundKind, items: Solid[]) {
  if (kind === 'tree') {
    items.push(prism({ x: 196, z: 227, w: 8, d: 8 }, [0, 122], '#6b4c32'))
    for (let i = 0; i < 52; i++) {
      const r = 5 + hash(i, 5) * 14
      items.push(
        prism(
          {
            x: 200 - r / 2 + hash(i, 10) * 48 - 24,
            z: 230 - r / 2 + hash(i, 14) * 48 - 24,
            w: r,
            d: r,
          },
          [90 + hash(i, 19) * 40, r * 0.65],
          '#396934',
        ),
      )
    }
  }
  if (kind === 'tower')
    for (let i = 0; i < 35; i++) {
      const w = 24 - i * 0.39
      items.push(
        prism({ x: 200 - w / 2, z: 230 - w / 2, w, d: w }, [i * 5, 5], '#abb8bf'),
        prism(
          { x: 199.8 - w / 2, z: 229.8 - w / 2, w: w + 0.4, d: w + 0.4 },
          [i * 5 + 2, 2],
          '#355971',
        ),
      )
    }
  if (kind === 'palace')
    for (let i = 0; i < 4; i++) {
      const w = 44 - i * 8
      items.push(
        prism({ x: 200 - w / 2, z: 230 + i * 2, w, d: 22 - i * 3 }, [i * 6, 6], '#eed8af'),
        prism(
          { x: 198 - w / 2, z: 228 + i * 2, w: w + 4, d: 26 - i * 3 },
          [i * 6 + 5, 1.1],
          '#276360',
        ),
      )
    }
}
export function outdoors(city: City, kind: GroundKind) {
  if (kind === 'deck') return deck()
  const sand = kind === 'desert',
    wet = kind === 'marsh'
  const items = [
    prism(
      { x: -400, z: -400, w: 1200, d: 1200 },
      [-1, 1],
      sand ? '#cb9d62' : wet ? '#356b65' : '#547647',
    ),
    prism({ x: 197, z: 0, w: 6, d: 400 }, [-0.08, 0.1], wet ? '#98795b' : '#c3a36a'),
  ]
  if (city.s.seed === 77) jetty(items)
  if (wet) railings(items)
  for (const { x, z, seed } of grove(city, kind))
    items.push(prism({ x, z, w: 0.45, d: 0.45 }, [0, 3 + seed * 3], '#675139'))
  if (sand) rocks(items, city.s.seed)
  if (!features(city.s.seed, items)) monument(kind, items)
  return items
}
function rocks(items: Solid[], seed: number) {
  for (let i = 0; i < 170; i++) {
    const x = hash(i, seed) * 400
    if (Math.abs(x - 200) > 12)
      items.push(prism({ x, z: hash(i, 39) * 400, w: 4, d: 6 }, [0, hash(i, 7) * 7], '#9c704b'))
  }
}
export function start(kind: GroundKind) {
  const onDeck = kind === 'deck'
  if (onDeck) return { x: 213, z: 222, yaw: Math.PI + 0.24, walked: 0 }
  const tall = kind === 'tree' || kind === 'tower'
  return { x: 200, z: tall ? 122 : 190, yaw: 0, walked: 0 }
}
export function groundLabel(kind: GroundKind, fr: boolean) {
  if (kind === 'deck') return fr ? 'Pont' : 'Deck'
  if (openAir(kind)) return fr ? 'Au sol' : 'Ground'
  return fr ? 'Rue' : 'Street'
}

function jetty(items: Solid[]) {
  items[0]!.x = 192
  items[0]!.w = 16
  items.push(prism({ x: -1900, z: -1900, w: 4200, d: 4200 }, [-2, 1.6], '#22637e'))
  harbour(items, 77, 192)
  for (const x of [192, 207.6]) items.push(prism({ x, z: 0, w: 0.4, d: 400 }, [0, 0.62], '#ae9b7a'))
  for (let i = 0; i < 60; i++) {
    const side = i % 2 === 0 ? 1 : -1
    items.push(
      prism(
        { x: 198 + side * (11 + hash(i, 5) * 4), z: 95 + hash(i, 4) * 153, w: 4, d: 6 },
        [-1, 1.1 + hash(i, 10) * 1.5],
        '#6b6d64',
      ),
    )
  }
}
function railings(items: Solid[]) {
  for (const x of [196.7, 203]) items.push(prism({ x, z: 0, w: 0.3, d: 400 }, [0, 0.8], '#604b38'))
}

export function indoor(id: number, key: string, v: { x: number; z: number }) {
  function withinRoom(width: number, start: number, end: number) {
    return Math.abs(v.x) < width && v.z > start && v.z < end
  }

  if ([60, 61, 62].includes(id) && !key) return v.x > 150 || withinRoom(5, -52, -36.73)
  if ([65, 77, 81, 152].includes(id)) return v.x > 150
  if ([106, 107].includes(id)) return withinRoom(33, -2, 18)
  if ([90, 130].includes(id)) return v.z > 3 && Math.abs(v.x) < 10
  if ([51, 52].includes(id)) return withinRoom(14, 3, 34)
  if ([23, 24, 32, 33, 153].includes(id)) return withinRoom(7.9, 2.5, 19.5)
  return enclosed(id, key)
}
function enclosed(id: number, key: string) {
  return (
    (id === 115 && !!key) ||
    [
      25, 31, 41, 42, 43, 48, 50, 55, 57, 59, 93, 100, 101, 104, 105, 112, 113, 116, 117, 131, 134,
      146, 147, 148, 149, 150, 154, 155, 157, 158, 159, 163, 166, 176, 177, 182, 183, 185,
    ].includes(id) ||
    ['audiovisuel', 'auditorium', 'repetition', 'eglise'].includes(key)
  )
}
