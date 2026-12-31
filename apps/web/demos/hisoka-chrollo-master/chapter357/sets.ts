import * as T from 'three'
import { block, flat } from '../../../src/lib/scenery/arena/set'
import type { Point } from '../../../src/lib/scenery/arena/types'
import { MATTRESS, PARK_SAND_TOP, PILLOW } from './hisokaBlocking'
import { brushedFace, cityBackdrop, lightPool, wheel } from './setDecor'
import type { Shot357 } from './types'
import { filmSets } from './v6Sets'

function pipe(a: Point, b: Point, colour: number) {
  const start = new T.Vector3(...a)
  const axis = new T.Vector3(...b).sub(start)
  const body = new T.Mesh(new T.CylinderGeometry(0.021, 0.025, axis.length(), 12), flat(colour))
  body.position.copy(start).addScaledVector(axis, 0.5)
  body.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize())
  return body
}

function floor(cols: number, rows: number, palette: number[]) {
  const surface = new T.Group()
  const tile = new T.BoxGeometry(0.991, 0.036, 0.991)
  const point = new T.Matrix4()
  const groups = palette.map((colour) => new T.InstancedMesh(tile, flat(colour), cols * rows))
  groups.forEach((tileGroup) => {
    tileGroup.count = 0
  })
  for (let x = 0; x < cols; x++) {
    for (let z = 0; z < rows; z++) {
      const group = groups[(x * 7 + z * 11 + x * z) % palette.length]
      point.makeTranslation(x - cols / 2 + 0.5, -0.021, z - rows / 2 + 0.5)
      group.setMatrixAt(group.count++, point)
    }
  }
  surface.add(block([cols, 0.06, rows], [0, -0.058, 0], 0x29323f), ...groups)
  return surface
}

function wallPanel(x: number, width: number) {
  const wall = new T.Group()
  wall.add(block([width, 3.2, 0.12], [x, 1.6, -3.13], 0x424b59))
  wall.add(brushedFace([width - 0.025, 2.16], [x, 2.04, -3.064], ['#485864', '#414b59', '#363f4d']))
  wall.add(block([width - 0.015, 0.91, 0.05], [x, 0.49, -3.049], 0x4f5a64))
  wall.add(block([width, 0.031, 0.06], [x, 0.95, -3.039], 0x74818a))
  wall.add(block([width, 0.12, 0.053], [x, 0.07, -3.033], 0x27303d))
  for (let joint = -width / 2 + 0.48; joint < width / 2 - 0.04; joint += 0.54) {
    wall.add(block([0.008, 0.82, 0.016], [x + joint, 0.48, -3.015], 0x414a57))
  }
  return wall
}

function shroud() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 1024
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#a3a9b0'
  ctx.fillRect(0, 0, 512, 1024)
  for (let i = 0; i < 36; i++) {
    const x = i % 2 ? 1 : 511
    const turn = x === 1 ? 1 : -1
    const y = 18 + ((i * 71) % 994)
    const length = 43 + ((i * 53) % 123)
    const fold = ctx.createLinearGradient(x, y, x + turn * length, y)
    fold.addColorStop(0, i % 3 ? '#47556885' : '#e5e5e3ad')
    fold.addColorStop(1, '#87939c00')
    ctx.strokeStyle = fold
    ctx.lineWidth = 2 + (i % 6) * 1.8
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(
      x + turn * length * 0.42,
      y + 5 * Math.sin(i),
      x + turn * length,
      y + 12 * Math.cos(i),
    )
    ctx.stroke()
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const cloth = new T.Mesh(
    new T.PlaneGeometry(2 * MATTRESS.halfWidth, 2 * MATTRESS.halfLength),
    new T.MeshBasicMaterial({ map }),
  )
  cloth.rotation.x = -Math.PI / 2
  cloth.position.y = MATTRESS.top
  return cloth
}

function mortuaryCot() {
  const slab = new T.Group()
  slab.add(lightPool([0, 0.006, 0.03], [1.9, 3.44], { colour: 0x131b29, opacity: 0.5 }))
  slab.add(
    block([1.22, 0.065, 2.43], [0, 0.976, 0], 0x818b96),
    block([1.14, 0.076, 2.34], [0, 1.04, 0], 0x5a6574),
    shroud(),
    block([0.7, 0.021, 0.425], [0, 1.09, -0.84], 0x707b89),
    block(
      [2 * PILLOW.halfWidth, 0.008, 2 * PILLOW.halfLength],
      [0, PILLOW.top - 0.004, PILLOW.centre],
      0xa2aab3,
    ),
    block([0.69, 0.068, 1.54], [0, 0.23, 0], 0x475463),
  )
  for (const x of [-0.48, 0.48]) {
    slab.add(
      block([0.043, 0.03, 2.36], [x, 0.946, 0], 0xa0aab0),
      pipe([x * 0.63, 0.26, -0.59], [x * 0.89, 0.94, 0.61], 0x697786),
      pipe([x * 0.63, 0.26, 0.59], [x * 0.89, 0.94, -0.61], 0x577484),
    )
    for (const z of [-0.79, 0.79]) slab.add(wheel([x * 0.88, 0.088, z]))
  }
  return slab
}

