import * as THREE from 'three'
import { lockedShot } from './politicalCamera'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { humanHandRig, type HumanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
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
  const lifts = ease(0.31, 1.96, t)
  const nod = arc(t, [8.45, 9.02, 9.14, 9.77])
  const understands = ease(6.48, 9.26, t)
  const waiting = arc(t, [18.78, 19.71, 19.99, 21.14]) + 0.88 * arc(t, [20.81, 21.82, 22.0, 22.36])
  melody.head.rotation.x += -0.166 * lifts + 0.14 * nod - 0.032 * waiting
  melody.head.rotation.y -= 0.068 * lifts
  melody.head.rotation.z += 0.024 * understands
  melody.rig.torso.position.y += 0.022 * waiting - 0.006 * understands
  face(melody, {
    t: t + handoff + 1.92,
    look: 0.24 - 0.13 * lifts,
    details: {
      brow: 0.47 - 0.25 * understands + 0.085 * waiting,
      frown: 0.26 - 0.14 * understands,
      mouthPress: 0.27 - 0.09 * understands - 0.09 * waiting,
      gazeY: -0.012 + 0.017 * lifts - 0.006 * nod,
      jaw: 0.06 * waiting,
    },
  })
  const relaxes = ease(8.05, 9.65, t)
  touch(melody, 1, {
    point: v(-0.148, 0.802, 0.443 + 0.026 * relaxes),
    amount: 0.94 * relaxes,
    fingers: v(0.59, -0.08, -0.78),
    palm: v(-0.05, -0.99, 0.065),
    pole: v(-0.37, 0.96, 0.62),
    pose: 'relaxed',
  })
}

function pageSettles(t: number, { page, kaiser }: Hearing) {
  const lowers = arc(t, [3.98, 4.87, 5.37, 6.01])
  const flattens = ease(5.57, 5.98, t)
  page.position.y += 0.007 * lowers
  page.position.z += 0.009 * flattens
  page.rotation.y -= 0.028 * flattens
  kaiser.head.rotation.x += 0.098 * lowers
  kaiser.head.rotation.y += 0.076 * lowers
}

function curlThumb(hand: HumanHandRig, press: number) {
  hand.thumb.proximal.rotation.x -= 0.54 * press
  hand.thumb.middle.rotation.x -= 0.23 * press
}

function startsRecording(t: number, { recorder, kaiser }: Hearing) {
  const slide = ease(12.51, 13.68, t)
  const reaches = arc(t, [11.42, 12.41, 14.79, 15.37])
  const press = arc(t, [14.35, clickTime, 14.66, 14.91])
  recorder.root.position.set(-0.35 + 0.14 * slide, 0.77, -0.22 + 0.086 * slide)
  recorder.root.rotation.y = -0.17 * slide
  recorder.indicator.visible = t >= clickTime
  recorder.recordButton.position.y = -0.0047 * press
  const drags = arc(t, [12.03, 12.43, 13.6, 13.98])
  const mark = recorder.root.localToWorld(v(0.01 - 0.013 * slide, 0.087 - 0.025 * drags, -0.074))
  kaiser.rig.figure.rotation.x += 0.188 * reaches
  kaiser.head.rotation.x += 0.086 * reaches
  const contact = {
    point: mark,
    amount: 0.997 * reaches,
    fingers: v(0.2, -0.44 + 0.31 * press, 0.88),
    palm: v(-0.17, -0.89, -0.14),
    pole: v(-0.6 + 0.064 * slide, 0.95, -0.5),
    pose: 'book' as const,
  }
  touch(kaiser, 0, contact)
  const wrist = humanJointSlots(kaiser.rig).hands[0]
  const hand = humanHandRig(wrist)
  const aligns = arc(t, [13.74, 14.29, 14.76, 15.16])
  if (!hand || aligns <= 0) return
  curlThumb(hand, press)
  const tip = hand.thumb.distal.localToWorld(v(0, -0.01, 0))
  const target = recorder.root.localToWorld(
    v(0.051, 0.026 - 0.0047 * press + 0.038 * (1 - press), -0.015),
  )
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
    camera.position.set(-0.923 + 0.048 * moves, 1.36, 0.509 + 0.051 * moves)
    camera.lookAt(kaiser.lerp(stage.page.position, 0.28).add(v(-0.018, -0.073, 0)))
    camera.fov = 46
  } else if (t < 11.5) {
    const moves = ease(7.51, 11.45, t)
    camera.position.set(-0.51 + 0.068 * moves, 1.205, -0.46 + 0.031 * moves)
    camera.lookAt(melody.add(v(0.021, -0.073 + 0.029 * moves, 0)))
    camera.fov = 35 - 2.8 * moves
  } else if (t < 15.5) {
    lockedShot(camera, { from: [-0.55, 1.17, 0.25], at: [-0.347, 0.808, -0.244], fov: 26 })
  } else {
    const rests = ease(17.21, 19.89, t)
    camera.position.set(-0.67 + 0.035 * rests, 1.247, -1.26 + 0.078 * rests)
    camera.lookAt(melody.add(v(-0.012, -0.071 + 0.029 * rests, 0.015)))
    camera.fov = 31 - 2.3 * rests
  }
  camera.updateProjectionMatrix()
}

export function poseJusticeRecord(t: number, stage: Hearing, mouthAt: MouthAt) {
  poseJusticeHearing(handoff + t, stage, mouthAt)
  if (t >= 0.14) melodyListens(t, stage)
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
