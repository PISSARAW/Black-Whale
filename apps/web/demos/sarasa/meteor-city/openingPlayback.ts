import * as THREE from 'three'
import { settleOn } from '../../succession-opening/onirique/contact'
import {
  createExpressionFace,
  drawExpressionFace,
} from '@black-whale/scene-kit/tour/expressions/faceRig'
import { EXPRESSION_REST } from '@black-whale/scene-kit/tour/expressions/types'
import { prepareCouncilMemory, playCouncilMemory } from './openingCouncilMemory'
import { prepareRizoleScene } from './openingRizole'
import { councilReturn, prepareVideoRoom, playVideoRoom, videoRoomCamera } from './openingVideoRoom'

const { smoothstep } = THREE.MathUtils
const priestCut = 154.25
const elderCut = 158.04

export function preparePlayback() {
  const video = prepareVideoRoom()
  const chamber = prepareRizoleScene()
  const council = prepareCouncilMemory(chamber.scene)
  const senior = council.casts[0]
  const seniorFace = createExpressionFace({
    THREE,
    head: senior.rig.head,
    skin: senior.profile.skin,
    mouth: senior.rig.head.getObjectByName('face-mouth') as THREE.Mesh | undefined,
  })
  const priestLight = new THREE.PointLight(0xffd0ab, 4.65, 4.8, 1.65)
  priestLight.position.set(6.55, 2.28, -14.58)
  chamber.scene.add(priestLight)
  chamber.church.sky.intensity = 0.39
  chamber.church.light.intensity = 0.22
  return { video, chamber, council, senior, seniorFace }
}
type Playback = ReturnType<typeof preparePlayback>

function playHearing(stage: Playback, t: number, jaw: number) {
  const {
    actor: { model, rig },
    face,
  } = stage.chamber
  const emphasis = smoothstep(t, 155.67, 156.5) * (1 - smoothstep(t, 157.24, 158.16))
  const listen = smoothstep(t, 158.04, 158.59)
  model.root.position.set(6.85, 0, -13.93)
  model.root.rotation.y = Math.PI + 0.23
  model.animate(t, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += 0.036 * emphasis
      rig.torso.rotation.y -= 0.14 * emphasis
      rig.head.rotation.x += 0.13 - 0.093 * emphasis
      rig.head.rotation.y += 0.28 * listen - 0.14 * emphasis
      rig.arms[1].rotation.set(-0.15 - 0.55 * emphasis, -0.02, 0.16 + 0.11 * emphasis)
      model.joints.elbows[1].rotation.x = -0.22 - 0.48 * emphasis
    },
  })
  settleOn(model.root, model.joints.feet, 0.024)
  rig.head.updateWorldMatrix(true, true)
  drawExpressionFace(
    face,
    { ...EXPRESSION_REST, eye: 0.94, brow: 0.17 * emphasis, gaze: 0.2 * listen, jaw },
    t,
  )
}

export function playPlayback(stage: Playback, t: number, voice: readonly (number | undefined)[]) {
  if (t < councilReturn) {
    playVideoRoom(stage.video, t, voice)
    return
  }
  playCouncilMemory(stage.council, 127.6 + (t - councilReturn) * 0.3)
  playHearing(stage, t, voice[5] ?? 0)
  const lift = smoothstep(t, 157.66, 158.39)
  const nod = smoothstep(t, 159.37, 159.64) * (1 - smoothstep(t, 159.69, 159.99))
  stage.senior.rig.head.rotation.y += 0.58 * lift
  stage.senior.rig.head.rotation.x += -0.13 * lift + 0.24 * nod
  drawExpressionFace(
    stage.seniorFace,
    {
      ...EXPRESSION_REST,
      eye: 0.76 + 0.16 * lift,
      gaze: 0.33 * lift,
      brow: 0.26 * nod,
      jaw: voice[7] ?? 0,
    },
    t,
  )
}

export function playbackCamera(camera: THREE.PerspectiveCamera, stage: Playback, t: number) {
  if (t < councilReturn) return videoRoomCamera(camera, stage.video, t)
  if (t < priestCut) {
    const glide = smoothstep(t, councilReturn, priestCut)
    camera.position.set(6.27 + 0.08 * glide, 1.29 + 0.087 * glide, -14.53)
    camera.lookAt(6.53, 1.02, -15.49)
    return 40
  }
  if (t < elderCut) {
    const approach = smoothstep(t, priestCut, elderCut)
    camera.position.set(6.34 + 0.1 * approach, 1.58 + 0.05 * approach, -15.44 + 0.12 * approach)
    camera.lookAt(6.83, 1.63 + 0.05 * approach, -13.93)
    return 41
  }
  const push = smoothstep(t, elderCut, 160)
  camera.position.set(6.16 + 0.12 * push, 1.42, -14.3 - 0.15 * push)
  camera.lookAt(7.78, 1.13 + 0.022 * push, -15.47)
  return 52
}

export function playbackSceneAt(stage: Playback, t: number) {
  return t < councilReturn ? stage.video.av.scene : stage.chamber.scene
}
