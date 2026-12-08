import * as THREE from 'three'
import { lockedShot } from './politicalCamera'
import { BanquetDetailBuilder } from '../../src/lib/tour/banquetDetailBuilder'
import { ease, face } from './cast'
import { commitmentFrame, poseJusticeCommitment } from './justiceCommitment'
import { fps } from './justiceInvitationsScore.json'
import { arc, type MouthAt } from './passage'
import { room1010Set } from './room1010Set'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const handoff = 20 - 1 / fps

function invitationNotes() {
  const into = new BanquetDetailBuilder(THREE)
  into.box([0.25, 0.004, 0.208], { at: [0, 0, 0], colour: 0xd8d0be })
  for (let row = 0; row < 6; row++) {
    into.box([row === 0 ? 0.095 : 0.178, 0.001, 0.002], {
      at: [-0.018, 0.003, -0.052 + 0.018 * row],
      colour: 0x82817b,
    })
  }
  return into.finish('invitation-notes')
}

export function invitationsStage() {
  const office = room1010Set()
  const notes = invitationNotes()
  office.scene.add(notes)
  return { ...office, notes }
}

type Office = ReturnType<typeof invitationsStage>

function readsRequests(t: number, { kaiser, notes }: Office, mouthAt: MouthAt) {
  const lifts = ease(3.22, 4.2, t)
  const read = arc(t, [2.29, 2.94, 3.3, 4.17])
  const offers = arc(t, [7.23, 9.19, 11.37, 12.41])
  const understands = arc(t, [18.53, 19.1, 19.23, 19.76])
  const rustle = arc(t, [3.07, 3.3, 3.43, 3.59])
  notes.position.set(0.205 + 0.022 * lifts, 0.754 + 0.006 * rustle, -0.35 + 0.021 * lifts)
  notes.rotation.set(0.038 * rustle, -0.17 + 0.063 * lifts, -0.032 * rustle)
  if (t < 0.15) return
  kaiser.head.rotation.x += 0.181 * read + 0.123 * understands
  kaiser.head.rotation.y += 0.165 * offers - 0.085 * understands
  kaiser.head.rotation.z -= 0.025 * read
  face(kaiser, {
    t: t + handoff + 2.186,
    mouth: mouthAt('kaiser'),
    look: -0.38 + 0.19 * offers,
    details: { brow: 0.3 + 0.105 * offers, mouthPress: 0.13, gazeY: -0.006 - 0.009 * read },
  })
  touch(kaiser, 1, {
    point: notes.position
      .clone()
      .add(v(0.082 + 0.021 * offers, 0.044 + 0.028 * offers, -0.038 + 0.044 * offers)),
    amount: 0.98 * arc(t, [2.15, 2.65, 11.95, 12.48]),
    fingers: v(-0.13, -0.24 + 0.13 * offers, 0.96),
    palm: v(0.08, -0.98, -0.13),
    pole: v(0.43, 0.87, -0.63),
    pose: 'book',
  })
}

function kachoQuestions(t: number, { kacho }: Office, mouthAt: MouthAt) {
  const catches = ease(9.89, 11.15, t)
  const asks = arc(t, [12.58, 13.31, 14.21, 15.08])
  const checks = arc(t, [14.31, 14.76, 15.34, 16.06])
  const back = ease(15.49, 16.22, t)
  const asksKaiser = catches * (1 - checks) + 0.18 * back
  kacho.head.rotation.x -= 0.074 * asks
  kacho.head.rotation.y -= 0.35 * asksKaiser
  kacho.head.rotation.z += 0.041 * asks
  kacho.rig.figure.rotation.x += 0.069 * catches + 0.082 * asks
  face(kacho, {
    t: t + handoff + 3.42,
    mouth: mouthAt('kacho'),
    look: 0.27 - 0.48 * asksKaiser,
    details: {
      brow: 0.505 - 0.109 * catches + 0.21 * asks,
      frown: 0.13 - 0.03 * asks,
      mouthPress: 0.19 + 0.11 * back,
    },
  })
}

