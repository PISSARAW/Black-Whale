import * as THREE from 'three'
import { addHumanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { box } from './openingSet'
import type { CastModel } from '../../../src/lib/scenery/meteor-city/cast/castModel'

const stemBase = new THREE.Vector3(-2.87, 1.06, -9.58)
const socket = new THREE.Vector3(-2.87, 2.178, -9.559)
const lightMetal = new THREE.MeshStandardMaterial({ color: 0x777977, roughness: 0.72 })
const iron = new THREE.MeshStandardMaterial({ color: 0x2d2c2b, roughness: 0.89 })

export function prepareStageMicrophone(scene: THREE.Scene, cast: CastModel) {
  scene.getObjectByName('removable-stage-microphone')!.visible = false
  const stand = new THREE.Group()
  stand.position.copy(stemBase)
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.216, 0.227, 0.033, 20), iron)
  base.position.y = 0.0165
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.017, 1.08, 12), lightMetal)
  pole.position.y = 0.566
  const socketFront = box([0.053, 0.055, 0.065], [0, 1.097, 0.02], 0x3c3936)
  stand.add(base, pole, socketFront)
  const mic = new THREE.Group()
  mic.name = 'kuroro-figured-handheld-microphone'
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.146, 14), iron)
  const grille = new THREE.Mesh(new THREE.SphereGeometry(0.037, 18, 12), lightMetal)
  grille.position.y = 0.081
  grille.scale.y = 1.04
  mic.add(grip, grille)
  const cable = new THREE.Line(
    new THREE.BufferGeometry().setAttribute(
      'position',
      new THREE.Float32BufferAttribute(new Float32Array(24), 3),
    ),
    new THREE.LineBasicMaterial({ color: 0x242526 }),
  )
  cable.frustumCulled = false
  const hand = addHumanHandRig({
    THREE,
    root: cast.model.root,
    profile: cast.profile,
    side: 'right',
  })
  scene.add(stand, cable, mic)
  return { mic, cable, hand }
}

type StageMic = ReturnType<typeof prepareStageMicrophone>

function runCable(stage: StageMic) {
  const plug = stage.mic.localToWorld(new THREE.Vector3(0, -0.077, 0))
  const floor = 1.083
  const points = [
    plug,
    new THREE.Vector3(plug.x + 0.028, plug.y - 0.15, plug.z - 0.015),
    new THREE.Vector3(plug.x + 0.13, 1.52, plug.z + 0.026),
    new THREE.Vector3(plug.x + 0.18, floor, plug.z + 0.17),
    new THREE.Vector3(-2.85, floor, -9.36),
    new THREE.Vector3(-2.38, floor, -9.44),
    new THREE.Vector3(-1.61, floor, -9.35),
    new THREE.Vector3(-0.74, floor, -10.02),
  ]
  const position = stage.cable.geometry.getAttribute('position')
  points.forEach(({ x, y, z }, i) => position.setXYZ(i, x, y, z))
  position.needsUpdate = true
}

export function playStageMicrophone(
  stage: StageMic,
  cast: CastModel,
  cue: number | { t: number; lowerBy: number },
) {
  const { t, lowerBy } = typeof cue === 'number' ? { t: cue, lowerBy: 0 } : cue
  const { model, rig } = cast
  const { smoothstep } = THREE.MathUtils
  const approach = smoothstep(t, 13.41, 14.19)
  const lift = smoothstep(t, 14.18, 14.83)
  const target = rig.head.localToWorld(new THREE.Vector3(0.128, -0.238 - lowerBy, 0.236))
  const mouth = rig.head.localToWorld(new THREE.Vector3(0, -0.088, 0.185))
  const anchor = socket.clone().lerp(target, lift)
  stage.mic.position.copy(anchor)
  const facingMouth = mouth.sub(target).normalize()
  const aimMic = new THREE.Quaternion().setFromUnitVectors(THREE.Object3D.DEFAULT_UP, facingMouth)
  stage.mic.quaternion.identity().slerp(aimMic, lift)
  if (approach > 0) {
    const end = model.joints.hands[1]
    const shoulder = rig.arms[1]
    const wrist = anchor.clone().add(new THREE.Vector3(0.038, -0.034, -0.041))
    const pole = model.root.localToWorld(new THREE.Vector3(0.36, 0.86, 0.2))
    reachHumanLimb({ root: shoulder, hinge: model.joints.elbows[1], end }, wrist, {
      weight: approach,
      pole,
      reference: shoulder.quaternion.clone(),
    })
    const turn = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, -1, 0).applyQuaternion(end.getWorldQuaternion(new THREE.Quaternion())),
      anchor.clone().sub(end.getWorldPosition(new THREE.Vector3())).normalize(),
    )
    const parent = end.parent!.getWorldQuaternion(new THREE.Quaternion())
    const aim = parent.clone().invert().multiply(turn).multiply(parent).multiply(end.quaternion)
    end.quaternion.rotateTowards(aim, 0.91 * approach)
    stage.hand.pose('fist', 0.78 * approach)
  }
  runCable(stage)
}
