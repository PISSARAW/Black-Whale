import * as T from 'three'
import { settleOn } from '../../../succession-opening/onirique/contact'
import { box, group, oval } from '../models/geometry'
import { cleaners, makeCleaner } from '../models/heroes'
import { makeMangaGrafino, makeMinions } from '../models/manga-villains'
import { canyonX, makeCliffSet } from './cleaners-cliff-set'
import { makeBarrage } from './graffino-v4-barrage'
import { cleanerTool, fusionHand } from './tour-manga-fusion'
import { part, preserveRig, reachJoint } from './tour-pose'
import { drawRelay, movement, relayProps, workContacts } from './graffino-v5-contacts'

export const { smoothstep: ease, lerp } = T.MathUtils

export const colors = ['pink', 'green', 'blue', 'yellow', 'purple', 'orange', 'red'] as const

export const starts = [154, 156.25, 158.46, 161.83, 164.08, 166.29, 168.54]

const strike = 232.22

export type Point = T.Vector3Tuple

export const arrival: Point[] = [
  [1.11, 0, 1.45],
  [-2.16, 0, 2.55],
  [-0.91, 0, 2.5],
  [1.89, 0, 2.46],
  [0.3, 0, 1.34],
  [2.91, 0, 2.04],
  [0.11, 0, 3.04],
]

export const stations: Point[] = [
  [-3.24, 0, 1.36],
  [-2.18, 0, 0.9],
  [-1.04, 0, 1.64],
  [1.13, 0, 0.96],
  [2.19, 0, 0.73],
  [3.27, 0, 1.84],
  [0.07, 0, 2.92],
]

export const firing: Point[] = [
  [-3.37, 0, 1.27],
  [-2.27, 0, 1.7],
  [-1.12, 0, 2.11],
  [1.18, 0, 2.11],
  [2.34, 0, 1.7],
  [3.41, 0, 1.27],
  [0.02, 0, 2.54],
]

export const bank: Point[] = [
  [-2.74, 0, 0.95],
  [-1.57, 0, 0.27],
  [-0.61, 0, 1.12],
  [1.48, 0, 1.19],
  [2.17, 0, 0.13],
  [3.18, 0, 0.48],
  [0.39, 0, 2.24],
]

export const beats = [
  [4, 180.45, 182.1, 184.15],
  [1, 183.63, 185.15, 188.23],
  [2, 186.44, 188.73, 191.08],
  [3, 191.23, 193.37, 195.76],
  [5, 194.65, 196.56, 198.9],
  [0, 201.03, 202.21, 202.85],
  [4, 219.02, 220.23, 223.4],
  [1, 220.2, 221.45, 224.45],
  [2, 221.6, 223.08, 225.52],
  [3, 224.12, 225.28, 227.11],
  [5, 225.34, 226.62, 228.63],
  [0, 227.34, 229.18, 231.2],
  [6, 229.03, 232.15, 234.08],
]

export function between(from: Point, to: Point, p: number): Point {
  return [lerp(from[0], to[0], p), lerp(from[1], to[1], p), lerp(from[2], to[2], p)]
}

export function pulse(t: number, marks: number[]) {
  return ease(t, marks[0], marks[1]) * (1 - ease(t, marks[1] + 0.14, marks[2]))
}

function view(camera: T.PerspectiveCamera, d: { at: Point; focus: Point; fov: number }) {
  camera.up.set(0, 1, 0)
  camera.position.set(canyonX + d.at[0], d.at[1], d.at[2])
  camera.lookAt(canyonX + d.focus[0], d.focus[1], d.focus[2])
  camera.fov = d.fov
  camera.updateProjectionMatrix()
}

function figure(set: T.Group, index: number, armored: boolean) {
  const { root } = makeCleaner(
    cleaners.find(({ id }) => id === colors[index])!,
    armored,
  )
  set.add(root)
  const tool = cleanerTool(root, colors[index])
  const parts = (label: string) => ['left', 'right'].map((side) => part(root, label + '-' + side)!)
  return {
    root,
    tool,
    reset: preserveRig(root),
    head: part(root, 'head')!,
    mouth: part(root, 'face-mouth'),
    grip: reachJoint(root, 'arm', 'right'),
    feet: parts('foot'),
    arm: parts('shoulder'),
    elbow: parts('elbow'),
    hip: parts('hip'),
    knee: parts('knee'),
  }
}

