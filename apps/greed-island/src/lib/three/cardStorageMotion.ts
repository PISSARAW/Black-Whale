import * as THREE from 'three'
import { cardBook } from './cardModels'
import { createTourReach } from './tourReach'

type Frame = {
  actor: THREE.Vector3
  origin: THREE.Vector3
  camera: THREE.Camera
  avatar?: THREE.Group
}

const ease = THREE.MathUtils.smoothstep

export function createCardStorageMotion(root: THREE.Group, card: THREE.Group) {
  const binder = new THREE.Group()
  cardBook(binder, false)
  root.add(binder)

  const reach = createTourReach()
  const actorRotation = new THREE.Quaternion()
  const front = new THREE.Vector3()
  const right = new THREE.Vector3()
  const toward = new THREE.Vector3()
  const across = new THREE.Vector3()
  const outward = new THREE.Vector3()
  const bookCenter = new THREE.Vector3()
  const pageUp = new THREE.Vector3()
  const ready = new THREE.Vector3()
  const pocket = new THREE.Vector3()
  const start = new THREE.Vector3()
  const grip = new THREE.Vector3()
  const gripOffset = new THREE.Vector3()
  const support = new THREE.Vector3()
  let side: number | undefined

  return (progress: number, { actor, origin, camera, avatar }: Frame) => {
    toward.subVectors(camera.position, actor).setY(0).normalize()
    across.set(toward.z, 0, -toward.x)
    front.copy(toward)
    if (avatar) front.set(0, 0, 1).applyQuaternion(avatar.getWorldQuaternion(actorRotation))
    front.setY(0).normalize()
    right.set(front.z, 0, -front.x)
    if (side === undefined) side = start.subVectors(origin, actor).dot(right) < -0.06 ? -1 : 1
    outward.copy(right).multiplyScalar(side)

    const entrance = ease(progress, 0.09, 0.29)
    const carry = ease(progress, 0.30, 0.59)
    const slide = ease(progress, 0.60, 0.78)
    const leave = 1 - ease(progress, 0.83, 1)
    const appearance = ease(progress, 0.20, 0.44) * leave

    const pageSide = Math.sign(outward.dot(across) || 1)
    const yaw = Math.atan2(toward.x, toward.z)
    const tilt = -0.49
    const bookScale = appearance * 0.65
    bookCenter.copy(actor).addScaledVector(front, 0.39).addScaledVector(outward, -0.24)
    bookCenter.addScaledVector(across, -pageSide * 0.10)
    bookCenter.y += 0.90
    binder.position.copy(bookCenter).sub(origin)
    binder.rotation.set(tilt, yaw, 0, 'YXZ')
    binder.scale.setScalar(bookScale)

    ready.copy(actor).addScaledVector(front, 0.49).addScaledVector(outward, 0.23)
    ready.y += 1.04
    pocket
      .set(0.17 * pageSide, 0.23, 0.105)
      .multiplyScalar(bookScale)
      .applyQuaternion(binder.quaternion)
      .add(bookCenter)
    pocket.addScaledVector(toward, 0.075 * (1 - slide))
    pageUp.set(0, 1, 0).applyQuaternion(binder.quaternion)
    start.copy(origin).y += 0.77

    card.position.lerpVectors(start, ready, entrance).lerp(pocket, carry)
    card.position.addScaledVector(pageUp, (carry - slide) * 0.27)
    const scale = THREE.MathUtils.lerp(0.82, 0.20, carry)
    gripOffset.copy(across).multiplyScalar(0.18 * scale * pageSide)
    gripOffset.addScaledVector(pageUp, 0.21 * scale).addScaledVector(toward, 0.025)
    grip.copy(card.position).add(gripOffset)

    if (avatar) {
      support
        .set(-pageSide * 0.45, -0.30, 0.02)
        .multiplyScalar(bookScale)
        .applyQuaternion(binder.quaternion)
        .add(bookCenter)
      const holding = reach(avatar, side > 0 ? 'right' : 'left', {
        target: grip,
        outward,
        weight: ease(progress, 0.02, 0.26) * leave,
      })
      if (holding) {
        const grasp = ease(progress, 0.20, 0.30) * (1 - ease(progress, 0.78, 0.85))
        card.position.lerp(grip.copy(holding).sub(gripOffset), grasp)
      }
      reach(avatar, side > 0 ? 'left' : 'right', {
        target: support,
        outward: outward.negate(),
        weight: appearance,
      })
    }

    card.position.sub(origin)
    card.rotation.set(tilt * carry, yaw, Math.sin(Math.PI * carry) * 0.25, 'YXZ')
    card.scale.setScalar(scale * leave)
  }
}
