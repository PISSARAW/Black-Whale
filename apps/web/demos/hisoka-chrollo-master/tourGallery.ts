import * as T from 'three'
import { buildHumanFigure, type HumanLook } from '$film/tour/humanFigure'
import { humanAnimationRig } from '$film/tour/humanAnimation'
import { humanProfile, type HumanProfile } from '$film/tour/humanProfiles'
import { flat, makeSet } from './set'
import { box, rod, sign, stage, type Build } from './tourArchitecture'
import type { Point } from './types'

type Visitor = { at: Point; turn: number; variant?: number; woman?: boolean; seated?: boolean }

export function visitor(set: Build, person: Visitor) {
  const { at, turn, woman, seated, variant = 0 } = person
  const identity = woman ? 'arena-announcer-original' : `tower-witness-${variant}`
  const seen: HumanLook = {
    id: identity, kind: 'combatant', spaceId: 'heavens-arena', tierId: 'gallery',
    at: [0, 0], y: 0, size: 1, colour: 0x817375, stage: 0, hidden: false,
    human: { identity, role: 'witness', pose: 'idle', aura: 'none' },
  }
  const tuning: Partial<HumanProfile> = woman ? {
    build: 'slim', height: .95, shoulders: .87, face: 'narrow', hairStyle: 'bob',
    hair: 0x43322b, skin: 0xc19d85, jacket: 0x2d2930, trousers: 0x37343b,
    shirt: 0xd4cec3, expression: 'neutral', signatures: [],
  } : { jacket: [0x4d5057, 0x635954, 0x555b52, 0x5e5260][variant % 4], expression: 'neutral' }
  const model = buildHumanFigure({ THREE: T, glow: flat, seen, profile: { ...humanProfile(seen), ...tuning } })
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
  set.move.push(t => {
    p.root.position.z = z + (outward ? 1 : -1) * (t * 1.41)
    p.root.position.y = Math.sin(t * Math.PI * 8) * .016
    for (const i of [0, 1]) {
      p.rig.legs[i].rotation.x = .45 * Math.sin(t * 12.5 + i * Math.PI)
      p.rig.knees[i].rotation.x = Math.max(.035, .49 * Math.sin(t * 12.5 + i * Math.PI - 1))
    }
  })
  return p
}

function seat(set: Build, at: Point, color: number) {
  const [x, y, z] = at
  box(set, [.51, .32, .088], [x, y + .61, z + .22], color)
  for (const side of [-1, 1]) {
    box(set, [.039, .53, .065], [x + side * .235, y + .27, z + .198], 0x3e3e42)
    box(set, [.066, .048, .34], [x + side * .238, y + .582, z + .075], 0x64636a)
  }
  return box(set, [.49, .054, .39], [x, y + .401, z + .011], color)
}

function stands(set: Build) {
  box(set, [12, .24, 2.35], [0, -.13, -.04], 0x505055)
  box(set, [12, .4, 1.33], [0, .09, -1.77], 0x626265)
  box(set, [12, .56, 1.32], [0, .26, -3.08], 0x545459)
  for (const z of [-.17, -1.46, -2.77]) {
    const height = z === -.17 ? 0 : z === -1.46 ? .29 : .54
    for (let i = -6; i < 7; i++) seat(set, [.69 * i, height, z], i % 2 ? 0x555058 : 0x605860)
  }
  for (const x of [-3.72, 3.72]) rod(set, [x, .05, 1.1], [x, 1.23, -3.47])
  rod(set, [-6, -.01, 1.13], [6, -.01, 1.13])
}

export function galleryTicket(set: Build) {
  backdrop(set, 351, -5.8)
  stands(set)
  const ticket = sign(set, [.00,.432,-.155], { text: 'ROW  C   ·   12', width: .32, paper: true })
  ticket.rotation.set(-Math.PI / 2, 0, Math.PI - .12)
}

function guest(set: Build, options: Visitor & { movement?: number }) {
  const { movement = .2 } = options
  const p = visitor(set, options)
  set.move.push(t => {
    p.rig.head.rotation.y = movement * Math.sin(t * Math.PI + (options.variant ?? 0) * .58)
    p.rig.head.rotation.x = -.13 + .13 * t
  })
  return p
}

