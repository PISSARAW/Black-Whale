import * as T from 'three'
import type { AnimatedHuman } from '$filmTour/tour/humanAnimation'
import { stride } from '$filmTour/tour/humanWalk'
import type { makeFilmFigure } from '../filmCast'
import type { Actor357, Pose357 } from './types'

export const MATTRESS = { top: 1.084, halfWidth: 0.5585, halfLength: 1.156 }
export const PILLOW = { top: 1.104, halfWidth: 0.34, centre: -0.84, halfLength: 0.195 }
export const PARK_SAND_TOP = 0.006
// The archived film rig names its slots from the front camera's point of view.
export const HISOKA_LEFT = 1
export const HISOKA_RIGHT = 0
const onCot = new Set<Pose357>(['body', 'pulse', 'wake', 'recover', 'rise'])
const bench = new T.Vector3(0, MATTRESS.top, 0.0705)
const floor = 0
const clearance = 0.002
const flat = -Math.PI / 2
const ease = T.MathUtils.smoothstep
const sample = new T.Vector3()

export function reachFor(
  rig: AnimatedHuman,
  side: number,
  marks: { target: T.Vector3; bend: T.Vector3 },
) {
  placeLimb(rig.arms[side], rig.joints!.elbows[side], { end: rig.joints!.hands[side], ...marks })
}

function placeLimb(
  upper: T.Object3D,
  joint: T.Object3D,
  { end, target, bend }: { end: T.Object3D; target: T.Vector3; bend: T.Vector3 },
) {
  const length = joint.position.length()
  const forearm = end.position.length()
  const reach = target.clone().sub(upper.position)
  const gap = T.MathUtils.clamp(
    reach.length(),
    Math.abs(length - forearm) + 0.002,
    length + forearm - 0.002,
  )
  reach.normalize()
  bend.addScaledVector(reach, -bend.dot(reach)).normalize()
  const along = (length * length - forearm * forearm + gap * gap) / (2 * gap)
  const hinge = upper.position
    .clone()
    .addScaledVector(reach, along)
    .addScaledVector(bend, Math.sqrt(Math.max(0, length * length - along * along)))
  const down = new T.Vector3(0, -1, 0)
  upper.quaternion.setFromUnitVectors(down, hinge.clone().sub(upper.position).normalize())
  const clamped = upper.position.clone().addScaledVector(reach, gap)
  joint.quaternion.setFromUnitVectors(
    down,
    clamped.sub(hinge).normalize().applyQuaternion(upper.quaternion.clone().invert()),
  )
}

function crossedArm(side: number) {
  const sign = side === 0 ? -1 : 1
  return {
    target: new T.Vector3(
      -sign * 0.105,
      side === HISOKA_LEFT ? 1.24 : 1.16,
      side === HISOKA_LEFT ? 0.222 : 0.186,
    ),
    bend: new T.Vector3(sign * 0.82, -0.32, 0.22),
  }
}

export function lying(rig: AnimatedHuman) {
  rig.figure.position.set(0, 0, 0)
  rig.figure.rotation.set(flat, 0, 0)
  rig.torso.rotation.set(0, 0, 0)
  rig.head.rotation.set(0.015, -0.1, 0.085)
  rig.legs[0].rotation.set(0.03, 0, 0.05)
  rig.legs[1].rotation.set(0.022, 0, -0.065)
  rig.knees[0].rotation.set(0.065, 0, 0)
  rig.knees[1].rotation.set(0.07, 0, 0)
  reachFor(rig, 0, crossedArm(0))
  reachFor(rig, 1, crossedArm(1))
}

export function sitUp(rig: AnimatedHuman, t: number) {
  lying(rig)
  const brace = ease(t, 0.04, 0.28)
  const sit = ease(t, 0.23, 0.81)
  const pitch = 1.08 * sit
  rig.figure.rotation.x = flat + pitch
  rig.torso.rotation.x = -0.045 * sit
  rig.legs[0].rotation.x -= pitch
  rig.legs[1].rotation.x -= pitch
  rig.head.rotation.set(0.055 + 0.13 * sit, -0.1 + 0.51 * ease(t, 0.46, 0.89), 0.07 * (1 - sit))
  const hand = crossedArm(HISOKA_RIGHT)
  const shoulder = new T.Vector3(-0.276, -0.058 - 0.062 * (1 - sit), -0.112)
  shoulder.applyAxisAngle(new T.Vector3(1, 0, 0), -rig.figure.rotation.x).add(rig.pelvis.position)
  hand.target.lerp(shoulder, brace)
  hand.bend.lerp(new T.Vector3(-0.85, 0, -0.4), brace)
  reachFor(rig, HISOKA_RIGHT, hand)
}

