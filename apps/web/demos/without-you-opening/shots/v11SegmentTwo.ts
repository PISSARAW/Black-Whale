import * as THREE from 'three'
import { humanJointSlots } from '../../../src/lib/tour/humanAnimation'
import { banquetPlanStage } from '../banquetPlan'
import { signals } from '../banquetPlanScore.json'
import { ease, face, type Performer } from '../cast'
import { frame, v } from '../escapeCamera'
import { kitchen } from '../kitchen'
import { progress, walk, type MouthAt } from '../passage'
import { kachoActs, proposalFrame, proposalStage, seikoActs } from '../proposal'
import { compileSignalPulses, keyPressure } from '../signalKey'
import { mosquitone, study } from '../study'
import { touch } from '../wormMotion'

type SpeechAt = (time: number) => MouthAt

export const studyDuration = 17 + 17 / 24

export function studyProof(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const accent = new THREE.PointLight(0xfddcb1, 1.5, 1.2, 1.55)
  const show = study(renderer, camera, (t, shot, { kacho, melody, transmitter, book, scene }) => {
    if (!accent.parent) scene.add(accent)
    const key = transmitter.key.getWorldPosition(v())
    const page = book.root.getWorldPosition(v())
    const girl = kacho.head.getWorldPosition(v()).add(v(0, -.11, 0))
    const listener = melody.head.getWorldPosition(v()).add(v(0, -.12, 0))
    accent.position.copy(key).add(v(.02, .38, .19))
    accent.intensity = 1.5 + 1.0 * ease(5.7, 7.15, t) * (1 - ease(10.8, 11.45, t))
    if (t < 5.8 || (t >= 11.36 && t < 13.17)) {
      const creep = ease(2.7, 4.8, t)
      frame(shot, { at: v(-5.23 - .18 * creep, 1.32, 1.56), look: girl.lerp(page, .12), fov: 37 })
    } else if (t < 9.25) {
      const lifts = ease(6.35, 8.92, t)
      const at = v(-5.65, 1.15, 1.06).lerp(v(-5.59, 1.22, 1.01), lifts)
      frame(shot, { at, look: key.clone().lerp(page, .24 - .12 * lifts), fov: 34 + 3 * lifts })
    } else if (t < 15.57) {
      const breath = ease(13.15, 14.63, t)
      frame(shot, { at: v(-6.05 - .09 * breath, 1.52, .37 + .105 * breath), look: listener, fov: 36 })
    } else {
      const leave = ease(17.16, 19.98, t)
      const at = v(-6.82, 1.47, 1.35).lerp(v(-6.16, 1.52, 1.56), leave)
      frame(shot, { at, look: girl.lerp(listener, .46 + .47 * leave).lerp(key, .15 * (1 - leave)), fov: 44 })
    }
  })
  return (t: number, speech: SpeechAt) => show(t, speech(t))
}

export const kitchenDuration = 12.75

export function kitchenProof(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const key = new THREE.PointLight(0xffe1ac, 3.6, 3.3, 1.66)
  const show = kitchen(renderer, camera, (t, shot, { who, props, cupboard, scene }) => {
    if (!key.parent) scene.add(key)
    const reads = ease(11.4, 12.85, t)
    who.head.rotation.y -= .25 * reads
    who.head.rotation.x -= .078 * reads
    const paper = props.paper.root.getWorldPosition(v())
    const device = props.device.getWorldPosition(v())
    const face = who.head.getWorldPosition(v()).add(v(0, -.08, 0))
    const open = ease(8.14, 9.23, t)
    const takes = ease(9.73, 12.66, t)
    const resolves = ease(14.49, 17.45, t)
    const lean = ease(18.06, 19.92, t)
    const propsMiddle = paper.clone().lerp(device, .43)
    cupboard.door.rotation.y -= .62 * ease(8.47, 9.67, t)
    key.position.set(5.13, 1.58, -9.06)
    key.intensity = 3.6 + 2.3 * open + 2.5 * resolves
    if (t < 11.62) {
      const at = v(5.45, 1.24, -8.33).lerp(v(5.13, 1.12, -8.68), takes)
      const look = cupboard.grip.getWorldPosition(v()).lerp(propsMiddle, open).lerp(face, .34 * takes)
      frame(shot, { at, look, fov: 43 - 2 * open })
      return
    }
    const at = v(4.91, 1.25, -9.36).lerp(v(4.75, 1.21, -9.40), resolves)
    const look = propsMiddle.lerp(face, .63 + .34 * resolves - .13 * lean)
    frame(shot, { at, look, fov: 44 - 7 * resolves + 4 * lean })
  })
  return (t: number) => show(t + 6.875)
}

export const proposalDuration = 8.75

