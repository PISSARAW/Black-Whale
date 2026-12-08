import * as T from 'three'

const params = new URLSearchParams(location.search)
const width = Number(params.get('width')) || 1280
const height = (width * 9) / 16
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width, height)
renderer.setClearColor(0xe4ae83)
const canvas = document.createElement('canvas')
canvas.width = width
canvas.height = height
canvas.style.display = 'block'
document.body.append(canvas)
const ctx = canvas.getContext('2d')
const camera = new T.PerspectiveCamera(42, 16 / 9, 0.06, 110)
const world = new T.Scene()
world.fog = new T.FogExp2(0xd78273, 0.023)
world.add(new T.HemisphereLight(0xffefd7, 0xababc9, 2.15))
const sun = new T.DirectionalLight(0xffe6ae, 2.4)
sun.position.set(-5, 12, 4)
world.add(sun)
const rim = new T.DirectionalLight(0xc3ebff, 1.65)
rim.position.set(6, 3, -9)
world.add(rim)

const ink = 0x152338
const cream = 0xf2e5c4
const rose = 0xdc4679
const violet = 0x6a53c0
const tangerine = 0xed742c
const teal = 0x1d877f
const gradient = new T.DataTexture(new Uint8Array([75, 141, 216, 255]), 4, 1, T.RedFormat)
gradient.minFilter = T.NearestFilter
gradient.magFilter = T.NearestFilter
gradient.needsUpdate = true
const palette = new Map()
const line = new T.LineBasicMaterial({ color: ink, transparent: true, opacity: 0.66 })
const boxGeometry = new T.BoxGeometry(1, 1, 1)
const boxEdges = new T.EdgesGeometry(boxGeometry)

function material(color) {
  if (!palette.has(color))
    palette.set(color, new T.MeshToonMaterial({ color, gradientMap: gradient }))
  return palette.get(color)
}

function mesh(parent, geo, color, x, y, z) {
  const shape = new T.Mesh(geo, material(color))
  shape.position.set(x, y, z)
  parent.add(shape)
  return shape
}

function group(parent, x = 0, y = 0, z = 0) {
  const item = new T.Group()
  item.position.set(x, y, z)
  parent.add(item)
  return item
}

function box(parent, color, x, y, z, w, h, d, outline = true) {
  const shape = mesh(parent, boxGeometry, color, x, y, z)
  shape.scale.set(w, h, d)
  if (outline) shape.add(new T.LineSegments(boxEdges, line))
  return shape
}

const cylinder = new T.CylinderGeometry(1, 1, 1, 12)
const unitBall = new T.SphereGeometry(1, 12, 8)
const unitDome = new T.SphereGeometry(1, 16, 10)
const v = (x, y, z) => new T.Vector3(x, y, z)
const up = v(0, 1, 0)

function stretch(piece, a, b) {
  const delta = b.clone().sub(a)
  piece.position.copy(a).lerp(b, 0.5)
  piece.scale.y = delta.length()
  if (piece.scale.y > 0) piece.quaternion.setFromUnitVectors(up, delta.normalize())
}

function bar(parent, color, a, b, radius) {
  const piece = mesh(parent, cylinder, color, 0, 0, 0)
  piece.scale.set(radius, 1, radius)
  stretch(piece, v(...a), v(...b))
  return piece
}

function ball(parent, color, x, y, z, sx, sy, sz, geo = unitBall) {
  const piece = mesh(parent, geo, color, x, y, z)
  piece.scale.set(sx, sy, sz)
  return piece
}

let randomSeed = 395
function rand() {
  randomSeed = (1664525 * randomSeed + 1013904223) >>> 0
  return randomSeed / 4294967296
}

