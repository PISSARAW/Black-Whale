import * as T from 'three'
import { box, group, oval, tube } from '../models/geometry'
import { makeMangaGrafino, makeMaskedVillain, makePossessedPink } from '../models/manga-villains'
import {
  cameraView,
  caution,
  character,
  cliffSet,
  ease,
  idle,
  label,
  lerp,
  metal,
  outfit,
  pose,
  rail,
  running,
  slide,
  targetHand,
  type Point,
  type Voice,
  violet,
} from './graffino-v4-plot'

export function valveSet(v5: boolean) {
  const world = cliffSet()
  const root = group('commande et passerelle', world)
  box(root, 'tablier suspendu', { size: [6.8, 0.14, 3.5], at: [0, -0.08, -0.43], color: 0x7d6565 })
  rail(root, [-3.34, 0.91, 1.18], [0.18, 0.91, 1.18])
  rail(root, [-2.96, 0.91, -0.55], [2.62, 0.91, -0.55])
  const left: Point = [-1.62, 0.87, -0.22]
  const joint: Point = [0.11, 0.46, 0.1]
  const right: Point = [1.65, 0.87, -0.22]
  tube(root, 'arrivée peinture', {
    a: [0.11, -0.2, 0.1],
    b: joint,
    ra: 0.1,
    rb: 0.1,
    color: violet,
  })
  const branches = [left, right].map((end) =>
    tube(root, 'branche', { a: joint, b: end, ra: 0.105, rb: 0.105, color: metal }),
  )
  label(root, 'PARK', [-1.5, 1.15, -0.16])
  label(root, 'TANK', [1.58, 1.15, -0.16])
  const handle = group('levier', root, [0.11, 0.49, 0.17])
  tube(handle, 'tige', { a: [0, 0, 0], b: [0, 0.63, 0], ra: 0.034, rb: 0.032, color: 0xd1bbb0 })
  oval(handle, 'poignée', { radii: [0.109, 0.058, 0.059], at: [0, 0.62, 0], color: 0x9f4e62 })
  const pin = tube(root, 'goupille rouge', {
    a: [0.42, 0.69, 0.18],
    b: [0.72, 0.69, 0.18],
    ra: 0.023,
    rb: 0.023,
    color: 0xd65b48,
    sides: 10,
  })
  const tank = box(root, 'bac de rétention', {
    size: [2.51, 0.42, 1.43],
    at: [2.12, -0.18, 0.61],
    color: 0x547378,
  })
  const blockage = box(root, 'plaque coincée', {
    size: [0.94, 0.08, 0.67],
    at: [1.75, 0.08, 0.52],
    color: 0xa86847,
  })
  const pool = oval(root, 'niveau derrière la plaque', {
    radii: [0.69, 0.053, 0.39],
    at: [2.08, 0.06, 0.74],
    color: violet,
  })
  const overflow = group('repères de trop-plein', root, [2.33, 1.08, -0.12])
  label(overflow, v5 ? 'BACK TO PARK' : 'OVERFLOW', [0.4, 0.4, 0.03]).scale.setScalar(0.67)
  const levels = Array.from({ length: 4 }, (_, i) =>
    box(overflow, 'niveau', { size: [0.14, 0.16, 0.067], at: [i * 0.24, 0.12, 0], color: metal }),
  )
  const evil = character(world, makeMaskedVillain())
  const brush = group('pinceau de Ganguro', evil.right.end, [0, -0.048, 0.066])
  tube(brush, 'manche peint', {
    a: [0, -0.11, 0],
    b: [0, 0.22, 0],
    ra: 0.022,
    rb: 0.021,
    color: 0x7d6145,
    sides: 9,
  })
  oval(brush, 'pointe mauve', { radii: [0.032, 0.063, 0.029], at: [0, 0.278, 0], color: violet })
  brush.visible = false
  const purple = character(world, outfit('purple'))
  const pink = character(world, makePossessedPink())
  const foam = Array.from({ length: 10 }, (_, i) =>
    oval(root, 'mousse sur la goupille', {
      radii: [0.083 + i * 0.013, 0.046, 0.075],
      at: [0.51 + i * 0.021, 0.77 + (i % 3) * 0.035, 0.29],
      color: 0xf3eee6,
    }),
  )
  foam.forEach((value) => {
    value.visible = false
  })
  const monster = makeMangaGrafino()
  monster.root.position.set(0.13, -0.15, -0.64)
  world.add(monster.root)
  monster.root.visible = false
  const bubble = oval(world, 'dernière bulle', {
    radii: [0.08, 0.08, 0.08],
    at: [0, 0, 0],
    color: 0xb9dbeb,
  })
  bubble.visible = false
  return {
    world,
    monster,
    bubble,
    foam,
    brush,
    handle,
    pin,
    branches,
    tank,
    blockage,
    pool,
    levels,
    evil,
    purple,
    pink,
  }
}

function valveProps(stage: ReturnType<typeof valveSet>, time: number) {
  const switched = ease(time, 128.95, 130.12)
  const relief = ease(time, 231.1, 232.38)
  const pressure = (ease(time, 131.1, 213.35) + 0.3 * ease(time, 197, 213.2)) * (1 - relief)
  stage.handle.rotation.z = lerp(0.9, -0.9, switched)
  stage.pin.position.x = lerp(0.73, 0.56, ease(time, 129.62, 130.12))
  stage.pin.visible = time >= 127.65
  stage.blockage.position.x = 1.75 + 1.02 * relief
  stage.blockage.position.y = 0.08 + 1.23 * Math.sin(relief * Math.PI)
  stage.blockage.rotation.y = 0.11 + 1.9 * relief
  stage.pool.scale.set(0.43 + 0.6 * pressure, 0.044 + 0.15 * pressure, 0.26 + 0.31 * pressure)
  stage.branches.forEach((item, index) => {
    item.material = (
      index === 0
        ? switched < 0.5 || (pressure > 1 && relief < 0.45)
        : switched >= 0.5 && relief < 0.9
    )
      ? running
      : idle
  })
  stage.levels.forEach((item, index) => {
    item.material = pressure * 3.4 > index + 0.11 ? running : idle
  })
}

