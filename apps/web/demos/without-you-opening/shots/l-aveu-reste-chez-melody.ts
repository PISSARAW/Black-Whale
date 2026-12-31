import * as THREE from 'three'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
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
  ['melody', 0, 3.545],
  ['kaiser', 3.92, 6.132],
  ['kaiser', 7.68, 11.174],
  ['kaiser', 17.63, 21.954],
  ['kaiser', 22.32, 24.767],
  ['melody', 32.07, 34.751],
]
type Office = ReturnType<typeof invitationsStage>

function attend(actor: Performer, target: THREE.Vector3, strength: number) {
  const head = actor.head
  const line = head.parent!.worldToLocal(target.clone()).sub(head.position)
  const yaw = Math.atan2(line.x, line.z)
  const pitch = Math.atan2(-line.y, Math.hypot(line.x, line.z))
  head.rotation.y = THREE.MathUtils.lerp(
    head.rotation.y,
    THREE.MathUtils.clamp(yaw, -0.9, 0.9),
    strength,
  )
  head.rotation.x = THREE.MathUtils.lerp(
    head.rotation.x,
    THREE.MathUtils.clamp(pitch, -0.21, 0.25),
    0.66 * strength,
  )
}

function pause(t: number, { melody, kaiser }: Office, speech: MouthAt) {
  const waits = arc(t, [3.48, 4.03, 6.36, 7.96])
  const breathes = arc(t, [6.16, 6.47, 6.83, 7.68])
  const hears = arc(t, [10.63, 11.87, 16.13, 18.34])
  const doubt = arc(t, [26.72, 28.18, 31.71, 34.29])
  const loosens = ease(29.33, 32.43, t)
  const looksUp = ease(33.52, 34.88, t)
  const kaiserEyes = kaiser.head.localToWorld(v(0, 0.035, 0.09))
  const kaiserChest = kaiser.rig.torso.localToWorld(v(0, 0.075, 0.075))
  attend(melody, kaiserEyes.lerp(kaiserChest, 0.56 * hears), 0.79)
  melody.rig.torso.position.y += 0.018 * breathes - 0.007 * waits
  melody.rig.figure.rotation.x -= 0.022 * breathes
  melody.head.rotation.x += 0.056 * doubt - 0.064 * looksUp + 0.06 * hears
  melody.head.rotation.z -= 0.028 * breathes + 0.031 * hears
  face(melody, {
    t: t + 0.91,
    mouth: speech('melody'),
    look: 0.19 - 0.32 * doubt + 0.24 * looksUp,
    details: {
      brow: 0.31 + 0.19 * doubt - 0.12 * waits + 0.085 * hears,
      browAsymmetry: 0.072 * waits,
      lift: 0.005 * breathes,
      frown: 0.12 + 0.1 * hears,
      eye: 0.91 + 0.105 * waits - 0.15 * hears,
      gazeY: 0.004 - 0.013 * doubt - 0.01 * hears + 0.011 * looksUp,
      mouthPress: 0.18 + 0.12 * waits - 0.08 * loosens,
      ...(breathes > 0 ? { jaw: 0.098 * breathes } : {}),
    },
  })
  touch(melody, 0, {
    point: v(-1.304 + 0.014 * loosens, 0.559, 1.685 - 0.015 * waits),
    amount: 0.94,
    fingers: v(0.56, -0.41 + 0.26 * loosens, -0.36),
    palm: v(0.36, -0.93, 0.07),
    pole: v(-1.13, 0.83, 1.76),
    pose: 'relaxed',
  })
  const gripping = humanHandRig(humanJointSlots(melody.rig).hands[0])
  if (gripping) gripping.thumb.proximal.rotation.x -= 0.56 * (1 - loosens)
  attend(kaiser, melody.head.localToWorld(v(0, 0.02, 0.055)), 0.84)
  const admits = arc(t, [3.72, 4.26, 5.8, 6.4])
  const remembers = arc(t, [7.47, 8.19, 10.42, 11.39])
  const insists = arc(t, [17.37, 17.97, 24.01, 25.03])
  kaiser.head.rotation.x -= 0.052 * admits
  kaiser.head.rotation.z += 0.018 * insists - 0.025 * remembers
  face(kaiser, {
    t: t + 4.9,
    mouth: speech('kaiser'),
    look: -0.09 + 0.2 * insists,
    details: {
      brow: 0.23 - 0.08 * admits + 0.07 * insists,
      frown: 0.032 + 0.09 * remembers,
      gazeY: -0.003 - 0.004 * remembers,
      mouthPress: 0.065 + 0.027 * remindsPause(t),
    },
  })
  handsAtDesk(t, kaiser)
}

function remindsPause(t: number) {
  return ease(11.14, 11.81, t) * (1 - ease(17.0, 17.63, t))
}