function melodySignals(t: number, { melody }: Office) {
  if (t < 0.26) return
  const alerted = ease(11.73, 15.41, t)
  const signal = arc(t, [16.43, 16.9, 17.64, 18.0])
  const shake = Math.sin((t - 16.47) * 8.25) * signal
  melody.head.rotation.x -= 0.032 * alerted
  melody.head.rotation.y += 0.123 * alerted + 0.101 * shake
  melody.head.rotation.z += 0.027 * shake
  melody.rig.figure.rotation.z -= 0.037 * signal
  face(melody, {
    t: t + handoff + 5.02,
    look: 0.16 + 0.27 * alerted,
    details: {
      brow: 0.385 + 0.2 * alerted,
      mouthPress: 0.18 + 0.16 * signal,
      frown: 0.15 + 0.11 * alerted,
      gazeY: 0.006,
      tears: 0.157 * (1 - 0.56 * alerted),
    },
  })
}

export function invitationFrame(t: number, camera: THREE.PerspectiveCamera, stage: Office) {
  if (t < 3) {
    commitmentFrame(handoff + t, camera, stage)
    return
  }
  const kaiser = stage.kaiser.head.getWorldPosition(v())
  const kacho = stage.kacho.head.getWorldPosition(v())
  const melody = stage.melody.head.getWorldPosition(v())
  camera.up.set(0, 1, 0)
  if (t >= 12.125 && t < 13.5) {
    lockedShot(camera, { from: [0.31, 1.28, 0.15], at: [0.222, 0.77, -0.34], fov: 23 })
    return
  }
  if (t < 7) {
    const reads = ease(3.02, 6.95, t)
    camera.position.set(-0.765 + 0.057 * reads, 1.361 - 0.044 * reads, 1.02 + 0.085 * reads)
    camera.lookAt(
      kaiser.lerp(stage.notes.position, 0.21 - 0.08 * reads).add(v(0.008, -0.102, 0.014)),
    )
    camera.fov = 42
  } else if (t < 12.5) {
    const offers = ease(7.01, 12.46, t)
    camera.position.set(-2.31 + 0.16 * offers, 1.58 - 0.07 * offers, 0.59 + 0.14 * offers)
    camera.lookAt(kaiser.lerp(kacho, 0.48 + 0.088 * offers).add(v(0, -0.152, 0.026)))
    camera.fov = 51
  } else if (t < 16) {
    const questions = ease(12.53, 15.92, t)
    camera.position.set(
      0.69 + 0.038 * questions,
      1.229 - 0.041 * questions,
      0.62 - 0.057 * questions,
    )
    camera.lookAt(kacho.add(v(0.028, -0.102 + 0.026 * questions, 0.009)))
    camera.fov = 34.5 - 1.5 * questions
  } else if (t < 18.42) {
    camera.position.set(-0.744, 1.254, 0.87)
    camera.lookAt(melody.add(v(0.009, -0.054, 0.011)))
    camera.fov = 34
  } else {
    const knows = ease(18.43, 19.98, t)
    camera.position.set(-0.804 + 0.056 * knows, 1.283, 0.676 + 0.024 * knows)
    camera.lookAt(kaiser.add(v(0.017, -0.093 + 0.022 * knows, -0.003)))
    camera.fov = 35.5 - 0.8 * knows
  }
  camera.updateProjectionMatrix()
}

export function poseJusticeInvitations(t: number, stage: Office, mouthAt: MouthAt) {
  poseJusticeCommitment(handoff + t, stage, mouthAt)
  readsRequests(t, stage, mouthAt)
  if (t >= 0.3) kachoQuestions(t, stage, mouthAt)
  melodySignals(t, stage)
}

export function justiceInvitations(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = invitationsStage()
  return (t: number, mouthAt: MouthAt) => {
    poseJusticeInvitations(t, stage, mouthAt)
    invitationFrame(t, camera, stage)
    renderer.render(stage.scene, camera)
  }
}
