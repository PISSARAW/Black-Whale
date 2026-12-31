import * as T from 'three'
import { attachment, type Performer } from './actors'
import { makeFilmFigure } from './filmCast'
import { block, flat } from '../../src/lib/scenery/arena/set'
import { smooth } from './motion'
import { makeCombatStamp, makePuppetHead } from './puppetPropModels'
import type { PropCue, PropKind } from '../../src/lib/scenery/arena/types'

const palette = { ink: 0x30303b, pink: 0xeaa4d8, gold: 0xffcb7d }

function card() {
  const root = new T.Group()
  root.add(block([0.175, 0.009, 0.26], [0, 0, 0], 0xd5d7cf))
  for (const z of [-0.071, 0.071]) {
    const pip = block([0.032, 0.005, 0.032], [0, 0.007, z], 0x8a3e57)
    pip.rotation.y = Math.PI / 4
    root.add(pip)
  }
  return root
}

function book() {
  const root = new T.Group()
  root.add(block([0.285, 0.065, 0.36], [0, 0, 0], 0x35343f))
  root.add(block([0.266, 0.044, 0.327], [0, -0.036, 0], 0xd4cbbb))
  root.add(block([0.045, 0.007, 0.13], [0.056, -0.02, 0.17], 0x9a4a59))
  return root
}

function sign(kind: 'sun' | 'moon') {
  const dot = kind === 'sun' ? 0xe9b375 : 0xb4a4f3
  const root = new T.Group()
  const line = new T.Mesh(new T.TorusGeometry(0.055, 0.008, 7, 26), flat(dot))
  root.add(line)
  if (kind === 'moon') {
    line.scale.x = 0.56
    line.rotation.z = 0.38
    return root
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    const ray = block([0.011, 0.035, 0.009], [0.078 * Math.sin(a), 0.078 * Math.cos(a), 0], dot)
    ray.rotation.z = -a
    root.add(ray)
  }
  return root
}

function dust() {
  const count = 62
  const positions = new Float32Array(count * 3)
  const cloud = new T.BufferGeometry()
  cloud.setAttribute('position', new T.BufferAttribute(positions, 3))
  return new T.Points(
    cloud,
    new T.PointsMaterial({
      color: 0xd6cbba,
      size: 0.054,
      transparent: true,
      depthWrite: false,
      opacity: 0.59,
    }),
  )
}

function personShape() {
  const root = new T.Group()
  const model = makeFilmFigure('puppet', 3)
  model.root.position.y = -0.88
  model.lod.near.visible = true
  model.lod.far.visible = false
  root.add(model.root)
  root.userData.follow = (t: number, phase: number) => {
    const swing = Math.sin(t * 4 + phase)
    model.rig.head.rotation.z = 0.25 * swing
    model.rig.arms.forEach((arm, i) => {
      const side = i ? 1 : -1
      arm.rotation.set(0.52 + side * 0.36 * swing, 0, side * (0.39 + 0.21 * swing))
      model.joints.elbows[i].rotation.x = -0.48 + 0.27 * side * swing
      model.rig.legs[i].rotation.x = -0.32 + 0.29 * side * swing
      model.rig.knees[i].rotation.x = 0.55 + 0.38 * side * swing
    })
  }
  return root
}

const makers: Record<PropKind, () => T.Object3D> = {
  gum: () => new T.Mesh(new T.CylinderGeometry(1, 1, 1, 7), flat(palette.pink, 0.82)),
  card,
  book,
  phone: () => block([0.075, 0.018, 0.15], [0, 0, 0], 0x403c49),
  head: makePuppetHead,
  plaque: () => block([1.02, 0.115, 1.07], [0, 0, 0], 0xa3a3a1),
  antenna: () => block([0.019, 0.028, 0.26], [0, 0, 0], 0xc99b99),
  stamp: makeCombatStamp,
  sun: () => sign('sun'),
  moon: () => sign('moon'),
  flash: () => new T.Mesh(new T.SphereGeometry(1, 16, 12), flat(0xffe4bc, 0.47)),
  dust,
  speaker: () => block([0.93, 0.52, 0.55], [0, 0, 0], 0x333541),
  body: personShape,
  exit: () => block([1.45, 2.55, 0.18], [0, 0, 0], 0x4d5761),
}

