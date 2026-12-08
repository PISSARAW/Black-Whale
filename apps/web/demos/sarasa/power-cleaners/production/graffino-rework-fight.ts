import * as T from 'three'
import { box, group, oval, tube } from '../models/geometry'
import { makeMinions } from '../models/manga-villains'
import { makeCliffSet } from './cleaners-cliff-set'
import { makeBarrage } from './graffino-v4-barrage'
import { prepareReworkPark } from './graffino-rework-park'
import { prepareReworkRidge } from './graffino-rework-ridge'
import {
  accent,
  act,
  board,
  cleaner,
  ease,
  flood,
  grip,
  lerp,
  mix,
  sight,
  type Point,
  type Voices,
} from './graffino-rework-stage'

const ids = ['pink', 'green', 'blue', 'yellow', 'purple', 'orange', 'red']
const stations: Point[] = [
  [-3.24, 0, 2.11],
  [-2.18, 0, 0.9],
  [-1.04, 0, 1.64],
  [1.13, 0, 0.96],
  [2.19, 0, 0.73],
  [3.27, 0, 1.84],
  [0.07, 0, 2.92],
]
const firing: Point[] = [
  [-3.37, 0, 1.27],
  [-2.27, 0, 1.7],
  [-1.12, 0, 2.11],
  [1.18, 0, 2.11],
  [2.34, 0, 1.7],
  [3.41, 0, 1.27],
  [0.02, 0, 2.54],
]
const bank: Point[] = [
  [-2.74, 0, 0.95],
  [-1.48, 0, 0.32],
  [-0.61, 0, 1.05],
  [1.48, 0, 1.34],
  [2.17, 0, 0.13],
  [3.25, 0, 0.61],
  [0.39, 0, 2.24],
]
const anchor: Point = [1.83, 0.48, -1.68]

function canyon() {
  const scene = new T.Scene()
  scene.background = new T.Color(0xe9b89d)
  scene.fog = new T.Fog(0xe9b89d, 15, 44)
  scene.add(new T.HemisphereLight(0xffeacb, 0x927491, 2.2))
  const sun = new T.DirectionalLight(0xffe5be, 2.1)
  sun.position.set(-4, 8, 6)
  scene.add(sun)
  const set = makeCliffSet(scene)
  set.position.x = 0
  set.visible = true
  box(set, 'passerelle depuis la crête', {
    size: [1.35, 0.19, 10.9],
    at: [5.16, 3.35, -3.95],
    color: 0x695a63,
  }).rotation.x = 0.635
  const tank = makeBarrage(set)
  board(set, { at: [0.87, 0.59, -1.71], text: 'TANK', size: [0.4, 0.17] })
  const minions = makeMinions(set)
  const cord = tube(set, 'câble accroché à la tôle', {
    a: [0, -0.5, 0],
    b: [0, 0.5, 0],
    ra: 0.021,
    rb: 0.021,
    color: 0xd387f2,
  })
  const clip = oval(set, 'crochet de Purple', {
    radii: [0.057, 0.069, 0.043],
    at: anchor,
    color: 0xe1b7ef,
  })
  const dry = oval(set, 'piste asséchée', {
    radii: [0.85, 0.012, 0.39],
    at: [2.26, 0.025, -0.12],
    color: 0xcd9970,
  })
  const water = flood(set, 'jet du bac', 15)
  const spray = flood(set, 'mousse de Pink', 24)
  const bar = group('levier de Green', set)
  tube(bar, 'bras de levier', {
    a: [0, -0.79, 0],
    b: [0, 0.5, 0],
    ra: 0.032,
    rb: 0.032,
    color: 0xa9d49e,
  })
  const broom = group('balai de Orange', set)
  tube(broom, 'manche', {
    a: [0, -0.81, 0],
    b: [0, 0.41, 0],
    ra: 0.027,
    rb: 0.027,
    color: 0xe1a765,
  })
  box(broom, 'tête', { size: [0.41, 0.12, 0.17], at: [0, -0.8, 0], color: 0xf18a46, radius: 0.02 })
  const dryer = group('séchoir de Yellow', set)
  box(dryer, 'corps', {
    size: [0.29, 0.125, 0.11],
    at: [0, 0.06, 0],
    color: 0xe9b044,
    radius: 0.025,
  })
  tube(dryer, 'poignée', {
    a: [0, -0.075, 0],
    b: [0, 0.06, 0],
    ra: 0.038,
    rb: 0.038,
    color: 0x8c6250,
  })
  const bottle = group('pulvérisateur de Pink', set)
  oval(bottle, 'flacon', { radii: [0.095, 0.123, 0.064], at: [0, 0, 0], color: 0xdc91bc })
  box(bottle, 'gâchette', { size: [0.17, 0.055, 0.06], at: [0, 0.13, 0], color: 0xad4f82 })
  const figures = ids.map((id) => [cleaner(set, id), cleaner(set, id, true)])
  return { scene, figures, minions, tank, cord, clip, dry, water, spray, bar, broom, dryer, bottle }
}
type Stage = ReturnType<typeof canyon>
type Beat = { t: number; voice: Voices }

