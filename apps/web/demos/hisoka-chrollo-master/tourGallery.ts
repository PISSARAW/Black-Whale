import * as T from 'three'
import { buildHumanFigure, type HumanLook } from '$film/tour/humanFigure'
import { humanAnimationRig } from '$film/tour/humanAnimation'
import { humanProfile, type HumanProfile } from '$film/tour/humanProfiles'
import { flat, makeSet } from '../../src/lib/scenery/arena/set'
import { box, rod, sign, stage, type Build } from './tourArchitecture'
import type { Point } from '../../src/lib/scenery/arena/types'

type Visitor = { at: Point; turn: number; variant?: number; woman?: boolean; seated?: boolean }

export function visitor(set: Build, person: Visitor) {
  const { at, turn, woman, seated, variant = 0 } = person
  const identity = woman ? 'arena-announcer-original' : `tower-witness-${variant}`
  const seen: HumanLook = {
    id: identity,
    kind: 'combatant',
    spaceId: 'heavens-arena',
    tierId: 'gallery',
    at: [0, 0],
    y: 0,
    size: 1,
    colour: 0x817375,
    stage: 0,
    hidden: false,
    human: { identity, role: 'witness', pose: 'idle', aura: 'none' },
  }
  const tuning: Partial<HumanProfile> = woman
    ? {
        build: 'slim',
        height: 0.95,
        shoulders: 0.87,
        face: 'narrow',
        hairStyle: 'bob',
        hair: 0x43322b,
        skin: 0xc19d85,
        jacket: 0x2d2930,
        trousers: 0x37343b,
        shirt: 0xd4cec3,
        expression: 'neutral',
        signatures: [],
      }
    : { jacket: [0x4d5057, 0x635954, 0x555b52, 0x5e5260][variant % 4], expression: 'neutral' }
  const model = buildHumanFigure({
    THREE: T,
    glow: flat,
    seen,
    profile: { ...humanProfile(seen), ...tuning },
  })
  const rig = humanAnimationRig(model.turns)!
  model.root.position.set(...at)
  model.root.rotation.y = turn
  if (seated) {
    for (const i of [0, 1]) {
      rig.legs[i].rotation.x = -1.39
      rig.knees[i].rotation.x = 1.45
    }
  }
  set.root.add(model.root)
  return { ...model, rig }
}

export function footsteps(set: Build, options: { x: number; z: number; outward?: boolean }) {
  const { x, z, outward } = options
  const p = visitor(set, { at: [x, 0, z], turn: outward ? 0 : Math.PI, variant: 2 })
  set.move.push((t) => {
    p.root.position.z = z + (outward ? 1 : -1) * (t * 1.41)
    p.root.position.y = Math.sin(t * Math.PI * 8) * 0.016
    for (const i of [0, 1]) {
      p.rig.legs[i].rotation.x = 0.45 * Math.sin(t * 12.5 + i * Math.PI)
      p.rig.knees[i].rotation.x = Math.max(0.035, 0.49 * Math.sin(t * 12.5 + i * Math.PI - 1))
    }
  })
  return p
}

function seat(set: Build, at: Point, color: number) {
  const [x, y, z] = at
  box(set, [0.51, 0.32, 0.088], { at: [x, y + 0.61, z + 0.22], color })
  for (const side of [-1, 1]) {
    box(set, [0.039, 0.53, 0.065], { at: [x + side * 0.235, y + 0.27, z + 0.198], color: 0x3e3e42 })
    box(set, [0.066, 0.048, 0.34], {
      at: [x + side * 0.238, y + 0.582, z + 0.075],
      color: 0x64636a,
    })
  }
  return box(set, [0.49, 0.054, 0.39], { at: [x, y + 0.401, z + 0.011], color })
}

function stands(set: Build) {
  box(set, [12, 0.24, 2.35], { at: [0, -0.13, -0.04], color: 0x505055 })
  box(set, [12, 0.4, 1.33], { at: [0, 0.09, -1.77], color: 0x626265 })
  box(set, [12, 0.56, 1.32], { at: [0, 0.26, -3.08], color: 0x545459 })
  for (const z of [-0.17, -1.46, -2.77]) {
    const height = z === -0.17 ? 0 : z === -1.46 ? 0.29 : 0.54
    for (let i = -6; i < 7; i++) seat(set, [0.69 * i, height, z], i % 2 ? 0x555058 : 0x605860)
  }
  for (const x of [-3.72, 3.72]) rod(set, [x, 0.05, 1.1], [x, 1.23, -3.47])
  rod(set, [-6, -0.01, 1.13], [6, -0.01, 1.13])
}

export function galleryTicket(set: Build) {
  backdrop(set, 351, -5.8)
  stands(set)
  const ticket = sign(set, [0.0, 0.432, -0.155], {
    text: 'ROW  C   ·   12',
    width: 0.32,
    paper: true,
  })
  ticket.rotation.set(-Math.PI / 2, 0, Math.PI - 0.12)
}