type Figure = ReturnType<typeof figure>

export type Motion = {
  at: Point
  heading: number
  t: number
  action: number
  crouch: number
  gait: number
  jaw: number
}

function body(rig: Figure, motion: Motion) {
  const { at, heading, t, action, crouch, gait, jaw } = motion
  rig.reset()
  rig.root.position.set(...at)
  rig.root.rotation.y = heading
  const leg = Math.sin(t * 11.4) * gait
  rig.hip[0].rotation.x += 0.46 * leg - 0.27 * crouch
  rig.hip[1].rotation.x -= 0.46 * leg + 0.27 * crouch
  rig.knee[0].rotation.x += 0.58 * Math.max(0, leg) + 0.62 * crouch
  rig.knee[1].rotation.x += 0.58 * Math.max(0, -leg) + 0.62 * crouch
  rig.arm[0].rotation.x += -0.23 - 0.66 * action - 0.35 * leg
  rig.arm[1].rotation.x += -0.19 - 0.79 * action + 0.35 * leg
  rig.arm[0].rotation.z -= 0.13 + 0.16 * action
  rig.arm[1].rotation.z += 0.14 + 0.14 * action
  rig.elbow[0].rotation.x -= 0.33 + 0.47 * action
  rig.elbow[1].rotation.x -= 0.24 + 0.54 * action
  rig.head.rotation.x += 0.13 * crouch - 0.09 * action + 0.047 * jaw
  if (rig.mouth) rig.mouth.scale.y = 0.79 + 2.1 * jaw
  rig.tool.rotation.set(0.13 + 0.36 * action, 0.12, -0.46 + 0.74 * action)
  settleOn(rig.root, rig.feet)
}

function trajectory(set: T.Group) {
  const origin: Point = [2.84, 7.99, -7.01]
  const target: Point = [0.38, 0.52, -0.65]
  const cover = oval(set, 'couvert du V', {
    radii: [0.75, 0.53, 0.44],
    at: target,
    color: 0xa57e68,
  })
  const bolt = oval(set, 'projectile de Graffino', {
    radii: [0.084, 0.1, 0.23],
    at: origin,
    color: 0xfd963d,
    metal: 0.16,
  })
  const flash = new T.PointLight(0xff9e4e, 0, 13)
  flash.position.set(...target)
  set.add(flash)
  const debris = Array.from({ length: 24 }, (_, i) =>
    oval(set, 'fragment de couvert', {
      radii: [0.09 + (i % 4) * 0.043, 0.08 + (i % 3) * 0.041, 0.095],
      at: target,
      color: [0xab8066, 0xd19567, 0x8c665b][i % 3],
    }),
  )
  const image = document.createElement('canvas')
  image.width = image.height = 96
  const ink = image.getContext('2d')!
  const halo = ink.createRadialGradient(48, 48, 0, 48, 48, 46)
  halo.addColorStop(0, 'rgba(255,244,198,1)')
  halo.addColorStop(0.24, 'rgba(255,169,74,.86)')
  halo.addColorStop(1, 'rgba(255,83,22,0)')
  ink.fillStyle = halo
  ink.fillRect(0, 0, 96, 96)
  const fire = new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(image),
      color: 0xffc36a,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
    }),
  )
  set.add(fire)
  const sparks = Array.from({ length: 20 }, (_, i) =>
    oval(set, 'étincelle du point d’impact', {
      radii: [0.027, 0.065, 0.027],
      at: target,
      color: i % 2 ? 0xffb636 : 0xfbe0a4,
      metal: 0.18,
    }),
  )
  return (t: number) => {
    const progress = ease(t, 177.47, 178)
    const age = Math.max(0, t - 178)
    cover.visible = t < 178
    fire.visible = t >= 178 && age < 1.22
    fire.position.set(target[0], target[1] + 0.52 + 1.32 * age, target[2])
    fire.scale.set(2.82 + 2.38 * age, 2.58 + 2.71 * age, 1)
    fire.material.opacity = 0.96 * Math.exp(-age * 2.65)
    bolt.visible = t >= 177.47 && t < 178
    bolt.position.set(...between(origin, target, progress))
    bolt.lookAt(canyonX + target[0], target[1], target[2])
    flash.intensity = t >= 178 ? 185 * Math.exp(-age * 5.2) : 0
    for (const [i, rock] of debris.entries()) {
      const dt = Math.min(1.51, age)
      rock.visible = age > 0
      rock.position.set(
        target[0] + Math.sin(i * 3.2) * dt * 1.82,
        Math.max(0.085, 0.41 + dt * (2.91 + 0.14 * (i % 7)) - 3.15 * dt * dt),
        target[2] + dt * Math.cos(i * 4.7) * 1.29,
      )
      rock.rotation.set(dt * (i % 6), dt * (i % 9) * 0.54, 0.17 + dt * 1.87)
    }
    for (const [i, spark] of sparks.entries()) {
      spark.visible = age > 0 && age < 0.89
      spark.position.set(
        target[0] + Math.sin(i * 4.28) * age * 3.29,
        target[1] + age * (3.74 + (i % 6)) - 6.1 * age * age,
        target[2] + Math.cos(i * 3.76) * age * 2.18,
      )
    }
  }
}