function handsAtDesk(t: number, kaiser: Office['kaiser']) {
  const offers = arc(t, [3.67, 5.26, 9.38, 11.5])
  for (const side of [0, 1]) {
    const sign = side ? 1 : -1
    touch(kaiser, side, {
      point: v(sign * (0.228 + 0.077 * offers), 0.791 + 0.038 * offers, -0.262 - 0.018 * side),
      amount: 0.96,
      fingers: v(0.17 * sign, -0.14, 0.95),
      palm: v(0.07 * sign, -0.98, 0.03),
      pole: v(0.45 * sign, 0.94, -0.62),
      pose: 'relaxed',
    })
  }
}

function templeGlint(kaiser: Office['kaiser']) {
  const specular = new THREE.MeshBasicMaterial({
    color: 0xffe7bc,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })
  const edge = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.005, 0.037), specular)
  edge.position.set(0.145, 0.024, 0.158)
  kaiser.head.add(edge)
  return (t: number) => {
    specular.opacity = 0.77 * arc(t, [4.75, 5.93, 6.18, 7.23])
  }
}

function listensToTheConfession(t: number, { kacho, kaiser, melody }: Office) {
  const catches = arc(t, [5.18, 6.87, 7.22, 7.71])
  const checksMelody = ease(7.06, 7.43, t)
  const focus = kaiser.head
    .getWorldPosition(v())
    .lerp(melody.head.getWorldPosition(v()), checksMelody)
  attend(kacho, focus, 0.82)
  kacho.head.rotation.z -= 0.062 * catches
  face(kacho, {
    t,
    smile: 0.24 * catches,
    look: -0.12 + 0.39 * checksMelody,
    details: {
      brow: 0.16 - 0.12 * catches,
      eye: 0.89 + 0.15 * catches,
      blush: 0.34 * catches,
      mouthPress: 0.11,
    },
  })
  const fan = Math.sin((t - 6.78) * 10.6) * catches
  const wrist = kacho.head.localToWorld(v(-0.31 + 0.039 * fan, -0.263, 0.22 + 0.023 * fan))
  touch(kacho, 0, {
    point: wrist,
    amount: 0.83 * catches,
    fingers: v(0.07, 0.9, -0.37),
    palm: v(-0.06 - 0.17 * fan, -0.13, 0.98),
    pole: kacho.root.localToWorld(v(-0.4, 0.87, 0.08)),
    pose: 'relaxed',
  })
}

function confessionShot(t: number, camera: THREE.PerspectiveCamera, stage: Office) {
  const { kacho, kaiser, melody } = stage
  if (t >= 6.95 && t < 7.66) {
    const look = kacho.head.getWorldPosition(v()).add(v(0.006, -0.051, -0.025))
    frame(camera, { at: v(0.71, 1.27, 0.56), look, fov: 33 })
    return kacho
  }
  if (t >= 668 / 24 && t < 743 / 24) {
    const holdsBack = ease(668 / 24, 743 / 24, t)
    const look = kaiser.head.getWorldPosition(v()).add(v(-0.029, -0.054, 0.021))
    frame(camera, { at: v(-0.59 - 0.014 * holdsBack, 1.37, 0.82), look, fov: 34 })
    return kaiser
  }
  const kaiserSpeaks =
    (t >= 3.875 && t < 6.17) ||
    (t >= 7.66 && t < 9.88) ||
    (t >= 15.93 && t < 19.55) ||
    (t >= 22.3 && t < 23.99)
  if (kaiserSpeaks) {
    const first = ease(3.88, 6.13, t)
    const follows = ease(15.93, 19.42, t)
    const look = kaiser.head.getWorldPosition(v()).add(v(-0.036, -0.065 - 0.027 * follows, 0.028))
    frame(camera, {
      at: v(-0.43 - 0.05 * first, 1.4 - 0.023 * follows, 0.54 + 0.047 * first),
      look,
      fov: 27.9 - 1.1 * first + 1.7 * follows,
    })
    return kaiser
  }
  const questions = ease(0.08, 3.6, t)
  const hears = ease(10.95, 15.6, t)
  const weighs = ease(24.22, 32.4, t)
  const look = melody.head.getWorldPosition(v()).add(v(0.026, -0.044 + 0.023 * weighs, 0.021))
  frame(camera, {
    at: v(-0.58 - 0.037 * questions + 0.06 * weighs, 1.25 + 0.018 * hears, 0.79 + 0.093 * hears),
    look,
    fov: 31.6 - 2.4 * hears - 1.3 * weighs,
  })
  return melody
}

export function build(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const stage = invitationsStage()
  const { scene } = stage
  const focus = opticsFocus(renderer, camera)
  const glint = templeGlint(stage.kaiser)
  practical(scene, { at: v(0.61, 1.66, -0.01), color: 0xffcd8f, intensity: 3.7, distance: 3.2 })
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
