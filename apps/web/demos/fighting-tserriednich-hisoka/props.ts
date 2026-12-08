import * as THREE from 'three'
import type { Actor } from './actors'
import { point, type Point } from './stage'

const material = (color: number, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness: 0.46 })
const steel = material(0x252a31, 0.48)
const grip = material(0x332d2e)
const leather = material(0x817366)
const blood = material(0x42141b)
const aluminium = material(0xb0aaa5, 0.58)
const canLabel = material(0xd4c994, 0.14)

function box(size: number[], at: number[], surface: THREE.Material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...(size as [number, number, number])), surface)
  mesh.position.fromArray(at)
  return mesh
}

export function propGun(long = false) {
  const model = new THREE.Group()
  model.add(
    box(
      long ? [0.085, 0.115, 0.63] : [0.055, 0.052, 0.201],
      [0, -0.034, long ? 0.14 : 0.085],
      steel,
    ),
    box([0.037, 0.09, 0.041], [0, -0.083, 0.004], grip),
    box(
      long ? [0.064, 0.083, 0.35] : [0.041, 0.015, 0.13],
      [0, -0.002, long ? 0.38 : 0.074],
      steel,
    ),
  )
  if (long) model.add(box([0.055, 0.145, 0.062], [0, -0.13, 0.2], grip))
  return model
}

export function shoulderBag(actor: Actor) {
  const points = [
    point(-0.19, 1.42, 0.08),
    point(-0.14, 1.34, 0.16),
    point(0.02, 1.18, 0.187),
    point(0.21, 0.97, 0.13),
    point(0.24, 0.87, 0.03),
  ]
  const strap = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 12, 0.028, 6, false),
    leather,
  )
  const bag = box([0.154, 0.24, 0.207], [0.221, 0.81, 0.026], leather)
  bag.rotation.z = -0.18
  const buckle = box([0.075, 0.076, 0.018], [-0.133, 1.33, 0.169], aluminium)
  const back = points.map((p) => p.clone().setZ(-p.z - 0.008))
  const backStrap = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(back), 12, 0.025, 6, false),
    leather,
  )
  actor.rig.figure.add(strap, backStrap, bag, buckle)
}

export function drinkCan(actor: Actor) {
  const can = new THREE.Group()
  can.name = 'hisoka-drink-can'
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.123, 20, 1), canLabel)
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.006, 20), aluminium)
  lid.position.y = 0.063
  can.add(shell, lid, box([0.026, 0.034, 0.008], [0, 0.007, 0.033], leather))
  actor.joints.hands[0].add(can)
  can.position.set(0.008, -0.019, 0.067)
  can.rotation.z = -0.16
}

export function throatMark(actor: Actor) {
  const mark = box([0.173, 0.023, 0.067], [0, -0.197, 0.161], blood)
  mark.rotation.z = 0.18
  mark.visible = false
  actor.rig.head.add(mark)
  return mark
}

export function stageBody(
  actor: Actor,
  { at, yaw, pose }: { at: Point; yaw: number; pose: 'back' | 'front' | 'sit' },
) {
  actor.root.position.set(...at)
  actor.root.rotation.y = yaw
  actor.play(0, pose === 'sit' ? 'seated' : 'idle', (rig) => {
    rig.figure.rotation.x = pose === 'back' ? -Math.PI / 2 : pose === 'front' ? Math.PI / 2 : -0.12
    rig.figure.rotation.z = 0
    rig.head.rotation.x = pose === 'sit' ? 0.19 : 0.02
    rig.arms[0].rotation.z += 0.49
    rig.arms[1].rotation.z -= 0.34
    rig.knees[1].rotation.x += 0.37
  })
  const bounds = new THREE.Box3().setFromObject(actor.turns)
  actor.root.position.y += at[1] - bounds.min.y + 0.006
}

export function fallenGear(scene: THREE.Scene, actor: Actor, floor: number) {
  actor.root.updateMatrixWorld(true)
  const at = actor.root.position
  const head = actor.rig.head.getWorldPosition(point())
  const stain = new THREE.Mesh(new THREE.CircleGeometry(0.234, 21), blood)
  stain.position.set(head.x, floor + 0.018, head.z)
  stain.rotation.x = -Math.PI / 2
  stain.scale.x = 1.36
  const rifle = propGun(true)
  rifle.rotation.set(0.03, 0.72 + actor.root.rotation.y, Math.PI / 2)
  rifle.position.set(at.x - 0.26, floor + 0.074, at.z + 0.22)
  scene.add(stain, rifle)
}

export function tiredBreath(t: number) {
  return Math.sin(t * 20) ** 2
}