function clinicalCabinets() {
  const cabinet = new T.Group()
  cabinet.add(block([1.08, 1.55, 0.59], [2.35, 0.775, -2.745], 0x465561))
  for (let i = 0; i < 3; i++) {
    const height = 0.275 + i * 0.49
    cabinet.add(
      brushedFace([1.019, 0.427], [2.35, height, -2.445], ['#596a77', '#627180', '#4e5c69']),
      block([0.27, 0.031, 0.043], [2.35, height + 0.075, -2.417], 0xadb6bc),
      block([0.062, 0.038, 0.011], [2.68, height + 0.075, -2.414], 0x929c98),
    )
  }
  return cabinet
}

function instrumentCart() {
  const root = new T.Group()
  root.position.set(1.64, 0, -0.64)
  for (const x of [-0.251, 0.251])
    for (const z of [-0.225, 0.225]) {
      root.add(pipe([x, 0.128, z], [x, 0.955, z], 0x7f8e9e), wheel([x, 0.087, z]))
    }
  root.add(
    block([0.63, 0.043, 0.52], [0, 0.379, 0], 0x596b7a),
    block([0.63, 0.059, 0.52], [0, 0.934, 0], 0x6e8394),
    block([0.54, 0.018, 0.42], [0, 0.969, 0], 0x4b5a67),
    block([0.21, 0.056, 0.22], [-0.141, 1.0, -0.058], 0xa6b3bd),
    block([0.16, 0.029, 0.11], [0.127, 0.989, 0.063], 0xb7bfbd),
  )
  return root
}

function corridor() {
  const root = new T.Group()
  const endWall = block([1.36, 2.59, 0.13], [-1.51, 1.295, -5.46], 0x394551)
  const extension = new T.Group()
  extension.add(
    block([3.57, 0.057, 1.68], [-2.63, -0.03, -6.28], 0x707c81),
    block([0.088, 2.59, 1.66], [-0.834, 1.295, -6.26], 0x424e60),
    block([3.56, 2.59, 0.1], [-2.62, 1.295, -7.1], 0x313e4c),
    block([2.24, 2.59, 0.09], [-3.31, 1.295, -5.46], 0x455362),
    block([3.56, 0.096, 1.69], [-2.62, 2.5, -6.28], 0x566271),
    lightPool([-2.47, 0.007, -6.15], [2.3, 1.28], { colour: 0xb8c6ce, opacity: 0.22 }),
  )
  root.add(
    block([1.275, 0.057, 2.48], [-1.51, -0.03, -4.22], 0x737e82),
    block([0.087, 2.59, 2.47], [-2.194, 1.295, -4.24], 0x505a68),
    block([0.087, 2.59, 2.47], [-0.835, 1.295, -4.24], 0x424e60),
    endWall,
    extension,
    block([1.36, 0.096, 2.46], [-1.51, 2.5, -4.25], 0x616976),
    block([0.74, 0.03, 0.69], [-1.51, 2.44, -4.0], 0xd2d8ce),
    lightPool([-1.51, 0.006, -3.36], [1.24, 2.76], { colour: 0xc1d6d4, opacity: 0.37 }),
  )
  for (const x of [-2.16, -0.86]) {
    root.add(block([0.039, 2.39, 0.139], [x, 1.195, -3.069], 0xa8b6bd))
  }
  root.add(
    block([1.4, 0.068, 0.139], [-1.51, 2.357, -3.069], 0xa8b6bd),
    block([1.3, 0.82, 0.147], [-1.51, 2.802, -3.084], 0x424b59),
    block([1.3, 0.018, 0.139], [-1.51, 0.009, -3.084], 0x8a999d),
  )
  return { root, endWall, extension }
}

