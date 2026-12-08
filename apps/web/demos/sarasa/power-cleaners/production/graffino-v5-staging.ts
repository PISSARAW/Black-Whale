import * as T from 'three'
import { settleOn } from '../../../succession-opening/onirique/contact'
import { box, group, oval, torus, tube } from '../models/geometry'
import { cleaners, makeCleaner } from '../models/heroes'
import { makeMangaGrafino, makeMinions } from '../models/manga-villains'
import { canyonX, makeCliffSet } from './cleaners-cliff-set'
import { makeBarrage } from './graffino-v4-barrage'
import { cleanerTool, fusionHand } from './tour-manga-fusion'
import { part, preserveRig, reachJoint } from './tour-pose'

const { smoothstep: ease, lerp } = T.MathUtils
const colors = ['pink', 'green', 'blue', 'yellow', 'purple', 'orange', 'red'] as const
const starts = [154, 156.25, 158.46, 161.83, 164.08, 166.29, 168.54]
const strike = 232.22
type Point = T.Vector3Tuple

const arrival: Point[] = [
  [1.11, 0, 1.45], [-2.16, 0, 2.55], [-.91, 0, 2.50], [1.89, 0, 2.46],
  [.30, 0, 1.34], [2.91, 0, 2.04], [.11, 0, 3.04],
]
const stations: Point[] = [
  [-3.24, 0, 1.36], [-2.18, 0, .90], [-1.04, 0, 1.64], [1.13, 0, .96],
  [2.19, 0, .73], [3.27, 0, 1.84], [.07, 0, 2.92],
]
const firing: Point[] = [
  [-3.37, 0, 1.27], [-2.27, 0, 1.70], [-1.12, 0, 2.11], [1.18, 0, 2.11],
  [2.34, 0, 1.70], [3.41, 0, 1.27], [.02, 0, 2.54],
]
const bank: Point[] = [
  [-2.74, 0, .95], [-1.57, 0, .27], [-.61, 0, 1.12], [1.48, 0, 1.19],
  [2.17, 0, .13], [3.18, 0, .48], [.39, 0, 2.24],
]
const beats = [
  [4,180.45,182.10,184.15], [1,183.63,185.15,188.23], [2,186.44,188.73,191.08],
  [3,191.23,193.37,195.76], [5,194.65,196.56,198.90], [0,201.03,202.21,202.85], [4,219.02,220.23,223.40],
  [1,220.20,221.45,224.45], [2,221.60,223.08,225.52], [3,224.12,225.28,227.11],
  [5,225.34,226.62,228.63], [0,227.34,229.18,231.20], [6,229.03,232.15,234.08],
]

function between(from: Point, to: Point, p: number): Point {
  return [lerp(from[0], to[0], p), lerp(from[1], to[1], p), lerp(from[2], to[2], p)]
}

function pulse(t: number, marks: number[]) {
  return ease(t, marks[0], marks[1]) * (1 - ease(t, marks[1] + .14, marks[2]))
}

function view(camera: T.PerspectiveCamera, d: { at: Point; focus: Point; fov: number }) {
  camera.up.set(0, 1, 0)
  camera.position.set(canyonX + d.at[0], d.at[1], d.at[2])
  camera.lookAt(canyonX + d.focus[0], d.focus[1], d.focus[2])
  camera.fov = d.fov
  camera.updateProjectionMatrix()
}

function figure(set: T.Group, index: number, armored: boolean) {
  const { root } = makeCleaner(cleaners.find(({ id }) => id === colors[index])!, armored)
  set.add(root)
  const tool = cleanerTool(root, colors[index])
  const parts = (label: string) => ['left', 'right'].map((side) => part(root, label + '-' + side)!)
  return { root, tool, reset: preserveRig(root), head: part(root, 'head')!, mouth: part(root, 'face-mouth'),
    grip: reachJoint(root, 'arm', 'right'), feet: parts('foot'), arm: parts('shoulder'), elbow: parts('elbow'), hip: parts('hip'), knee: parts('knee') }
}

type Figure = ReturnType<typeof figure>
type Motion = { at: Point; heading: number; t: number; action: number; crouch: number; gait: number; jaw: number }

