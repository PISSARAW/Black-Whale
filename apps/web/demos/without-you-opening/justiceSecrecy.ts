import * as THREE from 'three'
import { ease, face, type Performer } from './cast'
import { justiceRecord } from './justiceRecord'
import { fps } from './justiceSecrecyScore.json'
import { arc, type MouthAt } from './passage'
import { reset } from './reunionActing'
import { room1010Set } from './room1010Set'
import { touch } from './wormMotion'

const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const quiet: MouthAt = () => undefined
type Office = ReturnType<typeof room1010Set>

function visitorHands(who: Performer, offers: number) {
  for (const i of [0, 1]) {
    const s = i ? 1 : -1
    const amount = i ? offers : 0
    const at = who.root.localToWorld(
      v(0.149 * s + 0.1 * amount, 0.48 + 0.227 * amount, 0.258 + 0.091 * amount),
    )
    touch(who, i, {
      point: at,
      amount: 0.975,
      fingers: v(-0.12 * s, -0.07 + 0.19 * amount, 0.99).applyQuaternion(who.root.quaternion),
      palm: v(0.04 * s, -0.98 + 0.194 * amount, -0.09 - 0.19 * amount).applyQuaternion(
        who.root.quaternion,
      ),
      pole: who.root.localToWorld(v(0.37 * s, 0.68, 0.065)),
      pose: 'book',
    })
  }
}

function kachoInOffice(t: number, who: Performer, mouthAt: MouthAt) {
  const turns = ease(2.54, 4.65, t)
  const triesToExplain = arc(t, [6.27, 7.28, 8.34, 9.82])
  const firm = ease(10.26, 12.83, t)
  const worries = ease(14.63, 17.82, t)
  const admits = arc(t, [15.95, 16.55, 17.86, 19.35])
  const catches = arc(t, [18.38, 18.74, 19.23, 19.94])
  who.root.rotation.y = Math.PI + 0.24 + 0.33 * turns - 0.06 * worries
  reset(who, t + 52.62)
  who.rig.figure.rotation.x += 0.082 + 0.055 * triesToExplain + 0.053 * worries
  who.rig.figure.rotation.z += -0.034 * turns + 0.055 * worries
  who.rig.torso.position.y += 0.016 * catches - 0.008 * worries
  who.head.rotation.y += 0.34 * turns + 0.085 * firm - 0.17 * worries + 0.08 * catches
  who.head.rotation.x += -0.054 + 0.071 * firm + 0.165 * worries - 0.096 * catches
  who.head.rotation.z -= 0.052 * worries + 0.028 * admits
  face(who, {
    t: t + 3.45,
    look: 0.26 * turns - 0.48 * worries + 0.13 * catches,
    mouth: mouthAt('kacho'),
    smile: 0.035 * (1 - worries),
    details: {
      brow: 0.2 + 0.14 * firm - 0.08 * worries,
      browAsymmetry: -0.09 * admits,
      eye: 0.92 - 0.16 * worries + 0.12 * catches,
      gazeY: -0.011 * worries,
      lift: 0.005 * admits,
      mouthPress: 0.1 + 0.11 * worries,
      frown: 0.1 + 0.17 * worries,
    },
  })
  visitorHands(who, 0.66 * triesToExplain)
}

function melodyInOffice(t: number, who: Performer) {
  const findsHer = ease(2.26, 4.89, t)
  const accepts = ease(8.96, 11.71, t)
  const falls = ease(12.88, 14.98, t)
  const lifts = ease(18.96, 19.89, t)
  who.root.rotation.y = Math.PI - 0.22 - 0.29 * findsHer
  reset(who, t + 96.08)
  who.rig.figure.rotation.x += 0.085 + 0.065 * falls
  who.rig.torso.position.y += 0.008 * Math.sin(t * 2.45) + 0.014 * lifts
  who.head.rotation.x += 0.066 - 0.052 * findsHer + 0.203 * falls - 0.258 * lifts
  who.head.rotation.y -= 0.39 * findsHer + 0.08 * accepts
  who.head.rotation.z -= 0.041 * accepts
  face(who, {
    t: t + 5.02,
    look: -0.23 - 0.28 * findsHer,
    details: {
      gazeY: -0.005 - 0.042 * falls + 0.049 * lifts,
      brow: 0.3 + 0.18 * accepts,
      frown: 0.24 + 0.11 * falls,
      mouthPress: 0.2 + 0.13 * falls,
      lift: 0.008 * lifts,
    },
  })
  visitorHands(who, 0)
}

