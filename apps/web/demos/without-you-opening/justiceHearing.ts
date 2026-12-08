import * as THREE from 'three'
import { lockedShot } from './politicalCamera'
import { ease, face, type Performer } from './cast'
import { cabinAdrift } from './driftingPod'
import { reunionHandoff } from './escapeWithdrawal'
import { justiceInterviewSet } from './justiceInterviewSet'
import { arc, type MouthAt } from './passage'
import { reset } from './reunionActing'
import { touch } from './wormMotion'
import { finalKacho } from './withoutYou'
import { revealKacho } from './withoutYouScore.json'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
type Hearing = ReturnType<typeof justiceInterviewSet>

function melodyAtTable(t: number, who: Performer, mouthAt: MouthAt) {
  const asks = arc(t, [2.56, 3.39, 4.73, 5.36])
  const takesItIn = ease(12.75, 15.13, t)
  const twins = arc(t, [15.05, 15.53, 16.72, 17.33])
  const both = ease(17.94, 19.86, t)
  const breath = 0.008 * Math.sin(t * 2.81 + 0.7)
  reset(who, t + 87.06)
  who.rig.figure.rotation.x += 0.084 + 0.035 * asks + 0.052 * twins
  who.rig.torso.position.y += breath + 0.009 * both
  who.head.rotation.x += 0.032 + 0.064 * takesItIn - 0.087 * twins + 0.039 * both
  who.head.rotation.y += 0.08 - 0.094 * takesItIn
  who.head.rotation.z -= 0.046 * both
  face(who, {
    t: t + 1.92,
    look: -0.08 + 0.32 * takesItIn,
    mouth: mouthAt('melody'),
    details: {
      brow: 0.17 + 0.17 * takesItIn + 0.13 * both,
      frown: 0.13 + 0.13 * both,
      mouthPress: 0.17 + 0.1 * takesItIn,
    },
  })
  for (const i of [0, 1]) {
    const side = i ? -1 : 1
    touch(who, i, {
      point: v(0.011 + side * (0.171 - 0.034 * both), 0.805 + 0.003 * breath, 0.445 - 0.021 * i),
      amount: 0.98,
      fingers: v(-0.42 * side, -0.1, -0.81),
      palm: v(0.06 * side, -0.98, 0.095),
      pole: v(0.37 * side, 0.96, 0.62),
      pose: 'relaxed',
    })
  }
}

function laysThePage(t: number, { kaiser, page }: Hearing) {
  const thumb = arc(t, [7.79, 8.1, 8.24, 8.63])
  const shift = ease(8.06, 8.49, t)
  page.position.set(0.224 + 0.026 * shift, 0.776 + 0.008 * thumb, -0.319 + 0.012 * shift)
  page.rotation.set(0.029 * thumb, -0.045 * shift, 0.041 * thumb)
  touch(kaiser, 1, {
    point: page.position.clone().add(v(0.084 - 0.017 * thumb, 0.015, -0.078)),
    amount: 0.96,
    fingers: v(-0.5, -0.08 - 0.27 * thumb, 0.85),
    palm: v(-0.14, -0.97, -0.034),
    pole: v(0.46, 0.88, -0.72),
    pose: 'book',
  })
  const opens = arc(t, [10.95, 11.76, 12.34, 13.52])
  touch(kaiser, 0, {
    point: v(-0.212 + 0.063 * opens, 0.792 + 0.037 * opens, -0.375 + 0.066 * opens),
    amount: 0.97,
    fingers: v(0.18, -0.19 + 0.075 * opens, 0.96),
    palm: v(0.06, -0.97 + 0.17 * opens, 0.095 + 0.39 * opens),
    pole: v(-0.43, 0.89, -0.68),
    pose: 'relaxed',
  })
}

function kaiserAtTable(t: number, stage: Hearing, mouthAt: MouthAt) {
  const glances = arc(t, [7.68, 8.18, 8.69, 9.36])
  const takesQuestion = arc(t, [16.23, 16.69, 17.17, 17.8])
  const speaks = arc(t, [10.61, 11.26, 13.0, 14.1])
  const { kaiser } = stage
  reset(kaiser, t + 43.5)
  kaiser.rig.figure.rotation.x += 0.054 + 0.03 * speaks
  kaiser.head.rotation.x += 0.082 + 0.225 * glances + 0.045 * takesQuestion
  kaiser.head.rotation.y += 0.18 * glances - 0.042 * speaks
  kaiser.head.rotation.z -= 0.035 * takesQuestion
  face(kaiser, {
    t: t + 4.9,
    mouth: mouthAt('kaiser'),
    look: 0.28 * glances,
    details: {
      brow: 0.24 + 0.11 * speaks,
      gazeY: -0.01 - 0.023 * glances,
      mouthPress: 0.068 + 0.065 * takesQuestion,
    },
  })
  laysThePage(t, stage)
}

export function justiceFrame(
  t: number,
  camera: THREE.PerspectiveCamera,
  { melody, kaiser }: Hearing,
) {
  const melodyEyes = melody.head.getWorldPosition(v()).add(v(0.014, -0.073, 0))
  const kaiserEyes = kaiser.head.getWorldPosition(v()).add(v(0.016, -0.092, 0))
  if (t < 2.5) lockedShot(camera, { from: [-2.45, 1.5, 0.09], at: [0.015, 0.89, -0.024], fov: 49 })
  else if (t < 6.5) lockedShot(camera, { from: [-0.62, 1.21, -0.46], at: melodyEyes, fov: 33 })
  else if (t < 7.75) lockedShot(camera, { from: [-0.85, 1.36, 0.51], at: kaiserEyes, fov: 39 })
  else if (t < 9.3)
    lockedShot(camera, { from: [-0.31, 1.26, 0.25], at: [0.23, 0.79, -0.29], fov: 29 })
  else if (t < 10.88) lockedShot(camera, { from: [-0.85, 1.36, 0.51], at: kaiserEyes, fov: 39 })
  else if (t < 14.84) lockedShot(camera, { from: [-0.73, 1.24, -1.25], at: melodyEyes, fov: 29 })
  else if (t < 17.5) lockedShot(camera, { from: [-0.54, 1.21, -0.37], at: melodyEyes, fov: 29 })
  else lockedShot(camera, { from: [-1.74, 1.2, -0.21], at: [-0.014, 1.05, 0.1], fov: 50 })
}

export function poseJusticeHearing(t: number, stage: Hearing, mouthAt: MouthAt) {
  melodyAtTable(t, stage.melody, mouthAt)
  kaiserAtTable(t, stage, mouthAt)
}

export function justiceHearing(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const pod = cabinAdrift()
  const trial = justiceInterviewSet()
  return (t: number, mouthAt: MouthAt) => {
    if (t < 0.88) {
      finalKacho(camera, pod, reunionHandoff + t - revealKacho)
      renderer.render(pod.cabin.scene, camera)
      return
    }
    poseJusticeHearing(t, trial, mouthAt)
    justiceFrame(t, camera, trial)
    renderer.render(trial.scene, camera)
  }
}