export function proposalProof(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const cast = proposalStage()
  return (t: number, speech: SpeechAt) => {
    const { kacho, seiko, scene } = cast
    kachoActs(t, kacho, speech(t))
    seikoActs(t, seiko, speech(t))
    if (t < 1.48) proposalFrame(t, camera, cast)
    else {
      const draw = ease(1.48, 5.58, t)
      const mother = seiko.head.getWorldPosition(v()).add(v(0, -.19, 0))
      const girl = kacho.head.getWorldPosition(v()).add(v(0, -.25, 0))
      const asks = ease(7.36, 8.72, t)
      const at = v(-1.8, 1.47, -1.31).lerp(v(-1.59, 1.54, -1.38), draw)
      const look = girl.lerp(mother, .18 + .51 * asks)
      frame(camera, { at, look, fov: 42 - 4 * draw + 11 * asks })
    }
    renderer.render(scene, camera)
  }
}

export const planDuration = 7.25
const [question, response] = signals.map((cue) => compileSignalPulses([cue]))

function keyPlan(t: number, actor: Performer, mark: { radio: ReturnType<typeof mosquitone>; answers: boolean }) {
  const { radio, answers } = mark
  const pulse = keyPressure(t, answers ? response : question)
  const grips = ease(answers ? 12.65 : 7.18, answers ? 13.2 : 7.78, t)
  const elbow = actor.root.localToWorld(v(.39, 1.02, -.1))
  const palm = actor.root.localToWorld(v(.29 - .064 * grips, .93 + .20 * grips, .16 + .035 * grips))
  touch(actor, 1, { point: palm, amount: .99, fingers: v(.18, -.78, -.21),
    palm: v(-.48, -.32, .89), pole: elbow, pose: 'book' })
  const wrist = humanJointSlots(actor.rig).hands[1]
  radio.root.position.copy(wrist.localToWorld(v(-.006, -.06, .031)))
  radio.root.quaternion.copy(wrist.getWorldQuaternion(new THREE.Quaternion()))
  radio.root.rotateX(Math.PI / 2)
  radio.key.position.y = .022 - .004 * pulse
  const press = radio.key.getWorldPosition(v())
  if (grips > .6) touch(actor, 0, { point: press.add(v(-.03, .033 - .013 * pulse, .012)),
    amount: .92 * grips, fingers: v(.94, -.28, 0), palm: v(0, -.98, -.08),
    pole: actor.root.localToWorld(v(-.48, .90, -.01)), pose: 'point' })
  return radio.root.position.clone()
}

function dispatch(t: number, stage: ReturnType<typeof banquetPlanStage>) {
  const { kacho, seiko, kaiser, melody, staff } = stage
  const travel = progress(t, [3.36, 10.12, .63])
  const follows = progress(t, [3.14, 10.47, .56])
  const look = ease(13.18, 15.26, t)
  seiko.root.visible = false
  kacho.update(t + 21.62)
  kaiser.update(t + 5.31)
  melody.update(t + 7.2)
  staff.update(t + 8)
  kacho.root.position.set(-.55 - 3.43 * travel, 0, -.06 + 1.23 * travel)
  kaiser.root.position.set(.44 - 3.04 * follows, 0, -2.2 + 2.6 * follows)
  kacho.root.rotation.y = -1.23
  kaiser.root.rotation.y = -.86
  melody.head.rotation.y -= .36 * look
  walk(kacho, 3.64 * travel, 1 - ease(9.61, 10.34, t))
  walk(kaiser, 4 * follows, .82 * (1 - ease(9.71, 10.56, t)))
  const listens = ease(12.9, 13.3, t) * (1 - ease(14.4, 16.7, t))
  face(kacho, { t: t + .42, look: .27, details: { gazeY: -.015, brow: .22, mouthPress: .32 } })
  face(melody, { t: t + .65, look: -.22 + .42 * look,
    details: { gazeY: -.012 + .019 * look, brow: .12 + .24 * listens, mouthPress: .14 } })
}

export function planProof(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = banquetPlanStage()
  return (t: number) => {
    const answers = t >= 2 + 23 / 24
    const local = answers ? t + 10 : t + 7.5
    dispatch(local, stage)
    const actor = answers ? stage.melody : stage.kacho
    const radio = answers ? stage.reply : stage.device
    stage.device.root.visible = !answers
    stage.reply.root.visible = answers
    const key = keyPlan(local, actor, { radio, answers })
    const chin = actor.head.getWorldPosition(v()).add(v(0, -.105, 0))
    const rise = answers ? ease(3.65, 6.8, t) : ease(.68, 2.88, t)
    const from = answers ? v(-5.12 + .1 * rise, 1.37, 1.03) : actor.root.position.clone().add(v(-.52 - .15 * rise, 1.11 + .45 * rise, .86))
    const look = key.lerp(chin, (answers ? .38 : .16) + .60 * rise)
    frame(camera, { at: from, look, fov: (answers ? 43 : 37) + 6 * rise })
    renderer.render(stage.scene, camera)
  }
}
