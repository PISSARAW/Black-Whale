import * as THREE from 'three'
import { ease, face } from '../cast'
import { frame, v } from '../escapeCamera'
import { walk } from '../passage'
import { actors, doorway, fixture, lamp, portal, room } from './opticsBanquet'
import { focusDistance, opticsFocus } from './opticsFocus'

export const duration = 3.5

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const { cast, scene } = room()
  const { guard, banquet: { twins } } = cast.intro
  const draw = opticsFocus(renderer, camera)
  const door = portal(scene)
  const seam = fixture(scene, { at: v(6.44, 1.56, -15.73), size: [.088, 3.15, .04], color: 0x66442f, metal: .27 })
  lamp(scene, { at: v(5.34, 2.42, -15.19), target: v(6.06, 1.37, -15.92), tint: 0xfad4a7, power: 6.8, angle: .47 })
  lamp(scene, { at: v(10.67, 2.75, -15.06), target: doorway, tint: 0xd7e6ff, power: 10, angle: .53 })

  return (t: number) => {
    actors(9.4, cast, { lead: 4.15, start: 4.62, follow: 5.51, end: 8.1 })
    door(.98)
    twins.kacho.root.visible = false
    twins.fugetsu.root.visible = false
    cast.keeney.root.visible = false

    const notices = ease(.18, .66, t)
    const turns = ease(.49, 1.28, t)
    const checks = ease(1.10, 2.09, t)
    const step = ease(2.07, 3.32, t)
    guard.root.position.set(6.07 + .23 * checks + .40 * step, 0, -16.04)
    walk(guard, .40 * step, ease(2.07, 2.44, t) * (1 - ease(3.04, 3.32, t)))
    guard.root.rotation.y = -.51 + 1.17 * turns
    guard.head.rotation.y += .50 * notices - .25 * turns
    guard.head.rotation.x += .07 * notices - .12 * checks
    face(guard, { t: t + 5.88, look: .58 * notices, details: {
      brow: .20 + .49 * notices, eye: .89 + .12 * notices, mouthPress: .22 + .18 * turns,
    } })

    frame(camera, { at: v(5.13, 1.80, -15.63), look: v(8.16 + .34 * checks, 1.51, -15.57), fov: 40 })
    camera.updateMatrixWorld(true)
    const split = seam.position.clone().project(camera).x * .5 + .5
    draw(scene, {
      near: focusDistance(camera, guard.head),
      far: -doorway.clone().applyMatrix4(camera.matrixWorldInverse).z,
      split,
      aperture: 33 - 20 * checks,
      farAperture: 13 + 19 * checks,
    })
  }
}
