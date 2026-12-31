import { furniture } from './streetscape'
import { hash } from '../../nature/field'
import { District } from '../york/city'
import { building } from './architecture'
import type { Profile } from './profiles'

function park(p: District, at: [number, number], c: Profile) {
  const [x, z] = at
  p.box([x, 0.11, z], [17, 0.18, 16], c.style === 'scrap' ? 0x79614b : 0x688454)
  if (c.style !== 'scrap') furniture(p, x + 2.6, z + 6.6)
  p.box([x, 0.22, z], [2, 0.06, 16], 0xb9a889)
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const u = x + side * (3 + hash(i, x) * 3),
        v = z + (i - 1) * 5
      const h = 3 + hash(i + z, u) * 4
      if (c.style === 'scrap') {
        p.add('box', [u, 1, v], {
          size: [3, 2, 4.6],
          color: i % 2 ? 0x864531 : 0x776b5a,
          rotation: [0, side * 0.18, 0.12],
        })
        p.add('pole', [u, 2.3, v], {
          size: [1.13, 3, 1.13],
          color: 0x594a44,
          rotation: [0, 0, 1.57],
        })
      } else {
        p.add('pole', [u, h / 2, v], { size: [0.17, h, 0.17], color: 0x584232 })
        p.add('leaf', [u, h, v], { size: [2.5, 3.1, 2.5], color: i % 2 ? 0x426444 : 0x739451 })
        p.add('leaf', [u + 0.9, h + 0.45, v - 0.8], {
          size: [1.9, 2.6, 1.9],
          color: c.style === 'garden' ? 0xe0a1a0 : 0x75914a,
        })
      }
    }
}
function lot(p: District, at: [number, number], c: Profile) {
  const [x, z] = at
  const seed = hash(x + c.id * 29, z)
  if (seed < c.parks) return park(p, at, c)
  const w = 10 + hash(x, z + c.id) * 5.8
  const density = 1 - 0.6 * Math.max(0, Math.min(1, (Math.hypot(x, z) - 100) / 96))
  const h = 3.15 * (1 + Math.floor(hash(z, c.id + x) ** 1.4 * c.floors * density))
  p.box([x, 0.03, z], [18, 0.14, 17], 0xada597)
  building(p, { x, z, w, h, seed: hash(x - c.id, z * 3) }, c)
  if (seed > 0.78) {
    p.add('pole', [x + 8.4, 2.3, z + 7.7], { size: [0.085, 4.6, 0.085], color: 0x454947 })
    p.add('round', [x + 8.4, 4.7, z + 7.7], { size: [0.33, 0.46, 0.33], color: 0xffdea3 })
  }
}
function pavement(c: Profile) {
  const paved = c.style === 'industrial' || c.style === 'civic'
  const color = paved ? 0x54595c : c.style === 'scrap' ? 0x836e58 : 0xb3a38b
  return { paved, color }
}
function streets(p: District, c: Profile) {
  const { paved, color } = pavement(c)
  // Keep the walkable centre and any shop interiors at their authored elevations.
  p.base(color, -0.19, 412)
  const limit = c.crossStreet ? 55 : c.clearX
  for (let i = -8; i <= 8; i++) {
    const x = i * 24
    for (const s of [-1, 1]) {
      const gap = Math.abs(x) > limit + 3 ? 0 : c.clearZ
      const z = s * (gap + 202) * 0.5
      p.box([x, 0.002, z], [5, 0.012, 202 - gap], color)
      if (paved) p.box([x, 0.013, z], [0.105, 0.008, 202 - gap], 0xc6ac71)
    }
    const z = i * 23
    for (const s of [-1, 1]) {
      const gap = Math.abs(z) > c.clearZ + 3 ? 0 : c.clearX
      const u = s * (gap + 202) * 0.5
      p.box([u, 0.012, z], [202 - gap, 0.016, 5.6], color)
      if (paved) p.box([u, 0.025, z], [202 - gap, 0.008, 0.13], 0xd0c8ac)
    }
  }
}
function harbour(p: District, c: Profile) {
  // Soufrabi faces open water to the south. Extend only the landward terraces.
  p.box([0, -1.1, -109], [223, 2, 124], 0xb4a38c)
  // Carry the model's back terrace down to the quayside beyond its original edge.
  for (let i = -9; i <= 9; i++) {
    const x = i * 7
    const front = -27 - 13 * hash(i, 76)
    const span = 52 + front
    p.box([x, -1.15, -52 + span / 2], [7.02, 2.4, span], 0x93806a)
    p.add('leaf', [x, 0.16, front], { size: [4, 2 + hash(i, 96) * 4, 4], color: 0x657858 })
  }
  for (let j = 0; j < 4; j++)
    for (let i = -4; i <= 4; i++) {
      const x = i * 23,
        z = -59 - j * 22
      if (Math.hypot(x, z) < 114) lot(p, [x, z], c)
    }
  for (let i = 0; i < 9; i++) {
    const x = -73 + i * 17,
      z = 35 + hash(i, c.id) * 48
    p.box([x, -0.44, z], [2.8, 0.93, 8], i % 2 ? c.accent : 0x883b32)
    p.box([x, 0.12, z], [2.46, 0.21, 7.5], 0xdfd5c1)
    p.box([x, 0.86, z - 1], [2, 1.5, 2.9], 0xf3eddf)
    p.box([x, 1.16, z - 1], [2.06, 0.53, 2.95], 0x435762)
    p.add('pole', [x, 3.14, z + 1], { size: [0.08, 6.1, 0.08], color: 0x56493a })
  }
}
function reserved(c: Profile, x: number, z: number) {
  if (Math.abs(x) < c.clearX + 9 && Math.abs(z) < c.clearZ + 9) return true
  // The regional street scenes close both ends with a transverse row of houses.
  return c.crossStreet && Math.abs(x) < 55 && Math.abs(z) > 42 && Math.abs(z) < 72
}
export function district(c: Profile) {
  const p = new District()
  if (c.style === 'harbour') harbour(p, c)
  else {
    streets(p, c)
    for (let i = -8; i < 8; i++)
      for (let j = -8; j < 8; j++) {
        const x = (i + 0.5) * 24,
          z = (j + 0.5) * 23
        if (reserved(c, x, z)) continue
        if (c.style === 'scrap' && Math.hypot(x, z) > 108) continue
        if (Math.hypot(x, z) > 183 + hash(i + c.id, j) * 35) continue
        lot(p, [x, z], c)
      }
  }
  p.skyline()
  p.build(p.root)
  return p
}