for (const [x, w] of [
  [-13, 23],
  [17.2, 20.4],
]) {
  box(world, 0x4d6371, x, -0.29, 0, w, 0.58, 5)
  box(world, 0xc07767, x, -0.03, -2.35, w, 0.15, 0.7)
  box(world, 0xc07767, x, -0.03, 2.37, w, 0.15, 0.7)
  for (const z of [-0.69, 0.69]) {
    box(world, 0x273b4d, x, 0.035, z, w, 0.07, 0.1)
    box(world, 0xb4bdaf, x, 0.082, z, w, 0.035, 0.065)
  }
  for (let i = 0; i < w; i += 0.72) {
    box(world, 0x3f515d, x - w / 2 + i, 0.009, 0, 0.13, 0.038, 1.72, false)
  }
  for (const z of [-2.57, 2.57]) {
    for (let i = 0; i < w - 0.3; i += 1.45) {
      const railX = x - w / 2 + i
      box(world, 0x304459, railX, 0.53, z, 0.07, 1.03, 0.07, false)
    }
    box(world, 0x314254, x, 1.02, z, w, 0.085, 0.08)
  }
}

for (const x of [-10.2, -2.7, 8, 15.8]) {
  box(world, 0x5c5a6a, x, -5, 0, 1.7, 9.5, 1.8)
  for (const z of [-2.26, 2.26]) {
    bar(world, 0x33394d, [x, -5.8, z], [x - 3.2, -0.56, z], 0.13)
    bar(world, 0x33394d, [x, -5.8, z], [x + 3.2, -0.56, z], 0.13)
  }
}

const rubble = []
for (let i = 0; i < 96; i++) {
  const x = rand() * 43 - 21
  const y = -10.2 + rand() * 4
  const z = rand() * 17 - 8
  const lump = box(
    world,
    [0x634459, 0x4b526b, 0xa26469, 0x725469][i % 4],
    x,
    y,
    z,
    0.25 + 2.5 * rand(),
    0.24 + rand(),
    0.28 + 2.3 * rand(),
    i < 20,
  )
  lump.rotation.set(rand(), rand() * 4, rand() - 0.5)
  rubble.push({ lump, x, y })
}
for (let i = 0; i < 49; i++) {
  const x = rand() * 110 - 55
  const z = -13 - rand() * 30
  const h = 2 + rand() * 14
  const y = h / 2 - 8
  const w = 1.5 + rand() * 4.1
  const facade = group(world, x, y, z)
  box(facade, [0x6d627c, 0x775e71, 0x836576, 0x906879][i % 4], 0, 0, 0, w, h, 1.8, i % 4 === 0)
  if (i < 25) {
    box(facade, 0x4d526b, 0, h / 2 + 0.25, 0, w * 0.8, 0.5, 1.55)
    for (let row = -h / 2 + 1; row < h / 2 - 0.6; row += 1.27) {
      for (const column of [-w * 0.24, w * 0.24]) {
        box(
          facade,
          rand() < 0.33 ? 0xf2b27f : 0x4f536b,
          column,
          row,
          0.915,
          w * 0.2,
          0.32,
          0.028,
          false,
        )
      }
    }
  }
}

const wheel = group(world)
const rimMesh = mesh(wheel, new T.TorusGeometry(0.35, 0.07, 7, 20), 0x40525e, 0, 0, 0)
rimMesh.add(new T.LineSegments(new T.EdgesGeometry(rimMesh.geometry, 39), line))
for (let i = 0; i < 5; i++) {
  const a = i * Math.PI * 0.4
  bar(wheel, cream, [0, 0, 0], [Math.cos(a) * 0.33, Math.sin(a) * 0.33, 0], 0.035)
}

