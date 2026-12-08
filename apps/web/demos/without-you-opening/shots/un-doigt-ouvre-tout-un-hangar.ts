import type * as THREE from 'three'
import { routeInsertBay } from './routeInsertBay'

export const duration = 8

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  return routeInsertBay(renderer, camera)
}