function quietWitness(t: number, who: Performer) {
  const hears = ease(3.6, 6.64, t)
  reset(who, t + 29.33)
  who.rig.figure.rotation.x += 0.081
  who.head.rotation.y += 0.34 * hears
  who.head.rotation.x += 0.029 + 0.066 * ease(9.52, 11.41, t)
  face(who, { t: t + 2.71, look: 0.19 * hears, details: { brow: 0.22, mouthPress: 0.11 } })
  for (const i of [0, 1]) {
    const s = i ? 1 : -1
    touch(who, i, {
      point: v(0.21 * s, 0.791, -0.461 + 0.041 * i),
      amount: 0.97,
      fingers: v(-s * 0.24, -0.1, 0.96),
      palm: v(-0.055 * s, -0.98, -0.02),
      pole: v(0.43 * s, 0.87, -0.66),
      pose: 'relaxed',
    })
  }
}

export function officeFrame(t: number, camera: THREE.PerspectiveCamera, stage: Office) {
  camera.up.set(0, 1, 0)
  const k = stage.kacho.head.getWorldPosition(v())
  const m = stage.melody.head.getWorldPosition(v())
  if (t < 5.5) {
    const turns = ease(2.04, 5.3, t)
    camera.position.set(-3.01 + 0.1 * turns, 1.81 - 0.075 * turns, -0.19 + 0.12 * turns)
    camera.lookAt(0.15 + 0.24 * turns, 1.02, 0.89)
    camera.fov = 56
  } else if (t < 13.0) {
    const moves = ease(5.6, 12.82, t)
    camera.position.set(0.54 + 0.053 * moves, 1.28 - 0.029 * moves, 0.556 + 0.075 * moves)
    camera.lookAt(k.add(v(0.012, -0.099 + 0.033 * moves, -0.012)))
    camera.fov = 35.5 - 2.2 * moves
  } else if (t < 15.54) {
    const sinks = ease(13.1, 15.4, t)
    camera.position.set(-0.64 - 0.048 * sinks, 1.22, 0.75 + 0.052 * sinks)
    camera.lookAt(m.add(v(0.033, -0.052 + 0.013 * sinks, 0.017)))
    camera.fov = 33.4 - 1.3 * sinks
  } else {
    const doubts = ease(15.64, 20.27, t)
    camera.position.set(0.77 + 0.088 * doubts, 1.265 - 0.036 * doubts, 0.622 + 0.049 * doubts)
    camera.lookAt(k.add(v(0.025, -0.059 + 0.023 * doubts, -0.012)))
    camera.fov = 30.6 - 1.65 * doubts
  }
  camera.updateProjectionMatrix()
}

export function poseOffice(t: number, stage: Office, mouthAt: MouthAt) {
  kachoInOffice(t, stage.kacho, mouthAt)
  melodyInOffice(t, stage.melody)
  quietWitness(t, stage.kaiser)
}

export function justiceSecrecy(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
  const previous = justiceRecord(renderer, camera)
  const stage = room1010Set()
  return (t: number, mouthAt: MouthAt) => {
    if (t < 2) {
      previous(t + 20 - 1 / fps, quiet)
      return
    }
    poseOffice(t, stage, mouthAt)
    officeFrame(t, camera, stage)
    renderer.render(stage.scene, camera)
  }
}
