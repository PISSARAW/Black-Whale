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
  if (t < .20) return
  const sinks = ease(2.94, 4.56, t)
  const falters = arc(t, [4.57, 5.04, 6.04, 6.79])
  const called = arc(t, [7.61, 8.66, 10.23, 11.08])
  const looksUp = ease(15.48, 18.37, t)
  const tears = ease(3.68, 5.40, t)
  melody.rig.figure.rotation.x += .134 * sinks - .110 * looksUp
  melody.rig.torso.position.y += .015 * falters - .013 * sinks + .010 * looksUp
  melody.head.rotation.x += .254 * sinks - .114 * called - .241 * looksUp
  melody.head.rotation.y -= .12 * called + .085 * looksUp
  melody.head.rotation.z += .075 * sinks - .040 * looksUp
  face(melody, {
    t: t + handoff + 5.02,
    look: -.51 + .15 * sinks,
    mouth: mouthAt('melody'),
    details: {
      brow: .48 + .17 * falters - .08 * looksUp,
      frown: .35 + .22 * sinks - .17 * looksUp,
      mouthPress: .33 - .21 * falters,
      gazeY: .002 - .008 * sinks + .009 * looksUp,
      tears: .63 * tears * (1 - .29 * looksUp),
    },
  })
  for (const side of [-1, 1]) {
    const tear = melody.head.getObjectByName(`expression-tear-${side}`)
    if (!tear) continue
    const offset = Number(tear.userData.resolveDepth ?? tear.position.z)
    tear.userData.resolveDepth = offset
    tear.position.z = offset + .013
  }
  const grips = arc(t, [3.21, 4.18, 6.49, 8.80])
  touch(melody, 0, {
    point: v(-1.305, .552, 1.692 - .031 * grips),
    amount: .97 * grips,
    fingers: v(.67, -.60, -.25),
    palm: v(.32, -.94, .06),
    pole: v(-1.18, .82, 1.78),
    pose: 'book',
  })
}

function kachoDecides(t: number, { kacho }: Office, mouthAt: MouthAt) {
  const afraid = arc(t, [-.55, .37, 2.26, 3.79])
  const sharpens = arc(t, [7.32, 7.93, 8.55, 9.16])
  const softens = arc(t, [8.97, 9.72, 10.84, 11.91])
  const straightens = ease(11.64, 13.00, t)
  const finishes = ease(15.31, 16.42, t)
  const toMelody = arc(t, [6.93, 7.91, 10.72, 12.26])
  kacho.rig.figure.rotation.x += .195 * sharpens + .058 * softens - .137 * straightens
  kacho.rig.figure.rotation.z -= .052 * sharpens + .036 * straightens
  kacho.head.rotation.x += .041 * afraid + .056 * sharpens - .082 * softens - .060 * straightens
  kacho.head.rotation.y += .35 * toMelody + .085 * afraid + .034 * sharpens - .15 * finishes
  kacho.head.rotation.z -= .045 * softens
  const foldsArms = arc(t, [11.77, 13.00, 16.40, 18.20])
  const orientation = kacho.rig.torso.getWorldQuaternion(new THREE.Quaternion())
  for (const [index, side] of [[0, -1], [1, 1]] as const) {
    touch(kacho, index, {
      point: kacho.rig.torso.localToWorld(v(-side * .117, .045 + index * .064, .16 + index * .045)),
      amount: .98 * foldsArms,
      fingers: v(-side * .89, .22, -.12).applyQuaternion(orientation),
      palm: v(0, .08, -.99).applyQuaternion(orientation),
      pole: kacho.rig.torso.localToWorld(v(side * .32, -.05, .13)), pose: 'relaxed',
    })
  }
  face(kacho, {
    t: t + handoff + 3.45,
    look: .14 + .37 * toMelody - .40 * afraid - .21 * finishes,
    mouth: mouthAt('kacho'),
    details: { brow: .37 + .21 * sharpens - .20 * softens + .092 * straightens - .24 * afraid,
      eye: .93 - .19 * afraid + .07 * straightens, gazeY: -.016 * afraid,
      browAsymmetry: -.09 * afraid, frown: .24 + .17 * sharpens - .18 * softens + .15 * afraid,
      mouthPress: .13 - .065 * softens },
  })
}

function kaiserMoves(t: number, { kaiser }: Office) {
  const listens = ease(16.30, 18.91, t)
  kaiser.rig.figure.rotation.x += .196 * listens
  kaiser.head.rotation.y += .40 * listens
  kaiser.head.rotation.z -= .028 * listens
  face(kaiser, { t: t + 2.2 + handoff, look: .28 * listens, details: { brow: .23 + .07 * listens, mouthPress: .13 } })
  touch(kaiser, 0, {
    point: v(-.253, .809, -.319),
    amount: .94 * listens,
    fingers: v(.09, -.18, .96),
    palm: v(-.095, -.98, .08),
    pole: v(-.43, .92, -.57),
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
    camera.position.set(-.76 - .078 * pullsIn, 1.225 - .073 * pullsIn, 1.14 + .027 * pullsIn)
    camera.lookAt(m.add(v(.020, -.156 + .074 * pullsIn, -.018)))
    camera.fov = 41 - 3.3 * pullsIn
  } else if (t < 12) {
    const settles = ease(7.61, 11.83, t)
    camera.position.set(.60 - .045 * settles, 1.29, .45 + .064 * settles)
    camera.lookAt(k.add(v(.018, -.084 + .027 * settles, -.005)))
    camera.fov = 34.4
  } else if (t < 16.5) {
    const vows = ease(12.05, 16.24, t)
    camera.position.set(.49 + .067 * vows, 1.23 + .041 * vows, .62 + .059 * vows)
    camera.lookAt(k.add(v(.02, -.098 + .016 * vows, .013)))
    camera.fov = 36.5 - .8 * vows
  } else {
    const waits = ease(17.04, 19.98, t)
    camera.position.set(-3.13 + .13 * waits, 1.72 - .036 * waits, -.24 + .087 * waits)
    camera.lookAt(.092 + .09 * waits, 1.013, .772)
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