function diagnostic(s: Stage, { t, voice }: Beat) {
  const examine = accent(t, [141.85, 144.06, 148.12])
  const plan = accent(t, [146.26, 148.43, 151.66])
  const brace = ease(t, 150.14, 152.58)
  const near: Point[] = [
    [0.73, 0, 0.06],
    [-1.95, 0, 1.82],
    [-0.84, 0, 0.76],
    [1.93, 0, 1.87],
    [-0.05, 0, -0.36],
    [3.02, 0, 1.58],
    [0.08, 0, 2.47],
  ]
  for (const [i, [person, armor]] of s.figures.entries()) {
    armor.root.visible = false
    const retreat = ease(t, 150.75 + 0.09 * i, 153.24)
    const clear = mix(near[0], [0.84, 0, 2.34], ease(t, 148.94, 150.33))
    const at =
      i === 0
        ? mix(clear, stations[0], ease(t, 150.21, 153.12))
        : mix(near[i], stations[i], retreat)
    const parkWork = [-0.32, -0.6, 0.64, 2.31, 0.78, -1.5, Math.PI][i]
    const facing = lerp(parkWork, i % 2 ? 0.47 : -0.31, brace)
    const pace =
      i === 0
        ? 0.81 * accent(t, [148.93, 151.5, 153.25])
        : 0.49 * accent(t, [150.85, 152.02, 153.24])
    act(person, {
      at,
      yaw: facing,
      t,
      speed: pace,
      crouch: i === 4 ? 0.31 * plan : i === 2 ? 0.22 * examine : 0,
      hand: [0.29 * examine, 0, 0.7 * examine, 0, 0.85 * plan, 0, 0.77 * brace][i],
      jaw: voice(ids[i]),
    })
  }
  if (t > 146.1 && t < 149.9) grip(s.figures[4][0], [0.22, 0.55 - 0.17 * plan, -0.7])
  if (t < 145.2) grip(s.figures[2][0], [-0.49, 0.88 + 0.13 * examine, 0.25])
  s.tank.update({ time: t, strike: 232.22, push: 0.02 * examine })
  s.clip.visible = false
  s.cord.visible = false
  s.dry.visible = false
  placeMinions(s, t)
}

function workAt(t: number, i: number): Point {
  const placements: [number, number, number, Point][] = [
    [200.12, 202.21, 204.31, [-1.65, 0, -0.12]],
    [183.42, 186.84, 190.51, [-0.1, 0, -1.03]],
    [186.05, 188.41, 192.05, [0.6, 0, -1.08]],
    [191.12, 194.15, 196.27, [1.48, 0, 0.57]],
    [180.26, 182.78, 187.43, [2.07, 0, -0.93]],
    [194.36, 197.49, 199.4, [2.88, 0, -0.34]],
    [199.2, 204.1, 209.2, [0.12, 0, 1.69]],
  ]
  const [start, peak, end, to] = placements[i]
  const station = mix(bank[i], to, accent(t, [start, peak, end]))
  const talk = ease(t, 207.95, 209.18)
  const reunion: Point[] = [
    [-0.99, 0, 0.53],
    bank[1],
    bank[2],
    [0.85, 0, 1.54],
    [1.04, 0, 0.08],
    bank[5],
    bank[6],
  ]
  const held: Point[] = [
    [0.33, 0, 1.24],
    bank[1],
    bank[2],
    [1.98, 0, 1.49],
    [1.19, 0, 0.89],
    bank[5],
    bank[6],
  ]
  const redirect = ease(t, 211.88, 214.02)
  const rest = mix(reunion[i], held[i], redirect)
  if (i === 0) rest[2] -= 0.56 * Math.sin(redirect * Math.PI)
  const deploy = ease(t, 179.1 + 0.04 * i, 182.08 + 0.07 * i)
  return mix(mix(firing[i], station, deploy), rest, talk)
}