const tram = group(world)
box(tram, ink, 0, 0.31, 0, 6.05, 0.34, 1.94)
box(tram, teal, 0, 0.78, 0, 6.08, 0.64, 1.97)
box(tram, cream, 0, 1.025, 0, 6.13, 0.165, 2.02)
box(tram, 0x273d50, 0, 2.59, 0, 6.13, 0.26, 2.1)
box(tram, teal, 0, 2.77, 0, 5.9, 0.15, 1.98)
for (const x of [-2.96, -1.94, -0.85, 0.29, 1.39, 2.94]) {
  for (const z of [-0.95, 0.95]) box(tram, cream, x, 1.83, z, 0.13, 1.1, 0.12)
}
for (const x of [-2.46, -1.38, -0.28, 0.84, 1.88]) {
  box(tram, 0x9acaad, x, 1.79, -0.978, 0.88, 0.93, 0.045)
  box(tram, 0x7d9488, x, 1.14, 0.63, 0.17, 0.27, 0.58)
}
for (const z of [-0.64, 0.64]) {
  ball(tram, 0xffc674, 3.052, 0.87, z, 0.09, 0.15, 0.15)
  box(tram, 0xf8ddaa, 3.04, 2.41, z, 0.055, 0.15, 0.52)
  box(tram, 0xb4ceba, 2.98, 1.83, z, 0.07, 1.1, 0.12)
}
for (const x of [-2.18, 2.15]) {
  for (const z of [-0.74, 0.74]) {
    const bogie = mesh(tram, cylinder, 0x283342, x, 0.22, z)
    bogie.rotation.x = Math.PI / 2
    bogie.scale.set(0.33, 0.22, 0.33)
    const hub = ball(tram, 0x8c9794, x, 0.22, z + Math.sign(z) * 0.12, 0.16, 0.16, 0.06)
    hub.rotation.z = x
  }
}
box(tram, 0x283b53, 0, 2.9, 0, 1.15, 0.17, 0.68)
bar(tram, 0x343d52, [-0.58, 2.93, 0], [0.2, 3.54, 0], 0.052)
bar(tram, 0x343d52, [0.2, 3.54, 0], [1.01, 3.32, 0], 0.052)

const deck = group(world)
box(deck, 0xc67143, 0, 0, 0, 7.24, 0.17, 1.27)
for (let i = 0; i < 13; i++) {
  box(deck, i % 2 ? 0xc99565 : 0xa86a48, i * 0.55 - 3.3, 0.105, 0, 0.52, 0.045, 1.18, i % 3 === 0)
}
for (const z of [-0.65, 0.65]) {
  box(deck, 0xe7a454, 0, 0.05, z, 7.28, 0.17, 0.085)
}
const coupling = group(world, 7.27, 0.165, 0.95)
box(coupling, 0x2a4551, 0, 0.3, 0, 0.68, 0.59, 0.65)
box(coupling, 0xc08d58, 0, 0.64, 0, 0.25, 0.11, 0.76)
const latch = box(coupling, 0xffcc67, 0, 0.75, 0.38, 0.15, 0.36, 0.1)
const cable = bar(world, 0xd8c19b, [0, 0, 0], [1, 0, 0], 0.045)
const deckCable = bar(world, 0xf2c57d, [0, 0, 0], [1, 0, 0], 0.028)

function figure(parent, color, { kid = false, skin = 0xaf6959 } = {}) {
  const root = group(parent)
  ball(root, ink, 0, 0.97, 0, 0.209, 0.255, 0.132)
  ball(root, color, 0, 1.13, 0, 0.225, 0.306, 0.157)
  ball(root, kid ? skin : cream, 0, 1.284, 0.114, 0.09, 0.105, 0.039)
  if (!kid) {
    box(root, cream, 0, 0.96, 0, 0.4, 0.075, 0.29)
    box(root, color, 0, 1.3, 0.152, 0.08, 0.075, 0.028).rotation.z = Math.PI / 4
  }
  const head = group(root, 0, 1.58, 0)
  if (kid) {
    ball(head, skin, 0, 0.025, 0, 0.186, 0.21, 0.149, unitDome)
    ball(head, 0x352a3e, 0, 0.137, -0.028, 0.196, 0.139, 0.151)
    for (const x of [-0.066, 0.066]) ball(head, ink, x, 0.042, 0.132, 0.018, 0.019, 0.01)
    ball(head, 0x633f43, 0, -0.035, 0.147, 0.038, 0.011, 0.01)
  } else {
    ball(head, color, 0, 0.032, 0, 0.223, 0.221, 0.206, unitDome)
    ball(head, cream, 0, 0.015, 0.125, 0.181, 0.124, 0.102)
    ball(head, ink, 0, 0.066, 0.16, 0.19, 0.085, 0.083)
    ball(head, 0x68869e, -0.048, 0.105, 0.214, 0.102, 0.016, 0.018)
    ball(head, cream, 0, 0.181, 0.067, 0.048, 0.057, 0.12)
  }
  const arms = []
  const legs = []
  for (const side of [-1, 1]) {
    const upper = bar(root, color, [0, 0, 0], [0, 1, 0], 0.09)
    const forearm = bar(root, kid ? color : cream, [0, 0, 0], [0, 1, 0], 0.073)
    const hand = ball(root, kid ? skin : cream, 0, 0, 0, 0.076, 0.087, 0.066)
    arms.push({ side, upper, forearm, hand })
    const thigh = bar(root, kid ? 0x475c6b : color, [0, 0, 0], [0, 1, 0], 0.112)
    const shin = bar(root, kid ? 0x475c6b : cream, [0, 0, 0], [0, 1, 0], 0.085)
    const boot = ball(root, kid ? 0x453544 : ink, 0, 0, 0, 0.106, 0.084, 0.179)
    legs.push({ side, thigh, shin, boot })
  }
  return { root, head, arms, legs }
}

