import * as T from 'three'
import { attachment, type Performer } from './actors'
import { block, flat } from './set'
import { smooth } from './motion'
import { makeCombatStamp, makePuppetHead } from './puppetPropModels'
import type { PropCue, PropKind } from './types'

const palette = { ink: 0x30303b, pink: 0xeaa4d8, gold: 0xffcb7d }
const object = (geometry: T.BufferGeometry, colour: number) => new T.Mesh(geometry, flat(colour))

function card() {
  const root = new T.Group()
  root.add(block([.175, .009, .26], [0, 0, 0], 0xd5d7cf))
  for (const z of [-.071, .071]) {
    const pip = block([.032, .005, .032], [0, .007, z], 0x8a3e57)
    pip.rotation.y = Math.PI / 4
    root.add(pip)
  }
  return root
}

function book() {
  const root = new T.Group()
  root.add(block([.285, .065, .36], [0, 0, 0], 0x35343f))
  root.add(block([.266, .044, .327], [0, -.036, 0], 0xd4cbbb))
  root.add(block([.045, .007, .13], [.056, -.02, .17], 0x9a4a59))
  return root
}

function sign(kind: 'sun' | 'moon') {
  const dot = kind === 'sun' ? 0xe9b375 : 0xb4a4f3
  const root = new T.Group()
  const line = new T.Mesh(new T.TorusGeometry(.055, .008, 7, 26), flat(dot))
  root.add(line)
  if (kind === 'moon') {
    line.scale.x = .56
    line.rotation.z = .38
    return root
  }
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4
    const ray = block([.011, .035, .009], [.078 * Math.sin(a), .078 * Math.cos(a), 0], dot)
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
  return new T.Points(cloud, new T.PointsMaterial({
    color: 0xd6cbba, size: .054, transparent: true, depthWrite: false, opacity: .59,
  }))
}

function personShape() {
  const root = new T.Group()
  root.add(block([.34,.54,.23], [0, .15, 0], 0x6c655d))
  root.add(block([.21,.49,.19], [0, -.34, 0], 0x484750))
  const face = makePuppetHead()
  face.position.y = .55
  root.add(face)
  return root
}

const makers: Record<PropKind, () => T.Object3D> = {
  gum: () => new T.Mesh(new T.CylinderGeometry(1, 1, 1, 7), flat(palette.pink, .82)),
  card,
  book,
  phone: () => block([.075, .018, .15], [0, 0, 0], 0x403c49),
  head: makePuppetHead,
  plaque: () => block([1.02, .115, 1.07], [0, 0, 0], 0xa3a3a1),
  antenna: () => block([.019, .028, .26], [0, 0, 0], 0xc99b99),
  stamp: makeCombatStamp,
  sun: () => sign('sun'),
  moon: () => sign('moon'),
  flash: () => new T.Mesh(new T.SphereGeometry(1, 16, 12), flat(0xffe4bc, .47)),
  dust,
  speaker: () => block([.93,.52,.55], [0, 0, 0], 0x333541),
  body: personShape,
  exit: () => block([1.45, 2.55, .18], [0, 0, 0], 0x4d5761),
}

export type StageProp = ReturnType<typeof makeProp>
export function makeProp(cue: PropCue) {
  return { cue, object: makers[cue.kind]() }
}

const up = new T.Vector3(0, 1, 0)

function drawGum(object: T.Object3D, a: T.Vector3, b: T.Vector3) {
  const delta = b.clone().sub(a)
  object.position.copy(a).lerp(b, .5)
  object.quaternion.setFromUnitVectors(up, delta.clone().normalize())
  object.scale.set(.014, Math.max(delta.length(), .01), .014)
}

function animateDust(object: T.Points<T.BufferGeometry, T.PointsMaterial>, t: number) {
  const coords = object.geometry.getAttribute('position')
  for (let index = 0; index < coords.count; index++) {
    const r = (index % 29) * .086 * (1 + t * 1.7)
    coords.setXYZ(index, Math.sin(index * 53.1) * r, (.42 + t) * Math.abs(Math.cos(index * 73.2)) * r,
      Math.cos(index * 115.2) * r)
  }
  coords.needsUpdate = true
  object.material.opacity = .58 * (1 - .8 * t)
}

function placeSolid(object: T.Object3D, cue: PropCue, position: T.Vector3, progress: number) {
  object.position.copy(position)
  if (cue.kind === 'flash') object.scale.setScalar(.3 + 2.8 * smooth(progress))
  if (cue.kind === 'dust') animateDust(object as T.Points<T.BufferGeometry, T.PointsMaterial>, progress)
  if (cue.kind === 'body') object.rotation.set(.25 + .5 * progress, 1.2 * progress, .45 + progress)
  if (cue.kind === 'head' && cue.end) object.rotation.set(progress * 3.7, .5, progress * 3.3)
  if (cue.kind === 'card' && cue.end) object.rotation.set(.28, progress * 8, .48)
  if (cue.kind === 'plaque') object.rotation.z = .44 + .83 * smooth(progress)
  if (cue.kind === 'phone' || cue.kind === 'book') object.rotation.x = -.52
}

export function placeProp(prop: StageProp, actors: Performer[], t: number) {
  const { object, cue } = prop
  const start = cue.from ?? 0
  const end = cue.until ?? 1
  object.visible = t >= start && t <= end
  if (!object.visible) return
  const progress = (t - start) / Math.max(.01, end - start)
  const position = new T.Vector3(...cue.at).lerp(new T.Vector3(...(cue.end ?? cue.at)), smooth(progress))
  const performer = cue.actor === undefined ? undefined : actors[cue.actor]
  const hand = performer ? attachment(performer, { hand: cue.hand, progress: t }) : undefined
  if (cue.kind === 'gum') {
    drawGum(object, hand ?? position, cue.tip ? new T.Vector3(...cue.tip) : position)
    return
  }
  placeSolid(object, cue, hand ?? position, progress)
  if (cue.tip && ['stamp', 'sun', 'moon'].includes(cue.kind)) object.lookAt(...cue.tip)
}
