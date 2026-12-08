import * as T from 'three'
import { box, group, oval, tube } from '../models/geometry'
import { makeMaskedVillain, makeMangaGrafino, makePossessedPink } from '../models/manga-villains'
import { makeCliffSet } from './cleaners-cliff-set'
import {
  accent,
  act,
  board,
  cast,
  cleaner,
  ease,
  flood,
  grip,
  mix,
  sight,
  type Point,
  type Voices,
} from './graffino-rework-stage'

const switchAt: Point = [1.01, 0.94, 0.36]
const pinAt: Point = [1.41, 0.81, 0.41]

function terrace() {
  const scene = new T.Scene()
  scene.background = new T.Color(0xe9b89d)
  scene.fog = new T.Fog(0xe9b89d, 15, 44)
  scene.add(new T.HemisphereLight(0xffeacb, 0x927491, 2.45))
  const sun = new T.DirectionalLight(0xffe5be, 2.1)
  sun.position.set(-4, 8, 6)
  scene.add(sun)
  const cliff = makeCliffSet(scene)
  cliff.visible = true
  cliff.position.set(0, -7.11, 0)
  box(scene, 'plateforme', { size: [8.8, 0.33, 3.8], at: [0, -0.17, -0.37], color: 0x8e7276 })
  box(scene, 'rampe', {
    size: [1.3, 0.16, 3.32],
    at: [-3.58, -0.32, 1.38],
    color: 0x6f636f,
  }).rotation.x = 0.2
  for (const x of [-2.7, -1.62, -0.54, 0.54, 1.62, 2.7, 3.8]) {
    box(scene, 'montant', { size: [0.08, 0.87, 0.08], at: [x, 0.42, -1.66], color: 0x5b5862 })
  }
  tube(scene, 'rail', {
    a: [-2.72, 0.87, -1.66],
    b: [3.84, 0.87, -1.66],
    ra: 0.035,
    rb: 0.035,
    color: 0x646371,
  })
  tube(scene, 'tube vers le parc', {
    a: [1.43, 0.3, -0.46],
    b: [4.1, 0.3, -1.22],
    ra: 0.126,
    rb: 0.126,
    color: 0x754580,
  })
  tube(scene, 'tube vers le bac', {
    a: [1.43, 0.3, -0.46],
    b: [-1.4, 0.3, -1.61],
    ra: 0.126,
    rb: 0.126,
    color: 0x72a39d,
  })
  box(scene, 'socle de la vanne', {
    size: [0.75, 0.79, 0.43],
    at: [1.24, 0.39, 0.01],
    color: 0x485961,
  })
  const lever = group('levier de dérivation', scene, switchAt)
  tube(lever, 'manche', {
    a: [0, -0.25, 0],
    b: [0, 0.16, 0],
    ra: 0.033,
    rb: 0.033,
    color: 0xc0ad9c,
  })
  oval(lever, 'poignée', { radii: [0.085, 0.071, 0.052], at: [0, 0.16, 0], color: 0xe8996c })
  box(scene, 'dalle au bord de la descente', {
    size: [0.86, 0.07, 0.55],
    at: [0.08, 0.015, 1.01],
    color: 0xd99659,
  })
  board(scene, { at: [2.24, 1.12, -0.22], text: 'BACK TO PARK', size: [0.72, 0.24] })
  const pin = box(scene, 'goupille', { size: [0.14, 0.075, 0.075], at: pinAt, color: 0xcbb2a0 })
  const lamp = oval(scene, 'témoin', {
    radii: [0.064, 0.058, 0.032],
    at: [1.38, 0.67, 0.255],
    color: 0xaf65b2,
  })
  board(scene, { at: [1.63, 0.93, 0.28], text: 'PARK', size: [0.35, 0.17] })
  board(scene, { at: [0.77, 0.93, 0.28], text: 'TANK', size: [0.35, 0.17] })
  const screen = board(scene, { at: [0.16, 1.68, -1.11], text: 'TOKYOLAND', size: [0.89, 0.37] })
  const pink = cast(scene, makePossessedPink())
  const purple = cleaner(scene, 'purple')
  const red = cleaner(scene, 'red')
  const ganguro = cast(scene, makeMaskedVillain())
  const graffino = makeMangaGrafino()
  scene.add(graffino.root)
  graffino.root.position.set(2.94, 0, -0.66)
  const brush = group('pinceau', scene)
  tube(brush, 'manche', {
    a: [0, 0, -0.18],
    b: [0, 0, 0.08],
    ra: 0.018,
    rb: 0.018,
    color: 0xa27b70,
  })
  oval(brush, 'soies', { radii: [0.035, 0.035, 0.086], at: [0, 0, 0.12], color: 0x64406f })
  const foam = flood(scene, 'mousse de Pink', 24)
  foam.forEach((p) => (p.visible = false))
  const tapRail = tube(scene, 'rail de contrôle', {
    a: [-1.37, 0.885, 0.425],
    b: [-0.44, 0.885, 0.425],
    ra: 0.031,
    rb: 0.031,
    color: 0x709087,
  })
  return {
    scene,
    tapRail,
    pink,
    purple,
    red,
    ganguro,
    graffino,
    brush,
    lever,
    pin,
    lamp,
    screen,
    foam,
  }
}

