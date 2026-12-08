import * as THREE from 'three'
import { ease, face, performer, type Performer } from '../cast'
import { concertRunSet } from '../concertRunSet'
import { frame, v } from '../escapeCamera'
import { arc, progress, walk } from '../passage'
import { touch } from '../wormMotion'

export const duration = 8

function guardMoves(t: number, who: Performer) {
  const travel = 2.26 * progress(t, [0.05, 3.33, 0.52])
  const shoulderOvershoots = arc(t, [3.16, 3.45, 3.62, 4.3])
  const turns = ease(3.85, 5.11, t)
  const checksUp = ease(5.27, 6.28, t)
  const signals = arc(t, [3.49, 4.16, 4.53, 5.34])
  who.update(t + 21.6)
  who.root.position.set(-3.47 + 0.085 * shoulderOvershoots, 0, 7.83 - travel)
  who.root.rotation.y = Math.PI - 2.33 * turns
  walk(who, travel, arc(t, [0, 0.4, 3.08, 3.35]) * 0.85)
  who.rig.figure.rotation.x += 0.117 * shoulderOvershoots
  who.rig.torso.rotation.y -= 0.19 * shoulderOvershoots + 0.26 * turns
  who.head.rotation.y -= 0.68 * arc(t, [3.46, 4.04, 4.55, 5.21])
  who.head.rotation.x += 0.17 * shoulderOvershoots - 0.13 * checksUp
  face(who, {
    t: t + 3.81,
    look: 0.22 * turns,
    details: {
      brow: 0.19 + 0.47 * shoulderOvershoots + 0.19 * turns,
      mouthPress: 0.08 + 0.22 * turns,
      eye: 0.98 - 0.35 * checksUp,
    },
  })
  touch(who, 1, {
    point: who.root.localToWorld(v(0.21, 1.11, 0.35)),
    amount: 0.82 * signals,
    fingers: who.root.localToWorld(v(0.65, 0.42, 0.23)).sub(who.root.position),
    palm: v(0.14, -0.17, -0.96),
    pole: who.root.localToWorld(v(0.63, 0.78, -0.06)),
    pose: 'point',
  })
}

function sisterMoves(t: number, who: Performer) {
  const slips = progress(t, [3.15, 6.91, 0.36])
  const pivots = ease(5.78, 7.39, t)
  who.update(t + 40.2)
  who.root.position.set(-2.79 + 2.72 * pivots, 0, 5.88 - 5.68 * slips)
  who.root.rotation.y = Math.PI - 1.5 * pivots
  who.root.visible = t >= 3.15
  who.rig.figure.rotation.x += 0.24 * arc(t, [3.1, 3.61, 5.79, 6.31])
  who.rig.figure.position.y -= 0.15 * arc(t, [3.0, 3.38, 3.83, 4.49])
  walk(who, 5.7 * slips + 2.72 * pivots, arc(t, [3.14, 3.52, 7.31, 7.66]))
}

function shoulderCamera(t: number, camera: THREE.PerspectiveCamera, guard: Performer) {
  const trailing = 2.26 * progress(t - 0.21, [0.05, 3.33, 0.52])
  const passes = ease(3.7, 6.04, t)
  const weight = arc(t, [0, 0.44, 3.0, 3.38])
  const profile = guard.head.getWorldPosition(v()).add(v(0.17, -0.11, -0.24))
  frame(camera, {
    at: [
      -3.16 - 0.29 * passes,
      1.39 + 0.12 * passes + 0.028 * weight * Math.sin(trailing * 13.7),
      8.94 - trailing + 0.21 * passes,
    ],
    look: profile.lerp(v(-2.83, 1.27, 3.25), 0.62 * (1 - passes)),
    fov: 58 - 16 * passes,
  })
  camera.rotateZ(0.018 * weight * Math.sin(trailing * 7.1) - 0.027 * passes)
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const { scene, openPassage } = concertRunSet()
  const guard = performer({ id: 'royal-army-guard', position: [0, 0, 0] })
  const fugitive = performer({
    id: 'prince-fugetsu',
    position: [0, 0, 0],
    royalCostume: 'twins-banquet',
  })
  const appliance = new THREE.PointLight(0xffbd82, 5, 4.6, 1.7)
  appliance.position.set(-2.47, 1.96, 5.17)
  const opposite = new THREE.PointLight(0x8eb8dc, 13, 6.1, 1.64)
  opposite.position.set(-3.82, 1.98, 2.29)
  scene.add(guard.root, fugitive.root, appliance, opposite)
  openPassage(12)
  return (t: number) => {
    guardMoves(t, guard)
    sisterMoves(t, fugitive)
    appliance.intensity = 4.1 + 11 * arc(t, [2.96, 3.31, 3.54, 4.17])
    shoulderCamera(t, camera, guard)
    renderer.render(scene, camera)
  }
}
