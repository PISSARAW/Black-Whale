import * as T from 'three'
import { type SetPiece, hash, grove, tau, tiles, wood, iron, cream } from '../exam/kit'
import { ridge, water } from '../expedition/water'
const bronze = 0xac813c,
  stone = 0x5c635f
function pool(p: SetPiece, x: number, z: number) {
  p.add('pole', [x, 0.31, z], { size: [4.6, 0.47, 4.6], color: 0x41bdb7 })
  p.block([x, z], [4.8, 4.8])
  for (let i = 0; i < 30; i++) {
    const a = (i * tau) / 30
    p.add('round', [x + 4.44 * Math.sin(a), 0.28, z + 4.44 * Math.cos(a)], {
      size: [0.73, 0.36 + hash(x, i) * 0.6, 0.72],
      color: i % 2 ? stone : 0x858078,
    })
    p.add('round', [x + hash(x, i) * 4 - 2, 0.48 + hash(i, x) * 2.46, z + hash(z, i) * 5 - 2.5], {
      size: [0.068, 0.068, 0.068],
      color: 0xb3ffee,
    })
  }
  const light = new T.PointLight(0x54fbd3, 31, 9)
  light.position.set(x, 1.52, z)
  p.root.add(light)
}
export function ai(p: SetPiece) {
  p.base(0x46534a)
  p.mist = 85
  p.floor = (_, z) => Math.min(5, Math.max(0, (-z - 6) * 0.52))
  for (let j = 0; j < 90; j++) {
    const z = -6 - j * 0.5,
      h = p.floor(0, z)
    p.box([0, h / 2, z], [100, h + 0.03, 0.52], 0x46534a)
  }
  grove(p, (x, z) => Math.abs(x) < 20 && Math.abs(z) < 27, 580)
  pool(p, -8, 0)
  pool(p, 8, 0)
  pool(p, 0, 14)
  const cloud = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 2),
    new T.MeshBasicMaterial({
      color: 0x101324,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    }),
    180,
  )
  for (let j = 0; j < 180; j++) {
    const i = j % 9,
      a = (i * tau) / 9,
      h = hash(j, 8),
      r = 12 + h * 3
    const x = r * Math.sin(a) + Math.sin(j) * 1.3,
      z = 6 + Math.cos(a) * r,
      y = 1 + h * 7
    const matrix = new T.Matrix4().makeScale(1.05 + h, 1.69, 1.2 + h)
    cloud.setMatrixAt(j, matrix.setPosition(x, y, z))
  }
  p.root.add(cloud)
  for (const s of [-1, 1]) {
    for (let j = -2; j <= 2; j++) {
      const x = s * (16 + hash(s, j) * 3.1)
      p.add('leaf', [x, 1, j * 9], { size: [4, 6 + hash(j, s) * 11, 6], color: 0x374043 })
      p.block([x, j * 9], [4.1, 5.9])
    }
  }
}
function pillar(p: SetPiece, x: number, z: number) {
  p.add('pole', [x, 6, z], { size: [1.33, 12, 1.33], color: stone })
  for (const y of [0.5, 1.1, 10.6, 11.4])
    p.add('pole', [x, y, z], { size: [1.66, 0.35, 1.66], color: bronze })
  p.block([x, z], [1.75, 1.75])
  for (let j = 0; j < 9; j++) {
    const a = (j * tau) / 9
    p.add('pole', [x + Math.sin(a) * 1.27, 5.9, z + Math.cos(a) * 1.27], {
      size: [0.11, 9.3, 0.11],
      color: 0x8c9380,
    })
  }
}
function ring(p: SetPiece, r: number, j: number) {
  // Alternating openings make each successive gallery accessible on foot.
  for (let i = 0; i < 48; i++) {
    const a = (tau * i) / 48,
      x = r * Math.sin(a),
      z = r * Math.cos(a)
    if (Math.cos(a + j * Math.PI) < -0.94) continue
    p.add('box', [x, 2.1, z], {
      size: [r * 0.14, 4.2, 1.14],
      color: i % 2 ? 0x84806c : 0x696b5d,
      rotation: [0, a, 0],
    })
    p.add('box', [x, 4.28, z], { size: [r * 0.14, 0.25, 1.42], color: bronze, rotation: [0, a, 0] })
    p.add('leaf', [x, 4.62, z], {
      size: [1.32, hash(i, j) * 0.91, 0.73],
      color: 0x4c6a37,
      rotation: [0, a, 0],
    })
  }
}
export function brion(p: SetPiece) {
  tiles(p, [40, 40], 0x9a8f74)
  grove(p, (x, z) => Math.hypot(x, z) < 35)
  for (const [j, r] of [10, 17, 25].entries()) ring(p, r, j)
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16
    pillar(p, 29 * Math.sin(a), 29 * Math.cos(a))
    p.add('box', [29 * Math.sin(a + 0.196), 12, 29 * Math.cos(a + 0.196)], {
      size: [12.5, 1.33, 3],
      color: stone,
      rotation: [0, a + 0.196, 0],
    })
  }
  for (let i = 0; i < 32; i++) {
    const a = (i * tau) / 32
    p.add('leaf', [Math.cos(a) * 4, 0.65, Math.sin(a) * 4], {
      size: [0.33, 0.81, 0.26],
      color: 0x8db751,
      rotation: [0, a, 0.39],
    })
  }
  p.add('pole', [0, 0.69, 0], { size: [3.5, 1.38, 3.5], color: stone })
  p.add('pole', [0, 1.46, 0], { size: [3.66, 0.21, 3.66], color: bronze })
  p.add('round', [0, 4.92, 0], { size: [3.49, 3.49, 3.49], color: 0x243b3b })
  p.limit = (x, z) => {
    const r = Math.hypot(x, z)
    if (r > 34 || r < 4.4) return false
    return [10, 17, 25].every(
      (radius, j) => Math.abs(r - radius) > 1.03 || z * (j % 2 ? 1 : -1) > r * 0.964,
    )
  }
}
function geode(p: SetPiece, x: number, z: number) {
  const h = 1 + hash(x, z) * 3
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6
    p.add('leaf', [x + Math.cos(a) * 0.93, h * 0.45, z + Math.sin(a) * 0.93], {
      size: [0.39, h * 0.68, 0.48],
      color: i % 2 ? 0x53bec1 : 0x88e4e6,
      rotation: [0.42, -a, 0.14],
    })
  }
  p.add('leaf', [x, h * 0.76, z], { size: [0.62, h, 0.55], color: 0x358ea1 })
  p.block([x, z], [1.61, 1.61])
}
export function pap(p: SetPiece) {
  water(p, -0.36)
  p.mist = 139
  p.box([0, -1.1, 0], [9, 2.2, 77], 0x655a52)
  p.limit = (x, z) => Math.abs(x) < 4.25 && Math.abs(z) < 37
  for (const s of [-1, 1]) {
    for (let i = 0; i < 25; i++) {
      const z = i * 4 - 47
      p.add('round', [s * 16, 5, z], {
        size: [8, 12 + hash(i, s) * 9, 7],
        color: i % 2 ? 0x49434a : 0x343640,
        rotation: [0, i, 0],
      })
      p.add('leaf', [s * 10, 14, z], { size: [8, 6, 6], color: 0x4d464d, rotation: [0, i, 0] })
      if (i % 3 === 0) geode(p, s * 5.2, z)
    }
    for (let j = 0; j < 52; j++)
      p.add('cone', [s * (5 + hash(j, s) * 5), 12, hash(s, j) * 77 - 38], {
        size: [0.65, hash(j, 5) * 9 + 2, 0.65],
        color: 0x433d45,
        rotation: [Math.PI, 0, 0],
      })
  }
  caveEnd(p)
}
function caveEnd(p: SetPiece) {
  for (let i = 0; i < 15; i++)
    p.add('round', [0, 19, i * 5 - 27], { size: [10, 5.1, 5.6], color: 0x403842 })
  p.add('round', [0, 4, 43], { size: [17, 16, 6], color: 0x171724 })
  for (let j = -1; j <= 1; j++)
    for (const s of [-1, 1])
      p.add('round', [j * 2.7 + 0.3 * s, 3.4 + Math.cos(j * 3), 36.78], {
        size: [0.12, 0.14, 0.12],
        color: 0xfed672,
      })
  for (let j = -2; j <= 2; j++) {
    const l = new T.PointLight(0x4bceff, 85, 13)
    l.position.set(j % 2 ? -4 : 4, 2, j * 13)
    p.root.add(l)
  }
}
function cart(p: SetPiece, x: number, z: number) {
  p.add('box', [x, 1.09, z], { size: [3.3, 0.45, 4.3], color: wood, rotation: [0, 0, 0.19] })
  p.block([x, z], [2.44, 2.62])
  for (const s of [-1, 1]) {
    p.box([x + s * 1.52, 1.56 + s * 0.29, z], [0.14, 0.91, 4.29], 0x876044)
    for (const k of [-1, 1]) {
      const u = x + s * 1.72,
        v = z + k * 1.45
      p.add('pole', [u, 0.78, v], {
        size: [0.93, 0.19, 0.93],
        color: iron,
        rotation: [0, 0, tau / 4],
      })
      p.add('pole', [u + s * 0.12, 0.78, v], {
        size: [0.67, 0.11, 0.67],
        color: 0xb18a5e,
        rotation: [0, 0, tau / 4],
      })
    }
  }
  for (let j = 0; j < 3; j++)
    p.add('box', [x, 1.85, z + j * 1.14 - 1.08], {
      size: [2.32, 1, 1.05],
      color: 0x686943,
      rotation: [0, 0, 0.19],
    })
}
export function zobae(p: SetPiece) {
  p.base(0xbe905e)
  ridge(p, 95)
  p.mist = 150
  for (const s of [-1, 1]) {
    for (let i = 0; i < 34; i++) {
      const x = s * (15 + hash(i, s) * 30),
        z = hash(s, i) * 92 - 46
      p.add('leaf', [x, 1, z], {
        size: [9, 7 + hash(i, 6) * 17, 8],
        color: i % 2 ? 0x8d5543 : 0xa96a49,
        rotation: [0, i, 0],
      })
      p.block([x, z], [8.5, 8])
    }
    for (let i = 0; i < 95; i++) {
      const z = i - 47,
        x = s * 1.53 + Math.max(0, z * 0.34)
      p.add('box', [x, 0.02, z], {
        size: [0.21, 0.026, 1.2],
        color: 0x926443,
        rotation: [0, z > 0 ? 0.33 : 0, 0],
      })
    }
  }
  cart(p, 5, 4)
  cart(p, -6, -5)
  p.box([-3.5, 2.24, 2], [0.24, 4.48, 0.24], wood)
  for (const s of [-1, 1])
    p.add('box', [-3.5 + s * 0.43, 3.4 + s * 0.51, 2], {
      size: [2.53, 0.61, 0.14],
      color: s === 1 ? cream : 0x913e2e,
      rotation: [0, 0, s * 0.14],
    })
  p.block([-3.5, 2], [0.34, 0.34])
  for (let j = 0; j < 45; j++) {
    const x = hash(j, 8) * 17 - 8,
      z = hash(j, 6) * 53 - 26
    p.add('round', [x, 0, z], { size: [0.51, 0.35, 0.47], color: 0x9b7854 })
  }
}
