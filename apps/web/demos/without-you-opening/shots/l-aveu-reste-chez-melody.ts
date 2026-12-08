import * as THREE from 'three'
import { humanJointSlots } from '../../../src/lib/tour/humanAnimation'
import { humanHandRig } from '../../../src/lib/tour/humanHandRig'
import { ease, face, type Performer } from '../cast'
import { frame, v } from '../escapeCamera'
import { poseJusticeAssent } from '../justiceAssent'
import { poseJusticeConfession } from '../justiceConfession'
import { invitationsStage } from '../justiceInvitations'
import { arc, type MouthAt } from '../passage'
import { touch } from '../wormMotion'
import { focusDistance, opticsFocus } from './opticsFocus'
import { practical, spoken, type Speech, type SpeechAt } from './secondWaveJustice'

export const duration = 35
const lines: Speech[] = [
  ['melody', 0, 3.545], ['kaiser', 3.920, 6.132], ['kaiser', 7.680, 11.174],
  ['kaiser', 17.630, 21.954], ['kaiser', 22.320, 24.767], ['melody', 32.070, 34.751],
]
type Office = ReturnType<typeof invitationsStage>

function attend(actor: Performer, target: THREE.Vector3, strength: number) {
  const head = actor.head
  const line = head.parent!.worldToLocal(target.clone()).sub(head.position)
  const yaw = Math.atan2(line.x, line.z)
  const pitch = Math.atan2(-line.y, Math.hypot(line.x, line.z))
  head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, THREE.MathUtils.clamp(yaw, -.90, .90), strength)
  head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, THREE.MathUtils.clamp(pitch, -.21, .25), .66 * strength)
}

function pause(t: number, { melody, kaiser }: Office, speech: MouthAt) {
  const waits = arc(t, [3.48, 4.03, 6.36, 7.96])
  const breathes = arc(t, [6.16, 6.47, 6.83, 7.68])
  const hears = arc(t, [10.63, 11.87, 16.13, 18.34])
  const doubt = arc(t, [26.72, 28.18, 31.71, 34.29])
  const loosens = ease(29.33, 32.43, t)
  const looksUp = ease(33.52, 34.88, t)
  const kaiserEyes = kaiser.head.localToWorld(v(0, .035, .09))
  const kaiserChest = kaiser.rig.torso.localToWorld(v(0, .075, .075))
  attend(melody, kaiserEyes.lerp(kaiserChest, .56 * hears), .79)
  melody.rig.torso.position.y += .018 * breathes - .007 * waits
  melody.rig.figure.rotation.x -= .022 * breathes
  melody.head.rotation.x += .056 * doubt - .064 * looksUp + .060 * hears
  melody.head.rotation.z -= .028 * breathes + .031 * hears
  face(melody, { t: t + .91, mouth: speech('melody'), look: .19 - .32 * doubt + .24 * looksUp,
    details: { brow: .31 + .19 * doubt - .12 * waits + .085 * hears, browAsymmetry: .072 * waits,
      lift: .005 * breathes, frown: .12 + .10 * hears, eye: .91 + .105 * waits - .15 * hears,
      gazeY: .004 - .013 * doubt - .010 * hears + .011 * looksUp, mouthPress: .18 + .12 * waits - .08 * loosens,
      ...(breathes > 0 ? { jaw: .098 * breathes } : {}) } })
  touch(melody, 0, { point: v(-1.304 + .014 * loosens, .559, 1.685 - .015 * waits), amount: .94,
    fingers: v(.56, -.41 + .26 * loosens, -.36), palm: v(.36, -.93, .07), pole: v(-1.13, .83, 1.76), pose: 'relaxed' })
  const gripping = humanHandRig(humanJointSlots(melody.rig).hands[0])
  if (gripping) gripping.thumb.proximal.rotation.x -= .56 * (1 - loosens)
  attend(kaiser, melody.head.localToWorld(v(0, .02, .055)), .84)
  const admits = arc(t, [3.72, 4.26, 5.80, 6.40])
  const remembers = arc(t, [7.47, 8.19, 10.42, 11.39])
  const insists = arc(t, [17.37, 17.97, 24.01, 25.03])
  kaiser.head.rotation.x -= .052 * admits
  kaiser.head.rotation.z += .018 * insists - .025 * remembers
  face(kaiser, { t: t + 4.9, mouth: speech('kaiser'), look: -.09 + .20 * insists,
    details: { brow: .23 - .080 * admits + .070 * insists, frown: .032 + .09 * remembers,
      gazeY: -.003 - .004 * remembers, mouthPress: .065 + .027 * remindsPause(t) } })
  handsAtDesk(t, kaiser)
}

function remindsPause(t: number) {
  return ease(11.14, 11.81, t) * (1 - ease(17.0, 17.63, t))
}