function makeHands(set: T.Group) {
  const root = group('les sept index au premier contact', set, [0.02, 1.1, 1.03])
  root.userData.finalCut = true
  const hands = colors.map((name, i) => ({
    mesh: fusionHand(root, name),
    angle: (i * Math.PI * 2) / 7,
  }))
  return (t: number) => {
    root.visible = t >= 216.25 && t < 219.11
    if (!root.visible) return
    hands.forEach(({ mesh, angle }, i) => {
      const pass = ease(t, i === 6 ? 216.25 : 216.36 + i * 0.025, 216.68)
      const radius = lerp(1.27, 0.377, pass)
      mesh.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius)
      mesh.rotation.y = angle + Math.PI
    })
  }
}

function enemyMotion(minions: T.Group[], t: number) {
  for (const [i, actor] of minions.entries()) {
    const lane = (i - 4.5) * 0.82
    const arrive = ease(t, 145 + i * 0.24, 153.4 + (i % 4) * 0.24)
    const blow = pulse(t, [155.42 + i * 1.83, 156.02 + i * 1.83, 158.25 + i * 1.83])
    const advance = ease(t, 180.0, 185.3)
    const stagger = pulse(t, [
      195.54 + (i % 2) * 0.24,
      196.53 + (i % 2) * 0.24,
      198.0 + (i % 2) * 0.21,
    ])
    const thrown = ease(t, strike + 0.03 * (i % 4), strike + 1.44 + i * 0.035)
    const z = lerp(
      lerp(-4.75 - (i % 3) * 0.5, -0.81 - (i % 3) * 0.62 - 0.64 * blow, arrive),
      -1.51 + 0.19 * (i % 4),
      advance,
    )
    actor.position.set(
      lerp(
        lane + 0.14 * Math.sin(t * 2 + i) + 0.38 * stagger,
        0.99 + Math.sin(i * 3.1) * 1.02,
        thrown,
      ),
      0.1 +
        0.065 * Math.abs(Math.sin(t * 10 + i * 0.8)) +
        0.23 * blow +
        1.49 * Math.sin(thrown * Math.PI),
      lerp(z - 0.52 * stagger, -2.8 - 0.07 * (i % 4), thrown),
    )
    actor.rotation.set(
      0.13 + 0.31 * blow + 1.78 * thrown,
      0.21 * Math.sin(i),
      0.16 * Math.sin(t * 6 + i) + stagger * 0.83,
    )
    actor.visible = t > 145.68 && thrown < 0.994
  }
}

