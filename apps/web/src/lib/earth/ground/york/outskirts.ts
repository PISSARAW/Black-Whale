import * as T from 'three'
import { hash, tiles, tree, wood, cream, iron, glass, tau } from '../exam/kit'
import { type District, ink, jade, claret, gilt, horizon } from './city'
function airship(p: District) {
  const hull = new T.Mesh(
    new T.SphereGeometry(1, 48, 32),
    new T.MeshLambertMaterial({ color: 0xeee9d9 }),
  )
  hull.position.set(1, 11, 39)
  hull.scale.set(23, 6, 6)
  p.root.add(hull)
  for (const x of [-14, -12, 12, 13]) {
    const r = 6 * Math.sqrt(1 - ((x - 1) / 23) ** 2)
    const stripe = new T.Mesh(
      new T.TorusGeometry(r, 0.33, 8, 48),
      new T.MeshLambertMaterial({ color: 0x275487 }),
    )
    stripe.position.set(x, 11, 39)
    stripe.rotation.y = Math.PI / 2
    p.root.add(stripe)
  }
  for (const i of [-1, 1])
    p.add('box', [-18, 11 + i * 4.3, 39], {
      size: [6, 6, 0.47],
      color: 0x265188,
      rotation: [0, 0, i * 0.45],
    })
  p.box([1, 4.53, 39], [13, 2.4, 3.8], cream)
  for (let i = -6; i <= 6; i++) p.box([1 + i * 0.92, 4.64, 37.05], [0.79, 0.79, 0.19], ink)
  p.add('pole', [32, 9, 65], { size: [2, 18, 2], color: cream })
  p.add('pole', [32, 18, 65], { size: [5, 4, 5], color: glass })
  p.add('pole', [32, 20, 65], { size: [5.3, 0.46, 5.3], color: iron })
  p.add('pole', [32, 23, 65], { size: [0.11, 7, 0.11], color: ink })
}
export function airport(p: District) {
  p.indoor = true
  p.limit = (x, z) => Math.abs(x) < 27 && Math.abs(z) < 12
  p.base(0x858d95, -0.2, 320)
  p.box([0, -0.1, 0], [56, 0.2, 25], 0xcfd4d8)
  p.box([0, 10, 0], [56, 0.45, 25], 0xe8e5de)
  p.box([0, 4.9, -12.5], [56, 10, 0.5], glass)
  for (let i = -7; i <= 7; i++) {
    const x = i * 4
    p.box([x, 4.92, 12.4], [0.16, 10, 0.24], iron)
    p.box([x, 9.65, 0], [0.4, 0.46, 25], cream)
    p.box([x, 0.01, 0], [0.025, 0.01, 25], 0x979fa7)
    p.box([x, -0.18, 26], [2, 0.04, 0.36], 0xffda73)
  }
  for (const y of [0.5, 6.8]) p.box([0, y, 12.4], [56, 0.18, 0.19], iron)
  for (const side of [-1, 1]) {
    p.box([side * 27.8, 5, 0], [0.5, 10, 25], glass)
    p.box([side * 3, 7.6, -0.4], [0.09, 4.5, 0.09], ink)
    for (const z of [-8, -3, 2, 7])
      for (let i = 0; i < 9; i++) {
        const x = side * (4 + i * 1.12)
        p.box([x, 0.49, z], [1, 0.15, 0.86], 0x31578a)
        p.add('box', [x, 0.91, z - 0.42], {
          size: [1, 0.91, 0.15],
          color: 0x31578a,
          rotation: [0.13, 0, 0],
        })
        p.box([x, 0.22, z], [0.14, 0.44, 0.55], iron)
        p.block([x, z], [0.65, 0.76])
      }
  }
  p.sign([0, 4.75, -0.5], '✈   LINGON     A3', { width: 7, bg: '#525645', fg: '#fff6cb' })
  airship(p)
}
function relief(x: number, z: number) {
  const d = Math.hypot(x, z - 3)
  return (
    0.16 * Math.sin(x * 0.71 + z * 0.37) +
    0.19 * Math.sin(z * 0.62) -
    4.5 * Math.exp(-((d / 9) ** 4)) +
    1.8 * Math.exp(-(((d - 13) / 2.3) ** 2))
  )
}
function mesa(p: District, i: number) {
  const a = i * 2.4,
    r = 54 + hash(i, 8) * 61,
    x = r * Math.sin(a),
    z = r * Math.cos(a),
    h = 6 + hash(i, 9) * 26,
    w = 7 + hash(i, 4) * 10
  for (let j = 0; j < 9; j++) {
    const width = w * (1.3 - j * 0.07 + 0.13 * hash(j, i))
    p.add('pole', [x + j * 0.25, (h * (j + 0.45)) / 9 - 1, z], {
      size: [width, h * 0.13, width * 0.81],
      color: [0xa75135, 0xc3784c, 0xb16243, 0xe29d62][j % 4]!,
      rotation: [0, a, 0],
    })
  }
}
export function desert(p: District) {
  p.floor = relief
  p.mist = 185
  p.limit = (x, z) => Math.hypot(x, z) < 43
  const g = new T.PlaneGeometry(300, 300, 300, 300).rotateX(-Math.PI / 2)
  const pos = g.getAttribute('position'),
    colors = []
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      h = relief(x, z)
    pos.setY(i, h)
    colors.push(
      ...new T.Color(0xe5a46a).multiplyScalar(0.92 + 0.12 * hash(i, 1) + h * 0.084).toArray(),
    )
  }
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  p.root.add(new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true })))
  for (let i = 0; i < 47; i++) mesa(p, i)
  for (let i = 0; i < 520; i++) {
    const a = i * 2.4,
      r = 10 + hash(i, 7) ** 2 * 39,
      x = Math.sin(a) * r,
      z = 3 + Math.cos(a) * r,
      w = 0.09 + hash(i, 2) ** 4 * 1.25
    if (Math.abs(x) < w + 1) continue
    p.add('round', [x, relief(x, z), z], {
      size: [w, w * 0.72, w * 0.8],
      color: i % 3 ? 0x9b5437 : 0xcc8050,
      rotation: [a, a, 0],
    })
    if (w > 0.68) p.block([x, z], [w, w * 0.8])
  }
}
function rose(p: District, x: number) {
  const y = 9.4,
    z = 14
  for (let k = -2; k <= 2; k++) {
    const u = x + k * 1.1
    for (let j = 0; j < 4; j++) {
      const v = 2.4 + j * 0.98
      p.box([u, v, z + 0.16], [1, 0.93, 0.12], (j + k) % 2 ? 0x465581 : 0x8097b6)
      p.add('box', [u, v, z], {
        size: [0.43, 0.43, 0.09],
        color: 0xcceaff,
        rotation: [0, 0, 0.785],
      })
    }
  }
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16,
      b = a + tau / 16
    p.beam(
      [x + 3 * Math.sin(a), y + 3 * Math.cos(a), z],
      [x + 3 * Math.sin(b), y + 3 * Math.cos(b), z],
      { radius: 0.26, color: ink },
    )
    p.beam([x, y, z], [x + 3 * Math.sin(a), y + 3 * Math.cos(a), z], { radius: 0.068, color: ink })
    p.add('leaf', [x + 1.86 * Math.sin(a + 0.196), y + 1.86 * Math.cos(a + 0.196), z + 0.16], {
      size: [0.49, 1.3, 0.09],
      color: [0x718fc1, 0x93dffa, 0xc7b5ee, 0x6081cf][i % 4]!,
      rotation: [0, 0, -a - 0.196],
    })
  }
  p.add('round', [x, y, z], { size: [0.85, 0.85, 0.15], color: cream })
  for (let i = -2; i <= 2; i++) p.box([x + i * 1.1, 4.2, z], [0.15, 5.4, 0.3], ink)
}
export function hideout(p: District) {
  p.indoor = true
  p.limit = (x, z) => Math.abs(x) < 12 && Math.abs(z) < 13
  tiles(p, [13, 14], 0x555460)
  p.box([0, 8, -14], [26, 16, 1], 0x373443)
  p.box([0, 1, 14.4], [26, 2, 1], 0x42404c)
  p.box([0, 15, 14.4], [26, 4.6, 1], 0x383745)
  for (const x of [-8, 0, 8]) rose(p, x)
  for (const x of [-12, -4, 4, 12]) p.box([x, 7, 14], [1.9, 14, 1.2], 0x363342)
  for (const s of [-1, 1]) {
    p.box([s * 12.7, 8, 0], [1, 16, 28], 0x353544)
    for (let j = -2; j <= 2; j++) {
      const z = j * 5.5,
        x = s * 8
      p.add('pole', [x, 6, z], { size: [0.69, 12, 0.69], color: 0x484657 })
      p.block([x, z], [0.9, 0.9])
      p.beam([x, 11, z], [s * 3, 15, z], { radius: 0.41, color: ink })
      p.box([x, 12, z], [2, 0.6, 2], 0x626071)
      p.box([s * 6, 1, z + 2], [2, 2, 2], wood)
      p.block([s * 6, z + 2], [1.3, 1.3])
      for (const k of [-1, 1])
        p.add('box', [s * 6, 1, z + 0.96], {
          size: [0.16, 2.64, 0.1],
          color: 0x483633,
          rotation: [0, 0, k * 0.78],
        })
    }
  }
  for (let i = 0; i < 150; i++) {
    const x = (i % 2 ? 1 : -1) * (2.6 + hash(i, 5) * 9),
      z = hash(i, 9) * 25 - 12,
      r = hash(i, 6) ** 3
    p.add('box', [x, r * 0.4, z], {
      size: [r * 1.53, r, r * 0.87],
      color: i % 3 ? 0x686574 : 0x393744,
      rotation: [i, i * 0.3, i],
    })
    if (r > 0.6) p.block([x, z], [r, r])
  }
  p.box([0, 15.7, 0], [26, 1, 30], ink)
  p.box([0, 0.6, 10], [4, 1.2, 2], 0x424151)
  p.block([0, 10], [2.3, 1.3])
  const light = new T.PointLight(0x9bcbff, 340, 26)
  light.position.set(0, 8, 10)
  p.root.add(light)
}
function wing(p: District, x: number, z: number) {
  const h = x === 0 ? 16 : 11,
    w = x === 0 ? 6 : 8
  p.box([x, h / 2, z], [w, h, 9], 0xc6bec1)
  p.block([x, z], [w / 2 + 0.24, 4.75])
  for (const y of [0.5, 5.6, h]) p.box([x, y, z], [w + 0.56, 0.54, 9.52], cream)
  for (let j = 0; j < 12; j++)
    p.box([x, h + 0.41 + j * 0.3, z], [w + 0.53 - j * 0.45, 0.32, 9.6 - j * 0.66], 0x364059)
  for (const s of [-1, 1]) p.box([x + s * (w / 2 - 0.26), h / 2, z - 4.5], [0.5, h, 0.5], cream)
  for (let j = 0; j < h / 5 - 0.3; j++) {
    const y = 2.7 + j * 5.1
    p.box([x, y, z - 4.57], [3.86, 3.8, 0.29], cream)
    p.box([x, y, z - 4.75], [3.32, 3.42, 0.18], j ? glass : 0xf7b863)
    for (let i = -1; i <= 1; i++) p.box([x + i * 0.81, y, z - 4.89], [0.11, 3.44, 0.15], ink)
    p.box([x, y + 0.6, z - 4.9], [3.33, 0.12, 0.17], ink)
  }
}
export function manor(p: District) {
  p.base(0x567b43)
  p.box([0, 0.02, -14], [8, 0.06, 58], 0xc6b69e)
  p.box([0, 5.5, 17], [44, 11, 12], 0xbeb9b5)
  p.box([0, 12.6, 17], [44, 3.2, 12], ink)
  p.block([0, 17], [22.4, 6.3])
  for (const x of [-18, -11, 0, 11, 18]) wing(p, x, Math.abs(x) === 11 ? 15 : 13)
  for (const s of [-1, 1]) {
    for (const x of [2.4, 4.2]) {
      p.add('pole', [s * x, 2.38, 4], { size: [0.32, 4.76, 0.32], color: cream })
      p.block([s * x, 4], [0.63, 0.63])
    }
    for (let i = 0; i < 17; i++) {
      tree(p, [s * (25 + hash(i, s) * 9), 0, i * 4 - 33], 10 + hash(s, i) * 9)
      tree(p, [s * i * 2.7, 0, 30], 14)
    }
    for (let j = 0; j < 6; j++) {
      const z = -24 + j * 5
      p.add('leaf', [s * 6, 1, z], { size: [1.5, 1.8, 1.52], color: 0x285636 })
      p.block([s * 6, z], [1.4, 1.4])
    }
  }
  p.box([0, 5, 6], [10, 0.72, 6], cream)
  p.box([0, 2.31, 7.99], [3.5, 4.62, 0.24], wood)
  for (let i = -6; i <= 6; i++) p.box([i * 0.74, 5.88, 3.1], [0.085, 1.42, 0.085], ink)
  p.box([0, 6.56, 3.1], [9.2, 0.15, 0.15], ink)
}
function contest(p: District) {
  p.box([0, 0.9, 7], [15, 0.17, 2.5], wood)
  p.box([0, 0.45, 5.78], [15, 0.9, 0.09], claret)
  p.block([0, 7], [7.8, 1.55])
  for (let i = -3; i <= 3; i++) {
    const x = i * 2
    p.box([x, 0.51, 8.85], [1, 0.99, 0.9], wood)
    p.block([x, 8.85], [0.76, 0.72])
    for (let k = 0; k <= 3; k++) {
      p.add('pole', [x + 0.61, 1 + k * 0.11, 7], { size: [0.32, 0.08, 0.32], color: cream })
      p.add('round', [x - 0.36, 1.21, 6.41 + k * 0.38], {
        size: [0.28, 0.22, 0.21],
        color: 0xd98b41,
      })
    }
    p.box([x, 0.89, 5.65], [0.63, 0.32, 0.09], cream)
  }
  for (const s of [-1, 1]) p.add('pole', [s * 7, 2.8, 9], { size: [0.1, 5.6, 0.1], color: iron })
  p.sign([0, 4.58, 9], 'DAYROAD  •  FOOD CONTEST', { width: 14, bg: '#923742', fg: '#fff1bb' })
}
export function park(p: District) {
  horizon(p)
  p.base(0x71924c)
  p.box([0, 0.01, 0], [12, 0.04, 98], 0xddc9a0)
  p.box([0, 0.02, 6], [94, 0.04, 16], 0xddc9a0)
  contest(p)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 12; j++) {
      const z = j * 7 - 38
      tree(p, [s * (10 + hash(j, s) * 6), 0, z], 7 + hash(s, j) * 6)
      tree(p, [s * (21 + hash(j, s) * 8), 0, z], 12)
    }
    for (const z of [-25, -12, -5, 20, 30]) {
      p.box([s * 5.5, 0.51, z], [0.85, 0.16, 3.2], wood)
      p.box([s * 5.88, 0.94, z], [0.15, 0.88, 3.2], wood)
      p.block([s * 5.5, z], [0.72, 1.85])
      for (const k of [-1, 1]) p.box([s * 5.5, 0.27, z + k], [0.64, 0.52, 0.15], ink)
    }
    for (const z of [1, 11]) {
      const x = s * 10
      p.box([x, 0.66, z], [4, 1.32, 2], jade)
      p.block([x, z], [2.3, 1.3])
      p.add('pole', [x, 2, z], { size: [0.1, 4, 0.1], color: wood })
      p.add('cone', [x, 3.63, z], { size: [3, 1.54, 3], color: s === 1 ? claret : gilt })
    }
  }
}