function body(rig: Figure, motion: Motion) {
  const { at, heading, t, action, crouch, gait, jaw } = motion
  rig.reset()
  rig.root.position.set(...at)
  rig.root.rotation.y = heading
  const leg = Math.sin(t * 11.4) * gait
  rig.hip[0].rotation.x += .46 * leg - .27 * crouch
  rig.hip[1].rotation.x -= .46 * leg + .27 * crouch
  rig.knee[0].rotation.x += .58 * Math.max(0, leg) + .62 * crouch
  rig.knee[1].rotation.x += .58 * Math.max(0, -leg) + .62 * crouch
  rig.arm[0].rotation.x += -.23 - .66 * action - .35 * leg
  rig.arm[1].rotation.x += -.19 - .79 * action + .35 * leg
  rig.arm[0].rotation.z -= .13 + .16 * action
  rig.arm[1].rotation.z += .14 + .14 * action
  rig.elbow[0].rotation.x -= .33 + .47 * action
  rig.elbow[1].rotation.x -= .24 + .54 * action
  rig.head.rotation.x += .13 * crouch - .09 * action + .047 * jaw
  if (rig.mouth) rig.mouth.scale.y = .79 + 2.1 * jaw
  rig.tool.rotation.set(.13 + .36 * action, .12, -.46 + .74 * action)
  settleOn(rig.root, rig.feet)
}

function movement(t: number, i: number): Motion {
  const march = ease(t, 141.52, 153.22)
  const pose = ease(t, 171.94, 175.06)
  const deploy = ease(t, 179.1, 182.6)
  const warm = pulse(t, [starts[i] + .11, starts[i] + 1.37, starts[i] + 2.19])
  const finish = pulse(t, [231.38, 232.22, 234.66])
  const work = beats.filter(([id]) => id === i).reduce((n, a) => Math.max(n, pulse(t, a.slice(1))), 0)
  const start = between(arrival[i], stations[i], march)
  if (i === 0) {
    start[0] = lerp(arrival[i][0], stations[i][0], ease(t, 145.45, 151.10))
    start[2] = arrival[i][2] + 2.58 * ease(t, 141.52, 145.45) - 2.67 * ease(t, 151.10, 154.0)
  }
  if (i === 3) start[2] = lerp(arrival[i][2], stations[i][2], ease(t, 149.10, 153.22))
  const stay = between(between(start, firing[i], pose), bank[i], deploy)
  const unite = ease(t, 204.16, 209.48) * (1 - ease(t, 217.1, 221.23))
  const huddle = i === 0 ? [.33, 0, 1.24] : i === 4 ? [1.19, 0, .89] : [1.98, 0, 1.49]
  const advance = (i === 0 || i === 4 || i === 3) ? unite : 0
  if (advance > 0) {
    stay[0] = lerp(stay[0], huddle[0], advance) - (i === 0 ? .92 * Math.sin(Math.PI * advance) : 0)
    stay[2] = lerp(stay[2], huddle[2], advance) + Math.sin(Math.PI * advance) * (i === 0 ? 2.45 : .12)
  }
  const duck = pulse(t, [158.81,159.80,160.75]) * Number(i === 2)
  const glide = pulse(t, [166.47,167.33,168.55]) * Number(i === 5)
  const group = pulse(t, [171.94,174.30,175.23])
  const face = ease(t, 180.0, 181.81)
  return {
    at: [stay[0] - .36 * duck - .49 * glide, 0, stay[2] - .25 * (work + finish)],
    heading: lerp(i % 2 ? .47 : -.31, Math.PI - .34 * Math.sign(stay[0]), face),
    t, action: .12 + .44 * warm + .53 * work + .27 * finish,
    crouch: .06 + .41 * duck + .51 * glide + .21 * group + .14 * work,
    gait: .63 * Math.sin(Math.PI * march) + .41 * Math.sin(Math.PI * pose) + .36 * Math.sin(Math.PI * deploy) + .49 * Math.sin(Math.PI * advance), jaw: 0,
  }
}

