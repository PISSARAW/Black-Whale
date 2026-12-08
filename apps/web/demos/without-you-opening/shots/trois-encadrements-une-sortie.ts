import * as THREE from 'three'
import { ease } from '../cast'
import { frame, v } from '../escapeCamera'
import { arc } from '../passage'
import { actors, fixture, lamp, portal, room } from './opticsBanquet'

export const duration = 11.5
const timings = { lead: 3.35, start: 5.16, follow: 6.02, end: 9.94 }

function farThreshold(scene: THREE.Scene) {
  const z = -15.72
  for (const edge of [-1, 1]) {
    fixture(scene, { at: v(11.79, 1.28, z + .91 * edge), size: [.12, 2.56, .18], color: 0x352423 })
    fixture(scene, { at: v(11.72, 1.28, z + .82 * edge), size: [.045, 2.48, .035], color: 0xa88243, metal: .45 })
  }
  fixture(scene, { at: v(11.79, 2.51, z), size: [.12, .17, 2.0], color: 0x352423 })
  fixture(scene, { at: v(11.79, .018, z), size: [.13, .036, 1.89], color: 0xa88243, metal: .45 })
  lamp(scene, { at: v(12.82, 2.47, -15.18), target: v(11.42, .48, -15.83), tint: 0xfbe7b1, power: 18, angle: .44 })
}

function stageCurtain(scene: THREE.Scene) {
  for (const edge of [-1, 1]) {
    const x = -.40 + 2.21 * edge
    for (let fold = 0; fold < 7; fold++) {
      fixture(scene, { at: v(x + (fold - 3) * .067, 3.46, 25.85 + .05 * Math.cos(fold * 1.8)), size: [.084, 4.04, .13], color: 0x642432 })
    }
  }
  fixture(scene, { at: v(-.40, 5.44, 25.89), size: [4.8, .36, .18], color: 0x642432 })
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const { cast, scene } = room()
  const door = portal(scene)
  farThreshold(scene)
  stageCurtain(scene)
  lamp(scene, { at: v(6.91, 3.14, -15.19), target: v(8.62, 1.12, -15.78), tint: 0xe5a769, power: 12 })
  return (t: number) => {
    actors(t, cast, timings)
    const yieldWay = arc(t, [5.03, 5.61, 7.88, 8.48])
    cast.keeney.root.position.z += .52 * yieldWay
    cast.keeney.head.rotation.y -= .48 * yieldWay
    door(.71 + .27 * ease(2.18, 3.72, t))
    frame(camera, { at: v(-.96, 1.89, -16.29), look: v(4.03, 1.52, -11.95), fov: 70 })
    renderer.render(scene, camera)
  }
}
