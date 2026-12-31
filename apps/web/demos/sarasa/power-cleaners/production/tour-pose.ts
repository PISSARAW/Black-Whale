import * as T from 'three'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'

type Point = [number, number, number?]
type Side = 'left' | 'right'
type Targets = {
  head: Point
  hips: Point
  angle: number
  front?: number
  leftHand?: Point
  rightHand?: Point
  leftFoot?: Point
  rightFoot?: Point
  leftElbow?: Point
  rightElbow?: Point
  leftKnee?: Point
  rightKnee?: Point
}

export function part(root: T.Object3D, name: string): T.Object3D | undefined {
  let result: T.Object3D | undefined
  root.traverse((node) => {
    if (!result && node.name.replace(/_\d+$/, '') === name) result = node
  })
  return (
    result ??
    (name === 'head' ? (root.getObjectByName('manga-face')?.parent ?? undefined) : undefined)
  )
}

export function atPoint(camera: T.PerspectiveCamera, point: Point, depth: number) {
  const half = Math.tan(T.MathUtils.degToRad(camera.fov * 0.5)) * depth
  return camera.localToWorld(
    new T.Vector3((point[0] * 2 - 1) * camera.aspect * half, (1 - point[1] * 2) * half, -depth),
  )
}

export function depthOf(camera: T.Camera, object: T.Object3D) {
  return -camera.worldToLocal(object.getWorldPosition(new T.Vector3())).z
}

function midpoint(left: T.Object3D, right: T.Object3D) {
  return left.getWorldPosition(new T.Vector3()).lerp(right.getWorldPosition(new T.Vector3()), 0.5)
}

export function placeWorld(object: T.Object3D, world: T.Vector3) {
  object.position.copy(object.parent ? object.parent.worldToLocal(world.clone()) : world)
  object.updateWorldMatrix(true, true)
}

export function placeProjected(
  object: T.Object3D,
  camera: T.PerspectiveCamera,
  { point, multiply = 1 }: { point: Point; multiply?: number },
) {
  const depth = depthOf(camera, object)
  object.scale.multiplyScalar(multiply)
  placeWorld(object, atPoint(camera, point, depth * (point[2] ?? 1)))
}

function placeQuaternions(object: T.Object3D, world: T.Quaternion) {
  const parent = object.parent?.getWorldQuaternion(new T.Quaternion()).invert()
  object.quaternion.copy(parent ? parent.multiply(world) : world)
  object.updateWorldMatrix(true, true)
}

function twistPart(head: T.Object3D, y: number, x: number) {
  head.rotation.y += y
  head.rotation.x += x
}

function fitLimb(
  figure: T.Object3D,
  camera: T.PerspectiveCamera,
  { side, arm, target, pole }: { side: Side; arm: boolean; target: Point; pole?: Point },
) {
  const root = part(figure, (arm ? 'shoulder-' : 'hip-') + side)
  const hinge = part(figure, (arm ? 'elbow-' : 'knee-') + side)
  const end = part(figure, (arm ? 'hand-' : 'foot-') + side)
  if (!root || !hinge || !end) return
  const shoulder = root.getWorldPosition(new T.Vector3())
  const elbow = hinge.getWorldPosition(new T.Vector3())
  const wrist = end.getWorldPosition(new T.Vector3())
  const reach = shoulder.distanceTo(elbow) + elbow.distanceTo(wrist)
  const cameraOrigin = camera.getWorldPosition(new T.Vector3())
  const ray = atPoint(camera, target, 1).sub(cameraOrigin).normalize()
  const originRay = shoulder.clone().sub(cameraOrigin)
  const center = originRay.dot(ray)
  const minimum = originRay.clone().addScaledVector(ray, -center).length()
  const range = Math.sqrt(Math.max(0, reach * reach * 0.998 - minimum * minimum))
  const desired = atPoint(camera, target, depthOf(camera, root) * (target[2] ?? 1))
    .sub(cameraOrigin)
    .dot(ray)
  const distance =
    minimum < reach ? T.MathUtils.clamp(desired, center - range, center + range) : center
  const point = cameraOrigin.clone().addScaledVector(ray, distance)
  const aim = pole ? atPoint(camera, pole, depthOf(camera, root) * (pole[2] ?? 1)) : elbow
  reachHumanLimb({ root, hinge, end }, point, { pole: aim, reference: root.quaternion.clone() })
}

