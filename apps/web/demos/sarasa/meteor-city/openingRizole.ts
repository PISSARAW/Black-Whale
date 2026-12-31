import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import {
  createExpressionFace,
  drawExpressionFace,
} from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { buildSupporting } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { namedSupporting } from './cast/namedSupporting'
import { churchWalkCamera, playChurchWalk, prepareChurchWalk } from './openingChurchWalk'
import {
  cemeteryPanoramaCamera,
  graveCut,
  prepareCemeteryPanorama,
  warningExteriorCamera,
} from './openingCemeteryPanorama'
import { box } from './openingSet'

const { smoothstep, lerp } = THREE.MathUtils
const priestAt = new THREE.Vector3(0.18, 0, -18.15)
const lecternAt = new THREE.Vector3(0.81, 0, -17.95)
type Voice = readonly (number | undefined)[]

function makeFolio(scene: THREE.Scene) {
  const prop = new THREE.Group()
  prop.name = 'lutrin-et-livre-de-rizole'
  prop.position.copy(lecternAt)
  prop.add(
    box([0.42, 0.07, 0.34], [0, 0.064, 0], 0x5c4235),
    box([0.13, 1.03, 0.13], [0, 0.505, -0.027], 0x6a4e3b),
    box([0.58, 0.09, 0.4], [0, 1.023, 0.035], 0x654b3e),
  )
  const folio = box([0.336, 0.052, 0.25], [-0.037, 1.101, 0.037], 0xb9a17c)
  const spine = box([0.023, 0.058, 0.255], [-0.02, 1.099, 0.037], 0x786052)
  folio.rotation.z = -0.04
  prop.add(folio, spine)
  for (const side of [-1, 1]) {
    for (let line = 0; line < 5; line++) {
      const row = box(
        [0.084 + 0.011 * (line % 3), 0.0007, 0.006],
        [side * 0.086 - 0.022, 1.129 + side * -0.003, -0.042 + 0.034 * line],
        0x92816d,
      )
      row.rotation.z = -0.04
      prop.add(row)
    }
  }
  scene.add(prop)
  return folio
}

export function prepareRizoleScene() {
  const church = prepareChurchWalk()
  const { scene } = church
  const actor = buildSupporting(namedSupporting.find((item) => item.id === 'lisores')!)
  const { model, rig } = actor
  model.lod.near.traverse((part) => {
    if (part instanceof THREE.Mesh) part.castShadow = true
  })
  const face = createExpressionFace({
    THREE,
    head: rig.head,
    skin: actor.profile.skin,
    mouth: rig.head.getObjectByName('face-mouth') as THREE.Mesh | undefined,
  })
  const bounce = new THREE.PointLight(0xffd5a5, 0, 11.4, 1.45)
  bounce.position.set(-2.78, 2.85, -16.81)
  const rim = new THREE.PointLight(0xc3cebf, 0, 8.5, 1.65)
  rim.position.set(1.93, 2.75, -19.77)
  scene.add(model.root, bounce, rim)
  const folio = makeFolio(scene)
  const cemetery = prepareCemeteryPanorama()
  return { church, scene, actor, face, bounce, rim, folio, cemetery }
}

type RizoleScene = ReturnType<typeof prepareRizoleScene>

function beat(t: number, marks: [number, number, number, number]) {
  const [start, peak, release, end] = marks
  return smoothstep(t, start, peak) * (1 - smoothstep(t, release, end))
}