function morgueDoor() {
  const door = new T.Group()
  door.position.set(-2.13, 0, -3.062)
  door.add(
    block([1.235, 2.16, 0.055], [0.621, 1.116, 0], 0x566374),
    brushedFace([1.154, 2.061], [0.62, 1.116, 0.031], ['#6c7e89', '#5b6d77', '#4c5968']),
    block([0.37, 0.47, 0.028], [0.67, 1.61, 0.041], 0x32404c),
    block([0.321, 0.418, 0.022], [0.67, 1.61, 0.06], 0x829a9f),
    block([0.012, 0.418, 0.023], [0.67, 1.61, 0.075], 0x9ca8aa),
    block([0.115, 0.032, 0.084], [1.015, 1.03, 0.078], 0xb9c4c6),
  )
  return door
}

function morgue() {
  const root = new T.Group()
  const door = morgueDoor()
  const hall = corridor()
  root.add(
    floor(9, 10, [0x4d5660, 0x525c66, 0x49525e, 0x56606a]),
    mortuaryCot(),
    wallPanel(-2.855, 1.49),
    wallPanel(0.33, 2.345),
    wallPanel(2.625, 2.24),
    block([0.13, 3.3, 8.8], [-3.6, 1.65, 0.2], 0x35404f),
    block([0.13, 3.3, 8.8], [3.6, 1.65, 0.2], 0x465260),
    block([0.046, 0.065, 8.7], [-3.52, 0.94, 0.2], 0x657580),
    block([0.046, 0.065, 8.7], [3.52, 0.94, 0.2], 0x677883),
    block([1.44, 0.077, 0.57], [-0.08, 2.925, -0.69], 0x5c6975),
    block([1.28, 0.024, 0.43], [-0.08, 2.874, -0.69], 0xd9dfd9),
    hall.root,
    door,
    clinicalCabinets(),
    instrumentCart(),
    lightPool([-0.06, 0.011, -0.72], [3.84, 5.2], { colour: 0xa3bbc7, opacity: 0.29 }),
  )
  return {
    root,
    move: (shot: Shot357, t: number) => {
      const revised = shot.revision === 7
      hall.endWall.visible = !revised
      hall.extension.visible = revised
      const entered = shot.beat ? shot.beat === 'hall' : shot.id === '357.04'
      const leaving = shot.beat ? shot.beat === 'depart' : shot.id === '357.15'
      door.rotation.y = entered
        ? revised
          ? 1.54
          : 1.48 * T.MathUtils.smoothstep(t, 0.055, 0.36)
        : leaving
          ? 1.55 * T.MathUtils.smoothstep(t, revised ? 0.05 : 0.45, revised ? 0.27 : 0.78)
          : 0
    },
  }
}

async function office() {
  const { whaleScreen } = await import('./shipScreen')
  const monitor = await whaleScreen([1.05, 1.535, -1.992])
  const root = new T.Group()
  root.add(
    floor(8, 8, [0x2d3039, 0x343741, 0x3b3b43]),
    block([8, 3.35, 0.14], [0, 1.67, -2.145], 0x2a303e),
    block([0.045, 2.78, 2.8], [2.51, 1.39, -1.0], 0x202932),
    block([2.2, 1.72, 0.045], [-1.384, 1.635, -2.054], 0x17212d),
    cityBackdrop([-1.384, 1.635, -2.027], [2.075, 1.595]),
    block([0.054, 1.64, 0.039], [-1.36, 1.635, -1.995], 0x24303b),
    block([2.18, 0.056, 0.052], [-1.384, 0.852, -1.998], 0x455260),
    block([2.16, 1.125, 0.071], [1.05, 1.52, -2.036], 0x111b24),
    monitor,
    block([2.13, 0.038, 0.028], [1.05, 1.024, -1.982], 0x465561),
    block([1.79, 0.026, 0.028], [1.05, 0.627, -2.043], 0x455261),
  )
  root.add(
    block([2.37, 0.098, 1.01], [0.88, 0.845, -0.77], 0x625d66),
    block([2.34, 0.028, 0.967], [0.88, 0.903, -0.769], 0x756d73),
    block([1.98, 0.713, 0.74], [0.88, 0.453, -0.86], 0x4b4654),
    block([0.48, 0.036, 0.3], [1.37, 0.938, -0.655], 0xa79f92),
    block([0.42, 0.017, 0.265], [1.38, 0.966, -0.669], 0xc0b7a1),
    block([0.225, 0.044, 0.152], [0.63, 0.939, -0.58], 0x3a4954),
    lampHead([2.03, 0.95, -0.91]),
    lightPool([1.35, 0.921, -0.74], [1.48, 0.88], { colour: 0xe0c293, opacity: 0.34 }),
  )
  return { root, move: () => {} }
}