function handsAtDesk(t: number, kaiser: Office['kaiser']) {
  const offers = arc(t, [3.67, 5.26, 9.38, 11.5])
  for (const side of [0, 1]) {
    const sign = side ? 1 : -1
    touch(kaiser, side, { point: v(sign * (.228 + .077 * offers), .791 + .038 * offers, -.262 - .018 * side), amount: .96,
      fingers: v(.17 * sign, -.14, .95), palm: v(.07 * sign, -.98, .03), pole: v(.45 * sign, .94, -.62), pose: 'relaxed' })
  }
}

function templeGlint(kaiser: Office['kaiser']) {
  const specular = new THREE.MeshBasicMaterial({ color: 0xffe7bc, transparent: true, opacity: 0, depthWrite: false })
  const edge = new THREE.Mesh(new THREE.BoxGeometry(.005, .005, .037), specular)
  edge.position.set(.145, .024, .158)
  kaiser.head.add(edge)
  return (t: number) => { specular.opacity = .77 * arc(t, [4.75, 5.93, 6.18, 7.23]) }
}

function listensToTheConfession(t: number, { kacho, kaiser, melody }: Office) {
  const catches = arc(t, [5.18, 6.87, 7.22, 7.71])
  const checksMelody = ease(7.06, 7.43, t)
  const focus = kaiser.head.getWorldPosition(v()).lerp(melody.head.getWorldPosition(v()), checksMelody)
  attend(kacho, focus, .82)
  kacho.head.rotation.z -= .062 * catches
  face(kacho, { t, smile: .24 * catches, look: -.12 + .39 * checksMelody, details: {
    brow: .16 - .12 * catches, eye: .89 + .15 * catches, blush: .34 * catches, mouthPress: .11,
  } })
  const fan = Math.sin((t - 6.78) * 10.6) * catches
  const wrist = kacho.head.localToWorld(v(-.31 + .039 * fan, -.263, .22 + .023 * fan))
  touch(kacho, 0, { point: wrist, amount: .83 * catches, fingers: v(.07, .90, -.37),
    palm: v(-.06 - .17 * fan, -.13, .98), pole: kacho.root.localToWorld(v(-.40, .87, .08)), pose: 'relaxed' })
}

function confessionShot(t: number, camera: THREE.PerspectiveCamera, stage: Office) {
  const { kacho, kaiser, melody } = stage
  if (t >= 6.95 && t < 7.66) {
    const look = kacho.head.getWorldPosition(v()).add(v(.006, -.051, -.025))
    frame(camera, { at: v(.71, 1.27, .56), look, fov: 33 })
    return kacho
  }
  if (t >= 668 / 24 && t < 743 / 24) {
    const holdsBack = ease(668 / 24, 743 / 24, t)
    const look = kaiser.head.getWorldPosition(v()).add(v(-.029, -.054, .021))
    frame(camera, { at: v(-.59 - .014 * holdsBack, 1.37, .82), look, fov: 34 })
    return kaiser
  }
  const kaiserSpeaks = (t >= 3.875 && t < 6.17) || (t >= 7.66 && t < 9.88)
    || (t >= 15.93 && t < 19.55) || (t >= 22.30 && t < 23.99)
  if (kaiserSpeaks) {
    const first = ease(3.88, 6.13, t)
    const follows = ease(15.93, 19.42, t)
    const look = kaiser.head.getWorldPosition(v()).add(v(-.036, -.065 - .027 * follows, .028))
    frame(camera, { at: v(-.43 - .05 * first, 1.40 - .023 * follows, .54 + .047 * first),
      look, fov: 27.9 - 1.1 * first + 1.7 * follows })
    return kaiser
  }
  const questions = ease(.08, 3.6, t)
  const hears = ease(10.95, 15.6, t)
  const weighs = ease(24.22, 32.4, t)
  const look = melody.head.getWorldPosition(v()).add(v(.026, -.044 + .023 * weighs, .021))
  frame(camera, { at: v(-.58 - .037 * questions + .06 * weighs, 1.25 + .018 * hears, .79 + .093 * hears),
    look, fov: 31.6 - 2.4 * hears - 1.3 * weighs })
  return melody
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = invitationsStage()
  const { scene } = stage
  const focus = opticsFocus(renderer, camera)
  const glint = templeGlint(stage.kaiser)
  practical(scene, { at: v(.61, 1.66, -.01), color: 0xffcd8f, intensity: 3.7, distance: 3.2 })
  return (t: number, speechAt?: SpeechAt) => {
    const recorded = speechAt?.(t)
    const fallback = spoken(t, lines)
    const speech: MouthAt = (speaker) => recorded?.(speaker) ?? fallback(speaker)
    if (t < 15) poseJusticeConfession(t + 5, stage, speech)
    else poseJusticeAssent(t - 15, stage, speech)
    pause(t, stage, speech)
    glint(t)
    if (t >= 6.95 && t < 7.66) listensToTheConfession(t, stage)
    const subject = confessionShot(t, camera, stage)
    const distance = focusDistance(camera, subject.head)
    focus(scene, { near: distance, far: distance, aperture: 21 })
  }
}
