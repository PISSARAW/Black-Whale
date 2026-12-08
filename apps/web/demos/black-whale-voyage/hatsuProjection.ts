import * as THREE from 'three'
import { seaHeight } from './water'

type WaterFrame = { phase: number; wave: number; wake: number }

const sample = new THREE.Vector3()

function breaksSurface(eye: THREE.Vector3, point: THREE.Vector3, sea: WaterFrame) {
  const height = (x: number, z: number) => seaHeight(x, z, sea)
  const eyeAbove = eye.y > height(eye.x, eye.z)
  const pointAbove = point.y > height(point.x, point.z)
  if (eyeAbove !== pointAbove) return eyeAbove
  for (let n = 1; n <= 14; n++) {
    sample.lerpVectors(eye, point, n / 15)
    const clearance = sample.y - height(sample.x, sample.z)
    if (eyeAbove ? clearance < -0.15 : clearance > 0.15) return true
  }
  return false
}

export function projectTether(
  camera: THREE.PerspectiveCamera,
  target: THREE.Vector3,
  sea: WaterFrame,
) {
  const origin = new THREE.Vector3(-0.74, -0.62, -0.82).unproject(camera)
  const point = new THREE.Vector3()
  const screen = new THREE.Vector3()
  return Array.from({ length: 41 }, (_, i) => {
    const travel = i / 40
    point.lerpVectors(origin, target, travel)
    point.y -= Math.sin(travel * Math.PI) * 0.74
    screen.copy(point).project(camera)
    const inFront = screen.z >= -1 && screen.z <= 1
    const visible = inFront && !breaksSurface(camera.position, point, sea)
    return [Math.round((screen.x + 1) * 640), Math.round((1 - screen.y) * 360), Number(visible)]
  })
}