function viewRidge(camera: T.PerspectiveCamera, t: number) {
  const shots: [number, Parameters<typeof sight>[1]][] = [
    [
      100.45,
      { from: [1.42, 1.66, 2.5], look: [0.49, 1.39, 0.38], fov: 33, track: [-0.22, 0, -0.17] },
    ],
    [103.44, { from: [-3.48, 1.04, 3.22], look: [-0.63, 1.05, 0.37], fov: 44 }],
    [107.4, { from: [-0.68, 1.43, 2.88], look: [-1.91, 1.26, 0.78], fov: 33 }],
    [111.92, { from: [-3.74, 2.07, 3.02], look: [-1.16, 0.93, 0.43], fov: 41 }],
    [114.03, { from: [-0.62, 1.37, 2.17], look: [-0.39, 0.92, 0.72], fov: 30 }],
    [
      119.76,
      { from: [0.11, 1.51, 2.78], look: [0.55, 1.4, 0.35], fov: 32, track: [0.23, 0, -0.18] },
    ],
    [124.43, { from: [-0.71, 1.43, 1.82], look: [0.51, 1.26, -0.22], fov: 36 }],
    [126.13, { from: [2.24, 1.45, 2.28], look: [2.82, 1.47, -0.59], fov: 35 }],
    [130.62, { from: [2.1, 1.74, 2.83], look: [0.73, 0.95, 0.32], fov: 40 }],
    [133.28, { from: [0.37, 1.22, 2.48], look: [0.63, 1.19, 0.39], fov: 34 }],
    [134.51, { from: [-2.32, 1.62, 3.52], look: [-0.63, 0.97, 0.72], fov: 43 }],
    [
      136,
      { from: [-1.76, 1.75, 2.06], look: [0.47, 1.03, 0.37], fov: 47, track: [0.14, 0.02, -0.06] },
    ],
    [202.27, { from: [2.12, 1.36, 2.17], look: [1.32, 0.93, 0.39], fov: 33 }],
    [206, { from: [2.29, 1.13, 2.04], look: [1.37, 0.95, 0.31], fov: 37 }],
  ]
  const index = Math.max(
    0,
    shots.findIndex(([end]) => t < end),
  )
  sight(camera, shots[index][1], ease(t, index ? shots[index - 1][0] : 97, shots[index][0]))
}

