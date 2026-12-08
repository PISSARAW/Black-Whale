import * as THREE from 'three'
import { ease, face, type Performer } from './cast'
import { arc, type MouthAt } from './passage'
import { touch } from './wormMotion'

type Cast = { melody: Performer; kacho: Performer }
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

function melodyActs(t: number, who: Performer, mouthAt: MouthAt) {
  const inhales = arc(t, [0.39, 0.99, 1.36, 2.05]) + arc(t, [20.22, 20.95, 21.37, 22.31])
  const purpose = arc(t, [3.31, 4.28, 5.83, 7.66])
  const asks = arc(t, [16.71, 17.57, 18.73, 19.58])
  const reflection = arc(t, [15.69, 16.15, 16.77, 17.21])
  who.rig.torso.position.y += 0.009 * inhales
  who.rig.figure.rotation.z += 0.024 * purpose - 0.013 * reflection
  who.head.rotation.x -= 0.073 * purpose - 0.051 * reflection + 0.064 * asks
  who.head.rotation.y += 0.2 * purpose + 0.055 * asks
  face(who, {
    t: t + 20.36,
    look: -0.27 + 0.22 * purpose + 0.16 * asks,
    mouth: mouthAt('melody'),
    details: {
      frown: 0.13 - 0.05 * asks,
      mouthPress: 0.12 - 0.085 * (purpose + asks),
      brow: 0.086 * reflection + 0.073 * purpose,
      lift: 0.009 * asks,
    },
  })
}

function kachoActs(t: number, who: Performer, mouthAt: MouthAt) {
  const retorts = arc(t, [7.94, 8.68, 10.72, 11.91])
  const admits = arc(t, [11.95, 12.64, 13.24, 13.89])
  const catches = arc(t, [13.75, 14.44, 15.66, 16.36])
  const grip = arc(t, [7.83, 8.66, 11.58, 14.52])
  const question = arc(t, [8.29, 8.78, 9.64, 10.93])
  who.rig.figure.rotation.x += 0.13 * retorts + 0.07 * admits - 0.055 * catches
  who.rig.figure.rotation.z -= 0.061 * retorts - 0.037 * admits
  who.head.rotation.x -= 0.215 * retorts - 0.16 * admits + 0.092 * catches
  who.head.rotation.y += 0.08 * retorts - 0.21 * admits + 0.08 * catches
  who.head.rotation.z += 0.065 * catches
  who.head.rotation.x += 0.08 * question
  who.head.rotation.y -= 0.16 * question
  face(who, {
    t: t + 42.34,
    look: 0.35 * retorts - 0.57 * admits + 0.55 * catches - 0.48 * question,
    mouth: mouthAt('kacho'),
    details: {
      tears: 0.12,
      brow: 0.43 + 0.18 * retorts - 0.34 * catches + 0.18 * question,
      lift: 0.011 * catches,
      mouthPress: 0.38 - 0.34 * retorts - 0.32 * (admits + catches),
      gazeY: 0.014 * retorts - 0.012 * admits,
    },
  })
  touch(who, 1, {
    point: v(-9.29 + 0.038 * grip, 0.75 + 0.014 * grip, 6.91 - 0.042 * grip),
    amount: 0.84 * grip,
    fingers: v(0.18, -0.72, 0.78),
    palm: v(0.19, -0.98, 0.1),
    pole: v(-8.93, 1.03, 6.71),
    pose: 'fist',
  })
}

function reverse(t: number, camera: THREE.PerspectiveCamera, who: Performer) {
  const head = who.head.getWorldPosition(v())
  if (t < 12.5) {
    const move = ease(8.07, 12.45, t)
    const catchesEyes = arc(t, [8.1, 8.7, 10.8, 11.8])
    camera.position.set(-8.57 - 0.045 * move, 1.19, 7.67 - 0.06 * move)
    camera.lookAt(head.add(v(0.015, -0.33 + 0.16 * catchesEyes, 0.07)))
    camera.fov = 61 - 9 * catchesEyes
  } else {
    const wait = ease(12.53, 16.45, t)
    camera.position.set(-8.87 - 0.06 * wait, 1.51, 7.06 + 0.095 * wait)
    camera.lookAt(head.add(v(0.006, -0.067, 0)))
    camera.fov = 38
  }
}

export function nenExchange(
  t: number,
  options: { camera: THREE.PerspectiveCamera; cast: Cast; mouthAt: MouthAt },
) {
  const {
    camera,
    cast: { melody, kacho },
    mouthAt,
  } = options
  melodyActs(t, melody, mouthAt)
  kachoActs(t, kacho, mouthAt)
  if (t >= 3 && t < 8) {
    const drift = ease(3.07, 7.91, t)
    const m = melody.head.getWorldPosition(v())
    camera.position.set(-8.07 + 0.06 * drift, 1.29, 8.0 - 0.13 * drift)
    camera.lookAt(m.add(v(-0.1, -0.13, 0.01)))
    camera.fov = 52
  }
  if (t >= 8 && t < 16.5) reverse(t, camera, kacho)
  camera.updateProjectionMatrix()
}
