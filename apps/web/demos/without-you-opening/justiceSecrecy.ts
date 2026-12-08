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
    const at = who.root.localToWorld(v(.149 * s + .10 * amount, .48 + .227 * amount, .258 + .091 * amount))
    touch(who, i, {
      point: at,
      amount: .975,
      fingers: v(-.12 * s, -.07 + .19 * amount, .99).applyQuaternion(who.root.quaternion),
      palm: v(.04 * s, -.98 + .194 * amount, -.09 - .19 * amount).applyQuaternion(who.root.quaternion),
      pole: who.root.localToWorld(v(.37 * s, .68, .065)),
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
  who.root.rotation.y = Math.PI + .24 + .33 * turns - .06 * worries
  reset(who, t + 52.62)
  who.rig.figure.rotation.x += .082 + .055 * triesToExplain + .053 * worries
  who.rig.figure.rotation.z += -.034 * turns + .055 * worries
  who.rig.torso.position.y += .016 * catches - .008 * worries
  who.head.rotation.y += .34 * turns + .085 * firm - .17 * worries + .08 * catches
  who.head.rotation.x += -.054 + .071 * firm + .165 * worries - .096 * catches
  who.head.rotation.z -= .052 * worries + .028 * admits
  face(who, {
    t: t + 3.45,
    look: .26 * turns - .48 * worries + .13 * catches,
    mouth: mouthAt('kacho'),
    smile: .035 * (1 - worries),
    details: { brow: .20 + .14 * firm - .08 * worries, browAsymmetry: -.09 * admits,
      eye: .92 - .16 * worries + .12 * catches, gazeY: -.011 * worries, lift: .005 * admits,
      mouthPress: .10 + .11 * worries, frown: .10 + .17 * worries },
  })
  visitorHands(who, .66 * triesToExplain)
}

function melodyInOffice(t: number, who: Performer) {
  const findsHer = ease(2.26, 4.89, t)
  const accepts = ease(8.96, 11.71, t)
  const falls = ease(12.88, 14.98, t)
  const lifts = ease(18.96, 19.89, t)
  who.root.rotation.y = Math.PI - .22 - .29 * findsHer
  reset(who, t + 96.08)
  who.rig.figure.rotation.x += .085 + .065 * falls
  who.rig.torso.position.y += .008 * Math.sin(t * 2.45) + .014 * lifts
  who.head.rotation.x += .066 - .052 * findsHer + .203 * falls - .258 * lifts
  who.head.rotation.y -= .39 * findsHer + .08 * accepts
  who.head.rotation.z -= .041 * accepts
  face(who, {
    t: t + 5.02,
    look: -.23 - .28 * findsHer,
    details: { gazeY: -.005 - .042 * falls + .049 * lifts, brow: .30 + .18 * accepts, frown: .24 + .11 * falls,
      mouthPress: .20 + .13 * falls, lift: .008 * lifts },
  })
  visitorHands(who, 0)
}

function quietWitness(t: number, who: Performer) {
  const hears = ease(3.60, 6.64, t)
  reset(who, t + 29.33)
  who.rig.figure.rotation.x += .081
  who.head.rotation.y += .34 * hears
  who.head.rotation.x += .029 + .066 * ease(9.52, 11.41, t)
  face(who, { t: t + 2.71, look: .19 * hears, details: { brow: .22, mouthPress: .11 } })
  for (const i of [0, 1]) {
    const s = i ? 1 : -1
    touch(who, i, {
      point: v(.21 * s, .791, -.461 + .041 * i),
      amount: .97,
      fingers: v(-s * .24, -.10, .96),
      palm: v(-.055 * s, -.98, -.02),
      pole: v(.43 * s, .87, -.66),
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
    camera.position.set(-3.01 + .10 * turns, 1.81 - .075 * turns, -.19 + .12 * turns)
    camera.lookAt(.15 + .24 * turns, 1.02, .89)
    camera.fov = 56
  } else if (t < 13.0) {
    const moves = ease(5.6, 12.82, t)
    camera.position.set(.54 + .053 * moves, 1.28 - .029 * moves, .556 + .075 * moves)
    camera.lookAt(k.add(v(.012, -.099 + .033 * moves, -.012)))
    camera.fov = 35.5 - 2.2 * moves
  } else if (t < 15.54) {
    const sinks = ease(13.1, 15.4, t)
    camera.position.set(-.64 - .048 * sinks, 1.22, .75 + .052 * sinks)
    camera.lookAt(m.add(v(.033, -.052 + .013 * sinks, .017)))
    camera.fov = 33.4 - 1.3 * sinks
  } else {
    const doubts = ease(15.64, 20.27, t)
    camera.position.set(.77 + .088 * doubts, 1.265 - .036 * doubts, .622 + .049 * doubts)
    camera.lookAt(k.add(v(.025, -.059 + .023 * doubts, -.012)))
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