function pose(
  actor,
  x,
  y,
  z,
  { heading = 0, bend = 0, roll = 0, step = 0, stride = 0.27, left, right, head = 0 } = {},
) {
  actor.root.position.set(x, y, z)
  actor.root.rotation.set(bend, heading, roll, 'YXZ')
  actor.head.rotation.y = head
  for (const { side, upper, forearm, hand } of actor.arms) {
    const start = v(side * 0.22, 1.32, 0)
    const target = side < 0 ? left : right
    const end = target ? v(...target) : v(side * 0.29, 0.91, Math.sin(step) * side * stride)
    const elbow = start.clone().lerp(end, 0.54)
    elbow.x += side * 0.07
    elbow.y -= 0.063
    stretch(upper, start, elbow)
    stretch(forearm, elbow, end)
    hand.position.copy(end)
    hand.rotation.x = 0.35
  }
  for (const { side, thigh, shin, boot } of actor.legs) {
    const hip = v(side * 0.112, 0.88, 0)
    const foot = v(
      side * 0.13,
      0.075 + Math.max(0, Math.cos(step) * side) * stride * 0.55,
      Math.sin(step) * side * stride,
    )
    const knee = hip.clone().lerp(foot, 0.49)
    knee.z += 0.084
    stretch(thigh, hip, knee)
    stretch(shin, knee, foot)
    boot.position.copy(foot)
    boot.position.z += 0.045
  }
}

const pink = figure(tram, rose)
const child = figure(tram, 0xd9a94f, { kid: true })
child.root.scale.setScalar(0.65)
const purple = figure(world, violet)
const orange = figure(world, tangerine)
const blue = figure(world, 0x2f82bb)
const green = figure(world, 0x4f9a61)
const rescued = figure(world, 0xd9a94f, { kid: true })
rescued.root.scale.setScalar(0.65)
const rescuedPink = figure(world, rose)

const dust = []
const chipGeo = new T.DodecahedronGeometry(1, 0)
for (let i = 0; i < 40; i++) {
  const chip = mesh(world, chipGeo, i % 5 === 0 ? 0xeebe7c : 0x88717c, 0, 0, 0)
  chip.scale.setScalar(0.025 + 0.09 * rand())
  dust.push({
    chip,
    x: -7 + rand() * 24,
    y: -7 + rand() * 10,
    z: -6 + rand() * 11,
    speed: 0.31 + rand(),
  })
}

