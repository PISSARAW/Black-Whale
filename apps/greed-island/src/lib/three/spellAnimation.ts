import * as THREE from 'three'
import type { Book } from '../cards/book'
import type { CardCue, Placement } from '../cards/effects/stage'
import type { Point } from '@black-whale/island-kit/geography'

const y = new THREE.Vector3(0, 1, 0)
export type Cue = CardCue & { spell: NonNullable<CardCue['spell']> }
export type Frame = {
  now: number
  actor: THREE.Vector3
  camera: THREE.Camera
  project: (point: Point) => THREE.Vector3
  sector?: string
  book?: Book
}
export type Sequence = (frame: Frame, progress: number) => void

export function lightRing(radius: number, color: number) {
  const mesh = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.024, 8, 48),
    new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false }),
  )
  return mesh
}

export function beam(color: number, width: number) {
  return new THREE.Mesh(
    new THREE.CylinderGeometry(width, width * 0.65, 1, 12, 1, true),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    }),
  )
}

export function span(
  mesh: ReturnType<typeof beam>,
  { a, b }: { a: THREE.Vector3; b: THREE.Vector3 },
  strength: number,
) {
  const axis = b.clone().sub(a)
  mesh.position.copy(a).lerp(b, 0.5)
  mesh.quaternion.setFromUnitVectors(y, axis.clone().normalize())
  mesh.scale.y = axis.length()
  mesh.material.opacity = strength
}

export function at(frame: Frame, placement: Placement | undefined, otherwise: THREE.Vector3) {
  return placement && placement.sector === frame.sector
    ? frame.project(placement.point)
    : otherwise.clone()
}

export function facing(root: THREE.Object3D, camera: THREE.Camera) {
  root.rotation.y = Math.atan2(
    camera.position.x - root.position.x,
    camera.position.z - root.position.z,
  )
}

export function lift(point: THREE.Vector3, height: number) {
  return point.clone().addScaledVector(y, height)
}

export function envelope(progress: number) {
  return Math.min(1, progress * 9, (1 - progress) * 5)
}
