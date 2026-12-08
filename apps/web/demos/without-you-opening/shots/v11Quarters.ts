import type * as THREE from 'three'
import { quarters } from '../quarters'

export const duration = 13
export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  return quarters(renderer, camera, true)
}