const rescueInsert = new T.Scene()
rescueInsert.background = new T.Color(0xe4af82)
rescueInsert.add(world.children[0].clone(), sun.clone(), rim.clone())
const insertCamera = new T.PerspectiveCamera(42, 16 / 9, 0.03, 30)
const insertLeft = group(rescueInsert)
const insertRight = group(rescueInsert)
function insertHand(parent, skin, sleeve, glove) {
  const forearm = bar(parent, sleeve, [-1.25, -0.37, 0], [-0.27, 0.0, 0], 0.155)
  forearm.scale.x *= 1.16
  const cuff = bar(
    parent,
    glove ? tangerine : 0xe7be68,
    [-0.42, -0.04, 0],
    [-0.24, 0.016, 0],
    0.164,
  )
  cuff.scale.z *= 0.9
  ball(parent, skin, -0.1, 0.046, 0.013, 0.195, 0.139, 0.075)
  const fingers = []
  for (let i = 0; i < 4; i++) {
    const y = -0.042 + i * 0.061
    const finger = ball(
      parent,
      skin,
      0.08 + 0.023 * (i % 3),
      y,
      0.019,
      0.194 - 0.026 * i,
      0.035,
      0.04,
    )
    fingers.push({ finger, y })
  }
  ball(parent, skin, 0.01, 0.168, 0.071, 0.135, 0.049, 0.049).rotation.z = 0.56
  return fingers
}
const gloveFingers = insertHand(insertLeft, cream, tangerine, true)
const childFingers = insertHand(insertRight, 0xc07d61, 0xd9a94f, false)
for (const [x, y, angle] of [
  [-1.6, -1.02, -0.22],
  [1.73, 1.0, -0.38],
]) {
  const edge = box(rescueInsert, 0x38435b, x, y, -0.62, 3.2, 0.63, 0.29)
  edge.rotation.z = angle
  for (let i = -2; i <= 2; i++) {
    ball(edge, 0x768287, i * 0.164, 0.29, 0.56, 0.015, 0.07, 0.06)
  }
}
function drawRescueInsert(t) {
  const reach = smooth(t, hands - 0.6, hands + 0.68)
  const clasp = smooth(t, hands + 0.53, hands + 0.9)
  const lift = smooth(t, hands + 1.11, hands + 2.26)
  insertLeft.position.set(lerp(-0.88, -0.12, reach) - lift * 0.19, -0.035 + 0.26 * lift, 0.03)
  insertLeft.rotation.z = lerp(0.23, -0.12, reach)
  insertRight.position.set(lerp(0.71, 0.117, reach) - lift * 0.19, 0.06 + 0.26 * lift, -0.025)
  insertRight.rotation.y = Math.PI
  insertRight.rotation.z = lerp(-0.29, 0.17, reach)
  insertRight.scale.setScalar(0.79)
  for (const { finger, y } of [...gloveFingers, ...childFingers]) {
    finger.position.y = y + clasp * (0.023 - y * 0.21)
    finger.rotation.y = clasp * 0.68
    finger.rotation.z = clasp * -0.32
  }
  insertCamera.position.set(0.05, 0.14 - lift * 0.21, 2.73 - reach * 0.38)
  insertCamera.lookAt(-lift * 0.12, 0.02 + lift * 0.19, 0)
  renderer.render(rescueInsert, insertCamera)
}

const clamp = (x) => Math.min(1, Math.max(0, x))
const smooth = (t, a, b) => {
  const p = clamp((t - a) / (b - a))
  return p * p * (3 - 2 * p)
}
const lerp = T.MathUtils.lerp
const marks = (params.get('marks') || '5.1,10.6,15,18,22.46,24.42,30,40.5').split(',').map(Number)
const [reveal, inside, cableShot, fall, pow1, pow2, hands, finale] = marks
const duration = Number(params.get('duration')) || 52
const lead = 0

