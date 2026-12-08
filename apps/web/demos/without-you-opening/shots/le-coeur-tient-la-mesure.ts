import * as THREE from 'three'
import { ease } from '../cast'
import { frame, v } from '../escapeCamera'
import { kaiserHeartbeat } from '../kaiserHeartbeat'
import { type MouthAt } from '../passage'
import { litActor } from './routeMusicHall'
import score from './secondWaveCoreScore.json'

const cue = score['le-coeur-tient-la-mesure']
export const duration = cue.duration

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const ridge = new THREE.PointLight(0xffddb5, 7.8, 5.7, 1.69)
  const show = kaiserHeartbeat(renderer, camera, (t, camera, { scene, cast }) => {
    const { melody, kaiser } = cast
    if (!ridge.parent) {
      litActor(melody.root)
      litActor(kaiser.root)
      ridge.position.copy(melody.root.position).add(v(0.2, 2.54, -0.61))
      scene.add(ridge)
    }
    const ear = ease(11.7, 15.02, t)
    const follows = ease(12.74, 17.14, t)
    const m = melody.head.getWorldPosition(v())
    const k = kaiser.head.getWorldPosition(v())
    const at = k
      .clone()
      .add(v(0.8, -0.12, -1.23))
      .lerp(m.clone().add(v(1.14, -0.14, 0.41)), ear)
    at.x += 0.41 * Math.sin(Math.PI * ear)
    const look = k
      .clone()
      .add(v(0.014, -0.045, 0))
      .lerp(m.clone().add(v(0.026, -0.047, -0.02)), ear)
    frame(camera, { at, look, fov: 40 + 5 * ear - 8 * follows })
    const beat = Math.sin(((t - 13.66) * Math.PI * 2) / 0.98)
    melody.rig.arms[0].rotation.x -= 0.027 * Math.max(0, beat) * follows
    ridge.intensity = 7.8 + 2.5 * ear
  })
  return (t: number, speechAt: (time: number) => MouthAt) =>
    show(t + cue.offset, speechAt(t + cue.offset))
}
