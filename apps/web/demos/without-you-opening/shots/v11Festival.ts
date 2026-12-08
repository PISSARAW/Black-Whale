import type * as THREE from 'three'
import { ceremony } from './le-salut-continue-dans-la-paume'

export const duration = 11
export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  return ceremony(renderer, camera, true)
}