function rowFigures(set: Build, id: number) {
  for (const [i, x] of [-1.38, -.69, 0, .69, 1.38].entries()) {
    if (id === 102 || id === 79 || id === 60 || (i === 2 && id === 45)) continue
    const p = guest(set, { at: [x, -.34, -.19], turn: Math.PI, woman: i === 2 || i === 4,
      seated: true, variant: i, movement: i === 2 ? -.14 : .33 })
    if (id === 92 || id === 93) set.move.push(t => {
      const rise = T.MathUtils.smoothstep(t - i * .057, .16, .61)
      p.root.position.y = -.34 * (1 - rise)
      p.root.position.z = -.19 - rise * (t * .47)
      for (const n of [0, 1]) {
        p.rig.legs[n].rotation.x = -1.4 * (1 - rise)
        p.rig.knees[n].rotation.x = 1.45 * (1 - rise)
      }
    })
  }
  for (const [i, x] of [-1.04, -.25, .49, 1.09].entries()) {
    if (id === 102 || id === 79 || id === 60 || id === 93) continue
    guest(set, { at: [x, -.10, -1.41], turn: Math.PI, seated: true, variant: i + 6, woman: i === 1 })
  }
}

function spectatorHands(set: Build, id: number) {
  if (![4, 7, 25, 48, 76, 85].includes(id)) return
  const p = guest(set, { at: [0, -.32, -.15], turn: .12, seated: true, woman: id === 4 || id === 7 })
  const card = sign(set, [.10, .87, .39], { text: id === 85 ? '8:42' : 'ROW  C   ·   12', width: id === 85 ? .10 : .28, paper: true })
  const fold = box(set, [.002, .054, .003], [.113, .869, .393], 0x969388)
  card.rotation.x = -.52
  const hand = p.rig.arms[1]
  hand.rotation.x = -1.17
  hand.rotation.z = .30
  set.move.push(t => {
    card.rotation.y = -.24 + .49 * t
    fold.visible = id === 4
    hand.rotation.x = -1.17 - .41 * Math.sin(t * Math.PI)
    if (id === 7 || id === 76) card.visible = false
  })
}

export function gallery(set: Build, id: number) {
  backdrop(set, id >= 102 ? 356 : id >= 70 ? 355 : 351, -5.8)
  stands(set)
  rowFigures(set, id)
  spectatorHands(set, id)
  if (id === 45) {
    const chair = seat(set, [-.07, .001, -.13], 0x635963)
    set.move.push(t => { chair.rotation.x = 1.15 * T.MathUtils.smoothstep(t, .27, .81) })
  }
  if (id === 79) box(set, [.17, 2.3, 1.1], [1.98, 1.16, -.21], 0x989798)
  if (id === 65 || id === 75) {
    rod(set, [-.54, .10, -.65], [-.54, 1.25, -.77])
    box(set, [.18, .05, .18], [-.54, .038, -.65], 0x88878a)
    rod(set, [-.57, 1.23, -.77], [.42, 1.23, -.77])
  }
}