function cameraStage(camera: T.PerspectiveCamera, t: number) {
  if (t >= 170.79 && t < 171.9) {
    view(camera, { at: [4.23, 8.44, -3.76], focus: [2.72, 7.84, -7.41], fov: 40 })
    return
  }
  if (t >= 154 && t < 171.9) {
    const i = Math.max(
      0,
      starts.findIndex((start, i) => t >= start && t < (starts[i + 1] ?? 171)),
    )
    const [x, , z] = stations[i]
    const advance = ease(t, starts[i], starts[i] + 2.22)
    const low = i === 1 || i === 3 || i === 5 ? 1.03 : 1.82
    view(camera, {
      at: [x + lerp(1.28, 0.86, advance), low + 0.18 * advance, z + 4.31],
      focus: [x - 0.21 * advance, 0.91, z - 0.29],
      fov: 39,
    })
    return
  }
  if (t >= 171.9 && t < 180) {
    view(camera, {
      at: [0, 1.14, 9.91 - 0.41 * ease(t, 172, 176)],
      focus: [0.08, 1.14, 0.72],
      fov: 43,
    })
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
    const drain = ease(t, 233.12, 235.6)
    view(camera, {
      at: [-3.39 + 2.93 * drain, 2.74 + 0.26 * drain, 1.02 - 0.38 * drain],
      focus: [1.04 + 1.94 * drain, 0.63 - 0.33 * drain, -1.93 - 0.89 * drain],
      fov: 46,
    })
    return
  }
  if (t >= 219.11) {
    const side = t < 224.12 ? 2.94 : t < 227.34 ? -2.64 : 2.55
    view(camera, {
      at: [side, 1.41, 3.57],
      focus: [t < 224.12 ? 0.97 : -0.2, 0.74, -0.72],
      fov: 42,
    })
    return
  }
  if (t >= 201.25 && t < 202.85) {
    view(camera, { at: [-4.02, 1.53, 2.84], focus: [-2.31, 1.15, 0.16], fov: 36 })
    return
  }
  if (t >= 208.7 && t < 214) {
    view(camera, { at: [3.18, 1.63, 3.8], focus: [1.14, 1.04, 1.17], fov: 36 })
    return
  }
  if (t >= 214 && t < 216.25) {
    view(camera, { at: [2.26, 1.44, 4.52], focus: [0.53, 1.2, 2.17], fov: 32 })
    return
  }
  if (t >= 180) {
    view(camera, {
      at: [t < 186.44 ? -3.75 : 3.76, 1.69, 5.07],
      focus: [0.44, 0.77, -0.33],
      fov: 49,
    })
    return
  }
  if (t >= 147.45 && t < 150.4) {
    view(camera, { at: [-1.23, 1.88, 3.3], focus: [0.96, 0.38, -1.53], fov: 34 })
    return
  }
  const blue = t >= 141.08 && t < 144.2
  view(camera, {
    at: blue ? [2.96, 1.61, 4.71] : [3.14, 2.12, 6.99],
    focus: blue ? [-0.91, 1.22, 2.16] : [0.55, 1.09, 0.47],
    fov: blue ? 32 : 46,
  })
}

export function prepareV5Staging(camera: T.PerspectiveCamera) {
  const scene = new T.Scene()
  scene.background = new T.Color(0xe9b89d)
  scene.fog = new T.Fog(0xe9b89d, 15, 44)
  scene.add(new T.HemisphereLight(0xffeacb, 0x927491, 2.2))
  const sun = new T.DirectionalLight(0xffe5be, 2.1)
  sun.position.set(canyonX - 4, 8, 6)
  scene.add(sun)
  const set = makeCliffSet(scene)
  set.visible = true
  const ramp = box(set, 'passerelle depuis la crête', {
    size: [1.35, 0.19, 10.9],
    at: [4.1, 3.35, -3.25],
    color: 0x695a63,
  })
  ramp.rotation.x = 0.635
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
  monster.root.rotation.y = -0.22
  function update(t: number, voice: (id: string) => number) {
    const insert = t >= 216.25 && t < 219.11
    for (const [i, pair] of pairs.entries()) {
      const armor = Number(t >= starts[i] + 1.56)
      pair[0].root.visible = !armor && !insert
      pair[1].root.visible = Boolean(armor) && !insert
      pair[armor].tool.visible = Boolean(armor || t >= starts[i] + 0.32)
      body(pair[armor], { ...movement(t, i), jaw: voice(colors[i]) })
      if (i === 6 && t >= 214 && t < 216.25) {
        const d = ease(t, 214.21, 215.93)
        const palm = new T.Vector3(canyonX + 0.2, 1.21, 1.94 - 0.34 * d)
        pair[armor].grip.aim(palm, palm.clone().add(new T.Vector3(0.26, -0.28, 0.13)))
      }
    }
    enemyMotion(minions, t)
    barrage.root.visible = !insert && (t < 154 || t >= 180)
    barrage.update({
      time: t,
      strike,
      push: pulse(t, [187.4, 188.86, 190.41]),
      cable: t > 181.1 && t < strike + 0.41,
    })
    monster.root.visible = t >= 170.79 && t <= 179.25
    monster.arms[0].shoulder.rotation.x = -0.35 - 0.36 * ease(t, 170.75, 171.33)
    drawRelay(relay, t)
    blast(t)
    hands(t)
    contacts(t)
    cameraStage(camera, t)
  }
  return { scene, update }
}
