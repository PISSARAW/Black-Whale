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
  const breath = .008 * Math.sin(t * 2.81 + .7)
  reset(who, t + 87.06)
  who.rig.figure.rotation.x += .084 + .035 * asks + .052 * twins
  who.rig.torso.position.y += breath + .009 * both
  who.head.rotation.x += .032 + .064 * takesItIn - .087 * twins + .039 * both
  who.head.rotation.y += .080 - .094 * takesItIn
  who.head.rotation.z -= .046 * both
  face(who, {
    t: t + 1.92,
    look: -.08 + .32 * takesItIn,
    mouth: mouthAt('melody'),
    details: { brow: .17 + .17 * takesItIn + .13 * both, frown: .13 + .13 * both, mouthPress: .17 + .10 * takesItIn },
  })
  for (const i of [0, 1]) {
    const side = i ? -1 : 1
    touch(who, i, {
      point: v(.011 + side * (.171 - .034 * both), .805 + .003 * breath, .445 - .021 * i),
      amount: .98,
      fingers: v(-.42 * side, -.10, -.81),
      palm: v(.06 * side, -.98, .095),
      pole: v(.37 * side, .96, .62),
      pose: 'relaxed',
    })
  }
}

function laysThePage(t: number, { kaiser, page }: Hearing) {
  const thumb = arc(t, [7.79, 8.10, 8.24, 8.63])
  const shift = ease(8.06, 8.49, t)
  page.position.set(.224 + .026 * shift, .776 + .008 * thumb, -.319 + .012 * shift)
  page.rotation.set(.029 * thumb, -.045 * shift, .041 * thumb)
  touch(kaiser, 1, {
    point: page.position.clone().add(v(.084 - .017 * thumb, .015, -.078)),
    amount: .96,
    fingers: v(-.50, -.08 - .27 * thumb, .85),
    palm: v(-.14, -.97, -.034),
    pole: v(.46, .88, -.72),
    pose: 'book',
  })
  const opens = arc(t, [10.95, 11.76, 12.34, 13.52])
  touch(kaiser, 0, {
    point: v(-.212 + .063 * opens, .792 + .037 * opens, -.375 + .066 * opens),
    amount: .97,
    fingers: v(.18, -.19 + .075 * opens, .96),
    palm: v(.06, -.97 + .17 * opens, .095 + .39 * opens),
    pole: v(-.43, .89, -.68),
    pose: 'relaxed',
  })
}

function kaiserAtTable(t: number, stage: Hearing, mouthAt: MouthAt) {
  const glances = arc(t, [7.68, 8.18, 8.69, 9.36])
  const takesQuestion = arc(t, [16.23, 16.69, 17.17, 17.80])
  const speaks = arc(t, [10.61, 11.26, 13.0, 14.10])
  const { kaiser } = stage
  reset(kaiser, t + 43.5)
  kaiser.rig.figure.rotation.x += .054 + .03 * speaks
  kaiser.head.rotation.x += .082 + .225 * glances + .045 * takesQuestion
  kaiser.head.rotation.y += .18 * glances - .042 * speaks
  kaiser.head.rotation.z -= .035 * takesQuestion
  face(kaiser, { t: t + 4.9, mouth: mouthAt('kaiser'), look: .28 * glances,
    details: { brow: .24 + .11 * speaks, gazeY: -.010 - .023 * glances, mouthPress: .068 + .065 * takesQuestion },
  })
  laysThePage(t, stage)
}

export function justiceFrame(t: number, camera: THREE.PerspectiveCamera, { melody, kaiser }: Hearing) {
  const melodyEyes = melody.head.getWorldPosition(v()).add(v(.014, -.073, 0))
  const kaiserEyes = kaiser.head.getWorldPosition(v()).add(v(.016, -.092, 0))
  if (t < 2.5) lockedShot(camera, { from: [-2.45, 1.50, .09], at: [.015, .89, -.024], fov: 49 })
  else if (t < 6.5) lockedShot(camera, { from: [-.62, 1.21, -.46], at: melodyEyes, fov: 33 })
  else if (t < 7.75) lockedShot(camera, { from: [-.85, 1.36, .51], at: kaiserEyes, fov: 39 })
  else if (t < 9.30) lockedShot(camera, { from: [-.31, 1.26, .25], at: [.23, .79, -.29], fov: 29 })
  else if (t < 10.88) lockedShot(camera, { from: [-.85, 1.36, .51], at: kaiserEyes, fov: 39 })
  else if (t < 14.84) lockedShot(camera, { from: [-.73, 1.24, -1.25], at: melodyEyes, fov: 29 })
  else if (t < 17.50) lockedShot(camera, { from: [-.54, 1.21, -.37], at: melodyEyes, fov: 29 })
  else lockedShot(camera, { from: [-1.74, 1.20, -.21], at: [-.014, 1.05, .10], fov: 50 })
}

export function poseJusticeHearing(t: number, stage: Hearing, mouthAt: MouthAt) {
  melodyAtTable(t, stage.melody, mouthAt)
  kaiserAtTable(t, stage, mouthAt)
}

export function justiceHearing(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const pod = cabinAdrift()
  const trial = justiceInterviewSet()
  return (t: number, mouthAt: MouthAt) => {
    if (t < .88) {
      finalKacho(camera, pod, reunionHandoff + t - revealKacho)
      renderer.render(pod.cabin.scene, camera)
      return
    }
    poseJusticeHearing(t, trial, mouthAt)
    justiceFrame(t, camera, trial)
    renderer.render(trial.scene, camera)
  }
}