function block(t) {
  const slip = smooth(t, 2.8, pow1)
  tram.position.set(lerp(-4.22, -3.2, slip), -0.04 - 0.1 * slip, 0)
  tram.rotation.z =
    -0.035 -
    0.105 * slip +
    (t >= pow1 ? 0.02 * Math.sin((t - pow1) * 14) * Math.exp(-(t - pow1) * 5) : 0)
  wheel.position.set(
    lerp(-9.8, -0.1, clamp(t / (reveal - 0.8))),
    0.39 - 6 * smooth(t, reveal - 1.5, reveal + 1),
    1.4,
  )
  wheel.rotation.z = t * -4.7
  wheel.visible = t < reveal + 3
  const grab = smooth(t, hands, hands + 1.8)
  const exit = smooth(t, hands + 3, finale + 1.5)
  const raise = smooth(t, fall + 1, pow2 + 0.15)
  deck.position.set(3.43, lerp(-2.95, 0.09, raise), 0.81)
  deck.rotation.z = lerp(0.93, 0.015, raise)
  deck.rotation.y = lerp(0.35, 0, raise)
  const anchor = smooth(t, pow1 - 0.05, pow1 + 0.16)
  latch.position.y = lerp(0.82, 0.69, anchor)
  latch.rotation.x = lerp(-0.88, 0, anchor)
  const shake = t < pow1 ? Math.sin(t * 15) * 0.018 : 0.007 * Math.sin(t * 11)
  const tramHook = tram.localToWorld(v(2.87, 0.51, 0.92))
  stretch(cable, tramHook, v(7.23, 0.86 + shake, 1.33))
  stretch(deckCable, v(7.4, 0.36, 0.38), deck.localToWorld(v(0.9, 0.06, -0.58)))

  const childReach = smooth(t, pow2 + 0.76, hands + 0.45)
  pose(child, lerp(2.23, 3.08, childReach), 0.51, 0.69, {
    heading: lerp(0.14, 1.43, childReach),
    bend: childReach * 0.21,
    stride: 0.12,
    right: [0.19, lerp(1.13, 1.37, childReach), lerp(0.28, 0.55, childReach)],
  })
  pose(pink, 1.53 + 0.51 * childReach, 0.51, 0.66, {
    heading: 1.52,
    stride: 0,
    left: [-0.14, 1.44 - childReach * 0.25, 0.37],
    right: [0.13, 1.0, 0.45],
    head: -0.27,
  })
  pink.root.scale.setScalar(
    0.98 - 0.145 * Math.sin(Math.PI * smooth(t, inside - 0.3, cableShot + 0.9)),
  )
  child.root.visible = exit < 0.06
  pink.root.visible = exit < 0.06

  pose(purple, 7.74 + 0.13 * anchor, 0.02, 1.28, {
    heading: -1.22,
    bend: -0.22 + 0.15 * anchor,
    stride: 0.1,
    step: 1.23,
    left: [-0.15, 0.98, 0.66],
    right: [0.16, lerp(0.98, 1.31, anchor), 0.59],
  })
  pose(blue, 8.53 - 0.3 * exit, 0.03, 1.77, {
    heading: -1.42,
    bend: -0.24 + exit * 0.15,
    stride: 0.07,
    step: 0.5,
    left: [-0.2, 1.11, 0.57],
    right: [0.25, 1.12, 0.59],
  })
  pose(green, 7.49 + 0.3 * exit, 0.03, -0.25, {
    heading: -1.38,
    bend: 0.35 - exit * 0.26,
    stride: 0.12,
    step: 1.64,
    left: [-0.16, 0.73, 0.46],
    right: [0.19, 0.86, 0.5],
  })

  const drop = smooth(t, fall + 0.16, fall + 1.37)
  const swing = smooth(t, fall + 2.05, pow2 + 1.05)
  const sprint = smooth(t, pow2 + 0.37, hands + 0.04)
  const crawl = smooth(t, hands - 0.9, hands + 0.05)
  const salute = smooth(t, finale + 0.1, finale + 0.85)
  const hang = drop * (1 - swing)
  const orangeX = lerp(4.45, 1.04, sprint) + 1.7 * exit
  pose(orange, orangeX, 0.2 - 1.25 * hang - crawl * 0.06, 0.86, {
    heading: -1.59,
    bend: 0.06 + crawl * 1.35 * (1 - exit) - hang * 0.4,
    roll: hang * -1.23 + salute * 0.18,
    step: (t - pow2) * 12.5,
    stride: 0.32 * (1 - grab) * (1 - hang),
    left: [-0.21, 0.95 + 0.57 * hang, 0.49],
    right: [0.2, lerp(1.21 - 0.4 * crawl, 1.69, salute), lerp(0.58, 0.22, salute)],
  })
  if (salute > 0) {
    orange.root.position.y -= 0.58 * salute
    orange.root.position.z += 0.57 * salute
    orange.root.rotation.z += salute * 0.35
  }

  rescued.root.visible = exit >= 0.06
  rescuedPink.root.visible = exit >= 0.06
  pose(rescued, lerp(0.58, 10.1, exit), 0.115, 0.86, {
    heading: 1.42,
    step: (t - hands) * 10.8,
    stride: 0.23 * (1 - smooth(t, finale, finale + 2)),
    left: [-0.13, 1.2, 0.41],
  })
  pose(rescuedPink, lerp(0.12, 9.43, exit), 0.115, 0.69, {
    heading: 1.48,
    step: (t - hands) * 10.8,
    stride: 0.27 * (1 - smooth(t, finale, finale + 2)),
    right: [0.25, 1.04, 0.46],
  })

  for (const { chip, x, y, z, speed } of dust) {
    chip.position.set(
      x - 0.15 * t * speed,
      y - ((t * speed) % 3),
      z + 0.12 * Math.sin(t * speed + x),
    )
    chip.rotation.set(t * speed, x, t * 0.2 + z)
  }
  for (const { lump, x, y } of rubble) {
    lump.position.x = x - t * 0.33
    lump.position.y = y + 0.3 * Math.sin(t * 0.77 + x)
    if (lump.position.x < -26) lump.position.x += 47
  }
}