function workBodies(s: Stage, { t, voice }: Beat) {
  const speech = ease(t, 207.97, 209.35) * (1 - ease(t, 212.08, 214))
  const strength = accent(t, [184.3, 188.12, 189.5])
  for (const [i, [civil, person]] of s.figures.entries()) {
    civil.root.visible = false
    person.root.visible = true
    const at = workAt(t, i),
      past = workAt(t - 0.05, i)
    const speed = Math.min(0.91, Math.hypot(at[0] - past[0], at[2] - past[2]) * 11)
    const ready = [2.92, 2.51, 2.68, -2.61, -2.91, -2.87, 2.99][i]
    const yaw = lerp(i % 2 ? 0.47 : -0.31, ready, ease(t, 180.09 + 0.05 * i, 181.48 + 0.06 * i))
    const facing = lerp(yaw, [1.27, 2.51, 2.68, -2.19, -1.21, -2.87, 2.99][i], speech)
    const exertion = [
      0.64 * accent(t, [200.5, 202.23, 204.0]),
      0.8 * strength,
      0.69 * strength,
      0.48 * accent(t, [191.5, 193.66, 196.1]),
      0.68 * accent(t, [181.42, 183, 187.1]),
      0.74 * accent(t, [195.8, 197.1, 198.8]),
      0.13,
    ][i]
    act(person, {
      at,
      yaw: facing,
      t,
      speed,
      hand: exertion + 0.24 * voice(ids[i]) + 0.22 * speech,
      crouch: 0.49 * exertion,
      gaze: i === 0 ? -0.22 * speech : 0,
      jaw: voice(ids[i]),
    })
  }
}

function propAtHand(prop: T.Object3D, actor: Stage['figures'][number][number]) {
  const hand = actor.root.getObjectByName('hand-right')
  hand?.getWorldPosition(prop.position)
}

