import * as THREE from 'three'
import { ease, face, performer, type Performer } from '../cast'
import { concertRunSet } from '../concertRunSet'
import { frame, v } from '../escapeCamera'
import { arc, progress, walk } from '../passage'
import { touch } from '../wormMotion'

export const duration = 8

function guardMoves(t: number, who: Performer) {
  const travel = 2.26 * progress(t, [.05, 3.33, .52])
  const shoulderOvershoots = arc(t, [3.16, 3.45, 3.62, 4.30])
  const turns = ease(3.85, 5.11, t)
  const checksUp = ease(5.27, 6.28, t)
  const signals = arc(t, [3.49, 4.16, 4.53, 5.34])
  who.update(t + 21.6)
  who.root.position.set(-3.47 + .085 * shoulderOvershoots, 0, 7.83 - travel)
  who.root.rotation.y = Math.PI - 2.33 * turns
  walk(who, travel, arc(t, [0, .40, 3.08, 3.35]) * .85)
  who.rig.figure.rotation.x += .117 * shoulderOvershoots
  who.rig.torso.rotation.y -= .19 * shoulderOvershoots + .26 * turns
  who.head.rotation.y -= .68 * arc(t, [3.46, 4.04, 4.55, 5.21])
  who.head.rotation.x += .17 * shoulderOvershoots - .13 * checksUp
  face(who, { t: t + 3.81, look: .22 * turns, details: {
    brow: .19 + .47 * shoulderOvershoots + .19 * turns,
    mouthPress: .08 + .22 * turns, eye: .98 - .35 * checksUp,
  } })
  touch(who, 1, {
    point: who.root.localToWorld(v(.21, 1.11, .35)),
    amount: .82 * signals,
    fingers: who.root.localToWorld(v(.65, .42, .23)).sub(who.root.position),
    palm: v(.14, -.17, -.96),
    pole: who.root.localToWorld(v(.63, .78, -.06)),
    pose: 'point',
  })
}

function sisterMoves(t: number, who: Performer) {
  const slips = progress(t, [3.15, 6.91, .36])
  const pivots = ease(5.78, 7.39, t)
  who.update(t + 40.2)
  who.root.position.set(-2.79 + 2.72 * pivots, 0, 5.88 - 5.68 * slips)
  who.root.rotation.y = Math.PI - 1.50 * pivots
  who.root.visible = t >= 3.15
  who.rig.figure.rotation.x += .24 * arc(t, [3.1, 3.61, 5.79, 6.31])
  who.rig.figure.position.y -= .15 * arc(t, [3.00, 3.38, 3.83, 4.49])
  walk(who, 5.7 * slips + 2.72 * pivots, arc(t, [3.14, 3.52, 7.31, 7.66]))
}

function shoulderCamera(t: number, camera: THREE.PerspectiveCamera, guard: Performer) {
  const trailing = 2.26 * progress(t - .21, [.05, 3.33, .52])
  const passes = ease(3.70, 6.04, t)
  const weight = arc(t, [0, .44, 3.0, 3.38])
  const profile = guard.head.getWorldPosition(v()).add(v(.17, -.11, -.24))
  frame(camera, {
    at: [-3.16 - .29 * passes, 1.39 + .12 * passes + .028 * weight * Math.sin(trailing * 13.7),
      8.94 - trailing + .21 * passes],
    look: profile.lerp(v(-2.83, 1.27, 3.25), .62 * (1 - passes)),
    fov: 58 - 16 * passes,
  })
  camera.rotateZ(.018 * weight * Math.sin(trailing * 7.1) - .027 * passes)
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const { scene, openPassage } = concertRunSet()
  const guard = performer({ id: 'royal-army-guard', position: [0, 0, 0] })
  const fugitive = performer({ id: 'prince-fugetsu', position: [0, 0, 0], royalCostume: 'twins-banquet' })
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
