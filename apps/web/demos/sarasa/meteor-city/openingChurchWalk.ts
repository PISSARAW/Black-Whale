import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import {
  createExpressionFace,
  drawExpressionFace,
} from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { churchStepFrame, setChurchFeet, walkFloor } from './openingChurchSteps'
import { buildFounder } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import { buildMourningFlowers } from '../../../src/lib/scenery/meteor-city/cast/ensembleSupporting'
import { foundersKuroro } from '../../../src/lib/scenery/meteor-city/cast/foundersKuroro'
import { buildChurchyardGraves } from '../../../src/lib/scenery/meteor-city/cemetery'
import {
  buildChurchApproach,
  buildChurchHamlet,
} from '../../../src/lib/scenery/meteor-city/churchApproach'
import { box, overcast } from './openingSet'

export const churchCut = 87.62
const facadeCut = 90.19
const roadExtension = 9.5
const { lerp, smoothstep } = THREE.MathUtils

export function prepareChurchWalk() {
  const scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(0xc9c5b0, 0.02)
  const approach = buildChurchApproach()
  const hamlet = buildChurchHamlet()
  const graves = buildChurchyardGraves()
  const tree = graves.getObjectByName('cemetery-old-tree')
  if (tree) tree.position.x = 10.15
  const light = new THREE.DirectionalLight(0xffedc6, 1.58)
  const sky = new THREE.HemisphereLight(0xe4e9e3, 0x645648, 1.45)
  light.position.set(-7, 16, 11)
  light.target.position.set(0, 0, -5)
  light.castShadow = true
  light.shadow.mapSize.set(2048, 2048)
  Object.assign(light.shadow.camera, { left: -12, right: 12, top: 13, bottom: -13, far: 52 })
  light.shadow.camera.updateProjectionMatrix()
  light.shadow.bias = -0.0004
  light.shadow.normalBias = 0.032
  const nave = new THREE.PointLight(0xf4c888, 5.2, 9.5, 1.75)
  nave.position.set(0.35, 2.19, -12.02)
  const ground = box([170, 0.6, 155], [0, -0.49, -10], 0x95836d)
  ground.castShadow = false
  scene.add(overcast(), ground, approach, hamlet, graves, sky, light, light.target, nave)
  for (const set of [approach, hamlet, graves]) {
    set.traverse((part) => {
      if (!(part instanceof THREE.Mesh)) return
      part.castShadow = true
      part.receiveShadow = true
    })
  }
  const cast = buildFounder(
    foundersKuroro.find((item) => item.id === 'chrollo-lucilfer')!,
    'child',
  )
  const { model, rig } = cast
  model.lod.near.traverse((part) => {
    if (part instanceof THREE.Mesh) part.castShadow = true
  })
  const flowers = buildMourningFlowers()
  flowers.scale.setScalar(1.61)
  flowers.position.set(0.022, -0.049, 0.048)
  flowers.rotation.set(0.31, -0.13, -0.24)
  model.joints.hands[1].add(flowers)
  for (const part of flowers.children) part.castShadow = true
  scene.add(model.root)
  const face = createExpressionFace({
    THREE,
    head: rig.head,
    skin: cast.profile.skin,
    mouth: rig.head.getObjectByName('face-mouth') as THREE.Mesh | undefined,
  })
  return { scene, cast, face, flowers, light, sky }
}

type ChurchWalk = ReturnType<typeof prepareChurchWalk>

interface ConversationPose {
  turn: number
  lift: number
  worry: number
  lookAway: number
  jaw: number
}

