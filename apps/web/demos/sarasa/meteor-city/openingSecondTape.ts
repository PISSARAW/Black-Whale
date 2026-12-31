import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import { drawExpressionFace } from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { bikeArrivalCamera, playBikeArrival, prepareBikeArrival } from './openingBikeArrival'
import { kuroroPathAt } from './kuroroRun'
import { tape } from './openingSet'

const { smoothstep, lerp } = THREE.MathUtils
const retrieveStart = 80.68
const pocketShot = 82.92
const memoryShot = 84.28
const secondShot = 85.53
const kuroroPlace = kuroroPathAt(60)
const tapeLabelAt = new THREE.Vector3(-0.02, -0.028, 0.016)
const tapeLocal = new THREE.Vector3()
const cornerInHand = new THREE.Vector3(0.075, -0.044, 0.014)

type BikeArrival = ReturnType<typeof prepareBikeArrival>

function label(kind: 'course' | 'kept') {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 144
  const ink = canvas.getContext('2d')!
  ink.fillStyle = kind === 'course' ? '#d9c491' : '#6e9a98'
  ink.fillRect(0, 0, canvas.width, canvas.height)
  if (kind === 'course') {
    ink.fillStyle = '#352f28'
    ink.font = 'bold 43px sans-serif'
    ink.fillText('LANGUAGE COURSE', 20, 54)
    ink.font = 'bold 61px sans-serif'
    ink.fillText('LESSON 20', 20, 116)
  } else {
    ink.fillStyle = '#dfd8ac'
    ink.fillRect(0, 26, 512, 18)
    ink.fillRect(0, 104, 512, 8)
    ink.fillStyle = '#335b5d'
    for (let index = 0; index < 5; index++) ink.fillRect(330 + index * 29, 49, 18, 46)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(0.123, 0.035),
    new THREE.MeshLambertMaterial({ map: texture }),
  )
  face.name = kind === 'course' ? 'etiquette-cours-vingt' : 'etiquette-bleue'
  face.position.copy(tapeLabelAt)
  return face
}

export function buildKeptTape() {
  const kept = tape()
  kept.name = 'seconde-cassette'
  kept.add(label('kept'))
  return kept
}

export function prepareSecondTape(bike: BikeArrival) {
  const courseLabel = label('course')
  bike.cassette.add(courseLabel)
  courseLabel.visible = false
  const kept = buildKeptTape()
  kept.visible = false
  bike.scene.add(kept)
  return { bike, kept, courseLabel }
}

type SecondTape = ReturnType<typeof prepareSecondTape>

function retrieve(stage: SecondTape, t: number, jaw: number) {
  const {
    kept,
    bike: { kuroro },
  } = stage
  const { model, rig } = kuroro.cast
  const eyes = smoothstep(t, 80.88, 81.67)
  const look = smoothstep(t, 81.28, 82.21)
  const reach = smoothstep(t, 81.73, 82.57)
  const draw = smoothstep(t, 82.59, 83.76)
  const show = smoothstep(t, 83.07, 84.15)
  const resume = smoothstep(t, 86.57, 87.6)
  const inspect = smoothstep(t, secondShot + 0.12, 86.53) * (1 - smoothstep(t, 86.61, 87.03))
  model.root.position.copy(kuroroPlace)
  model.root.position.x -= 0.043 * reach
  model.root.rotation.y = lerp(-0.77, -0.54, look) + 0.17 * resume
  model.animate(t, 'idle', {
    motion(rig) {
      rig.head.rotation.x += -0.16 + 0.48 * look - 0.18 * resume
      rig.head.rotation.y += -0.18 + 0.1 * eyes - 0.17 * look
      rig.head.rotation.z += 0.11 * (1 - look) - 0.064 * show
      rig.figure.rotation.x += 0.11 * reach - 0.046 * resume
      rig.knees[1].rotation.x += 0.15 * reach * (1 - show)
      rig.torso.rotation.y += 0.18 * reach * (1 - 0.69 * show)
      rig.arms[0].rotation.set(-0.19 - 0.24 * reach + 0.18 * draw, -0.15, -0.07)
      model.joints.elbows[0].rotation.x = -0.44 - 0.41 * reach + 0.26 * draw
      rig.arms[1].rotation.set(-0.2 - 0.65 * reach, -0.1, 0.2 + 0.21 * reach)
      model.joints.elbows[1].rotation.x = -0.35 - 0.65 * reach
    },
  })
  settleOn(model.root, model.joints.feet)
  tapeLocal.set(
    0.092 + 0.087 * draw + 0.035 * show,
    0.843 + 0.127 * draw + 0.177 * show - 0.229 * resume + 0.025 * inspect,
    0.112 + 0.16 * draw + 0.037 * show - 0.042 * resume,
  )
  kept.position.copy(model.root.localToWorld(tapeLocal))
  kept.rotation.set(
    0.22 - 0.3 * show + 0.27 * resume - 0.084 * inspect,
    model.root.rotation.y + 0.12 * show,
    -1.49 + 1.32 * show - 0.41 * resume + 0.059 * inspect,
  )
  const holdShirt = model.root.localToWorld(new THREE.Vector3(-0.065, 0.877 - 0.04 * draw, 0.15))
  reachHumanLimb(
    { root: rig.arms[0], hinge: model.joints.elbows[0], end: model.joints.hands[0] },
    holdShirt,
    { weight: 0.85 * reach * (1 - 0.75 * show), reference: rig.arms[0].quaternion.clone() },
  )
  const holdOffset = cornerInHand.clone().applyQuaternion(kept.quaternion)
  const grip = kept.position.clone().add(holdOffset)
  reachHumanLimb(
    { root: rig.arms[1], hinge: model.joints.elbows[1], end: model.joints.hands[1] },
    grip,
    { weight: reach, reference: rig.arms[1].quaternion.clone() },
  )
  kept.position.copy(model.joints.hands[1].getWorldPosition(new THREE.Vector3())).sub(holdOffset)
  humanHandRig(model.joints.hands[1])?.pose('fist', 0.35 * reach + 0.28 * draw)
  kept.visible = t > 82.76
  drawExpressionFace(
    kuroro.face,
    {
      ...EXPRESSION_REST,
      eye: 0.95 - 0.11 * look,
      gaze: 0.15 * eyes - 0.13 * resume,
      gazeY: -0.55 * eyes + 0.23 * resume,
      brow: 0.14 - 0.29 * draw,
      jaw,
      smile: 0.26 + 0.53 * show - 0.37 * resume,
      mouthSkew: 0.16 + 0.17 * draw,
    },
    t,
  )
}

