import * as THREE from 'three'
import { ease, face } from './cast'
import { fps } from './justiceResolveScore.json'
import { officeFrame, poseOffice } from './justiceSecrecy'
import { arc, type MouthAt } from './passage'
import { room1010Set } from './room1010Set'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const handoff = 20 - 1 / fps
type Office = ReturnType<typeof room1010Set>

function melodyHears(t: number, { melody }: Office, mouthAt: MouthAt) {
  if (t < 0.2) return
  const sinks = ease(2.94, 4.56, t)
  const falters = arc(t, [4.57, 5.04, 6.04, 6.79])
  const called = arc(t, [7.61, 8.66, 10.23, 11.08])
  const looksUp = ease(15.48, 18.37, t)
  const tears = ease(3.68, 5.4, t)
  melody.rig.figure.rotation.x += 0.134 * sinks - 0.11 * looksUp
  melody.rig.torso.position.y += 0.015 * falters - 0.013 * sinks + 0.01 * looksUp
  melody.head.rotation.x += 0.254 * sinks - 0.114 * called - 0.241 * looksUp
  melody.head.rotation.y -= 0.12 * called + 0.085 * looksUp
  melody.head.rotation.z += 0.075 * sinks - 0.04 * looksUp
  face(melody, {
    t: t + handoff + 5.02,
    look: -0.51 + 0.15 * sinks,
    mouth: mouthAt('melody'),
    details: {
      brow: 0.48 + 0.17 * falters - 0.08 * looksUp,
      frown: 0.35 + 0.22 * sinks - 0.17 * looksUp,
      mouthPress: 0.33 - 0.21 * falters,
      gazeY: 0.002 - 0.008 * sinks + 0.009 * looksUp,
      tears: 0.63 * tears * (1 - 0.29 * looksUp),
    },
  })
  for (const side of [-1, 1]) {
    const tear = melody.head.getObjectByName(`expression-tear-${side}`)
    if (!tear) continue
    const offset = Number(tear.userData.resolveDepth ?? tear.position.z)
    tear.userData.resolveDepth = offset
    tear.position.z = offset + 0.013
  }
  const grips = arc(t, [3.21, 4.18, 6.49, 8.8])
  touch(melody, 0, {
    point: v(-1.305, 0.552, 1.692 - 0.031 * grips),
    amount: 0.97 * grips,
    fingers: v(0.67, -0.6, -0.25),
    palm: v(0.32, -0.94, 0.06),
    pole: v(-1.18, 0.82, 1.78),
    pose: 'book',
  })
}

function kachoDecides(t: number, { kacho }: Office, mouthAt: MouthAt) {
  const afraid = arc(t, [-0.55, 0.37, 2.26, 3.79])
  const sharpens = arc(t, [7.32, 7.93, 8.55, 9.16])
  const softens = arc(t, [8.97, 9.72, 10.84, 11.91])
  const straightens = ease(11.64, 13.0, t)
  const finishes = ease(15.31, 16.42, t)
  const toMelody = arc(t, [6.93, 7.91, 10.72, 12.26])
  kacho.rig.figure.rotation.x += 0.195 * sharpens + 0.058 * softens - 0.137 * straightens
  kacho.rig.figure.rotation.z -= 0.052 * sharpens + 0.036 * straightens
  kacho.head.rotation.x += 0.041 * afraid + 0.056 * sharpens - 0.082 * softens - 0.06 * straightens
  kacho.head.rotation.y += 0.35 * toMelody + 0.085 * afraid + 0.034 * sharpens - 0.15 * finishes
  kacho.head.rotation.z -= 0.045 * softens
  const foldsArms = arc(t, [11.77, 13.0, 16.4, 18.2])
  const orientation = kacho.rig.torso.getWorldQuaternion(new THREE.Quaternion())
  for (const [index, side] of [
    [0, -1],
    [1, 1],
  ] as const) {
    touch(kacho, index, {
      point: kacho.rig.torso.localToWorld(
        v(-side * 0.117, 0.045 + index * 0.064, 0.16 + index * 0.045),
      ),
      amount: 0.98 * foldsArms,
      fingers: v(-side * 0.89, 0.22, -0.12).applyQuaternion(orientation),
      palm: v(0, 0.08, -0.99).applyQuaternion(orientation),
      pole: kacho.rig.torso.localToWorld(v(side * 0.32, -0.05, 0.13)),
      pose: 'relaxed',
    })
  }
  face(kacho, {
    t: t + handoff + 3.45,
    look: 0.14 + 0.37 * toMelody - 0.4 * afraid - 0.21 * finishes,
    mouth: mouthAt('kacho'),
    details: {
      brow: 0.37 + 0.21 * sharpens - 0.2 * softens + 0.092 * straightens - 0.24 * afraid,
      eye: 0.93 - 0.19 * afraid + 0.07 * straightens,
      gazeY: -0.016 * afraid,
      browAsymmetry: -0.09 * afraid,
      frown: 0.24 + 0.17 * sharpens - 0.18 * softens + 0.15 * afraid,
      mouthPress: 0.13 - 0.065 * softens,
    },
  })
}

