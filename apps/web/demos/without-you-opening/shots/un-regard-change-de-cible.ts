import * as THREE from 'three'
import { ease } from '../cast'
import { frame, v } from '../escapeCamera'
import { actors, doorway, lamp, portal, room } from './opticsBanquet'
import { focusDistance, opticsFocus } from './opticsFocus'

export const duration = 10.5
const timings = { lead: 4.66, start: 5.55, follow: 6.22, end: 8.86 }

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const { cast, scene } = room()
  const { melody } = cast.intro
  const draw = opticsFocus(renderer, camera)
  const door = portal(scene)
  lamp(scene, {
    at: v(5.28, 2.28, -15.11),
    target: v(6.45, 1.52, -15.78),
    tint: 0xffded0,
    power: 7.5,
  })
  lamp(scene, {
    at: v(11.24, 2.57, -15.24),
    target: doorway,
    tint: 0xffc978,
    power: 13,
    angle: 0.37,
  })
  return (t: number) => {
    actors(t, cast, timings)
    door(0.97)
    melody.root.position.set(6.35, 0, -15.94)
    melody.root.rotation.y = -1.15
    melody.head.rotation.y = 0.36
    frame(camera, { at: v(4.96, 1.24, -15.74), look: v(8.55, 1.23, -15.53), fov: 26 })
    const close = focusDistance(camera, melody.head)
    const remote = Math.min(focusDistance(camera, cast.keeney.head), 5.25)
    const focus = THREE.MathUtils.lerp(close, remote, ease(3.5, 5.12, t))
    draw(scene, { near: focus, far: focus, aperture: 60 })
  }
}
