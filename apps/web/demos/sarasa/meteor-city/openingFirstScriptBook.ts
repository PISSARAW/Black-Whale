import * as THREE from 'three'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import type { CastModel } from '../../../src/lib/scenery/meteor-city/cast/castModel'

export function prepareDinoBook(cast: CastModel) {
  const { model } = cast
  const book = model.root.getObjectByName('sheera-dino-hunter-book')!
  model.root.attach(book)
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 96
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#d7bc7c'
  ctx.textAlign = 'center'
  ctx.font = 'bold 68px serif'
  ctx.fillText('DINO HUNTER', 256, 71)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const stamp = new THREE.Mesh(
    new THREE.PlaneGeometry(0.172, 0.032),
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  )
  stamp.position.set(0.007, 0.123, 0.02)
  book.add(stamp)
  return book
}

function placePalm(cast: CastModel, book: THREE.Object3D, side: number) {
  const direction = side ? 1 : -1
  const root = cast.rig.arms[side]
  const hinge = cast.model.joints.elbows[side]
  const end = cast.model.joints.hands[side]
  const wrist = book.localToWorld(new THREE.Vector3(direction * 0.107, -0.118, -0.017))
  const pole = cast.model.root.localToWorld(new THREE.Vector3(direction * 0.36, 0.72, 0.07))
  end.rotation.set(0, 0, 0)
  reachHumanLimb({ root, hinge, end }, wrist, { pole, reference: root.quaternion.clone() })
  const world = end.getWorldQuaternion(new THREE.Quaternion())
  const fingers = new THREE.Vector3(0, -1, 0).applyQuaternion(world)
  const edge = book.localToWorld(new THREE.Vector3(direction * 0.073, -0.071, 0.007))
  const aim = edge.sub(end.getWorldPosition(new THREE.Vector3())).normalize()
  const swing = new THREE.Quaternion().setFromUnitVectors(fingers, aim)
  const limited = new THREE.Quaternion().rotateTowards(swing, 0.69)
  const parent = end.parent!.getWorldQuaternion(new THREE.Quaternion()).invert()
  end.quaternion.copy(parent.multiply(limited.multiply(world)))
  humanHandRig(end)?.pose('book', 0.77)
}

export function holdDinoBook(cast: CastModel, book: THREE.Object3D, show: number) {
  const torso = cast.rig.torso.rotation
  const step = THREE.MathUtils.clamp(torso.y, -0.3, 0.3)
  // The cover travels with the sternum; the two wrists solve to the edges.
  book.position.set(-0.017 + 0.024 * step, 0.996 + 0.108 * show, 0.217 + 0.104 * show)
  book.rotation.set(-0.155 - 0.28 * show + 0.2 * torso.x, 0.06 + 0.18 * step, -0.082 + 0.06 * show)
  for (const side of [0, 1]) placePalm(cast, book, side)
}
