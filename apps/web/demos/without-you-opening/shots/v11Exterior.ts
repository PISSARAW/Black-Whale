import type * as THREE from 'three'
import { clockToSea } from './dehors-il-est-1h27'

export const duration = 8
export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  return clockToSea(renderer, camera, true)
}