export function poseMatch(figure: T.Object3D, camera: T.PerspectiveCamera, targets: Targets) {
  const head = part(figure, 'head')
  const left = part(figure, 'hip-left')
  const right = part(figure, 'hip-right')
  if (!head || !left || !right)
    throw new Error(`Le modèle ${figure.name} doit comporter ses pivots Tour`)
  const hips = midpoint(left, right)
  const start = head.getWorldPosition(new T.Vector3()).sub(hips).length()
  const distance = depthOf(camera, head) * (targets.hips[2] ?? 0.84)
  const newHips = atPoint(camera, targets.hips, distance)
  const newHead = atPoint(camera, targets.head, distance * (targets.head[2] ?? 1))
  const torso = newHead.clone().sub(newHips)
  const orient = camera
    .getWorldQuaternion(new T.Quaternion())
    .multiply(
      new T.Quaternion().setFromEuler(new T.Euler(targets.front ?? 0, targets.angle, 0, 'YXZ')),
    )
  const upright = new T.Vector3(0, 1, 0).applyQuaternion(orient)
  const baseAxis = torso.clone().normalize()
  const aim = new T.Quaternion().setFromUnitVectors(upright, baseAxis).multiply(orient)
  figure.scale.multiplyScalar(T.MathUtils.clamp(torso.length() / start, 0.55, 2.4))
  placeQuaternions(figure, aim)
  const currentHips = midpoint(left, right)
  placeWorld(figure, figure.getWorldPosition(new T.Vector3()).add(newHips.clone().sub(currentHips)))
  twistPart(head, -targets.angle * 0.24, -(targets.front ?? 0) * 0.24)
  for (const [side, arm, end, pole] of [
    ['left', true, targets.leftHand, targets.leftElbow],
    ['right', true, targets.rightHand, targets.rightElbow],
    ['left', false, targets.leftFoot, targets.leftKnee],
    ['right', false, targets.rightFoot, targets.rightKnee],
  ] as const) {
    if (end) fitLimb(figure, camera, { side, arm, target: end, pole })
  }
}

export function moveToPart(object: T.Object3D, anchor: T.Object3D, offset = new T.Vector3()) {
  placeWorld(object, anchor.getWorldPosition(new T.Vector3()).add(offset))
}

export function preserveRig(figure: T.Object3D) {
  const transforms = [figure]
  for (const name of ['head', 'shoulder', 'elbow', 'hand', 'hip', 'knee', 'foot']) {
    for (const label of name === 'head' ? [name] : [name + '-left', name + '-right']) {
      const joint = part(figure, label)
      if (joint) transforms.push(joint)
    }
  }
  const rest = transforms.map((joint) => ({
    joint,
    position: joint.position.clone(),
    quaternion: joint.quaternion.clone(),
    scale: joint.scale.clone(),
  }))
  return () => {
    for (const { joint, position, quaternion, scale } of rest) {
      joint.position.copy(position)
      joint.quaternion.copy(quaternion)
      joint.scale.copy(scale)
    }
    figure.updateWorldMatrix(true, true)
  }
}

export function reachJoint(figure: T.Object3D, limb: 'arm' | 'leg', side: 'left' | 'right') {
  const root = part(figure, (limb === 'arm' ? 'shoulder-' : 'hip-') + side)!
  const hinge = part(figure, (limb === 'arm' ? 'elbow-' : 'knee-') + side)!
  const end = part(figure, (limb === 'arm' ? 'hand-' : 'foot-') + side)!
  const reference = root.quaternion.clone()
  return {
    end,
    aim: (point: T.Vector3, pole: T.Vector3) =>
      reachHumanLimb({ root, hinge, end }, point, { pole, reference }),
  }
}