function workProps(s: Stage, t: number) {
  const unit = (i: number) => s.figures[i][1]
  const brace = accent(t, [184.0, 187.97, 189.56]),
    sweep = accent(t, [195.59, 197.47, 198.67])
  const yank = accent(t, [181.19, 183.24, 186.74])
  const lift = accent(t, [200.18, 202.38, 204.2])
  const purple = workAt(t, 4),
    green = workAt(t, 1),
    blue = workAt(t, 2),
    orange = workAt(t, 5),
    yellow = workAt(t, 3),
    pink = workAt(t, 0)
  if (t >= 181.54 && t < 187.1)
    grip(unit(4), [purple[0] - 0.21, 0.81 - 0.31 * yank, purple[2] - 0.26])
  if (t >= 184.19 && t < 189.69)
    grip(unit(1), [green[0] + 0.27, 1.02 - 0.21 * brace, green[2] - 0.28])
  if (t >= 186.76 && t < 189.5) grip(unit(2), [blue[0] + 0.16, 0.71 - 0.2 * brace, blue[2] - 0.3])
  if (t >= 191.7 && t < 196.2) grip(unit(3), [yellow[0] + 0.16, 0.71, yellow[2] - 0.31])
  if (t >= 195.17 && t < 199.29) {
    grip(unit(5), [orange[0] - 0.26 + 0.51 * sweep, 0.85, orange[2] - 0.26])
    grip(unit(5), [orange[0] - 0.45 + 0.46 * sweep, 0.99, orange[2] - 0.23], 0)
  }
  if (t >= 200.84 && t < 204.1) grip(unit(0), [pink[0] + 0.25, 0.87 + 0.38 * lift, pink[2] - 0.24])
  for (const [prop, i, on, duration] of [
    [s.bar, 1, 183.71, 6.37],
    [s.broom, 5, 194.48, 5.25],
    [s.dryer, 3, 191.61, 4.87],
    [s.bottle, 0, 200.2, 4.21],
  ] as const) {
    prop.visible = t >= on && t < on + duration
    propAtHand(prop, unit(i))
  }
  s.bar.rotation.set(0.36 + 0.62 * brace, 0, -0.35 + 0.44 * brace)
  s.broom.rotation.set(0.11 + 0.45 * sweep, -0.21, 0.22 - 1.1 * sweep)
  s.dryer.rotation.set(0.49, Math.PI * 0.89, -0.4)
  s.bottle.rotation.set(-0.42 * lift, Math.PI * 0.43, 0.24)
  const trio = accent(t, [208.74, 211.36, 212.33])
  if (trio > 0.02) {
    const trioAt = [workAt(t, 0), workAt(t, 4), workAt(t, 3)]
    const target = [unit(0), unit(4), unit(3)]
    target.forEach((person, i) =>
      grip(
        person,
        [
          trioAt[i][0] + [0.36, -0.29, -0.19][i],
          0.91 + 0.14 * trio,
          trioAt[i][2] + [0.11, 0.16, -0.25][i],
        ],
        i === 1 ? 0 : 1,
      ),
    )
  }
  const hand = unit(4).root.getObjectByName('hand-right')!.getWorldPosition(new T.Vector3())
  const bolt = new T.Vector3(...anchor)
  const axis = hand.clone().sub(bolt)
  s.cord.visible = t >= 182.58 && t < 187.14
  s.clip.visible = t >= 182.58
  s.cord.position.copy(hand).add(bolt).multiplyScalar(0.5)
  s.cord.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.clone().normalize())
  s.cord.scale.y = axis.length()
  s.dry.visible = t >= 192.03
  s.dry.scale.x = 0.04 + 0.86 * ease(t, 192.03, 194.56)
  s.tank.update({ time: t, strike: 232.22, push: 0.36 * yank + 1.24 * brace })
  for (const [i, p] of s.spray.entries()) {
    const age = t - 201.83 - i * 0.018
    const progress = ease(age, 0, 0.66)
    p.visible = age > 0 && age < 0.85
    p.position
      .copy(s.bottle.position)
      .add(
        new T.Vector3(
          2.4 * progress,
          1.77 * progress + 0.1 * Math.sin(i * 2.7),
          -2.3 * progress + 0.12 * Math.cos(i * 2.7),
        ),
      )
  }
}

function placeMinions(s: Stage, t: number) {
  for (const [i, enemy] of s.minions.entries()) {
    const staged = t < 154
    const pair = i < 2 && !staged
    const approach = staged ? ease(t, 148.8 + i * 0.1, 153.5) : ease(t, 193.38 + i * 0.12, 196.86)
    const skid = pair ? ease(t, 197.18 + i * 0.16, 198.59 + i * 0.18) : 0
    const stride = 0.075 * Math.sin(t * 12.7 + i) * Math.sin(Math.PI * approach)
    enemy.visible = i < (staged ? 5 : 6)
    enemy.position.set(
      pair ? 2.45 + i * 0.58 + skid * (1.02 + i * 0.18) : -4.4 + i * 0.44,
      Math.max(0, stride) + 0.19 * Math.sin(Math.PI * skid),
      pair ? lerp(-1.26, -0.34, approach) - skid * 0.26 : lerp(-4.16, -2.38, approach),
    )
    enemy.rotation.set(0, 0.4 + i * 0.15, skid * (-1.32 - 0.12 * i) + 0.11 * stride)
  }
  for (const [i, p] of s.water.entries()) {
    const time = (t * 0.82 + i * 0.073) % 1
    p.position.set(
      0.9 + 0.49 * Math.sin(i * 1.79) * time,
      0.11 + 0.29 * Math.sin(time * Math.PI),
      -1.68 + 1.28 * time,
    )
    p.visible = true
  }
}