function workContacts(set: T.Group) {
  const drain = group('canal aval découvert', set, [1.01, .01, -2.72])
  box(drain, 'lit de la troisième sortie', [4.67, .045, .78], [2.28, 0, -.07], 0x594454)
  for (const z of [-.47, .32]) box(drain, 'bord du canal', [4.72, .12, .075], [2.26, .06, z], 0x677c83)
  const flow = Array.from({ length: 28 }, (_, i) =>
    oval(drain, 'courant aval', [.12 + i % 4 * .042, .023, .10], [0, .039, 0], i % 6 === 0 ? 0xead8ef : 0x843d9e))
  const water = Array.from({ length: 18 }, (_, i) =>
    oval(set, 'eau sous le bord de la plaque', [.051 + (i % 3) * .04, .045, .098], [0, 0, 0], 0x9fdaf0))
  const link = tube(set, 'câble accroché au bord de la plaque', [2.18, .78, .08], [1.47, .51, -1.73], .026, .026, 0xba6dd8)
  const lever = tube(set, 'raclette sous le rebord', [-.84, .32, -.21], [.44, .10, -1.66], .035, .035, 0x6da67b)
  const hub = group('outils convergents', set, [.24, .136, -.28])
  for (const [i, id] of colors.entries()) {
    const theta = i * Math.PI * 2 / 7
    const color = cleaners.find((item) => item.id === id)!.color
    const from: Point = [Math.cos(theta) * 1.06, 0, Math.sin(theta) * 1.06]
    const end: Point = [Math.cos(theta) * .20, 0, Math.sin(theta) * .20]
    tube(hub, 'attache ' + id, from, end, .044, .052, color)
  }
  return (t: number) => {
    drain.visible = t >= 181.15
    flow.forEach((part, i) => {
      const travel = ease(t, 232.50 + i * .018, 234.12 + i * .044)
      part.visible = travel > .002
      part.position.set(travel * (3.18 + i % 5 * .25), .047, -.086 + .19 * Math.sin(i * 5.19))
    })
    const jet = Math.max(pulse(t,[187.52,188.79,190.51]), pulse(t,[222.18,223.20,225.01]))
    water.forEach((part, i) => {
      part.visible = jet > .06
      const step = (t * 4.2 + i * .213) % 1
      part.position.set(lerp(-.34, .77, step), .09 + .24 * Math.sin(Math.PI * step) * jet, lerp(.69, -1.81, step))
      part.scale.set(.045 + .09 * jet, .043, .115 + .094 * jet)
    })
    link.visible = (t >= 182.09 && t < 199) || (t >= 220.10 && t < 232.62)
    lever.visible = (t >= 184.65 && t < 189.56) || (t >= 221.28 && t < 232.61)
    lever.rotation.z = .18 * Math.max(pulse(t,[185.15,188.75,189.5]),pulse(t,[221.28,223.01,232.9]))
    hub.visible = t >= 219.11 && t <= 220.56
    hub.scale.setScalar(lerp(1.63, 1, ease(t, 219.11, 219.62)))
  }
}

function relayProps(set: T.Group) {
  const foam = Array.from({ length: 10 }, (_, i) =>
    oval(set, 'mousse déposée par Pink', [.13, .047, .11], [-2.64 + .151 * i, .044, 1.06], 0xf3eee6))
  const dry = oval(set, 'zone asséchée', [.76, .027, .64], [1.59, .022, .72], 0xd1a66e)
  const rail = tube(set, 'appui de la raclette', [-2.37, .82, .82], [-1.28, .82, .82], .027, .027, 0x699e73)
  const rope = tube(set, 'câble entre les deux ancrages', [1.68, .69, 1.43], [3.53, .69, 1.85], .022, .022, 0xb466de)
  const glows = colors.map((id) => {
    const hue = cleaners.find((item) => item.id === id)!.light
    const ring = torus(set, 'liseré du verrouillage ' + id, .48, .016, [0, 0, 0], hue, .13, 1.31)
    ring.rotation.x = Math.PI / 2
    return ring
  })
  return { foam, dry, rail, rope, glows }
}