export function balanceBeforeStep(rig: AnimatedHuman, place: number) {
  const lifted = 1 - place
  rig.figure.rotation.z = -0.105 * lifted
  rig.legs[HISOKA_LEFT].rotation.set(0.065, 0, 0.105 * lifted)
  rig.knees[HISOKA_LEFT].rotation.set(0.025, 0, 0)
  rig.legs[HISOKA_RIGHT].rotation.set(0.065 - 0.315 * lifted, 0, -0.06 * lifted)
  rig.knees[HISOKA_RIGHT].rotation.set(0.025 + 0.52 * lifted, 0, 0)
  rig.joints!.feet[HISOKA_RIGHT].rotation.x = -0.19 * lifted
}

export function travelOnFoot(
  rig: AnimatedHuman,
  phase: { clock: number; distance: number; remaining: number },
) {
  const amount = ease(phase.distance, 0, 0.18) * ease(phase.remaining, 0, 0.18)
  if (amount === 0) return
  const parts = [
    rig.figure,
    ...rig.arms,
    ...rig.joints!.elbows,
    ...rig.legs,
    ...rig.knees,
    ...rig.joints!.feet,
  ]
  const positions = parts.map((part) => part.position.clone())
  const angles = parts.map(
    (part) => new T.Vector3(part.rotation.x, part.rotation.y, part.rotation.z),
  )
  stride(rig, { seconds: phase.clock, hips: rig.legs.map((leg) => leg.rotation.x) })
  parts.forEach((part, i) => {
    const angle = angles[i].lerp(
      new T.Vector3(part.rotation.x, part.rotation.y, part.rotation.z),
      amount,
    )
    part.position.lerpVectors(positions[i], part.position, amount)
    part.rotation.set(angle.x, angle.y, angle.z)
  })
}

type Built = ReturnType<typeof makeFilmFigure>
type Surface = (x: number, z: number) => number
type MeshSample = { mesh: T.Mesh; vertices: T.BufferAttribute }

function surfaces(root: T.Object3D) {
  const meshes: MeshSample[] = []
  root.traverseVisible((child) => {
    const mesh = child as T.Mesh
    // Skin and fabric finishes follow the contact pose after it has been solved.
    if (mesh.userData.articulationFinish) return
    if (
      mesh.isMesh &&
      !mesh.name.startsWith('nen-') &&
      (mesh.material as T.Material).side !== T.BackSide
    ) {
      const vertices = mesh.geometry.getAttribute('position') as T.BufferAttribute
      if (vertices) meshes.push({ mesh, vertices })
    }
  })
  return meshes
}

function gap(meshes: MeshSample[], surface: Surface) {
  let value = Infinity
  for (const { mesh, vertices } of meshes) {
    for (let index = 0; index < vertices.count; index++) {
      sample.fromBufferAttribute(vertices, index).applyMatrix4(mesh.matrixWorld)
      value = Math.min(value, sample.y - surface(sample.x, sample.z))
    }
  }
  return value
}

const ground: Surface = () => floor
const park: Surface = (x, z) =>
  Math.abs(x + 1.1) < 1.715 && Math.abs(z + 0.56) < 1.445 ? PARK_SAND_TOP : floor
const mattress: Surface = (x, z) => {
  if (Math.abs(x) > MATTRESS.halfWidth || Math.abs(z) > MATTRESS.halfLength) return floor
  return Math.abs(x) < PILLOW.halfWidth && Math.abs(z - PILLOW.centre) < PILLOW.halfLength
    ? PILLOW.top
    : MATTRESS.top
}

function supportOnCot(built: Built) {
  const hips = built.rig.pelvis.getWorldPosition(sample)
  built.root.position.add(bench.clone().sub(hips))
  built.root.updateMatrixWorld(true)
  const lowest = gap(surfaces(built.rig.figure), mattress)
  built.root.position.y += clearance - lowest
  return {
    plane: 'cot',
    correction: clearance - lowest,
    hips: gap(surfaces(built.rig.pelvis), mattress) + clearance - lowest,
    palm: gap(surfaces(built.joints.hands[HISOKA_RIGHT]), mattress) + clearance - lowest,
  }
}

