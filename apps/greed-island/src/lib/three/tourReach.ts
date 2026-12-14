import * as THREE from 'three'

type Side = 'left' | 'right'
type Arm = {
  rig: THREE.Object3D
  shoulder: THREE.Object3D
  elbow: THREE.Object3D
  wrist: THREE.Object3D
  palm: THREE.Object3D
}

const savedRotations = new WeakMap<THREE.Object3D, Map<THREE.Object3D, THREE.Quaternion>>()

export function restoreTourReach(rig: THREE.Object3D) {
  const saved = savedRotations.get(rig)
  if (!saved) return
  for (const [joint, rotation] of saved) joint.quaternion.copy(rotation)
  savedRotations.delete(rig)
}

function saveArm({ rig, shoulder, elbow, wrist }: Arm) {
  const saved = savedRotations.get(rig) ?? new Map<THREE.Object3D, THREE.Quaternion>()
  for (const joint of [shoulder, elbow, wrist]) {
    if (!saved.has(joint)) saved.set(joint, joint.quaternion.clone())
  }
  savedRotations.set(rig, saved)
}

function armOf(rig: THREE.Object3D, side: Side): Arm | undefined {
  const shoulder = rig.getObjectByName(`shoulder-${side}`)
  const elbow = shoulder?.getObjectByName(`elbow-${side}`)
  const wrist = elbow?.getObjectByName(`hand-${side}`)
  const palm = wrist?.getObjectByName(`hand-effect-${side}`)
  if (shoulder && elbow && wrist && palm) return { rig, shoulder, elbow, wrist, palm }
}

const forward = new THREE.Vector3()
const desired = new THREE.Vector3()
const jointPosition = new THREE.Vector3()
const turn = new THREE.Quaternion()
const pose = new THREE.Quaternion()
const parent = new THREE.Quaternion()

function aimAt(joint: THREE.Object3D, child: THREE.Object3D, goal: THREE.Vector3) {
  joint.getWorldPosition(jointPosition)
  child.getWorldPosition(forward).sub(jointPosition).normalize()
  desired.subVectors(goal, jointPosition).normalize()
  turn.setFromUnitVectors(forward, desired).multiply(joint.getWorldQuaternion(pose))
  if (joint.parent) turn.premultiply(joint.parent.getWorldQuaternion(parent).invert())
  joint.quaternion.copy(turn)
  joint.updateWorldMatrix(false, true)
}

export function createTourReach() {
  const top = new THREE.Vector3()
  const mid = new THREE.Vector3()
  const wrist = new THREE.Vector3()
  const palm = new THREE.Vector3()
  const line = new THREE.Vector3()
  const bend = new THREE.Vector3()
  const elbowGoal = new THREE.Vector3()
  const wristGoal = new THREE.Vector3()
  const rigs = new WeakMap<THREE.Object3D, Record<Side, Arm | undefined>>()

  function getArm(body: THREE.Object3D, side: Side) {
    const rig = body.children.find((part) => part.visible)
    if (!rig) return
    let arms = rigs.get(rig)
    if (!arms) {
      arms = { left: armOf(rig, 'left'), right: armOf(rig, 'right') }
      rigs.set(rig, arms)
    }
    return arms[side]
  }

  function move(
    body: THREE.Object3D,
    side: Side,
    { target, outward, weight }: { target: THREE.Vector3; outward: THREE.Vector3; weight: number },
  ) {
    const arm = getArm(body, side)
    if (!arm) return
    arm.palm.getWorldPosition(palm)
    if (weight <= 0) return palm
    arm.shoulder.getWorldPosition(top)
    arm.elbow.getWorldPosition(mid)
    arm.wrist.getWorldPosition(wrist)
    const upper = top.distanceTo(mid)
    const lower = mid.distanceTo(wrist)
    if (upper < 0.001 || lower < 0.001) return palm
    const grip = desired.copy(palm).lerp(target, weight)
    line.subVectors(grip, top).normalize()
    const reach = THREE.MathUtils.clamp(
      top.distanceTo(grip) - 0.06,
      Math.abs(upper - lower) + 0.002,
      upper + lower - 0.002,
    )
    wristGoal.copy(top).addScaledVector(line, reach)
    bend.copy(outward).multiplyScalar(0.7)
    bend.y -= 0.8
    bend.addScaledVector(line, -bend.dot(line)).normalize()
    const along = (upper * upper - lower * lower + reach * reach) / (2 * reach)
    elbowGoal.copy(top).addScaledVector(line, along)
    elbowGoal.addScaledVector(bend, Math.sqrt(Math.max(0, upper * upper - along * along)))
    palm.copy(grip)
    saveArm(arm)
    aimAt(arm.shoulder, arm.elbow, elbowGoal)
    aimAt(arm.elbow, arm.wrist, wristGoal)
    aimAt(arm.wrist, arm.palm, palm)
    return arm.palm.getWorldPosition(palm)
  }

  return move
}