function drawRelay(relay: ReturnType<typeof relayProps>, t: number) {
  relay.foam.forEach((value, i) => {
    value.visible = (t > 155.24 + i * .061 && t < 160.74) || t >= 202.01 && t < 202.55 || t > 227.14
    const roll = ease(t, 227.82, 231.44)
    if (t >= 202.01 && t < 202.55) {
      const flow = ease(t, 202.01 + i * .021, 202.20 + i * .022)
      value.position.set(-2.42 + flow * .71, .94 + flow * 1.77, .77 - flow * 3.64)
      return
    }
    value.position.set(lerp(-2.64 + .151 * i, .38 + .081 * i, roll), .044, lerp(1.06, -.69 - .034 * i, roll))
  })
  relay.dry.visible = t >= 162.8 && t <= 169.2 || t >= 192.7 && t <= 198.7
  relay.rail.visible = t >= 157.53 && t < 160.76
  relay.rope.visible = t >= 165.53 && t < 170.32
  relay.glows.forEach((ring, i) => {
    const p = ease(t, starts[i] + .16, starts[i] + 1.78)
    const lock = pulse(t, [starts[i] + .22, starts[i] + 1.51, starts[i] + 1.96])
    ring.visible = lock > .07
    ring.position.set(stations[i][0], lerp(.28, 1.54, p), stations[i][2])
    ring.scale.setScalar(.78 + .62 * lock)
  })
}

function trajectory(set: T.Group) {
  const origin: Point = [2.84, 7.99, -7.01]
  const target: Point = [.38, .52, -.65]
  const cover = oval(set, 'couvert du V', [.75, .53, .44], target, 0xa57e68)
  const bolt = oval(set, 'projectile de Graffino', [.084, .10, .23], origin, 0xfd963d, .16)
  const flash = new T.PointLight(0xff9e4e, 0, 13)
  flash.position.set(...target)
  set.add(flash)
  const debris = Array.from({ length: 24 }, (_, i) =>
    oval(set, 'fragment de couvert', [.09 + i % 4 * .043, .08 + i % 3 * .041, .095],
      target, [0xab8066, 0xd19567, 0x8c665b][i % 3]))
  const image = document.createElement('canvas')
  image.width = image.height = 96
  const ink = image.getContext('2d')!
  const halo = ink.createRadialGradient(48, 48, 0, 48, 48, 46)
  halo.addColorStop(0, 'rgba(255,244,198,1)')
  halo.addColorStop(.24, 'rgba(255,169,74,.86)')
  halo.addColorStop(1, 'rgba(255,83,22,0)')
  ink.fillStyle = halo
  ink.fillRect(0, 0, 96, 96)
  const fire = new T.Sprite(new T.SpriteMaterial({
    map: new T.CanvasTexture(image), color: 0xffc36a, depthWrite: false,
    transparent: true, blending: T.AdditiveBlending,
  }))
  set.add(fire)
  const sparks = Array.from({ length: 20 }, (_, i) =>
    oval(set, 'étincelle du point d’impact', [.027, .065, .027], target, i % 2 ? 0xffb636 : 0xfbe0a4, .18))
  return (t: number) => {
    const progress = ease(t, 177.47, 178)
    const age = Math.max(0, t - 178)
    cover.visible = t < 178
    fire.visible = t >= 178 && age < 1.22
    fire.position.set(target[0], target[1] + .52 + 1.32 * age, target[2])
    fire.scale.set(2.82 + 2.38 * age, 2.58 + 2.71 * age, 1)
    fire.material.opacity = .96 * Math.exp(-age * 2.65)
    bolt.visible = t >= 177.47 && t < 178
    bolt.position.set(...between(origin, target, progress))
    bolt.lookAt(canyonX + target[0], target[1], target[2])
    flash.intensity = t >= 178 ? 185 * Math.exp(-age * 5.2) : 0
    for (const [i, rock] of debris.entries()) {
      const dt = Math.min(1.51, age)
      rock.visible = age > 0
      rock.position.set(target[0] + Math.sin(i * 3.2) * dt * 1.82,
        Math.max(.085, .41 + dt * (2.91 + .14 * (i % 7)) - 3.15 * dt * dt),
        target[2] + dt * Math.cos(i * 4.7) * 1.29)
      rock.rotation.set(dt * (i % 6), dt * (i % 9) * .54, .17 + dt * 1.87)
    }
    for (const [i, spark] of sparks.entries()) {
      spark.visible = age > 0 && age < .89
      spark.position.set(target[0] + Math.sin(i * 4.28) * age * 3.29,
        target[1] + age * (3.74 + i % 6) - 6.1 * age * age, target[2] + Math.cos(i * 3.76) * age * 2.18)
    }
  }
}