function fightView(camera: T.PerspectiveCamera, t: number) {
  const shots: [number, Parameters<typeof sight>[1]][] = [
    [144.32, { from: [-1.42, 1.56, 2.14], look: [-0.12, 1.12, -0.17], fov: 48 }],
    [147.3, { from: [2.09, 1.54, 0.21], look: [0.23, 0.9, -0.55], fov: 42 }],
    [150.7, { from: [-0.95, 1.43, -0.12], look: [0.54, 0.77, -0.94], fov: 55 }],
    [152.23, { from: [-4.9, 1.68, 3.56], look: [-0.96, 0.85, -0.44], fov: 45 }],
    [154, { from: [1.83, 1.64, 4.2], look: [0.12, 1.27, 2.51], fov: 42 }],
    [181.26, { from: [4.18, 2.41, 5.5], look: [0.4, 0.83, 0.5], fov: 48 }],
    [184.27, { from: [3.43, 1.31, -0.17], look: [1.78, 0.74, -1.01], fov: 43 }],
    [186.76, { from: [-2.22, 1.19, -0.68], look: [-0.46, 0.91, -0.82], fov: 43 }],
    [189.58, { from: [1.59, 1.32, -0.32], look: [0.35, 0.61, -1.25], fov: 46 }],
    [191.23, { from: [0.45, 1.38, -1.67], look: [0.18, 0.99, -0.48], fov: 50 }],
    [194.72, { from: [2.88, 1.4, -1.3], look: [1.9, 0.73, 0.45], fov: 45 }],
    [197.22, { from: [3.95, 1.43, -1.48], look: [2.96, 0.79, -0.56], fov: 52 }],
    [199.24, { from: [4.31, 1.68, 2.02], look: [3.37, 0.7, -0.47], fov: 47 }],
    [200.22, { from: [1.7, 2.29, 4.35], look: [1.24, 1.46, -1.2], fov: 47 }],
    [203.1, { from: [-3.19, 1.55, -0.56], look: [-1.52, 1.17, -0.41], fov: 46 }],
    [209.04, { from: [-2.09, 1.79, 3.91], look: [-0.49, 1.14, 0.32], fov: 42 }],
    [211.03, { from: [-0.36, 1.49, -1.24], look: [-0.12, 1.16, 0.53], fov: 49 }],
    [212.47, { from: [2.85, 1.42, 1.78], look: [0.4, 1.1, 0.59], fov: 47 }],
    [214.1, { from: [4.75, 2.25, 5.49], look: [0.42, 0.9, 0.36], fov: 45 }],
  ]
  const index = Math.max(
    0,
    shots.findIndex(([end]) => t < end),
  )
  if (t >= 180 && t < 181.26) {
    const turn = ease(t, 180.0, 181.25)
    sight(camera, {
      ...shots[index][1],
      from: mix([0, 1.14, 9.5], [4.18, 2.41, 5.5], turn),
      look: mix([0.08, 1.14, 0.72], [0.4, 0.83, 0.5], turn),
      fov: 43 + 5 * turn,
    })
    return
  }
  sight(camera, shots[index][1])
}

export function prepareReworkFight(camera: T.PerspectiveCamera, renderer: T.WebGLRenderer) {
  const s = canyon(),
    park = prepareReworkPark(camera, renderer),
    ridge = prepareReworkRidge(camera, renderer)
  return (t: number, voice: Voices) => {
    if ((t >= 200.22 && t < 201.42) || (t >= 202.3 && t < 205.23)) return ridge(t, voice)
    if (t >= 205.23 && t < 208.1) return park(82.65 + (t - 205.23) * 0.76, () => 0)
    if (t < 154) diagnostic(s, { t, voice })
    else {
      workBodies(s, { t, voice })
      workProps(s, t)
      placeMinions(s, t)
    }
    fightView(camera, t)
    renderer.render(s.scene, camera)
  }
}