export function playChurchWalk(stage: ChurchWalk, t: number, cues?: ConversationPose) {
  const { cast, face, flowers, sky, light } = stage
  const { model } = cast
  const { at, moving, sway, bounce } = churchStepFrame(t)
  const roadOffset = t < facadeCut ? roadExtension : 0
  at.z += roadOffset
  const stone = smoothstep(t, 91.25, 92.36) * (1 - smoothstep(t, 93.8, 94.77))
  const turn = smoothstep(t, 91.75, 92.92) * (1 - smoothstep(t, 93.89, 94.52))
  const cross = smoothstep(t, 98.16, 99.69)
  const conversation = cues?.turn ?? 0
  const ask = cues?.lift ?? 0
  const worry = cues?.worry ?? 0
  const lookAway = cues?.lookAway ?? 0
  const blinkAt = cues ? 111.54 : 93.02
  const blink = Math.max(0, 1 - Math.abs(t - blinkAt) / 0.095)
  model.root.position.copy(at)
  model.root.rotation.y = -Math.PI - 0.18 * turn - 0.64 * conversation
  model.animate(t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.064 * moving + 0.045 * turn
      rig.figure.rotation.z += 0.039 * sway - 0.039 * turn
      rig.head.rotation.y -= 0.82 * stone + 0.46 * conversation - 0.55 * lookAway
      rig.head.rotation.x +=
        0.31 * stone - 0.12 * cross - 0.15 * conversation - 0.09 * ask + 0.24 * worry
      rig.head.rotation.z += 0.13 * stone
      rig.torso.rotation.y -= 0.17 * turn + 0.046 * sway + 0.17 * conversation - 0.08 * lookAway
      rig.arms[0].rotation.x += 0.29 * sway - 0.045 * turn
      rig.arms[0].rotation.z -= 0.085 * turn
      model.joints.elbows[0].rotation.x -= 0.2 * moving + 0.044 * sway
      rig.arms[1].rotation.set(
        -0.41 - 0.095 * turn + 0.072 * sway - 0.16 * ask,
        -0.14 - 0.08 * turn,
        0.14,
      )
      model.joints.elbows[1].rotation.x =
        -1.12 - 0.11 * turn - 0.053 * sway + 0.18 * worry - 0.12 * ask
    },
  })
  settleOn(model.root, model.joints.feet, walkFloor(at.z))
  model.root.position.y += bounce - 0.031 * moving - 0.012 * turn
  setChurchFeet(cast, t, roadOffset)
  humanHandRig(model.joints.hands[1])?.pose('fist', 0.52)
  const upright = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(-0.31 + 0.11 * sway - 0.09 * turn, -0.12, -0.21 + 0.08 * sway, 'YXZ'),
  )
  flowers.quaternion.copy(
    model.joints.hands[1].getWorldQuaternion(new THREE.Quaternion()).invert().multiply(upright),
  )
  sky.intensity = lerp(1.45, 0.58, cross)
  light.intensity = lerp(1.58, 0.48, cross)
  drawExpressionFace(
    face,
    {
      ...EXPRESSION_REST,
      eye: (0.95 - 0.12 * stone + 0.13 * ask - 0.1 * worry) * (1 - 0.92 * blink),
      gaze: -0.44 * stone - 0.16 * conversation + 0.26 * lookAway,
      gazeY: -0.54 * stone + 0.34 * conversation - 0.78 * worry,
      brow: 0.22 * stone - 0.12 * ask + 0.28 * worry,
      lift: 0.006 * ask,
      jaw: cues?.jaw ?? 0,
      mouthPress: 0.27 * stone + 0.26 * worry,
      frown: 0.24 * worry + 0.17 * lookAway,
    },
    t,
  )
}

export function churchWalkCamera(camera: THREE.PerspectiveCamera, stage: ChurchWalk, t: number) {
  const at = stage.cast.model.root.position
  if (t < facadeCut) {
    const lead = smoothstep(t, churchCut, facadeCut)
    camera.position.set(at.x + 2.58 - 0.2 * lead, 1.24 + 0.12 * lead, at.z + 0.76 - 0.28 * lead)
    camera.lookAt(at.x - 0.28 * lead, 0.87, at.z - 0.37)
    return 28
  }
  if (t < 92.18) {
    const glide = smoothstep(t, facadeCut, 92.18)
    camera.position.set(-2.87 + 1.09 * glide, 4.65 + 0.33 * glide, 15.72 - 1.12 * glide)
    camera.lookAt(-0.74, 6.75 + 0.39 * glide, -16.3)
    return lerp(27, 28.5, glide)
  }
  if (t < 93.49) {
    const lean = smoothstep(t, 92.18, 93.49)
    camera.position.set(at.x + 1.27 - 0.11 * lean, 1.27 - 0.08 * lean, at.z - 1.5 + 0.21 * lean)
    camera.lookAt(at.x + 0.065, 1.24 - 0.04 * lean, at.z)
    return 54
  }
  if (t < 94.7) {
    const glide = smoothstep(t, 93.49, 94.7)
    camera.position.set(0.81 + 0.53 * glide, 0.98 - 0.37 * glide, 0.33 + 0.36 * glide)
    camera.lookAt(2.51 + 0.15 * glide, 0.36, -0.55 - 0.16 * glide)
    return 42
  }
  if (t < 97.31) {
    const arc = smoothstep(t, 94.7, 97.31)
    camera.position.set(at.x + 3.12 - 2.18 * arc, 1.1 + 0.29 * arc, at.z + 1.14 + 2.55 * arc)
    camera.lookAt(at.x + 0.18, 0.98 + 0.16 * arc, at.z - 1.11 + 0.44 * arc)
    return 32
  }
  const pull = smoothstep(t, 97.31, 100.15)
  camera.position.set(-0.92 + 0.26 * pull, 1.26 + 0.16 * pull, -10.14 - 2.97 * pull)
  camera.lookAt(at.x + 0.04, 1.02 - 0.061 * pull, at.z)
  return lerp(35, 38, pull)
}