function playPriest(stage: RizoleScene, t: number, jaw: number) {
  const {
    actor: { model, rig },
    face,
    folio,
  } = stage
  const notice = smoothstep(t, 100.93, 101.87)
  const step = beat(t, [101.28, 101.66, 101.84, 102.25])
  const greet = beat(t, [101.26, 102.1, 104.22, 106.07])
  const open = beat(t, [109.16, 110.19, 111.89, 113.15])
  const caution = beat(t, [112.9, 114.08, 115.56, 116.63])
  const hush = smoothstep(t, 115.16, 116.63)
  model.root.position.copy(priestAt)
  model.root.position.x -= 0.057 * notice
  model.root.position.z += 0.075 * notice
  model.root.rotation.y = lerp(0.59, -0.12, notice)
  model.animate(t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.12 * (1 - notice) + 0.079 * caution
      rig.torso.rotation.y += -0.12 * open - 0.17 * caution
      rig.torso.rotation.z += 0.11 * (1 - notice) - 0.043 * hush
      rig.legs[0].rotation.x += 0.33 * step
      rig.knees[0].rotation.x += 0.49 * step
      rig.arms[0].rotation.set(
        -0.31 - 0.25 * greet - 0.27 * open - 0.337 * caution,
        0.07,
        -0.098 - 0.165 * open - 0.18 * caution,
      )
      model.joints.elbows[0].rotation.x = -0.38 - 0.51 * greet - 0.58 * open - 0.67 * caution
      rig.arms[1].rotation.set(-0.48 - 0.25 * (1 - notice), -0.19, 0.33 + 0.09 * (1 - notice))
      model.joints.elbows[1].rotation.x = -0.78 - 0.39 * (1 - notice)
      rig.head.rotation.x +=
        0.43 * (1 - notice) + 0.16 * notice - 0.06 * greet - 0.078 * open + 0.055 * caution
      rig.head.rotation.y -= 0.11 * notice - 0.08 * hush
      rig.head.rotation.z += 0.082 * caution - 0.076 * open
    },
  })
  settleOn(model.root, model.joints.feet, 0.024)
  const rest = smoothstep(t, 101.05, 101.84)
  const right = { root: rig.arms[1], hinge: model.joints.elbows[1], end: model.joints.hands[1] }
  const edge = folio
    .getWorldPosition(new THREE.Vector3())
    .add(new THREE.Vector3(-0.13 - 0.074 * rest, 0.08 - 0.032 * rest, -0.105 + 0.103 * rest))
  reachHumanLimb(right, edge, {
    weight: 0.62 * (1 - rest),
    reference: right.root.quaternion.clone(),
  })
  const blink =
    beat(t, [105.73, 105.8, 105.825, 105.98]) + beat(t, [111.92, 111.99, 112.01, 112.13])
  drawExpressionFace(
    face,
    {
      ...EXPRESSION_REST,
      eye: (0.89 - 0.1 * hush + 0.05 * open) * (1 - 0.91 * blink),
      gaze: -0.16 * notice + 0.11 * hush,
      gazeY: -0.34 - 0.22 * caution,
      brow: 0.25 * open + 0.37 * caution,
      browAsymmetry: 0.093 * caution,
      smile: 0.54 * greet,
      cheekRaise: 0.18 * greet,
      jaw,
      mouthWidth: -0.12 + 0.11 * open,
      mouthPress: 0.28 * hush,
    },
    t,
  )
}

export function playRizoleScene(stage: RizoleScene, t: number, voice: Voice) {
  const cue = smoothstep(t, 105.5, 107.1)
  const concern =
    beat(t, [106.81, 107.38, 108.46, 109.26]) + beat(t, [110.05, 113.41, 115.62, 117.8])
  const question = beat(t, [103.53, 104.45, 105.28, 106.12])
  const glance = smoothstep(t, 115.84, graveCut)
  playChurchWalk(stage.church, t, {
    turn: cue,
    lift: question,
    worry: concern,
    lookAway: glance,
    jaw: voice[2] ?? 0,
  })
  playPriest(stage, t, voice[5] ?? 0)
  const fill = smoothstep(t, 100.36, 102.65)
  stage.bounce.intensity = 4.65 * fill
  stage.rim.intensity = 2.45 * fill
  if (t >= graveCut) {
    stage.church.sky.intensity = 1.09
    stage.church.light.intensity = 1.32
  }
}

function naveTracking(camera: THREE.PerspectiveCamera, stage: RizoleScene, t: number) {
  const at = stage.church.cast.model.root.position
  const reveal = smoothstep(t, 100.58, 105.99)
  camera.position.set(-0.19 + 0.47 * reveal, 1.67 + 0.12 * reveal, at.z + 2.4 + 0.48 * reveal)
  camera.lookAt(0.03 + 0.035 * reveal, 1.3 + 0.08 * reveal, priestAt.z)
  return lerp(29, 34, reveal)
}

function priestClose(camera: THREE.PerspectiveCamera, t: number) {
  const press = smoothstep(t, 111.55, 115.85)
  camera.position.set(-0.46 + 0.12 * press, 1.42 + 0.19 * press, priestAt.z + 1.54 - 0.1 * press)
  camera.lookAt(priestAt.x, 1.64 + 0.13 * press, priestAt.z + 0.05)
  return lerp(46, 51, press)
}

export function rizoleCamera(camera: THREE.PerspectiveCamera, stage: RizoleScene, t: number) {
  if (t < 100.59) return churchWalkCamera(camera, stage.church, t)
  if (t < 106.03) return naveTracking(camera, stage, t)
  if (t < 109.19) {
    const slide = smoothstep(t, 106.03, 109.19)
    const at = stage.church.cast.model.root.position
    camera.position.set(0.31 - 0.12 * slide, 1.54 - 0.14 * slide, at.z - 1.64 + 0.14 * slide)
    camera.lookAt(at.x + 0.07, 1.14 + 0.11 * slide, at.z)
    return 47
  }
  if (t < 113.29) return priestClose(camera, t)
  if (t < graveCut) return warningExteriorCamera(camera, t)
  return cemeteryPanoramaCamera(camera, t)
}

export function rizoleSceneAt(stage: RizoleScene, t: number) {
  return t < graveCut ? stage.scene : stage.cemetery
}