function makeHands(set: T.Group) {
  const root = group('les sept index au premier contact', set, [.02, 1.10, 1.03])
  root.userData.finalCut = true
  const hands = colors.map((name, i) => ({ mesh: fusionHand(root, name), angle: i * Math.PI * 2 / 7 }))
  return (t: number) => {
    root.visible = t >= 216.25 && t < 219.11
    if (!root.visible) return
    hands.forEach(({ mesh, angle }, i) => {
      const pass = ease(t, i === 6 ? 216.25 : 216.36 + i * .025, 216.68)
      const radius = lerp(1.27, .377, pass)
      mesh.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius)
      mesh.rotation.y = angle + Math.PI
    })
  }
}

function enemyMotion(minions: T.Group[], t: number) {
  for (const [i, actor] of minions.entries()) {
    const lane = (i - 4.5) * .82
    const arrive = ease(t, 145 + i * .24, 153.4 + (i % 4) * .24)
    const blow = pulse(t, [155.42 + i * 1.83,156.02 + i * 1.83,158.25 + i * 1.83])
    const advance = ease(t, 180.0, 185.3)
    const stagger = pulse(t, [195.54 + (i % 2) * .24,196.53 + (i % 2) * .24,198.0 + (i % 2) * .21])
    const thrown = ease(t, strike + .03 * (i % 4), strike + 1.44 + i * .035)
    const z = lerp(lerp(-4.75 - (i % 3) * .50, -.81 - (i % 3) * .62 - .64 * blow, arrive), -1.51 + .19 * (i % 4), advance)
    actor.position.set(lerp(lane + .14 * Math.sin(t * 2 + i) + .38 * stagger, .99 + Math.sin(i * 3.1) * 1.02, thrown),
      .10 + .065 * Math.abs(Math.sin(t * 10 + i * .8)) + .23 * blow + 1.49 * Math.sin(thrown * Math.PI),
      lerp(z - .52 * stagger, -2.80 - .07 * (i % 4), thrown))
    actor.rotation.set(.13 + .31 * blow + 1.78 * thrown, .21 * Math.sin(i), .16 * Math.sin(t * 6 + i) + stagger * .83)
    actor.visible = t > 145.68 && thrown < .994
  }
}

function cameraStage(camera: T.PerspectiveCamera, t: number) {
  if (t >= 170.79 && t < 171.9) {
    view(camera, { at: [4.23, 8.44, -3.76], focus: [2.72, 7.84, -7.41], fov: 40 })
    return
  }
  if (t >= 154 && t < 171.9) {
    const i = Math.max(0, starts.findIndex((start, i) => t >= start && t < (starts[i + 1] ?? 171)))
    const [x, , z] = stations[i]
    const advance = ease(t, starts[i], starts[i] + 2.22)
    const low = (i === 1 || i === 3 || i === 5) ? 1.03 : 1.82
    view(camera, { at: [x + lerp(1.28, .86, advance), low + .18 * advance, z + 4.31],
      focus: [x - .21 * advance, .91, z - .29], fov: 39 })
    return
  }
  if (t >= 171.9 && t < 180) {
    view(camera, { at: [0, 1.14, 9.91 - .41 * ease(t, 172, 176)], focus: [.08, 1.14, .72], fov: 43 })
    return
  }
  if (t >= 216.25 && t < 219.11) {
    camera.up.set(0, 0, -1)
    camera.position.set(canyonX, 4.72, 1.036)
    camera.lookAt(canyonX, 1.06, 1.029)
    camera.fov = 43
    camera.updateProjectionMatrix()
    return
  }
  if (t >= 231.82) {
    const drain = ease(t, 233.12, 235.60)
    view(camera, { at: [-3.39 + 2.93 * drain, 2.74 + .26 * drain, 1.02 - .38 * drain],
      focus: [1.04 + 1.94 * drain, .63 - .33 * drain, -1.93 - .89 * drain], fov: 46 })
    return
  }
  if (t >= 219.11) {
    const side = t < 224.12 ? 2.94 : t < 227.34 ? -2.64 : 2.55
    view(camera, { at: [side, 1.41, 3.57], focus: [t < 224.12 ? .97 : -.20, .74, -.72], fov: 42 })
    return
  }
  if (t >= 201.25 && t < 202.85) {
    view(camera, { at: [-4.02, 1.53, 2.84], focus: [-2.31, 1.15, .16], fov: 36 })
    return
  }
  if (t >= 208.70 && t < 214) {
    view(camera, { at: [3.18, 1.63, 3.80], focus: [1.14, 1.04, 1.17], fov: 36 })
    return
  }
  if (t >= 214 && t < 216.25) {
    view(camera, { at: [2.26, 1.44, 4.52], focus: [.53, 1.20, 2.17], fov: 32 })
    return
  }
  if (t >= 180) {
    view(camera, { at: [t < 186.44 ? -3.75 : 3.76, 1.69, 5.07], focus: [.44, .77, -.33], fov: 49 })
    return
  }
  if (t >= 147.45 && t < 150.4) {
    view(camera, { at: [-1.23, 1.88, 3.30], focus: [.96, .38, -1.53], fov: 34 })
    return
  }
  const blue = t >= 141.08 && t < 144.2
  view(camera, { at: blue ? [2.96, 1.61, 4.71] : [3.14, 2.12, 6.99],
    focus: blue ? [-.91, 1.22, 2.16] : [.55, 1.09, .47], fov: blue ? 32 : 46 })
}

