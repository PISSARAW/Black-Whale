import * as THREE from 'three'
import { ease, face } from '../cast'
import { frame, v } from '../escapeCamera'
import { arc } from '../passage'
import { actors, doorway, fixture, lamp, portal, room } from './opticsBanquet'
import { focusDistance, opticsFocus } from './opticsFocus'

export const duration = 9.5
const timings = { lead: 4.15, start: 4.62, follow: 5.51, end: 8.1 }

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const { cast, scene } = room()
  const {
    guard,
    banquet: {
      twins: { kacho, fugetsu },
    },
  } = cast.intro
  const draw = opticsFocus(renderer, camera)
  const door = portal(scene)
  const seam = fixture(scene, {
    at: v(6.44, 1.56, -15.73),
    size: [0.088, 3.15, 0.04],
    color: 0x66442f,
    metal: 0.27,
  })
  lamp(scene, {
    at: v(5.34, 2.42, -15.19),
    target: v(6.06, 1.37, -15.92),
    tint: 0xfad4a7,
    power: 6.8,
    angle: 0.47,
  })
  lamp(scene, {
    at: v(10.67, 2.75, -15.06),
    target: doorway,
    tint: 0xd7e6ff,
    power: 10,
    angle: 0.53,
  })
  return (t: number) => {
    actors(t, cast, timings)
    door(ease(2.2, 3.45, t) * 0.98)
    guard.root.position.set(6.07, 0, -16.04)
    const pull = arc(t, [3.15, 4.42, 5.34, 6.71])
    const blink = arc(t, [5.45, 5.76, 6.1, 6.53])
    guard.root.rotation.y = -0.62 + 0.11 * pull
    guard.head.rotation.y += 0.12 * pull
    face(guard, {
      t: t + 1.3,
      look: 0.27 * pull,
      details: { eye: 1 - 0.965 * blink, brow: 0.27 * pull },
    })
    fugetsu.root.position.z += 0.74 * (1 - ease(4.8, 6.44, t))
    kacho.root.visible = false
    frame(camera, { at: v(5.13, 1.8, -15.63), look: v(8.16, 1.51, -15.57), fov: 40 })
    camera.updateMatrixWorld(true)
    const split = seam.position.clone().project(camera).x * 0.5 + 0.5
    const far = Math.min(4.25, Math.max(2.32, focusDistance(camera, fugetsu.head)))
    draw(scene, {
      near: focusDistance(camera, guard.head),
      far,
      split,
      aperture: 33,
      farAperture: 13,
    })
  }
}