function backdrop(set: Build, chapter: number, height: number) {
  const arena = makeSet(chapter)
  const plane = new T.Plane(new T.Vector3(0, 0, -1), -3.4)
  const clipped = new Map<T.Material, T.Material>()
  arena.root.traverse(node => {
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
  const back = new T.Mesh(new T.SphereGeometry(.168, 23, 14), flat(0x43322b))
  back.position.set(0, -.033, -.146)
  back.scale.set(.96, 1.28, .47)
  const band = new T.Mesh(new T.TorusGeometry(.183, .012, 9, 40, Math.PI * 1.18), flat(0x3c3b40))
  band.position.y = .047
  band.rotation.z = -.295
  accessory.root.add(back, band)
  for (const x of [-.156, .156]) {
    const pad = new T.Mesh(new T.SphereGeometry(.062, 18, 12), flat(0x45454b))
    pad.position.set(x * 1.20, -.014, .003)
    pad.scale.set(.47, 1.02, .85)
    accessory.root.add(pad)
  }
  rod(accessory, [.188, -.029, .028], [.135, -.11, .160]).scale.set(.6, 1, .6)
  box(accessory, [.035, .020, .027], [.117, -.11, .171], 0x323236)
  head.add(accessory.root)
  set.move.push(() => { accessory.root.visible = true })
}

export function booth(set: Build, id: number) {
  backdrop(set, id < 50 ? 351 : 355, -5.6)
  box(set, [2.6, .17, 2.6], [0, -.11, .1], 0x57575d)
  box(set, [1.96, .76, .61], [.16, .41, .8], 0x454448)
  const surface = box(set, [2.07, .09, .76], [.16, .84, .78], 0x5f5e63)
  surface.rotation.x = .13
  sign(set, [.37, .918, .8], { text: 'ARENA  ·  LIVE', width: .49 }).rotation.x = -1.41
  for (const x of [-.25, -.13, -.01, .11]) box(set, [.019, .035, .24], [x, .902, .7], 0x8f8e91)
  rod(set, [-.85, .68, -.92], [1.22, .68, -.92])
  rod(set, [-.85, .95, -.92], [1.22, .95, -.92])
  const announcer = guest(set, { at: [.10, -.03, -.05], turn: id === 9 || id === 39 ? 3.0 : .3,
    woman: true, movement: id === 89 ? .035 : .24 })
  headset(set, announcer.rig.head)
  const arm = announcer.rig.arms[1]
  arm.rotation.x = -.55
  arm.rotation.z = .37
  set.move.push(t => { arm.rotation.x = -.55 - (id === 89 ? .03 : .18) * t })
  const mouth = announcer.rig.head.getObjectByName('face-mouth')
  if (mouth) mouth.position.z += .013
  if (id === 87 && mouth) set.move.push(t => {
    mouth.scale.y = 1 + 1.6 * Math.pow(Math.max(0, Math.sin(35 * t + .4)), .65)
  })
  if (id === 86) {
    const points: Point[] = [[-.33, .85, .66], [-.64, .72, 1.09], [-.67, .39, 1.14],
      [-.57, .24, 1.11], [-.50, .24, .96]]
    const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)))
    set.root.add(new T.Mesh(new T.TubeGeometry(curve, 20, .020, 8, false), flat(0x262529)))
  }
  if (id === 88) {
    box(set, [.064, 2.14, .14], [-.8, 1.25, 1.25], 0x79787a)
    const glass = box(set, [2.84, 1.63, .018], [.21, 1.28, 1.25], 0xa4a2a7)
    glass.material = flat(0x838089, .23)
    glass.material.depthWrite = false
  }
}

export function structure(set: Build, id: number) {
  if ([55, 56, 114].includes(id)) {
    box(set, [12, .18, 10], [0, 2.55, -1.05], 0x48484b)
    for (let i = -4; i <= 4; i++) box(set, [.065, .089, 10], [i * 1.1, 2.425, -1.05], 0x69676a)
    for (const x of [-1.4, .95, 2.7]) {
      box(set, [.72, .10, .35], [x, 2.364, -1.75 + x / 3], 0x414145)
      box(set, [.62, .05, .25], [x, 2.289, -1.75 + x / 3], 0xd5d4ce)
    }
    return
  }
  backdrop(set, 356, -8.65)
  for (let i = 0; i < 9; i++) {
    box(set, [2.6, .27 + i * .13, .48], [0, .19 + i * .063, -.41 - i * .44], i % 2 ? 0x67666b : 0x535356)
    box(set, [2.61, .026, .05], [0, .34 + i * .129, -.199 - i * .44], 0x848487)
  }
  box(set, [.17, 1.1, 3.97], [1.23, .77, -2.14], 0x4e4e52)
  rod(set, [1.27, 1.36, -.29], [1.27, 2.27, -4.25])
  if (id === 111 || id === 108) box(set, [5.29, .44, 1.31], [0, 1.97, -1.4], 0x59595d)
  if (id === 99) box(set, [8.5, .52, .20], [0, .39, -.45], 0x454549)
}