export type StageProp = ReturnType<typeof makeProp>
export function makeProp(cue: PropCue) {
  return { cue, object: makers[cue.kind]() }
}

const up = new T.Vector3(0, 1, 0)

function drawGum(object: T.Object3D, a: T.Vector3, b: T.Vector3) {
  const delta = b.clone().sub(a)
  object.position.copy(a).lerp(b, 0.5)
  object.quaternion.setFromUnitVectors(up, delta.clone().normalize())
  object.scale.set(0.014, Math.max(delta.length(), 0.01), 0.014)
}

function animateDust(object: T.Points<T.BufferGeometry, T.PointsMaterial>, t: number) {
  const coords = object.geometry.getAttribute('position')
  for (let index = 0; index < coords.count; index++) {
    const r = (index % 29) * 0.086 * (1 + t * 1.7)
    coords.setXYZ(
      index,
      Math.sin(index * 53.1) * r,
      (0.42 + t) * Math.abs(Math.cos(index * 73.2)) * r,
      Math.cos(index * 115.2) * r,
    )
  }
  coords.needsUpdate = true
  object.material.opacity = 0.58 * (1 - 0.8 * t)
}

function placeSolid(
  object: T.Object3D,
  cue: PropCue,
  { position, progress }: { position: T.Vector3; progress: number },
) {
  object.position.copy(position)
  if (cue.kind === 'flash') object.scale.setScalar(0.3 + 2.8 * smooth(progress))
  if (cue.kind === 'dust')
    animateDust(object as T.Points<T.BufferGeometry, T.PointsMaterial>, progress)
  if (cue.kind === 'body') {
    const phase = cue.at[0] * 2.3
    object.rotation.set(
      0.35 * Math.cos(phase + progress * 3),
      0.6 * progress + phase,
      1.3 + 0.32 * Math.sin(phase + progress * 4),
    )
    object.userData.follow(progress, phase)
  }
  if (cue.kind === 'head' && cue.end) object.rotation.set(progress * 3.7, 0.5, progress * 3.3)
  if (cue.kind === 'card' && cue.end) object.rotation.set(0.28, progress * 8, 0.48)
  if (cue.kind === 'plaque') object.rotation.z = 0.44 + 0.83 * smooth(progress)
  if (cue.kind === 'phone' || cue.kind === 'book') object.rotation.x = -0.52
}

export function placeProp(prop: StageProp, actors: Performer[], t: number) {
  const { object, cue } = prop
  const start = cue.from ?? 0
  const end = cue.until ?? 1
  object.visible = t >= start && t <= end
  if (!object.visible) return
  const progress = (t - start) / Math.max(0.01, end - start)
  const position = new T.Vector3(...cue.at).lerp(
    new T.Vector3(...(cue.end ?? cue.at)),
    smooth(progress),
  )
  const performer = cue.actor === undefined ? undefined : actors[cue.actor]
  const hand = performer ? attachment(performer, { hand: cue.hand, progress: t }) : undefined
  if (cue.kind === 'gum') {
    const anchor =
      cue.targetActor === undefined
        ? undefined
        : attachment(actors[cue.targetActor], { hand: 'foot', progress: t })
    drawGum(object, hand ?? position, anchor ?? (cue.tip ? new T.Vector3(...cue.tip) : position))
    return
  }
  placeSolid(object, cue, { position: hand ?? position, progress })
  if (cue.tip && ['stamp', 'sun', 'moon'].includes(cue.kind)) object.lookAt(...cue.tip)
}