function lampHead(at: Point) {
  const lamp = new T.Group()
  lamp.position.set(...at)
  lamp.add(
    block([0.29, 0.056, 0.22], [0, 0, 0], 0x36404b),
    pipe([0, 0.03, 0.03], [0, 0.385, -0.092], 0x5d626b),
    pipe([0, 0.385, -0.092], [-0.17, 0.475, -0.085], 0x777581),
    block([0.31, 0.11, 0.249], [-0.222, 0.486, -0.085], 0x43424d),
    block([0.268, 0.018, 0.204], [-0.222, 0.425, -0.085], 0xe7cca6),
  )
  return lamp
}

function streetLamp(x: number, z: number) {
  const lamp = new T.Group()
  lamp.add(
    block([0.076, 2.79, 0.08], [x, 1.395, z], 0x232c39),
    block([0.134, 0.34, 0.131], [x, 0.17, z], 0x313b44),
    pipe([x, 2.76, z], [x - 0.34, 2.85, z - 0.022], 0x38404a),
    block([0.53, 0.119, 0.281], [x - 0.33, 2.81, z], 0x303944),
    block([0.42, 0.019, 0.204], [x - 0.333, 2.744, z], 0xf7dcad),
    lightPool([x - 0.4, 0.008, z], [4.63, 3.66], { colour: 0xe0b971, opacity: 0.32 }),
  )
  return lamp
}

function chain(x: number) {
  const links = new T.InstancedMesh(new T.TorusGeometry(0.021, 0.005, 8, 13), flat(0x7d8995), 32)
  const part = new T.Object3D()
  for (let i = 0; i < 32; i++) {
    part.position.set(x, -0.075 - i * 0.053, 0)
    part.scale.y = 1.68
    part.rotation.y = ((i % 2) * Math.PI) / 2
    part.updateMatrix()
    links.setMatrixAt(i, part.matrix)
  }
  return links
}

function swing() {
  const stand = new T.Group()
  for (const x of [-2.11, -0.06]) {
    stand.add(
      pipe([x, 0, -1.26], [x, 2.3, -0.64], 0x556577),
      pipe([x, 0, -0.06], [x, 2.3, -0.64], 0x637287),
      block([0.2, 0.031, 0.26], [x, 0.017, -1.26], 0x495250),
      block([0.2, 0.031, 0.26], [x, 0.017, -0.06], 0x495250),
    )
  }
  stand.add(pipe([-2.16, 2.3, -0.64], [0.01, 2.3, -0.64], 0x788796))
  const seat = new T.Group()
  seat.position.set(-1.09, 2.3, -0.64)
  seat.add(
    chain(-0.23),
    chain(0.23),
    block([0.53, 0.041, 0.294], [0, -1.77, 0], 0x2e2d35),
    block([0.481, 0.012, 0.255], [0, -1.746, 0], 0x534745),
  )
  stand.add(seat)
  return { stand, seat }
}

function pavilionDoor() {
  const root = new T.Group()
  root.add(
    block([1.56, 2.5, 0.168], [1.04, 1.25, -4.48], 0x5a504a),
    block([0.1, 2.56, 1.5], [0.28, 1.28, -3.75], 0x49515c),
    block([0.1, 2.56, 1.5], [1.8, 1.28, -3.75], 0x424f59),
    block([1.66, 0.16, 1.66], [1.04, 2.58, -3.74], 0x25323d),
    block([0.99, 0.04, 1.37], [1.04, 0.003, -3.57], 0x7c7566),
    block([0.63, 0.025, 0.32], [1.04, 2.376, -3.43], 0xf2ddaa),
    block([0.096, 2.125, 0.113], [0.553, 1.067, -2.933], 0x8a857a),
    block([0.096, 2.125, 0.113], [1.53, 1.067, -2.933], 0x8a857a),
    block([1.088, 0.09, 0.113], [1.04, 2.174, -2.933], 0xa09882),
    block([1.56, 0.248, 0.12], [1.04, 2.36, -2.952], 0x566068),
    block([0.121, 2.1, 0.141], [0.377, 1.062, -2.961], 0x586065),
    block([0.121, 2.1, 0.141], [1.69, 1.062, -2.961], 0x505a63),
    block([1.064, 0.022, 0.224], [1.04, 0.015, -2.857], 0x8f8a7d),
    lightPool([1.04, 0.01, -2.446], [2.5, 2.8], { colour: 0xf0c892, opacity: 0.35 }),
  )
  const door = new T.Group()
  door.position.set(0.6, 0, -2.923)
  door.add(
    block([0.872, 2.114, 0.058], [0.442, 1.067, 0], 0x535c63),
    brushedFace([0.805, 2.047], [0.44, 1.065, 0.031], ['#646c71', '#515b61', '#455056']),
    block([0.685, 0.032, 0.037], [0.442, 1.97, 0.064], 0x677479),
    block([0.073, 0.054, 0.11], [0.748, 0.972, 0.075], 0xb5aa92),
  )
  root.add(door)
  return { root, door }
}

