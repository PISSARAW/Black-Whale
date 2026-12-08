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
  into.box([.25, .004, .208], { at: [0, 0, 0], colour: 0xd8d0be })
  for (let row = 0; row < 6; row++) {
    into.box([row === 0 ? .095 : .178, .001, .002], { at: [-.018, .003, -.052 + .018 * row], colour: 0x82817b })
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
  const lifts = ease(3.22, 4.20, t)
  const read = arc(t, [2.29, 2.94, 3.30, 4.17])
  const offers = arc(t, [7.23, 9.19, 11.37, 12.41])
  const understands = arc(t, [18.53, 19.10, 19.23, 19.76])
  const rustle = arc(t, [3.07, 3.30, 3.43, 3.59])
  notes.position.set(.205 + .022 * lifts, .754 + .006 * rustle, -.35 + .021 * lifts)
  notes.rotation.set(.038 * rustle, -.17 + .063 * lifts, -.032 * rustle)
  if (t < .15) return
  kaiser.head.rotation.x += .181 * read + .123 * understands
  kaiser.head.rotation.y += .165 * offers - .085 * understands
  kaiser.head.rotation.z -= .025 * read
  face(kaiser, {
    t: t + handoff + 2.186,
    mouth: mouthAt('kaiser'),
    look: -.38 + .19 * offers,
    details: { brow: .30 + .105 * offers, mouthPress: .13, gazeY: -.006 - .009 * read },
  })
  touch(kaiser, 1, {
    point: notes.position.clone().add(v(.082 + .021 * offers, .044 + .028 * offers, -.038 + .044 * offers)),
    amount: .98 * arc(t, [2.15, 2.65, 11.95, 12.48]),
    fingers: v(-.13, -.24 + .13 * offers, .96),
    palm: v(.08, -.98, -.13),
    pole: v(.43, .87, -.63),
    pose: 'book',
  })
}

function kachoQuestions(t: number, { kacho }: Office, mouthAt: MouthAt) {
  const catches = ease(9.89, 11.15, t)
  const asks = arc(t, [12.58, 13.31, 14.21, 15.08])
  const checks = arc(t, [14.31, 14.76, 15.34, 16.06])
  const back = ease(15.49, 16.22, t)
  const asksKaiser = catches * (1 - checks) + .18 * back
  kacho.head.rotation.x -= .074 * asks
  kacho.head.rotation.y -= .35 * asksKaiser
  kacho.head.rotation.z += .041 * asks
  kacho.rig.figure.rotation.x += .069 * catches + .082 * asks
  face(kacho, {
    t: t + handoff + 3.42,
    mouth: mouthAt('kacho'),
    look: .27 - .48 * asksKaiser,
    details: { brow: .505 - .109 * catches + .21 * asks, frown: .13 - .03 * asks, mouthPress: .19 + .11 * back },
  })
}

function melodySignals(t: number, { melody }: Office) {
  if (t < .26) return
  const alerted = ease(11.73, 15.41, t)
  const signal = arc(t, [16.43, 16.90, 17.64, 18.00])
  const shake = Math.sin((t - 16.47) * 8.25) * signal
  melody.head.rotation.x -= .032 * alerted
  melody.head.rotation.y += .123 * alerted + .101 * shake
  melody.head.rotation.z += .027 * shake
  melody.rig.figure.rotation.z -= .037 * signal
  face(melody, {
    t: t + handoff + 5.02,
    look: .16 + .27 * alerted,
    details: { brow: .385 + .20 * alerted, mouthPress: .18 + .16 * signal,
      frown: .15 + .11 * alerted, gazeY: .006, tears: .157 * (1 - .56 * alerted) },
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
  if (t >= 12.125 && t < 13.50) {
    lockedShot(camera, { from: [.31, 1.28, .15], at: [.222, .77, -.34], fov: 23 })
    return
  }
  if (t < 7) {
    const reads = ease(3.02, 6.95, t)
    camera.position.set(-.765 + .057 * reads, 1.361 - .044 * reads, 1.02 + .085 * reads)
    camera.lookAt(kaiser.lerp(stage.notes.position, .21 - .08 * reads).add(v(.008, -.102, .014)))
    camera.fov = 42
  } else if (t < 12.5) {
    const offers = ease(7.01, 12.46, t)
    camera.position.set(-2.31 + .16 * offers, 1.58 - .07 * offers, .59 + .14 * offers)
    camera.lookAt(kaiser.lerp(kacho, .48 + .088 * offers).add(v(0, -.152, .026)))
    camera.fov = 51
  } else if (t < 16) {
    const questions = ease(12.53, 15.92, t)
    camera.position.set(.69 + .038 * questions, 1.229 - .041 * questions, .62 - .057 * questions)
    camera.lookAt(kacho.add(v(.028, -.102 + .026 * questions, .009)))
    camera.fov = 34.5 - 1.5 * questions
  } else if (t < 18.42) {
    camera.position.set(-.744, 1.254, .87)
    camera.lookAt(melody.add(v(.009, -.054, .011)))
    camera.fov = 34
  } else {
    const knows = ease(18.43, 19.98, t)
    camera.position.set(-.804 + .056 * knows, 1.283, .676 + .024 * knows)
    camera.lookAt(kaiser.add(v(.017, -.093 + .022 * knows, -.003)))
    camera.fov = 35.5 - .8 * knows
  }
  camera.updateProjectionMatrix()
}

export function poseJusticeInvitations(t: number, stage: Office, mouthAt: MouthAt) {
  poseJusticeCommitment(handoff + t, stage, mouthAt)
  readsRequests(t, stage, mouthAt)
  if (t >= .3) kachoQuestions(t, stage, mouthAt)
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