function view(t, start, end, position, nextPosition, target, nextTarget, fov) {
  const p = smooth(t, start, end)
  camera.position.copy(v(...position).lerp(v(...nextPosition), p))
  camera.lookAt(v(...target).lerp(v(...nextTarget), p))
  camera.fov = fov
  camera.updateProjectionMatrix()
}

function cameraAt(t) {
  const openingEnd = reveal + 2.7
  if (t < openingEnd) {
    const roll = clamp(t / (reveal - 0.8))
    const climb = smooth(t, reveal - 2.4, openingEnd)
    camera.position.set(
      lerp(-10.6 + 9.4 * roll, -5.7, climb),
      lerp(0.46, 8.4, climb),
      lerp(2.65, 14.5, climb),
    )
    camera.lookAt(lerp(-8.7 + 8.3 * roll, 1.7, climb), lerp(0.49, -0.18, climb), 0.8)
    camera.fov = lerp(51, 43, climb)
    camera.updateProjectionMatrix()
  } else if (t < inside + 0.2) {
    view(
      t,
      openingEnd,
      inside,
      [-6.35, 2.55, 4.2],
      [-1.6, 1.82, 3.05],
      [-1.62, 1.48, 0.53],
      [-0.92, 1.33, 0.65],
      43,
    )
  } else if (t < cableShot + 0.08) {
    view(
      t,
      inside,
      cableShot,
      [-0.24, 1.43, 2.77],
      [-0.47, 1.25, 2.34],
      [-1.28, 1.39, 0.55],
      [-0.96, 1.18, 0.64],
      49,
    )
  } else if (t < fall) {
    view(
      t,
      cableShot,
      fall,
      [4.1, 0.43, 2.72],
      [6.24, 0.86, 3.0],
      [7.46, 1.01, 0.95],
      [7.46, 1.07, 0.89],
      51,
    )
  } else if (t < pow1 - 0.68) {
    view(
      t,
      fall,
      pow1 - 0.68,
      [5.02, 1.26, 4.62],
      [3.15, -2.72, 4.47],
      [4.57, 0.7, 0.86],
      [4.38, -0.72, 0.54],
      49,
    )
    camera.rotateZ(-0.49 * Math.sin(Math.PI * smooth(t, fall, pow1 - 0.68)))
  } else if (t < pow1 + 0.48) {
    view(
      t,
      pow1 - 0.68,
      pow1 + 0.48,
      [6.53, 0.57, 2.42],
      [6.79, 0.64, 2.13],
      [7.24, 0.72, 1.12],
      [7.24, 0.72, 1.12],
      33,
    )
  } else if (t < hands - 1.5) {
    view(
      t,
      pow1 + 0.48,
      hands - 1.5,
      [3.18, 2.42, 10.2],
      [1.29, 1.14, 6.67],
      [2.4, 0.01, 0.63],
      [1.55, 0.65, 0.75],
      53,
    )
  } else if (t < hands + 2.55) {
    view(
      t,
      hands - 1.5,
      hands + 1.2,
      [0.08, -2.25, 2.33],
      [0.78, -1.71, 2.55],
      [0.56, 1.18, 0.74],
      [0.55, 0.91, 0.75],
      48,
    )
  } else if (t < finale) {
    view(
      t,
      hands + 2.55,
      finale,
      [1.59, 0.63, 4.35],
      [6.07, 2.7, 5.75],
      [2.65, 0.85, 0.8],
      [7.08, 0.84, 0.82],
      49,
    )
  } else if (t < finale + 4.8) {
    view(
      t,
      finale,
      finale + 4.8,
      [3.65, 0.17, 4.76],
      [3.55, -0.29, 3.36],
      [2.83, 0.98, 1.17],
      [2.75, 0.82, 1.38],
      36,
    )
  } else {
    view(
      t,
      finale + 4.8,
      duration,
      [-5.7, 8.4, 14.5],
      [-2.75, 10.4, 17.9],
      [1.7, -0.18, 0.8],
      [2.06, 0.71, 0.8],
      43,
    )
  }
}