function parkBench() {
  const root = new T.Group()
  root.position.set(-3.49, 0, -1.71)
  for (const x of [-0.73, 0.73]) {
    root.add(
      pipe([x, 0.02, -0.22], [x, 0.86, -0.2], 0x47535d),
      pipe([x, 0.02, 0.209], [x, 0.423, 0.208], 0x394650),
    )
  }
  for (let i = 0; i < 4; i++)
    root.add(block([1.76, 0.052, 0.104], [0, 0.435, i * 0.093 - 0.15], 0x675651))
  for (let i = 0; i < 3; i++)
    root.add(block([1.76, 0.074, 0.029], [0, 0.63 + i * 0.095, -0.222], 0x5f5554))
  return root
}

function parkTree(x: number, z: number, index: number) {
  const root = new T.Group()
  const h = 2.2 + ((index * 11) % 7) * 0.13
  root.add(pipe([x, 0, z], [x + 0.09, h, z - 0.05], 0x222d37))
  const foliage = new T.IcosahedronGeometry(1, 1)
  const volumes = [
    [0, h + 0.49, 0, 0.76, 0.67, 0.69],
    [-0.54, h + 0.21, -0.12, 0.58, 0.57, 0.62],
    [0.52, h + 0.29, 0.03, 0.61, 0.63, 0.65],
    [-0.31, h + 0.71, -0.29, 0.53, 0.52, 0.5],
    [0.28, h + 0.79, -0.18, 0.52, 0.59, 0.48],
  ]
  for (const [dx, y, dz, sx, sy, sz] of volumes) {
    const mesh = new T.Mesh(foliage, flat(index % 2 ? 0x27383f : 0x303f48))
    mesh.scale.set(sx, sy, sz)
    mesh.position.set(x + dx, y, z + dz)
    mesh.rotation.y = index * 0.31 + dx * 0.49
    root.add(mesh)
  }
  return root
}

function park() {
  const root = new T.Group()
  const swings = swing()
  const pavilion = pavilionDoor()
  root.add(
    cityBackdrop([0, 2.39, -10.33], [26, 5.63]),
    floor(16, 16, [0x373d46, 0x393e46, 0x323943, 0x3b414a]),
    parkBench(),
    swings.stand,
    pavilion.root,
    streetLamp(2.9, -0.63),
    streetLamp(-3.71, -3.45),
    block([3.43, 0.008, 2.89], [-1.1, PARK_SAND_TOP - 0.004, -0.56], 0x545051),
    lightPool([-1.13, 0.01, -0.61], [3.81, 3.14], { colour: 0x897a69, opacity: 0.27 }),
  )
  for (let i = 0; i < 11; i++) root.add(parkTree(-7 + i * 1.35, -5.0 - (i % 3) * 0.49, i))
  return {
    root,
    move: (shot: Shot357, t: number) => {
      pavilion.door.rotation.y = shot.beat
        ? filmDoor(shot, t)
        : shot.id === '357.18'
          ? 1.58 * T.MathUtils.smoothstep(t, 0, 0.24)
          : shot.id === '357.17'
            ? 1.51 * T.MathUtils.smoothstep(t, 0.4, 0.68)
            : 0
      const hanging = ['aftermathWide', 'swingReveal'].includes(shot.beat ?? '')
      const swingTime = hanging ? t + 1 : t
      const seatMotion =
        hanging || shot.coverage?.kind === 'pavilionBeam' || (!shot.beat && shot.id === '357.20')
      swings.seat.rotation.x = seatMotion ? -Math.sin(swingTime * 7.6) * 0.075 * (1 - t * 0.6) : 0
    },
  }
}

function filmDoor(shot: Shot357, t: number) {
  const { beat, revision } = shot
  if (beat === 'parkWait' && revision === 7)
    return 1.55 * T.MathUtils.smoothstep(t, 0.04, 0.22) * (1 - T.MathUtils.smoothstep(t, 0.7, 0.91))
  if (beat === 'parkWait')
    return 1.5 * T.MathUtils.smoothstep(t, 0.18, 0.45) * (1 - T.MathUtils.smoothstep(t, 0.62, 0.81))
  if (beat === 'doorReveal') return 1.57 * T.MathUtils.smoothstep(t, 0.19, 0.49)
  return ['headReveal', 'runDrop', 'gumFoot', 'launch', 'catchHead', 'strike'].includes(beat ?? '')
    ? 1.57
    : 0
}

export const buildSets = { morgue, office, park, ...filmSets }