function guest(set: Build, options: Visitor & { movement?: number }) {
  const { movement = 0.2 } = options
  const p = visitor(set, options)
  set.move.push((t) => {
    p.rig.head.rotation.y = movement * Math.sin(t * Math.PI + (options.variant ?? 0) * 0.58)
    p.rig.head.rotation.x = -0.13 + 0.13 * t
  })
  return p
}

function rowFigures(set: Build, id: number) {
  for (const [i, x] of [-1.38, -0.69, 0, 0.69, 1.38].entries()) {
    if (id === 102 || id === 79 || id === 60 || (i === 2 && id === 45)) continue
    const p = guest(set, {
      at: [x, -0.34, -0.19],
      turn: Math.PI,
      woman: i === 2 || i === 4,
      seated: true,
      variant: i,
      movement: i === 2 ? -0.14 : 0.33,
    })
    if (id === 92 || id === 93)
      set.move.push((t) => {
        const rise = T.MathUtils.smoothstep(t - i * 0.057, 0.16, 0.61)
        p.root.position.y = -0.34 * (1 - rise)
        p.root.position.z = -0.19 - rise * (t * 0.47)
        for (const n of [0, 1]) {
          p.rig.legs[n].rotation.x = -1.4 * (1 - rise)
          p.rig.knees[n].rotation.x = 1.45 * (1 - rise)
        }
      })
  }
  for (const [i, x] of [-1.04, -0.25, 0.49, 1.09].entries()) {
    if (id === 102 || id === 79 || id === 60 || id === 93) continue
    guest(set, {
      at: [x, -0.1, -1.41],
      turn: Math.PI,
      seated: true,
      variant: i + 6,
      woman: i === 1,
    })
  }
}

function spectatorHands(set: Build, id: number) {
  if (![4, 7, 25, 48, 76, 85].includes(id)) return
  const p = guest(set, {
    at: [0, -0.32, -0.15],
    turn: 0.12,
    seated: true,
    woman: id === 4 || id === 7,
  })
  const card = sign(set, [0.1, 0.87, 0.39], {
    text: id === 85 ? '8:42' : 'ROW  C   ·   12',
    width: id === 85 ? 0.1 : 0.28,
    paper: true,
  })
  const fold = box(set, [0.002, 0.054, 0.003], { at: [0.113, 0.869, 0.393], color: 0x969388 })
  card.rotation.x = -0.52
  const hand = p.rig.arms[1]
  hand.rotation.x = -1.17
  hand.rotation.z = 0.3
  set.move.push((t) => {
    card.rotation.y = -0.24 + 0.49 * t
    fold.visible = id === 4
    hand.rotation.x = -1.17 - 0.41 * Math.sin(t * Math.PI)
    if (id === 7 || id === 76) card.visible = false
  })
}

export function gallery(set: Build, id: number) {
  backdrop(set, id >= 102 ? 356 : id >= 70 ? 355 : 351, -5.8)
  stands(set)
  rowFigures(set, id)
  spectatorHands(set, id)
  if (id === 45) {
    const chair = seat(set, [-0.07, 0.001, -0.13], 0x635963)
    set.move.push((t) => {
      chair.rotation.x = 1.15 * T.MathUtils.smoothstep(t, 0.27, 0.81)
    })
  }
  if (id === 79) box(set, [0.17, 2.3, 1.1], { at: [1.98, 1.16, -0.21], color: 0x989798 })
  if (id === 65 || id === 75) {
    rod(set, [-0.54, 0.1, -0.65], [-0.54, 1.25, -0.77])
    box(set, [0.18, 0.05, 0.18], { at: [-0.54, 0.038, -0.65], color: 0x88878a })
    rod(set, [-0.57, 1.23, -0.77], [0.42, 1.23, -0.77])
  }
}

function backdrop(set: Build, chapter: number, height: number) {
  const arena = makeSet(chapter)
  const plane = new T.Plane(new T.Vector3(0, 0, -1), -3.4)
  const clipped = new Map<T.Material, T.Material>()
  arena.root.traverse((node) => {
    if (!(node instanceof T.Mesh) || Array.isArray(node.material)) return
    const original = node.material as T.Material
    let material = clipped.get(original)
    if (!material) {
      material = original.clone()
      material.clippingPlanes = [plane]
      clipped.set(original, material)
    }
    node.material = material
  })
  arena.root.position.set(0, height, -17)
  set.root.add(arena.root)
}

function headset(set: Build, head: T.Object3D) {
  const accessory = stage()
  const back = new T.Mesh(new T.SphereGeometry(0.168, 23, 14), flat(0x43322b))
  back.position.set(0, -0.033, -0.146)
  back.scale.set(0.96, 1.28, 0.47)
  const band = new T.Mesh(new T.TorusGeometry(0.183, 0.012, 9, 40, Math.PI * 1.18), flat(0x3c3b40))
  band.position.y = 0.047
  band.rotation.z = -0.295
  accessory.root.add(back, band)
  for (const x of [-0.156, 0.156]) {
    const pad = new T.Mesh(new T.SphereGeometry(0.062, 18, 12), flat(0x45454b))
    pad.position.set(x * 1.2, -0.014, 0.003)
    pad.scale.set(0.47, 1.02, 0.85)
    accessory.root.add(pad)
  }
  rod(accessory, [0.188, -0.029, 0.028], [0.135, -0.11, 0.16]).scale.set(0.6, 1, 0.6)
  box(accessory, [0.035, 0.02, 0.027], { at: [0.117, -0.11, 0.171], color: 0x323236 })
  head.add(accessory.root)
  set.move.push(() => {
    accessory.root.visible = true
  })
}

