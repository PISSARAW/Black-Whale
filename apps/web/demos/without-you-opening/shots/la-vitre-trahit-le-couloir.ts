import * as THREE from 'three'
import { ease } from '../cast'
import { frame, v } from '../escapeCamera'
import { arc } from '../passage'
import { groundStride } from '../physicalContact'
import { actors, doorway, lamp, portal, room } from './opticsBanquet'
import { smokedWindow } from './opticsGlass'

export const duration = 10.5
const timings = { lead: 3.32, start: 4.76, follow: 6.21, end: 8.58 }

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const { cast, scene } = room()
  const door = portal(scene)
  const silver = smokedWindow(renderer, scene, {
    at: v(7.02, 1.29, -13.83),
    yaw: Math.PI - 0.25,
    width: 2.72,
    height: 2.6,
  })
  const nearest = [cast.table.guest, cast.table.neighbor, ...cast.intro.banquet.guests].filter(
    ({ root: { position } }) => position.x > 5.33 && position.z < -11.75,
  )
  nearest.forEach(({ root }) => {
    root.visible = false
  })
  lamp(scene, { at: v(10.59, 2.8, -15.64), target: doorway, tint: 0xffcc94, power: 12 })
  return (t: number) => {
    actors(t, cast, timings)
    const { kacho, fugetsu } = cast.intro.banquet.twins
    const guard = cast.intro.guard
    guard.root.position.set(8.43, 0, -16.7)
    for (const actor of [kacho, fugetsu, guard, cast.keeney]) groundStride(actor)
    kacho.head.rotation.y -= 0.57 * arc(t, [4.57, 5.48, 6.17, 6.83])
    door(-0.17 - 0.79 * ease(2.72, 3.63, t))
    silver(1 - 0.72 * ease(8.25, 10.32, t))
    const drift = ease(0, duration - 1, t)
    frame(camera, {
      at: v(6.28 + 0.78 * drift, 1.48 - 0.062 * drift, -15.92 + 0.43 * drift),
      look: v(6.69 + 0.48 * drift, 1.22, -11.68),
      fov: 49 - 5 * drift,
    })
    renderer.render(scene, camera)
  }
}