export function putValve(
  stage: ReturnType<typeof valveSet>,
  camera: T.PerspectiveCamera,
  take: { t: number; voices: Voice; finish?: boolean; actual?: number; polish?: boolean },
) {
  const { t, voices } = take
  valveProps(stage, t)
  const together = slide(t)
  const reaching = ease(t, 124.5, 129.68) * (1 - ease(t, 130.6, 131.2))
  const beside = ease(t, 112.2, 114.9)
  const way = ease(t, 133.7, 136.6)
  stage.evil.root.visible = (t >= 112 && t < 141.5) || (t >= 198.5 && t < 202.02)
  stage.pink.root.visible = t >= 112 && t < 147
  stage.purple.root.visible = stage.pink.root.visible
  pose(stage.pink, t, {
    at: [lerp(0.82, -1.33, way), 0, lerp(0.55, 1.0, way)],
    yaw: -0.38 - 0.81 * reaching + together * 0.82,
    touch: 0.8 * reaching,
    walk: 0.34 * Math.sin(Math.PI * way),
    jaw: voices('pink'),
  })
  pose(stage.purple, t, {
    at: [lerp(-2.66, -1.71, beside), 0, 0.99],
    yaw: 1.06,
    walk: 0.6 * Math.sin(Math.PI * beside),
    touch: 0.59 * together,
  })
  const retaliation = ease(t, 198.4, 201.24)
  pose(stage.evil, t, {
    at: [1.36 + 0.23 * (1 - reaching) - 0.56 * retaliation, 0, 0.13],
    yaw: -0.74,
    touch: 0.44 + 0.4 * reaching + 0.38 * retaliation,
  })
  const tapStart = take.actual === undefined ? 115.1 : 113.1
  const tapTime = take.actual ?? t
  const tap = Math.max(
    0,
    1 - Math.abs(tapTime - tapStart) * 9,
    1 - Math.abs(tapTime - tapStart - 0.255) * 9,
  )
  if (t >= 114.2 && t < 116.3) targetHand(stage.purple, [-1.5, 0.976 - 0.059 * tap, 1.17])
  if (t >= 125.8 && t < 130.55) {
    targetHand(stage.pink, [
      0.11 - 0.61 * Math.sin(stage.handle.rotation.z),
      0.49 + 0.61 * Math.cos(stage.handle.rotation.z),
      0.17,
    ])
  }
  if (!take.polish && t >= 117.1 && t < 119.6)
    targetHand(stage.pink, [0.86, 1.61 - 0.087 * ease(t, 117.4, 119.3), 0.66])
  const actual = take.actual ?? t
  stage.foam.forEach((value, i) => {
    value.visible = Boolean(take.polish && actual >= 202.86 && actual < 204.68 - i * 0.045)
  })
  const cleared = take.polish ? actual >= 131.69 && (actual < 198.8 || actual > 205) : t >= 119.22
  stage.brush.visible = Boolean(take.polish && stage.evil.root.visible)
  if (take.polish && actual >= 96.04 && actual < 100.92) stage.evil.head.rotation.y -= 0.23
  if (take.polish && actual >= 128.08 && actual < 130.42) stage.evil.head.rotation.x += 0.19
  if (take.polish && actual >= 199.08 && actual < 202.49) targetHand(stage.evil, [0.66, 0.72, 0.18])
  const head = stage.pink.head
  head.traverse((node) => {
    if (/emprise|souillé/.test(node.name)) node.visible = !cleared
    if (/^face-eye|^eye-pupil|^eye-sclera/.test(node.name)) node.visible = cleared
  })
  if (take.polish && actual >= 198.8 && actual < 205)
    stage.levels[(Math.floor(actual) + 1) % stage.levels.length].material = caution
  if (take.finish && t >= 128.59 && t < 130.4) {
    cameraView(camera, { from: [1.01, 1.29, 1.89], focus: [0.55, 0.91, 0.21], fov: 27 })
  } else valveCamera(camera, t)
}

function valveCamera(camera: T.PerspectiveCamera, time: number) {
  if (time < 97 || (time >= 212.5 && time < 214)) {
    cameraView(camera, { from: [0.65, 1.96, 3.24], focus: [0.48, 0.85, 0.13], fov: 45 })
  } else if (time >= 231) {
    cameraView(camera, { from: [3.3, 1.6, 2.51], focus: [2.07, 0.19, 0.62], fov: 32 })
  } else if ((time >= 130.2 && time < 134.65) || time >= 198.5) {
    cameraView(camera, { from: [2.74, 1.84, 2.85], focus: [1.56, 0.82, -0.12], fov: 40 })
  } else if (time >= 114.2 && time < 116.55) {
    cameraView(camera, { from: [-2.27, 1.24, 2.54], focus: [-1.53, 1.05, 1.1], fov: 31 })
  } else if (time >= 116.55 && time < 121.4) {
    cameraView(camera, { from: [1.35, 1.67, 2.39], focus: [0.8, 1.48, 0.52], fov: 34 })
  } else if (time >= 124 && time < 130.2) {
    cameraView(camera, { from: [0.61, 1.72, 2.96], focus: [0.5, 1.01, 0.18], fov: 40 })
  } else {
    cameraView(camera, { from: [-0.41, 1.62, 3.8], focus: [-0.33, 1.15, 0.55], fov: 45 })
  }
}