export function booth(set: Build, id: number) {
  backdrop(set, id < 50 ? 351 : 355, -5.6)
  box(set, [2.6, 0.17, 2.6], { at: [0, -0.11, 0.1], color: 0x57575d })
  box(set, [1.96, 0.76, 0.61], { at: [0.16, 0.41, 0.8], color: 0x454448 })
  const surface = box(set, [2.07, 0.09, 0.76], { at: [0.16, 0.84, 0.78], color: 0x5f5e63 })
  surface.rotation.x = 0.13
  sign(set, [0.37, 0.918, 0.8], { text: 'ARENA  ·  LIVE', width: 0.49 }).rotation.x = -1.41
  for (const x of [-0.25, -0.13, -0.01, 0.11])
    box(set, [0.019, 0.035, 0.24], { at: [x, 0.902, 0.7], color: 0x8f8e91 })
  rod(set, [-0.85, 0.68, -0.92], [1.22, 0.68, -0.92])
  rod(set, [-0.85, 0.95, -0.92], [1.22, 0.95, -0.92])
  const announcer = guest(set, {
    at: [0.1, -0.03, -0.05],
    turn: id === 9 || id === 39 ? 3.0 : 0.3,
    woman: true,
    movement: id === 89 ? 0.035 : 0.24,
  })
  headset(set, announcer.rig.head)
  const arm = announcer.rig.arms[1]
  arm.rotation.x = -0.55
  arm.rotation.z = 0.37
  set.move.push((t) => {
    arm.rotation.x = -0.55 - (id === 89 ? 0.03 : 0.18) * t
  })
  const mouth = announcer.rig.head.getObjectByName('face-mouth')
  if (mouth) mouth.position.z += 0.013
  if (id === 87 && mouth)
    set.move.push((t) => {
      mouth.scale.y = 1 + 1.6 * Math.pow(Math.max(0, Math.sin(35 * t + 0.4)), 0.65)
    })
  if (id === 86) {
    const points: Point[] = [
      [-0.33, 0.85, 0.66],
      [-0.64, 0.72, 1.09],
      [-0.67, 0.39, 1.14],
      [-0.57, 0.24, 1.11],
      [-0.5, 0.24, 0.96],
    ]
    const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    set.root.add(new T.Mesh(new T.TubeGeometry(curve, 20, 0.02, 8, false), flat(0x262529)))
  }
  if (id === 88) {
    box(set, [0.064, 2.14, 0.14], { at: [-0.8, 1.25, 1.25], color: 0x79787a })
    const glass = box(set, [2.84, 1.63, 0.018], { at: [0.21, 1.28, 1.25], color: 0xa4a2a7 })
    glass.material = flat(0x838089, 0.23)
    glass.material.depthWrite = false
  }
}

export function structure(set: Build, id: number) {
  if ([55, 56, 114].includes(id)) {
    box(set, [12, 0.18, 10], { at: [0, 2.55, -1.05], color: 0x48484b })
    for (let i = -4; i <= 4; i++)
      box(set, [0.065, 0.089, 10], { at: [i * 1.1, 2.425, -1.05], color: 0x69676a })
    for (const x of [-1.4, 0.95, 2.7]) {
      box(set, [0.72, 0.1, 0.35], { at: [x, 2.364, -1.75 + x / 3], color: 0x414145 })
      box(set, [0.62, 0.05, 0.25], { at: [x, 2.289, -1.75 + x / 3], color: 0xd5d4ce })
    }
    return
  }
  backdrop(set, 356, -8.65)
  for (let i = 0; i < 9; i++) {
    box(set, [2.6, 0.27 + i * 0.13, 0.48], {
      at: [0, 0.19 + i * 0.063, -0.41 - i * 0.44],
      color: i % 2 ? 0x67666b : 0x535356,
    })
    box(set, [2.61, 0.026, 0.05], { at: [0, 0.34 + i * 0.129, -0.199 - i * 0.44], color: 0x848487 })
  }
  box(set, [0.17, 1.1, 3.97], { at: [1.23, 0.77, -2.14], color: 0x4e4e52 })
  rod(set, [1.27, 1.36, -0.29], [1.27, 2.27, -4.25])
  if (id === 111 || id === 108)
    box(set, [5.29, 0.44, 1.31], { at: [0, 1.97, -1.4], color: 0x59595d })
  if (id === 99) box(set, [8.5, 0.52, 0.2], { at: [0, 0.39, -0.45], color: 0x454549 })
}