const shade = ctx.createRadialGradient(
  width * 0.51,
  height * 0.48,
  width * 0.27,
  width * 0.51,
  height * 0.48,
  width * 0.61,
)
shade.addColorStop(0, '#14243a00')
shade.addColorStop(1, '#101e3c8c')
const grain = document.createElement('canvas')
grain.width = 320
grain.height = 180
const noise = grain.getContext('2d')
const noisePixels = noise.createImageData(320, 180)
for (let i = 0; i < noisePixels.data.length; i += 4) {
  const value = rand() < 0.52 ? 33 : 244
  noisePixels.data.set([value, value, value, 9 + Math.round(21 * rand())], i)
}
noise.putImageData(noisePixels, 0, 0)

function lettering(t) {
  const titleStart = Math.max(finale + 2.2, duration - 5)
  if (t < titleStart) return
  const arrival = smooth(t, titleStart, titleStart + 0.34)
  ctx.save()
  ctx.translate(width * 0.52, height * 0.32)
  const size = (width / 1280) * (0.9 + arrival * 0.1)
  ctx.scale(size, size)
  ctx.transform(1, -0.06, -0.16, 1, 0, 0)
  ctx.globalAlpha = arrival
  const banner = new Path2D('M -372 -62 L 334 -82 L 374 39 L -346 60 Z')
  ctx.fillStyle = '#152739'
  ctx.strokeStyle = '#fff0bd'
  ctx.lineWidth = 3
  ctx.fill(banner)
  ctx.stroke(banner)
  ctx.font = '83px Impact, Arial Black, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.strokeStyle = '#172437'
  ctx.lineJoin = 'round'
  ctx.lineWidth = 11
  ctx.strokeText('POWER CLEANERS', 0, 2, 655)
  const titleFill = ctx.createLinearGradient(0, -50, 0, 56)
  titleFill.addColorStop(0, '#fff3ba')
  titleFill.addColorStop(0.62, '#ffd07a')
  titleFill.addColorStop(1, '#ee743a')
  ctx.fillStyle = titleFill
  ctx.fillText('POWER CLEANERS', 0, 2, 655)
  ctx.restore()
}

function drawCartoon(t) {
  block(t)
  if (t >= hands - 0.6 && t < hands + 2.24) {
    drawRescueInsert(t)
  } else {
    cameraAt(t)
    renderer.render(world, camera)
  }
}

const discovery = params.has('discovery')
  ? (await import('./discovery.mjs')).prepareDiscovery(renderer, hands)
  : null

function frame(time) {
  const t = Math.max(0, time - lead)
  if (discovery) discovery(t, drawCartoon)
  else drawCartoon(t)
  ctx.drawImage(renderer.domElement, 0, 0)
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, width, height)
  ctx.globalAlpha = 0.37
  ctx.drawImage(grain, 0, 0, width, height)
  ctx.globalAlpha = 1
  if (discovery) return
  const accent = Math.max(1 - Math.abs(t - pow1) * 15, 1 - Math.abs(t - pow2) * 11, 0)
  if (accent) {
    ctx.fillStyle = `rgba(255,215,132,${accent * 0.24})`
    ctx.fillRect(0, 0, width, height)
  }
  lettering(t)
}

window.cleaners = {
  frame,
  jpeg(time) {
    frame(time)
    return canvas.toDataURL('image/jpeg', 0.94).split(',')[1]
  },
}
if (!params.has('capture')) {
  const start = performance.now()
  function play(now) {
    frame(((now - start) / 1000) % duration)
    requestAnimationFrame(play)
  }
  requestAnimationFrame(play)
}
