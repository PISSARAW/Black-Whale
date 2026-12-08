import * as THREE from 'three'
import { ease } from '../cast'
import { frame, v } from '../escapeCamera'
import { kitchen } from '../kitchen'
import { litActor } from './routeMusicHall'
import score from './secondWaveCoreScore.json'

const cue = score['la-cuisine-entend-la-decision']
export const duration = cue.duration

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const slit = new THREE.SpotLight(0xffce94, 1, 3.3, 0.35, 0.67, 1.42)
  const show = kitchen(renderer, camera, (t, camera, { scene, who, props, cupboard }) => {
    if (!slit.parent) {
      litActor(who.root)
      scene.add(slit, slit.target)
    }
    const open = ease(7.54, 8.76, t)
    const exit = ease(9.66, 12.63, t)
    const reads = ease(11.65, 14.18, t)
    const folds = ease(16.21, 18.01, t)
    const paper = props.paper.root.getWorldPosition(v())
    const head = who.head.getWorldPosition(v())
    cupboard.door.rotation.y += 1.02 * ease(12.39, 15.25, t)
    props.paper.fold.rotation.x += 2.26 * folds
    const inside = v(4.26, 0.369, -10.071)
    const at = inside.lerp(v(4.89, 0.97, -8.84), exit).lerp(v(4.91, 1.19, -9.39), 0.94 * reads)
    const look = v(4.25, 0.51, -9.43)
      .lerp(paper.clone().add(v(0.038, 0.09, 0.03)), exit)
      .lerp(head.clone().add(v(0, -0.13, 0)), 0.89 * reads)
    look.lerp(paper, 0.19 * folds)
    frame(camera, { at, look, fov: 49 - 10 * reads })
    slit.position.copy(cupboard.contents).add(v(0.48, 0.17, 0.39))
    slit.target.position.copy(paper)
    slit.intensity = 0.14 + 4.1 * open * (1 - 0.63 * ease(12.36, 15.52, t))
  })
  return (t: number) => show(t + cue.offset)
}
