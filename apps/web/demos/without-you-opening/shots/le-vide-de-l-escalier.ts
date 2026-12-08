import * as THREE from 'three'
import { ease, face, type Performer } from '../cast'
import { concertStairStage, poseConcertStair } from '../concertRun'
import { stairMotion, stairRail } from '../concertRunSet'
import { frame, v } from '../escapeCamera'
import { arc, progress, walk } from '../passage'
import { skinExposure } from '../twoHorizonsLight'
import { touch } from '../wormMotion'

export const duration = 8.5

function moveOnStairs(t: number, stage: ReturnType<typeof concertStairStage>) {
  poseConcertStair(18.61 + 0.19 * t, stage)
  const { keeney, kacho, fugetsu } = stage.runners
  const climbs = progress(t, [1.18, 6.75, 0.38])
  const leads = progress(t, [0.0, 2.88, 0.45])
  const checksBack = arc(t, [2.95, 3.82, 4.26, 5.21])
  const lateStep = arc(t, [4.66, 5.24, 5.5, 6.55])
  keeney.root.position.set(3.56, stairMotion(-10.33 - 1.54 * leads), -10.33 - 1.58 * leads)
  keeney.root.rotation.y = Math.PI
  keeney.root.visible = t < 2.94
  walk(keeney, 1.58 * leads, 1.0 - ease(2.48, 2.98, t))
  const k = -8.83 - 2.14 * climbs - 0.43 * checksBack
  kacho.root.position.set(3.4 - 0.44 * checksBack, stairMotion(k), k)
  kacho.root.rotation.y = Math.PI + 1.57 * checksBack
  kacho.head.rotation.y -= 1.04 * checksBack
  walk(kacho, 2.5 * climbs, arc(t, [1.02, 1.67, 6.0, 7.1]))
  const f = -8.54 - 1.78 * climbs - 0.22 * lateStep
  fugetsu.root.position.set(3.88 + 0.2 * ease(4.6, 6.85, t), stairMotion(f), f)
  fugetsu.root.rotation.y = Math.PI - 0.36 * lateStep
  fugetsu.rig.figure.rotation.x += 0.13 * lateStep
  walk(fugetsu, 2.35 * climbs, arc(t, [1.14, 1.8, 6.61, 7.18]))
  face(fugetsu, {
    t: t + 4.4,
    look: -0.28,
    details: { brow: 0.28 + 0.4 * lateStep, mouthPress: 0.11 },
  })
  return holdRail(t, fugetsu)
}

function holdRail(t: number, fugetsu: Performer) {
  const contacts = ease(6.24, 6.87, t)
  const reaches = arc(t, [3.25, 4.02, 4.18, 4.78])
  const rail = stairRail(fugetsu.root.position.z - 0.21)
  const target = rail
    .clone()
    .add(v(-0.05 - 0.23 * reaches, 0.081 + 0.19 * reaches, -0.038 - 0.09 * reaches))
  touch(fugetsu, 0, {
    point: target,
    amount: 0.97 * Math.max(contacts, reaches),
    fingers: v(0.72, -0.38, -0.48),
    palm: v(0.53, -0.83, -0.07),
    pole: fugetsu.root.localToWorld(v(-0.41, 0.79, -0.12)),
    pose: 'book',
  })
  return rail
}

function shaftCamera(t: number, camera: THREE.PerspectiveCamera, rail: THREE.Vector3) {
  const fall = progress(t, [0, 7.04, 0.19])
  const lands = ease(5.81, 7.15, t)
  const position = v(5.11, 4.27 - 1.51 * fall, -10.5)
  const plunge = position.clone().add(v(-1.27, -1.83, 0.46))
  const grip = rail.clone().add(v(0.69, 0.77, 0.19))
  frame(camera, {
    at: position.lerp(grip, lands),
    look: plunge.lerp(rail.clone().add(v(-0.094, 0.055, -0.063)), lands),
    fov: 66 - 31 * lands,
  })
  camera.near = 0.016
  camera.updateProjectionMatrix()
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = concertStairStage()
  const { scene } = stage.route
  const exposure = Object.values(stage.runners).map((who) => skinExposure(who.root, true))
  const lamps = [0xf1a974, 0xa6deff, 0xffda9d].map((tint, i) => {
    const light = new THREE.PointLight(tint, 12, 5.4, 1.9)
    light.position.set(4.75, 1.18 + 0.77 * i, -8.41 - 1.25 * i)
    scene.add(light)
    return light
  })
  return (t: number) => {
    const rail = moveOnStairs(t, stage)
    lamps.forEach((lamp, i) => {
      const at = [4.7, 6.8, 1.42][i]!
      lamp.intensity = 7 + 10 * arc(t, [at - 0.72, at, at + 0.31, at + 1.42])
    })
    exposure.forEach((light) => light(v(4.76, 2.5, -10.72), 0.85))
    shaftCamera(t, camera, rail)
    renderer.render(scene, camera)
  }
}