function kaiserMoves(t: number, { kaiser }: Office) {
  const listens = ease(16.3, 18.91, t)
  kaiser.rig.figure.rotation.x += 0.196 * listens
  kaiser.head.rotation.y += 0.4 * listens
  kaiser.head.rotation.z -= 0.028 * listens
  face(kaiser, {
    t: t + 2.2 + handoff,
    look: 0.28 * listens,
    details: { brow: 0.23 + 0.07 * listens, mouthPress: 0.13 },
  })
  touch(kaiser, 0, {
    point: v(-0.253, 0.809, -0.319),
    amount: 0.94 * listens,
    fingers: v(0.09, -0.18, 0.96),
    palm: v(-0.095, -0.98, 0.08),
    pole: v(-0.43, 0.92, -0.57),
    pose: 'relaxed',
  })
}

export function resolveFrame(t: number, camera: THREE.PerspectiveCamera, stage: Office) {
  if (t < 3.5) {
    officeFrame(t + handoff, camera, stage)
    return
  }
  camera.up.set(0, 1, 0)
  const m = stage.melody.head.getWorldPosition(v())
  const k = stage.kacho.head.getWorldPosition(v())
  if (t < 7.5) {
    const pullsIn = ease(3.61, 7.43, t)
    camera.position.set(-0.76 - 0.078 * pullsIn, 1.225 - 0.073 * pullsIn, 1.14 + 0.027 * pullsIn)
    camera.lookAt(m.add(v(0.02, -0.156 + 0.074 * pullsIn, -0.018)))
    camera.fov = 41 - 3.3 * pullsIn
  } else if (t < 12) {
    const settles = ease(7.61, 11.83, t)
    camera.position.set(0.6 - 0.045 * settles, 1.29, 0.45 + 0.064 * settles)
    camera.lookAt(k.add(v(0.018, -0.084 + 0.027 * settles, -0.005)))
    camera.fov = 34.4
  } else if (t < 16.5) {
    const vows = ease(12.05, 16.24, t)
    camera.position.set(0.49 + 0.067 * vows, 1.23 + 0.041 * vows, 0.62 + 0.059 * vows)
    camera.lookAt(k.add(v(0.02, -0.098 + 0.016 * vows, 0.013)))
    camera.fov = 36.5 - 0.8 * vows
  } else {
    const waits = ease(17.04, 19.98, t)
    camera.position.set(-3.13 + 0.13 * waits, 1.72 - 0.036 * waits, -0.24 + 0.087 * waits)
    camera.lookAt(0.092 + 0.09 * waits, 1.013, 0.772)
    camera.fov = 56
  }
  camera.updateProjectionMatrix()
}

export function poseJusticeResolve(t: number, stage: Office, mouthAt: MouthAt) {
  poseOffice(handoff + t, stage, mouthAt)
  melodyHears(t, stage, mouthAt)
  kachoDecides(t, stage, mouthAt)
  if (t >= 16.28) kaiserMoves(t, stage)
}

export function justiceResolve(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = room1010Set()
  return (t: number, mouthAt: MouthAt) => {
    poseJusticeResolve(t, stage, mouthAt)
    resolveFrame(t, camera, stage)
    renderer.render(stage.scene, camera)
  }
}