export function playSecondTape(stage: SecondTape, t: number, jaw: number) {
  stage.courseLabel.visible = t >= memoryShot && t < secondShot
  if (stage.courseLabel.visible) {
    playBikeArrival(stage.bike, 72.43 + (t - memoryShot) * 0.26, [])
    stage.kept.visible = false
    return
  }
  if (t < retrieveStart) {
    playBikeArrival(stage.bike, t, [])
    stage.kept.visible = false
    return
  }
  stage.bike.bike.root.visible = false
  stage.bike.dust.cloud.visible = false
  stage.bike.cassette.visible = false
  retrieve(stage, t, jaw)
}

function tapeInsert(camera: THREE.PerspectiveCamera, subject: THREE.Object3D, t: number) {
  const tighten = smoothstep(t, memoryShot, 86.99)
  const from = subject.localToWorld(
    new THREE.Vector3(0.075 - 0.027 * tighten, 0.13, 0.44 - 0.054 * tighten),
  )
  camera.position.copy(from)
  camera.lookAt(subject.position.x, subject.position.y, subject.position.z)
  return 42
}

export function secondTapeCamera(camera: THREE.PerspectiveCamera, stage: SecondTape, t: number) {
  stage.bike.bike.root.visible = stage.courseLabel.visible || t < retrieveStart
  if (t < pocketShot) {
    bikeArrivalCamera(camera, stage.bike, 80)
    const tilt = smoothstep(t, 80.41, pocketShot)
    camera.position.set(
      kuroroPlace.x - 1.05 + 0.68 * tilt,
      1.37 + 0.18 * tilt,
      kuroroPlace.z + 1.25 - 0.37 * tilt,
    )
    camera.lookAt(
      kuroroPlace.x - 0.03 + 0.04 * tilt,
      1.29 - 0.37 * tilt,
      kuroroPlace.z + 0.07 * tilt,
    )
    return lerp(60, 50, tilt)
  }
  if (t < memoryShot) {
    const slide = smoothstep(t, pocketShot, memoryShot)
    const at = stage.kept.position
    camera.position.set(at.x + 0.52 - 0.33 * slide, at.y + 0.29, at.z + 0.82 - 0.28 * slide)
    camera.lookAt(at.x - 0.045, at.y + 0.06 - 0.05 * slide, at.z)
    return lerp(42, 44, slide)
  }
  if (t < secondShot) return tapeInsert(camera, stage.bike.cassette, t)
  if (t < 86.83) return tapeInsert(camera, stage.kept, t)
  const lower = smoothstep(t, 86.83, 87.62)
  camera.position.set(kuroroPlace.x - 0.65 + 0.22 * lower, 1.32 - 0.15 * lower, kuroroPlace.z + 1.4)
  camera.lookAt(kuroroPlace.x + 0.005, 1.23 - 0.26 * lower, kuroroPlace.z + 0.11 * lower)
  return 52
}