function playRescue(s: ReturnType<typeof terrace>, beat: { t: number; voice: Voices }) {
  const { t, voice } = beat
  const exit = ease(t, 132.72, 135.42),
    block = accent(t, [120.1, 125.3, 129.2])
  const aside = ease(t, 106.1, 108.7),
    relief = ease(t, 130.3, 132.4)
  const attend = ease(t, 106.58, 110.47),
    surge = ease(t, 125.27, 128.52)
  const redAt: Point = [
    -2.87 + 0.53 * ease(t, 99.93, 102.42) - 0.34 * aside,
    0,
    0.76 + 0.54 * aside,
  ]
  const purpleAt = mix(mix([-3.78, 0, 0.15], [-1.01, 0, 0.79], attend), [-2.25, 0, 1.01], exit)
  const pinkAt = mix([0.19 + 0.45 * surge, 0, 0.54 - 0.04 * surge], [0.11, 0, 1.03], exit)
  const ganguroAt: Point = [
    1.13 + 0.2 * block + 0.45 * ease(t, 126.58, 127.6),
    0,
    -0.34 + 0.45 * accent(t, [114.9, 118, 123.6]),
  ]
  act(s.red, {
    at: redAt,
    yaw: 1.04,
    t,
    speed: 0.7 * accent(t, [100, 101.4, 102.5]) + 0.35 * accent(t, [106.1, 107.3, 108.7]),
    hand: accent(t, [101.5, 102.55, 104.0]) + 0.41 * voice('red'),
    gaze: 0.16 * aside,
    jaw: voice('red'),
  })
  act(s.purple, {
    at: purpleAt,
    yaw: 1.05 - 2.44 * exit,
    t,
    speed: 0.61 * accent(t, [106.58, 108.6, 110.52]) + 0.52 * exit,
    crouch: 0.19 * accent(t, [111, 112.6, 114.3]),
    gaze: 0.22 * exit,
  })
  act(s.pink, {
    at: pinkAt,
    yaw: 0.06 - 0.7 * block + 0.6 * surge - 1.75 * exit,
    t,
    speed: 0.4 * accent(t, [132.8, 133.7, 135.2]),
    crouch: 0.22 * block,
    gaze: -0.68 * accent(t, [111.8, 113.38, 115.5]) + 0.62 * accent(t, [119, 120.4, 122.4]),
    jaw: voice('pink'),
  })
  act(s.ganguro, {
    at: ganguroAt,
    yaw: -0.78 - 0.42 * block,
    t,
    hand: 0.52 * accent(t, [114.32, 117.7, 124.4]),
    crouch: 0.2 * block,
    jaw: voice('ganguro'),
  })
  const taps = accent(t, [112.97, 113.1, 113.22]) + accent(t, [113.23, 113.355, 113.49])
  if (t > 111.7 && t < 114.05) grip(s.purple, [-0.65, 0.91 + taps * 0.011, 0.425])
  if (t > 97 && t < 123.9) grip(s.ganguro, [0.49 + 0.19 * block, 1.32, 0.67 - 0.16 * block])
  if (t > 121.22 && t < 127.3) grip(s.pink, [0.69, 0.99 + 0.25 * block, 0.57], 0)
  if (t >= 127.3 && t < 132.6)
    grip(s.pink, t < 131.34 ? [1 - 0.18 * surge, 1.02, 0.37] : [1.24, 0.91, 0.46])
  if (t >= 132.72 && t < 134.43) grip(s.pink, [pinkAt[0] - 0.42, 0.98, pinkAt[2] + 0.12], 0)
  const wrist =
    s.ganguro.root.getObjectByName('hand-right') ?? s.ganguro.root.getObjectByName('elbow-right')
  wrist?.getWorldPosition(s.brush.position)
  s.brush.rotation.set(0.28, -1.17 + 0.8 * block, 0)
  s.brush.visible = t < 126.68
  s.lever.rotation.z = -0.49 + 1.23 * surge
  s.pin.position.x = pinAt[0] - 0.087 * ease(t, 131.2, 132.1)
  s.lamp.material.color.setHex(t < 129.1 ? 0xaf65b2 : 0xebad5b)
  s.graffino.head.rotation.y = -0.19 - 0.53 * accent(t, [123.92, 124.98, 126.36])
  s.graffino.arms[0].shoulder.rotation.x = -0.58 * voice('graffino')
  paintFace(s.pink, relief > 0.7)
}

function paintFace(pink: ReturnType<typeof cast>, free: boolean) {
  pink.head?.traverse((node) => {
    if (/emprise|souillé/.test(node.name)) node.visible = !free
    if (/^(face-eye|eye-pupil|eye-sclera|clash-iris|clash-pupil)/.test(node.name))
      node.visible = free
  })
}

function foamInterruption(s: ReturnType<typeof terrace>, t: number) {
  const push = ease(t, 200.3, 202.42),
    recoil = accent(t, [202.25, 202.6, 204.48])
  act(s.ganguro, {
    at: [1.79 + 0.61 * recoil, 0, 0.11 + 0.09 * push],
    yaw: -0.97 - 0.46 * recoil,
    t,
    hand: push,
    crouch: 0.26 * recoil,
  })
  grip(s.ganguro, [1.44 + 0.51 * recoil, 0.87, 0.42])
  s.lamp.material.color.setHex(t < 204.1 ? 0xad51ab : 0xffae54)
  s.pin.position.x = pinAt[0] - 0.087 + 0.029 * push - 0.029 * recoil
  s.lever.rotation.z = 0.74
  s.brush.visible = false
  for (const [i, p] of s.foam.entries()) {
    const age = t - 202.22 - i * 0.012,
      rise = ease(age, 0, 0.43)
    p.visible = age > 0 && age < 1.53
    p.position.set(
      1.37 + rise * (0.42 + 0.015 * i),
      0.43 + rise * (0.5 + (i % 4) * 0.082),
      0.67 + 0.12 * Math.sin(i * 2.7),
    )
  }
}

export function prepareReworkRidge(camera: T.PerspectiveCamera, renderer: T.WebGLRenderer) {
  const s = terrace()
  return (t: number, voice: Voices) => {
    const late = t >= 198
    for (const actor of [s.pink, s.red, s.purple]) actor.root.visible = !late
    if (late) foamInterruption(s, t)
    else playRescue(s, { t, voice })
    viewRidge(camera, t)
    renderer.render(s.scene, camera)
  }
}
