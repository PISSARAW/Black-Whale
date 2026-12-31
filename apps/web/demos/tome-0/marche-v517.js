import { marketActing } from './marche-v517-marketActing.js'
import { marketStalls } from './marche-v517-marketStalls.js'
import { parkedAtNancha } from './route-v516.js'
import { stalls } from './convoi-v522.js'
import { SetBuilder, windowFrame } from '../../src/lib/scenery/kurta/scenery.ts'
import { tent, block, car, beast } from './district.ts'
import { mount } from './mounts.ts'
import { traveller } from './returnCast.ts'
import { castGroup } from './crowd.ts'
import { nanchaRetake } from './sequences.ts'
import { travel } from './duel-v51.js'
const { sin, cos, PI } = Math,
  cache = (globalThis.__nancha517 ??= new WeakMap())
const kPath = [
  [-2, -0.77, -1.7, 0],
  [0, -0.71, 0, 0],
  [2, -0.69, 1.49, -1.23],
  [7, -0.69, 1.49, -1.23],
  [9, -0.44, 2.1, 0],
  [14, -0.38, 7.4, 0.08],
  [18, -0.21, 10, 0],
  [26, -0.21, 10, 0.23],
  [30, 0.37, 12.9, 0.36],
  [35, 1.38, 17.1, 0.71],
  [39, 1.74, 18.3, 1.12],
  [43, 1.74, 18.3, 0.12],
  [49, 0.43, 23.1, -0.28],
  [54, 0.32, 27.7, 0.06],
  [58, 0.16, 30.77, 0.16],
  [59, 0.12, 31.11, -0.36],
  [64, 0.12, 31.11, -0.78],
  [67, 0.12, 31.11, 0.02],
  [72, 0.37, 35.6, 0.38],
  [77, 2.18, 38.38, 1.42],
  [88, 2.18, 38.38, 1.42],
  [90, 2.18, 38.38, 0.08],
  [95, 1.12, 42.84, 0.13],
  [98, 1.84, 44.7, 1.35],
  [101, 1.84, 44.7, -0.86],
  [105, 1.84, 44.7, -1.16],
  [107, 1.56, 45.46, -0.32],
  [113, 0.11, 50.48, 0],
  [118, 0.11, 51.57, 0],
  [127, 0.11, 51.57, 0],
  [132, 0.6, 55.55, 0.18],
  [135, 0.53, 58.31, -0.27],
  [137.4, 0.84, 59.58, -0.16],
  [139, 0.84, 59.58, -0.43],
  [142, 0.79, 59.58, -0.77],
  [144, 0.77, 59.85, 0],
  [146, 0.94, 61.25, 0],
  [149.6, 0.94, 63.94, -1.04],
  [150, 0.94, 63.94, -1.04],
]
const pPath = [
  [-2, -1.9, -1.83, 0],
  [0, -1.84, -0.13, 0],
  [2.5, -1.55, 1.48, 1.28],
  [7, -1.55, 1.48, 1.28],
  [9, -1.57, 2.18, 0],
  [14, -1.52, 6.69, 0.09],
  [19, -1.41, 10.64, 0.06],
  [26, -1.41, 10.64, 0.1],
  [32, -1, 15.28, -0.38],
  [38, -1.48, 18.75, -1.08],
  [42, -1.48, 18.75, 0.6],
  [49, -0.79, 23.11, 0],
  [55, -0.75, 28.16, 0.07],
  [59, -0.57, 31.05, 0.44],
  [67, -0.57, 31.05, 0.03],
  [72, -0.63, 35.22, 0.14],
  [78, 1.56, 39.56, 1.91],
  [89, 1.56, 39.56, 1.91],
  [91, 1.56, 39.56, -0.1],
  [97, 0.39, 43.89, 0.32],
  [101, 0.92, 44.65, 1.41],
  [105, 0.92, 44.65, 1.41],
  [107, 0.52, 45.64, -0.33],
  [113, -0.92, 50.21, 0],
  [117, -1, 51.57, 0],
  [120, -1, 51.29, 0],
  [128, -1, 51.29, 0],
  [134, -0.78, 56.15, 0],
  [138, -0.78, 57.31, 0.61],
  [140, -0.43, 58.61, 0.08],
  [144, -0.18, 61.47, 0],
  [148, -0.18, 63.98, 1.58],
  [150, -0.18, 63.98, 1.58],
]
const wood = 0x794731,
  cream = 0xffe6b6,
  blue = 0x244454,
  gold = 0xd6a356
