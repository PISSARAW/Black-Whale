import * as THREE from 'three'
import { lockedShot } from './politicalCamera'
import { humanJointSlots } from '../../src/lib/tour/humanAnimation'
import { humanHandRig, type HumanHandRig } from '../../src/lib/tour/humanHandRig'
import { ease, face } from './cast'
import { justiceFrame, poseJusticeHearing } from './justiceHearing'
import { justiceInterviewSet } from './justiceInterviewSet'
import { fps } from './justiceRecordScore.json'
import { arc, type MouthAt } from './passage'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const handoff = 20 - 1 / fps
const clickTime = 14.53
type Hearing = ReturnType<typeof justiceInterviewSet>

function melodyListens(t: number, { melody }: Hearing) {
  const lifts = ease(.31, 1.96, t)
  const nod = arc(t, [8.45, 9.02, 9.14, 9.77])
  const understands = ease(6.48, 9.26, t)
  const waiting = arc(t, [18.78, 19.71, 19.99, 21.14]) + .88 * arc(t, [20.81, 21.82, 22.0, 22.36])
  melody.head.rotation.x += -.166 * lifts + .140 * nod - .032 * waiting
  melody.head.rotation.y -= .068 * lifts
  melody.head.rotation.z += .024 * understands
  melody.rig.torso.position.y += .022 * waiting - .006 * understands
  face(melody, {
    t: t + handoff + 1.92,
    look: .24 - .13 * lifts,
    details: {
      brow: .47 - .25 * understands + .085 * waiting,
      frown: .26 - .14 * understands,
      mouthPress: .27 - .09 * understands - .09 * waiting,
      gazeY: -.012 + .017 * lifts - .006 * nod,
      jaw: .06 * waiting,
    },
  })
  const relaxes = ease(8.05, 9.65, t)
  touch(melody, 1, {
    point: v(-.148, .802, .443 + .026 * relaxes),
    amount: .94 * relaxes,
    fingers: v(.59, -.08, -.78),
    palm: v(-.05, -.99, .065),
    pole: v(-.37, .96, .62),
    pose: 'relaxed',
  })
}

function pageSettles(t: number, { page, kaiser }: Hearing) {
  const lowers = arc(t, [3.98, 4.87, 5.37, 6.01])
  const flattens = ease(5.57, 5.98, t)
  page.position.y += .007 * lowers
  page.position.z += .009 * flattens
  page.rotation.y -= .028 * flattens
  kaiser.head.rotation.x += .098 * lowers
  kaiser.head.rotation.y += .076 * lowers
}

function curlThumb(hand: HumanHandRig, press: number) {
  hand.thumb.proximal.rotation.x -= .54 * press
  hand.thumb.middle.rotation.x -= .23 * press
}

function startsRecording(t: number, { recorder, kaiser }: Hearing) {
  const slide = ease(12.51, 13.68, t)
  const reaches = arc(t, [11.42, 12.41, 14.79, 15.37])
  const press = arc(t, [14.35, clickTime, 14.66, 14.91])
  recorder.root.position.set(-.35 + .14 * slide, .77, -.22 + .086 * slide)
  recorder.root.rotation.y = -.17 * slide
  recorder.indicator.visible = t >= clickTime
  recorder.recordButton.position.y = -.0047 * press
  const drags = arc(t, [12.03, 12.43, 13.60, 13.98])
  const mark = recorder.root.localToWorld(v(.010 - .013 * slide, .087 - .025 * drags, -.074))
  kaiser.rig.figure.rotation.x += .188 * reaches
  kaiser.head.rotation.x += .086 * reaches
  const contact = {
    point: mark,
    amount: .997 * reaches,
    fingers: v(.20, -.44 + .31 * press, .88),
    palm: v(-.17, -.89, -.14),
    pole: v(-.60 + .064 * slide, .95, -.50),
    pose: 'book' as const,
  }
  touch(kaiser, 0, contact)
  const wrist = humanJointSlots(kaiser.rig).hands[0]
  const hand = humanHandRig(wrist)
  const aligns = arc(t, [13.74, 14.29, 14.76, 15.16])
  if (!hand || aligns <= 0) return
  curlThumb(hand, press)
  const tip = hand.thumb.distal.localToWorld(v(0, -.010, 0))
  const target = recorder.root.localToWorld(v(.051, .026 - .0047 * press + .038 * (1 - press), -.015))
  const placed = wrist.getWorldPosition(v()).addScaledVector(target.sub(tip), aligns)
  touch(kaiser, 0, { ...contact, point: placed })
  curlThumb(hand, press)
}

function recordFrame(t: number, camera: THREE.PerspectiveCamera, stage: Hearing) {
  if (t < 3) {
    justiceFrame(handoff + t, camera, stage)
    return
  }
  const melody = stage.melody.head.getWorldPosition(v())
  const kaiser = stage.kaiser.head.getWorldPosition(v())
  camera.up.set(0, 1, 0)
  if (t < 7.5) {
    const moves = ease(3.1, 7.46, t)
    camera.position.set(-.923 + .048 * moves, 1.36, .509 + .051 * moves)
    camera.lookAt(kaiser.lerp(stage.page.position, .28).add(v(-.018, -.073, 0)))
    camera.fov = 46
  } else if (t < 11.5) {
    const moves = ease(7.51, 11.45, t)
    camera.position.set(-.51 + .068 * moves, 1.205, -.46 + .031 * moves)
    camera.lookAt(melody.add(v(.021, -.073 + .029 * moves, 0)))
    camera.fov = 35 - 2.8 * moves
  } else if (t < 15.5) {
    lockedShot(camera, { from: [-.55, 1.17, .25], at: [-.347, .808, -.244], fov: 26 })
  } else {
    const rests = ease(17.21, 19.89, t)
    camera.position.set(-.67 + .035 * rests, 1.247, -1.26 + .078 * rests)
    camera.lookAt(melody.add(v(-.012, -.071 + .029 * rests, .015)))
    camera.fov = 31 - 2.3 * rests
  }
  camera.updateProjectionMatrix()
}

export function poseJusticeRecord(t: number, stage: Hearing, mouthAt: MouthAt) {
  poseJusticeHearing(handoff + t, stage, mouthAt)
  if (t >= .14) melodyListens(t, stage)
  pageSettles(t, stage)
  startsRecording(t, stage)
}

export function justiceRecord(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = justiceInterviewSet()
  return (t: number, mouthAt: MouthAt) => {
    poseJusticeRecord(t, stage, mouthAt)
    recordFrame(t, camera, stage)
    renderer.render(stage.scene, camera)
  }
}
