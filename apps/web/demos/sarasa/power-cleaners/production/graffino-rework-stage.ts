import * as T from 'three'
import { settleOn } from '../../../succession-opening/onirique/contact'
import { box, group, oval } from '../models/geometry'
import { cleaners, makeCleaner, makeWitness } from '../models/heroes'
import { part, preserveRig, reachJoint } from './tour-pose'

export const { smoothstep: ease, lerp } = T.MathUtils
export type Point = T.Vector3Tuple
export type Voices = (id: string) => number

export function mix(from: Point, to: Point, p: number): Point {
  return [lerp(from[0], to[0], p), lerp(from[1], to[1], p), lerp(from[2], to[2], p)]
}

export function accent(t: number, marks: Point) {
  return ease(t, marks[0], marks[1]) * (1 - ease(t, marks[1], marks[2]))
}

type Shot = { from: Point; look: Point; fov: number; track?: Point }

export function sight(camera: T.PerspectiveCamera, shot: Shot, p = 0) {
  const { from, look, fov, track = [0, 0, 0] } = shot
  camera.up.set(0, 1, 0)
  camera.position.set(from[0] + track[0] * p, from[1] + track[1] * p, from[2] + track[2] * p)
  camera.lookAt(...look)
  camera.fov = fov
  camera.updateProjectionMatrix()
}

export function cast(parent: T.Object3D, root: T.Group) {
  parent.add(root)
  const joint = (name: string) => ['left', 'right'].map((side) => part(root, name + '-' + side))
  const wrists = ['left', 'right'].map((side) => {
    const handed = side as 'left' | 'right'
    return part(root, 'shoulder-' + handed) ? reachJoint(root, 'arm', handed) : undefined
  })
  return {
    root,
    wrists,
    reset: preserveRig(root),
    head: part(root, 'head'),
    mouth: part(root, 'face-mouth'),
    feet: joint('foot').filter((v): v is T.Object3D => Boolean(v)),
    hips: joint('hip'),
    knees: joint('knee'),
    arms: joint('shoulder'),
    elbows: joint('elbow'),
  }
}
export type Actor = ReturnType<typeof cast>

export function cleaner(parent: T.Object3D, id: string, armor = false) {
  return cast(
    parent,
    makeCleaner(
      cleaners.find((item) => item.id === id)!,
      armor,
    ).root,
  )
}

export function visitor(
  parent: T.Object3D,
  cue: { id: string; color: number; skin: number; scale: number },
) {
  const unit = makeWitness(cue.id, cue.color, cue.skin).root
  unit.scale.setScalar(cue.scale)
  return cast(parent, unit)
}

type Pose = {
  at: Point
  yaw: number
  t: number
  speed?: number
  hand?: number
  crouch?: number
  gaze?: number
  jaw?: number
}

export function act(person: Actor, pose: Pose) {
  const { at, yaw, t, speed = 0, hand = 0, crouch = 0, gaze = 0, jaw = 0 } = pose
  person.reset()
  person.root.position.set(at[0], 0, at[2])
  person.root.rotation.y = yaw
  const swing = Math.sin(t * 7.9) * speed
  for (const [i, sign] of [1, -1].entries()) {
    const move = swing * sign
    const [leg, knee, arm, elbow] = [
      person.hips[i],
      person.knees[i],
      person.arms[i],
      person.elbows[i],
    ]
    if (leg) leg.rotation.x += 0.47 * move - 0.28 * crouch
    if (knee) knee.rotation.x += 0.41 * Math.max(move, 0) + 0.57 * crouch
    if (arm) {
      arm.rotation.x -= 0.16 + 0.34 * move + (i ? 0.52 : 0.28) * hand
      arm.rotation.z += -0.11 * sign
    }
    if (elbow) elbow.rotation.x -= 0.18 + 0.44 * hand
  }
  if (person.head) {
    person.head.rotation.y += gaze
    person.head.rotation.x += 0.14 * crouch + 0.021 * Math.sin(t * 3.2)
  }
  if (person.mouth) person.mouth.scale.y = 0.79 + 2 * jaw
  if (person.feet.length) settleOn(person.root, person.feet, at[1] + 0.006)
  else person.root.position.y = at[1]
}

export function grip(person: Actor, aim: Point, index = 1) {
  const wrist = person.wrists[index]
  const shoulder = person.arms[index]
  if (!wrist || !shoulder) return
  const here = shoulder.getWorldPosition(new T.Vector3())
  const target = new T.Vector3(...aim)
  const reach = target.clone().sub(here)
  if (reach.lengthSq() > 0.7 * 0.7) target.copy(here).add(reach.setLength(0.7))
  wrist.aim(target, here.clone().add(new T.Vector3(index ? 0.25 : -0.25, -0.4, 0.2)))
}

export function ticket(parent: T.Object3D, hue = 0xeec976) {
  const prop = group('billet', parent)
  box(prop, 'carton', { size: [0.135, 0.009, 0.079], at: [0, 0, 0], color: hue })
  box(prop, 'impression', { size: [0.072, 0.008, 0.016], at: [0, 0.006, 0.01], color: 0xa45559 })
  return prop
}

export function flood(parent: T.Object3D, label: string, count: number) {
  return Array.from({ length: count }, (_, i) =>
    oval(parent, label, {
      radii: [0.07 + (i % 5) * 0.026, 0.035 + (i % 3) * 0.012, 0.094],
      at: [0, 0, 0],
      color: label.includes('mousse') ? 0xf6e9e9 : i % 3 ? 0xa64aba : 0x7d4594,
      metal: 0.18,
    }),
  )
}

export function board(
  parent: T.Object3D,
  cue: { at: Point; text: string; size: [number, number]; ink?: string },
) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 192
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#26323f'
  ctx.fillRect(0, 0, 512, 192)
  ctx.strokeStyle = '#d7bd85'
  ctx.lineWidth = 9
  ctx.strokeRect(13, 13, 486, 166)
  ctx.fillStyle = cue.ink ?? '#ffe9b7'
  ctx.font = 'bold 68px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(cue.text, 256, 96, 453)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const plate = new T.Mesh(new T.PlaneGeometry(...cue.size), new T.MeshBasicMaterial({ map }))
  parent.add(plate)
  plate.position.set(...cue.at)
  return plate
}