function store(...[T, w, e, r]) {
  const b = new SetBuilder()
  for (const d of [-1, 1]) {
    b.block(0xcbb08f, d * 6.05, 8.48, 64, 9.5, 9.1, 10)
    b.block(blue, d * 6.1, 1.83, 58.91, 9.4, 3.54, 0.18)
    for (let i = 1; i <= 4; i++) {
      const x = d * (i * 2.39 - 0.2)
      windowFrame(b, x, 1.79, 58.76, 1.99, 3.15, true)
      for (const y of [6.24, 10.71]) {
        windowFrame(b, x, y, 58.83, 1.89, 2.86)
        for (let k = -1; k <= 1; k++) b.block(gold, x + k * 0.47, y, 58.64, 0.037, 2.85, 0.055)
        b.block(gold, x, y, 58.62, 1.91, 0.042, 0.044)
      }
      b.block(cream, x, 8.48, 58.86, 1.08, 0.97, 0.16)
      b.block(cream, d * (i * 2.39 + 1), 6.6, 58.73, 0.27, 13.2, 0.49)
    }
    b.block(cream, d * 1.35, 6.54, 58.78, 0.26, 13.18, 0.54)
    b.block(0xa32d22, d * 8.15, 8.8, 58.22, 1, 7.32, 0.19)
    for (let k = 0; k < 6; k++)
      b.block(cream, d * 8.15, 6.1 + k * 1.06, 58.08, 0.43, 0.43, 0.1, [0, 0, 0.785])
  }
  b.block(0xdac09b, 0, 8.09, 64, 2.8, 9.9, 10)
  for (const y of [6.24, 10.71]) windowFrame(b, 0, y, 58.83, 2.06, 2.86)
  for (const y of [3.58, 12.98]) b.block(cream, 0, y, 58.62, 22.17, 0.43, 1.11)
  b.block(blue, 0, 3.46, 57.83, 7, 0.21, 2.93)
  b.block(gold, 0, 3.4, 56.36, 7, 0.079, 0.12)
  b.block(blue, 0, 4.35, 58.1, 6.8, 1.32, 0.25)
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 192
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#213944'
  ctx.fillRect(0, 0, 1024, 192)
  ctx.strokeStyle = '#e7b963'
  ctx.lineWidth = 7
  ctx.strokeRect(8, 8, 1008, 176)
  ctx.font = 'bold 92px Georgia'
  ctx.textAlign = 'center'
  ctx.fillStyle = '#ffeab9'
  ctx.fillText('N A N C H A', 512, 109)
  ctx.font = '36px Georgia'
  ctx.fillText('D E P A R T M E N T   S T O R E', 512, 160)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  const sign = new T.Mesh(new T.PlaneGeometry(6.75, 1.29), new T.MeshBasicMaterial({ map }))
  sign.position.set(0, 4.35, 57.96)
  sign.rotation.y = PI
  w.add(sign)
  if (e.late) {
    const inner = new T.Group()
    nanchaRetake(inner, true)
    inner.getObjectByName('Bocal de pièces').visible = false
    for (const o of [...inner.children])
      if (o.userData.role) {
        const f = inside.find(([key]) => o.userData.role === key)
        if (!f || (r.retour === 'retour' && ['bretelles', 'fourrure', 'meneur'].includes(f[0]))) {
          o.removeFromParent()
          continue
        }
        o.position.set(f[1], o.position.y, f[2])
        o.rotation.y = f[3]
        delete o.userData.role
      }
    inner.position.z = 65.5
    inner.rotation.y = PI
    w.add(inner)
  } else b.block(0x524739, 0, 1.9, 65, 6, 3.8, 0.1)
  b.block(0x544d42, 0, 3.4, 59, 2.71, 0.56, 0.14)
  for (const d of [-1, 1]) {
    const pivot = new T.Group()
    pivot.position.set(d * 1.24, 0, 58.93)
    w.add(pivot)
    e.doors.push(pivot)
    const frame = new SetBuilder()
    for (const x of [0, 1.2]) frame.block(blue, -d * x, 1.53, 0, 0.064, 3.06, 0.07)
    for (const y of [0.08, 1.04, 3]) frame.block(gold, -d * 0.6, y, 0, 1.22, 0.094, 0.069)
    frame.post(gold, -d * 1.08, 1.19, -0.11, 0.04, 0.45)
    frame.mount(pivot, 'Poignée')
    const glass = new T.Mesh(
      new T.BoxGeometry(1.15, 2.92, 0.025),
      new T.MeshStandardMaterial({
        color: 0x79c4d2,
        transparent: true,
        opacity: 0.26,
        depthWrite: false,
      }),
    )
    glass.position.set(-d * 0.6, 1.5, 0)
    pivot.add(glass)
  }
  b.mount(w, 'Façade et seuil')
}
export function buildMarket(...[T, w, scene, sun, r]) {
  const t = r.backdrop ?? r.start / 24,
    z = travel(kPath, t)[1],
    e = { late: t >= 125, doors: [], extras: [], birds: [], boxes: [], indoor: t >= 144 }
  cache.set(r, e)
  if (e.indoor) {
    nanchaRetake(w)
    w.getObjectByName('Bocal de pièces').visible = false
    return
  }
  scene.background = new T.Color(0xcbe1df)
  scene.fog = new T.Fog(0xdacfb6, 15, 51)
  sun.intensity = 1.44
  sun.color.setHex(0xffedce)
  const b = new SetBuilder()
  b.block(0xc5a477, 0, -0.165, 14, 100, 0.32, 90)
  for (let i = 0; i < 960; i++)
    b.stone(
      i % 2 ? 0xb19069 : 0xd9bb90,
      b.rand() * 22 - 11,
      -0.003,
      b.rand() * 62 - 4,
      0.04 + b.rand() * 0.14,
      0.009,
      0.038,
    )
  for (let i = 0; i < 24; i++)
    b.stone(
      i % 2 ? 0x879a85 : 0x859796,
      38 * cos(i * 2.4),
      0,
      29 + (e.late && sin(i * 2.4) > 0.57 ? 81 : sin(i * 2.4) < -0.65 ? 76 : 54) * sin(i * 2.4),
      13,
      10 + b.rand() * 15,
      14,
      1,
    )
  function extra(...[i, x, Z, yaw, keys, kind = 'wait', group = 2]) {
    if (Math.abs(Z - z) > 25 && !keys) return
    const name = 'nancha-' + e.extras.length
    castGroup(w, group, [[i, x, Z, yaw]])
    const o = w.children.at(-1)
    o.userData.role = name
    e.extras.push({ name, x, Z, yaw, keys, kind, i })
  }
  if (t < 32) {
    for (const d of [-1, 1]) {
      const o = mount(w, true, ...stalls[d > 0 ? 1 : 0])
      e.birds.push(o)
      for (let j = 0; j < 7; j++) b.post(wood, d * 3.4, 0.74, -19 + j * 2, 0.082, 1.49)
      for (const y of [0.48, 1.14]) b.block(wood, d * 3.4, y, -13, 0.08, 0.12, 12)
      b.post(wood, d * 4.68, 2.14, -4, 0.11, 4.28)
      b.block(0x884735, 0, 4.49, -4 + d * 1.03, 10, 0.12, 2.44, [d * 0.34, 0, 0])
    }
    e.birds.push(mount(w, false, ...stalls[2]))
    extra(3, 2.52, -10.67, -1.7, null, 'wait', 1)
    e.truck = new T.Group()
    w.add(e.truck)
    car(e.truck, 0, 0, PI / 2, 0xa84c28, true)
  }
  for (const d of [-1, 1]) {
    if (z < 28) block(w, d * 3.04, 5, (-d * PI) / 2, d + 2)
    for (let i = 0; i < 5; i++)
      if (Math.abs(z - 16 - i * 9) < 29)
        block(w, d * 12, 16 + i * 9, (-d * PI) / 2, (i + (d > 0 ? 1 : 0)) % 5)
    for (const [i, Z] of [18, 24, 38.5, 49].entries()) {
      if (Math.abs(Z - z) > 28) continue
      const x = d * 5.26
      tent(w, x, Z, (-d * PI) / 2, i + (d > 0 ? 1 : 0))
      extra(
        i === 2 && d > 0 ? 1 : [0, 3, 4, 1][i],
        d * 4.64,
        Z,
        (-d * PI) / 2,
        null,
        i === 2 && d > 0 ? 'guide' : 'sell',
      )
      extra(i % 2 ? 11 : 6, d * 2.94, Z - 1.08, (d * PI) / 2)
      extra([10, 7, 9, 5][i], d * 2.89, Z + 1.05, (d * PI) / 2)
      extra([4, 3, 7, 10][i], d * 7.9, Z + 1.54, d * 2.7)
      if (i !== 2) extra(2, d * 7.86, Z - 0.48, -d * 0.1)
    }
    if (z < 42) {
      if (t === 48 && d > 0) {
        const support = new T.Group()
        support.position.set(6.86, 0, 29.52)
        support.rotation.y = -0.68
        w.add(support)
        e.neck = new T.Group()
        e.neck.position.set(0, 1.35, 0.56)
        support.add(e.neck)
        beast(w, 6.86, 29.52, -0.68, true, 1, e.neck)
      } else beast(w, d * 6.86, 29.52, -d * 0.68, d > 0, 1)
    }
    if (z > 25) car(w, d * 7.68, 54.76, -d * 0.55, d > 0 ? 0x8e4732 : blue)
    for (let j = 0; j < 6; j++) {
      const X = d * (3.25 + j * 1.34)
      b.beam(wood, [d * 2.9, 4.2, 21], [d * 11, 4.2, 21], 0.014)
      b.block([0x9d4837, cream, 0x417068][j % 3], X, 3.68, 21, 1.1, 0.99, 0.043, [0.06, 0, 0.03])
    }
  }
  if (z < 43) {
    marketActing({ extra, PI })

    const wagon = new SetBuilder()
    wagon.block(wood, 0, 0.54, -1.61, 1.13, 0.14, 1.66)
    for (const d of [-1, 1]) {
      wagon.block(wood, d * 0.39, 0.82, -0.79, 0.068, 0.07, 2.19, [-0.17, 0, 0])
      wagon.block(wood, d * 0.55, 0.76, -1.63, 0.092, 0.42, 1.7)
      wagon.post(0x392c22, d * 0.63, 0.42, -1.61, 0.42, 0.09, 0.42, [0, 0, PI / 2])
      wagon.post(gold, d * 0.69, 0.42, -1.61, 0.084, 0.09, 0.084, [0, 0, PI / 2])
      for (let j = 0; j < 3; j++)
        wagon.block(j % 2 ? 0xc57944 : 0xe9c27d, d * 0.24, 0.92, -1.09 - 0.51 * j, 0.43, 0.65, 0.46)
    }
    e.wagon = new T.Group()
    w.add(e.wagon)
    wagon.mount(e.wagon, 'Charrette')
  }
  if (z > 18) {
    extra(
      8,
      0,
      0,
      0,
      [
        [68, -10, 44, 1.57],
        [76, -4, 44, 1.57],
        [85, 3.84, 44, 1.57],
        [94, 10, 44, 1.57],
      ],
      'carry',
    )
    extra(5, 0, 0, 0, [
      [92, 7.23, 53, -1.57],
      [101, 3, 53, -1.57],
      [106, -4.32, 53, -1.57],
      [112, -10, 53, -1.57],
    ])

    store(T, w, e, r)
    extra(
      10,
      0,
      0,
      0,
      [
        [128, -0.57, 62, PI],
        [133, -0.57, 59.42, PI],
        [136, -1.1, 56.9, 4.38],
        [142, -6.27, 55.8, 4.7],
      ],
      'exit',
    )
    extra(6, -4.22, 57, 1.6)
    extra(9, -3.25, 57, -1.7)
    extra(8, 4, 55, -1.4)
  }
  b.mount(w, 'De la pension au parvis')
  for (let i = 0; i < 2; i++) {
    const o = traveller(w, i, 0, 0, 0)
    o.traverse((m) => {
      if (
        [
          'Bretelle du porte-documents',
          'Pochette de Pairo',
          'Rabat en cuir',
          'Attache',
          'Bandoulière de toile',
          'Besace de voyage',
        ].includes(m.name)
      )
        e.boxes.push([m, i, m.position.clone(), m.scale.clone()])
    })
  }
}
const inside = [
  ['meneur', 0.16, -2.95, 0],
  ['bretelles', -0.86, -2.68, 0.7],
  ['fourrure', 1.31, -3.1, -0.54],
  ['temoin', 1.62, 1.19, 1.54],
  ['accompagnatrice', 1.44, 2, 2.9],
  ['aide-lunettes', -1.61, -1.22, -1.57],
  ['aide-moustache', -1.58, 2.47, -1.48],
  ['aide-tablier', 0.77, 3.31, 3.12],
  ['aide-chale', -1.64, -3.83, -1.34],
]
export function market({
  T,
  world,
  record,
  u,
  K,
  P,
  role,
  save,
  v,
  pos,
  aim,
  limb,
  shift,
  sole,
  smooth: _smooth,
  t,
  s,
  beat,
  joint,
  hold,
  blink,
  face,
  reach,
  move,
  head,
  hand,
  chest,
  still,
}) {
  marketStalls({
    cache,
    record,
    K,
    P,
    inside,
    role,
    joint,
    v,
    world,
    T,
    still,
    sin,
    t,
    s,
    move,
    sole,
    shift,
    hold,
    limb,
    cos,
    PI,
    beat,
    u,
    parkedAtNancha,
    kPath,
    pPath,
    face,
    blink,
    save,
    reach,
    hand,
    pos,
    head,
    aim,
    chest,
  })
}