function supportOnFloor(built: Built, cue: Actor357, surface: Surface) {
  built.root.updateMatrixWorld(true)
  const left = gap(surfaces(built.joints.feet[HISOKA_LEFT]), surface)
  const right =
    cue.pose === 'repairHand' || !built.joints.knees[HISOKA_RIGHT].visible
      ? Infinity
      : gap(surfaces(built.joints.feet[HISOKA_RIGHT]), surface)
  const correction = clearance - Math.min(left, right)
  built.root.position.y += correction
  return { plane: 'floor', correction, left: left + correction, right: right + correction }
}

function supportBody(built: Built, cue: Actor357, t: number) {
  const cot = cue.pose === 'riseToStand'
  if (cot) {
    const slide = ease(t, 0.37, 0.67)
    const seat = ease(t, 0.22, 0.52)
    const stand = ease(t, 0.74, 1)
    const seatHeight = 1.085 + 0.12 * seat - 0.2 * stand
    const hip = built.rig.pelvis.getWorldPosition(new T.Vector3())
    const anchor = bench.clone().lerp(new T.Vector3(-0.96, seatHeight, 0.35), slide)
    anchor.y = seatHeight
    built.root.position.add(anchor.sub(hip))
  }
  const surface = cot ? mattress : () => 0.005
  built.root.updateMatrixWorld(true)
  const change = clearance - gap(surfaces(built.rig.figure), surface)
  const correction = cot ? Math.max(0, change) : change
  built.root.position.y += correction
  return { plane: cot ? 'cot-and-floor' : 'ring', correction }
}

export function supportHisoka(built: Built, cue: Actor357, marks: { place: string; t: number }) {
  if (onCot.has(cue.pose)) return supportOnCot(built)
  if (cue.pose === 'riseToStand' || marks.place === 'arena') return supportBody(built, cue, marks.t)
  const support = supportOnFloor(built, cue, marks.place === 'park' ? park : ground)
  if (cue.pose === 'launch')
    built.root.position.y += Math.sin(Math.PI * ease(marks.t, 0.1, 0.8)) * 0.29
  return support
}

export function measureHisoka(built: Built, cue: Actor357, place: string) {
  const cot = onCot.has(cue.pose) || cue.pose === 'riseToStand'
  built.root.updateMatrixWorld(true)
  return gap(surfaces(built.rig.figure), cot ? mattress : place === 'park' ? park : ground)
}

export function settleOnLeftShoe(built: Built, t: number) {
  const plant = ease(t, 0.57, 0.7)
  if (!plant) return
  const { rig, joints, root } = built
  const leg = rig.legs[HISOKA_LEFT],
    knee = joints.knees[HISOKA_LEFT],
    shoe = joints.feet[HISOKA_LEFT]
  const grip = shoe.getWorldPosition(new T.Vector3())
  const landing = new T.Vector3(-0.95, 0.095, 0.47)
  const settle = ease(t, 0.88, 1)
  landing.lerp(new T.Vector3(-0.86, 0.095, 0.35), settle)
  const aim = grip.clone().lerp(landing, plant)
  const lower = ease(t, 0.69, 0.79)
  aim.y = T.MathUtils.lerp(grip.y, landing.y, lower)
  const legSpace = leg.parent!
  const bend = new T.Vector3(-0.76, 0, 0.58).transformDirection(
    legSpace.matrixWorld.clone().invert(),
  )
  placeLimb(leg, knee, { end: shoe, target: legSpace.worldToLocal(aim), bend })
  const sole = knee.getWorldQuaternion(new T.Quaternion()).invert()
  const flat = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), 1.98)
  shoe.quaternion.slerp(sole.multiply(flat), lower)
  root.updateMatrixWorld(true)
  const footGap = gap(surfaces(shoe), ground)
  const minimum = gap(surfaces(rig.figure), mattress)
  root.position.y += Math.max(clearance - minimum, (clearance - footGap) * lower)
  root.updateMatrixWorld(true)
}

export function cotClearance(built: Built) {
  built.root.updateMatrixWorld(true)
  return gap(surfaces(built.rig.figure), mattress)
}