export function prepareV5Staging(camera: T.PerspectiveCamera) {
  const scene = new T.Scene()
  scene.background = new T.Color(0xe9b89d)
  scene.fog = new T.Fog(0xe9b89d, 15, 44)
  scene.add(new T.HemisphereLight(0xffeacb, 0x927491, 2.2))
  const sun = new T.DirectionalLight(0xffe5be, 2.10)
  sun.position.set(canyonX - 4, 8, 6)
  scene.add(sun)
  const set = makeCliffSet(scene)
  set.visible = true
  const ramp = box(set, 'passerelle depuis la crête', [1.35, .19, 10.9], [4.1, 3.35, -3.25], 0x695a63)
  ramp.rotation.x = .635
  const pairs = colors.map((_, i) => [figure(set, i, false), figure(set, i, true)])
  const minions = makeMinions(set)
  const barrage = makeBarrage(set)
  const relay = relayProps(set)
  const contacts = workContacts(set)
  const blast = trajectory(set)
  const hands = makeHands(set)
  const monster = makeMangaGrafino()
  set.add(monster.root)
  monster.root.position.set(2.84, 7.27, -7.01)
  monster.root.rotation.y = -.22
  function update(t: number, voice: (id: string) => number) {
    const insert = t >= 216.25 && t < 219.11
    for (const [i, pair] of pairs.entries()) {
      const armor = Number(t >= starts[i] + 1.56)
      pair[0].root.visible = !armor && !insert
      pair[1].root.visible = Boolean(armor) && !insert
      pair[armor].tool.visible = Boolean(armor || t >= starts[i] + .32)
      body(pair[armor], { ...movement(t, i), jaw: voice(colors[i]) })
      if (i === 6 && t >= 214 && t < 216.25) {
        const d = ease(t, 214.21, 215.93)
        const palm = new T.Vector3(canyonX + .20, 1.21, 1.94 - .34 * d)
        pair[armor].grip.aim(palm, palm.clone().add(new T.Vector3(.26, -.28, .13)))
      }
    }
    enemyMotion(minions, t)
    barrage.root.visible = !insert && (t < 154 || t >= 180)
    barrage.update({ time: t, strike, push: pulse(t,[187.4,188.86,190.41]), cable: t > 181.1 && t < strike + .41 })
    monster.root.visible = t >= 170.79 && t <= 179.25
    monster.arms[0].shoulder.rotation.x = -.35 - .36 * ease(t, 170.75, 171.33)
    drawRelay(relay, t)
    blast(t)
    hands(t)
    contacts(t)
    cameraStage(camera, t)
  }
  return { scene, update }
}
