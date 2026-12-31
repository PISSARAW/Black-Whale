import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { ease } from '../cast'
import { frame, v } from '../escapeCamera'
import { type MouthAt } from '../passage'
import { study } from '../study'
import { litActor } from './routeMusicHall'
import score from './secondWaveCoreScore.json'

const cue = score['elle-lit-dune-main-parle-de-lautre']
export const duration = cue.duration

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const warmed = new THREE.PointLight(0xffe1b4, 2.6, 3.45, 1.64)
  const skim = new THREE.PointLight(0xc8dcfc, 0.45, 1.61, 1.73)
  const show = study(renderer, camera, (t, camera, { scene, kacho, melody, book, transmitter }) => {
    if (!warmed.parent) {
      litActor(kacho.root)
      litActor(melody.root)
      scene.add(warmed, skim)
    }
    const edge = book.page.localToWorld(v(0.109, 0.002, -0.04))
    const key = transmitter.key.getWorldPosition(v())
    const reveal = ease(5.04, 7.05, t)
    const hears = ease(9.5, 13.22, t)
    const keepsKeying = ease(14.38, 18.85, t)
    const hands = humanJointSlots(kacho.rig).hands
    const thumb = hands[0].getWorldPosition(v())
    const eye = melody.head.getWorldPosition(v())
    const pageAt = thumb.clone().add(v(-0.17, 0.33, 0.47))
    const keyAt = key.clone().add(v(0.22, 0.38, 0.66))
    const eyeAt = eye.clone().add(v(-0.97, -0.12, -0.67))
    const at = pageAt
      .lerp(keyAt, reveal)
      .lerp(eyeAt, hears)
      .lerp(v(-6.58, 1.22, 1.24), 0.67 * keepsKeying)
    const look = edge
      .clone()
      .lerp(key, reveal)
      .lerp(eye.clone().add(v(0, -0.11, 0)), hears)
      .lerp(key, 0.52 * keepsKeying)
    frame(camera, { at, look, fov: 39 + 7 * hears + 7 * keepsKeying })
    camera.up.set(0.22 * Math.sin(Math.PI * reveal), 1, 0)
    camera.lookAt(look)
    warmed.position.copy(edge).add(v(-0.28, 0.75, 0.18))
    skim.position.copy(key).add(v(0.02, 0.055, 0.3))
    skim.intensity = 0.43 + 1.25 * reveal
    melody.head.rotation.x += 0.045 * Math.sin(Math.PI * ease(12.34, 13.45, t))
  })
  return (t: number, speechAt: (time: number) => MouthAt) =>
    show(t + cue.offset, speechAt(t + cue.offset))
}
