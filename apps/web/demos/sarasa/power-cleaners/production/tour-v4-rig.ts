import * as T from 'three'
import { cleaners, makeCleaner } from '../models/heroes'
import { part, preserveRig, reachJoint } from './tour-pose'

export const ease = T.MathUtils.smoothstep
export const sides = ['left', 'right'] as const
export const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
const world = new T.Vector3()
const rotation = new T.Quaternion()

export function orient(node: T.Object3D, goal: T.Euler) {
  rotation.setFromEuler(goal)
  if (node.parent) {
    const parent = node.parent.getWorldQuaternion(new T.Quaternion()).invert()
    node.quaternion.copy(parent.multiply(rotation))
  } else node.quaternion.copy(rotation)
}

export function freshCleaner(scene: T.Scene, id: string, armor: boolean) {
  const name = 'clean-' + id + (armor ? '-armor' : '-civil')
  const original = part(scene, name)
  if (original) {
    original.visible = false
    original.name = 'staged-' + name
  }
  const profile = cleaners.find((cleaner) => cleaner.id === id)!
  const actor = makeCleaner(profile, armor).root
  scene.add(actor)
  return actor
}

export function grounded(actor: T.Object3D, y: number) {
  const feet = sides.map((side) => reachJoint(actor, 'leg', side))
  const low = Math.min(...feet.map(({ end }) => end.getWorldPosition(world).y))
  actor.position.y += y + 0.083 - low
  const rest = preserveRig(actor)
  const ankles = feet.map(({ end }) => end.getWorldPosition(new T.Vector3()))
  const poles = ankles.map((point, i) => point.clone().add(v(i ? 0.08 : -0.08, 0.38, 0.43)))
  const toeYaw = actor.rotation.y
  return {
    actor,
    rest,
    ankles,
    feet,
    settle(ankleOffsets: T.Vector3[] = []) {
      for (const [i, foot] of feet.entries()) {
        const offset = ankleOffsets[i]
        const target = offset ? ankles[i].clone().add(offset) : ankles[i]
        foot.aim(target, offset ? poles[i].clone().add(offset) : poles[i])
        orient(foot.end, new T.Euler(0, toeYaw, 0))
      }
    },
  }
}

export function litFloor(scene: T.Scene, color: number) {
  const floor = new T.Mesh(
    new T.BoxGeometry(11, 0.13, 5.2),
    new T.MeshStandardMaterial({ color, roughness: 0.83, metalness: 0.13 }),
  )
  floor.position.set(0, -0.069, -0.16)
  scene.add(floor)
  return floor
}

export function cylinder([a, b]: [T.Vector3, T.Vector3], material: T.Material, radius = 0.025) {
  const diff = b.clone().sub(a)
  const mesh = new T.Mesh(new T.CylinderGeometry(radius, radius, diff.length(), 12), material)
  mesh.position.copy(a).lerp(b, 0.5)
  mesh.quaternion.setFromUnitVectors(v(0, 1, 0), diff.normalize())
  return mesh
}

export function contactShadow(scene: T.Scene) {
  const page = document.createElement('canvas')
  page.width = page.height = 64
  const paint = page.getContext('2d')!
  const shade = paint.createRadialGradient(32, 32, 3, 32, 32, 31)
  shade.addColorStop(0, '#101327a0')
  shade.addColorStop(0.54, '#11182759')
  shade.addColorStop(1, '#10132700')
  paint.fillStyle = shade
  paint.fillRect(0, 0, 64, 64)
  const shadow = new T.Mesh(
    new T.PlaneGeometry(0.77, 0.53),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(page),
      transparent: true,
      depthWrite: false,
    }),
  )
  shadow.rotation.x = -Math.PI / 2
  scene.add(shadow)
  return shadow
}
