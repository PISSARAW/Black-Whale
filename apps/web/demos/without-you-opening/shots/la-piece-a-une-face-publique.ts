import * as THREE from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { humanJointSlots } from '@black-whale/scene-kit/tour/humanAnimation'
import { ease, face } from '../cast'
import { interviews } from '../justiceFinaleSets'
import { arc } from '../passage'
import { reset } from '../reunionActing'
import { touch } from '../wormMotion'
import { frame, head, speech, v } from './secondWaveFinaleShared'

export const duration = 10
const zhangLine = [
  [0.16, 2.585],
  [3.1, 5.056],
  [8.37, 10],
] as const
const melodyLine = [[6.15, 7.637]] as const

function glint() {
  const geometry = new THREE.TorusGeometry(0.0268, 0.00065, 8, 40, 0.61)
  const material = new THREE.MeshBasicMaterial({
    color: 0xff593d,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })
  const root = new THREE.Group()
  const trace = new THREE.Mesh(geometry, material)
  trace.rotation.x = -Math.PI / 2
  trace.position.y = 0.004
  root.add(trace)
  return { root, material }
}

function macroHand(stage: ReturnType<typeof interviews>) {
  const native = humanJointSlots(stage.melody.rig).hands[0]!
  const close = clone(native)
  const y = v(0.39, 0.24, 0.89).normalize()
  const z = v(0.04, -0.96, 0.25)
  z.addScaledVector(y, -y.dot(z)).normalize()
  close.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z))
  stage.scene.add(close)
  return (t: number) => {
    const takes = ease(3.93, 4.46, t)
    const letsGo = ease(6.91, 7.46, t)
    const near = takes * (1 - letsGo)
    close.visible = near > 0.015
    close.scale.copy(native.getWorldScale(v()))
    close.position
      .copy(stage.coin.position)
      .add(v(0.071 + 0.087 * (1 - near), 0.033 + 0.02 * letsGo, 0.092))
  }
}

function acting(t: number, stage: ReturnType<typeof interviews>) {
  const { melody, zhang, vantine, guard, attorney, observer, coin } = stage
  for (const [i, actor] of [melody, zhang, attorney, observer].entries())
    reset(actor, 42 + t + i * 0.41)
  vantine.root.visible = false
  guard.root.visible = false
  melody.root.position.set(0, 0.15, 0.64)
  melody.root.rotation.y = Math.PI
  zhang.root.position.z = -0.55
  const offers = ease(0.36, 2.44, t)
  const turns = ease(3.76, 5.96, t)
  const accepts = ease(6.02, 7.4, t)
  const pauses = arc(t, [5.31, 6.05, 8.06, 8.59])
  coin.position.set(
    -0.11 + 0.22 * offers - 0.19 * accepts,
    0.892 + 0.058 * (1 - offers) + 0.095 * accepts,
    -0.34 + 0.5 * offers + 0.27 * accepts,
  )
  coin.rotation.set(
    0.12 + 0.28 * turns + 0.16 * accepts,
    0.078 + 0.92 * turns,
    -0.2 * (1 - offers) - 0.24 * turns,
    'YXZ',
  )
  zhang.head.rotation.x += 0.07 * offers - 0.09 * accepts
  melody.head.rotation.x += 0.18 + 0.15 * pauses - 0.075 * accepts
  melody.head.rotation.y -= 0.055 + 0.124 * pauses
  face(zhang, {
    t: t + 6.8,
    mouth: speech(t, zhangLine),
    details: { brow: 0.22, mouthPress: 0.12 },
  })
  face(melody, {
    t: t + 9.9,
    look: -0.28 * pauses,
    mouth: speech(t, melodyLine),
    details: { brow: 0.22 + 0.24 * pauses, mouthPress: 0.14 + 0.15 * pauses, gazeY: -0.018 },
  })
  for (const [actor, point, reaches, sign] of [
    [zhang, v(-0.021, -0.004, -0.035), arc(t, [0, 0.67, 2.78, 3.72]), 1],
    [melody, v(0.021, -0.006, 0.036), arc(t, [3.36, 4.4, 8.17, 9.1]), -1],
  ] as const) {
    touch(actor, 0, {
      point: coin.localToWorld(point),
      amount: reaches * 0.98,
      fingers: v(0.05, -0.12, 0.96 * sign),
      palm: v(0.11, -0.97, 0.14),
      pole: actor.root.localToWorld(v(-0.42, 0.72, 0.16)),
      pose: 'book',
    })
  }
}

export function build(renderer: THREE.WebGLRenderer, source: THREE.PerspectiveCamera) {
  const stage = interviews()
  const camera = source.clone()
  camera.near = 0.008
  const beacon = glint()
  const finger = macroHand(stage)
  stage.coin.add(beacon.root)
  const rake = new THREE.PointLight(0xffd4a7, 2.75, 1.2, 1.64)
  rake.position.set(0.05, 1.17, 0.29)
  stage.scene.add(rake)
  const gold = (stage.coin.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial
  gold.roughness = 0.23
  return (t: number) => {
    acting(t, stage)
    finger(t)
    const descends = ease(0.21, 3.54, t)
    const rises = ease(6.63, 9.42, t)
    const detail = stage.coin.position.clone()
    const inner = detail.clone().add(v(0.105 + 0.078 * ease(3.5, 6.7, t), 0.081, 0.148))
    const aim = detail
      .clone()
      .add(v(0, 0.015, -0.006))
      .lerp(head(stage.melody), rises)
    const at = v(0.58, 1.37, 0.79)
      .lerp(inner, descends)
      .lerp(v(0.64, 1.47, -0.04), rises)
    frame(camera, { at, aim, fov: 34 - 5 * descends + 7 * rises })
    beacon.root.rotation.y = -0.16 - 2.2 * ease(3.89, 6.32, t)
    beacon.material.opacity = 0.92 * arc(t, [3.25, 3.94, 5.84, 6.47])
    renderer.render(stage.scene, camera)
  }
}
