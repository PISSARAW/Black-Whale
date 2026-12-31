import * as T from 'three'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import type { HumanSide } from '@black-whale/scene-kit/tour/humanExtremityAnchors'

export const sides = ['left', 'right'] as const
export const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const pos = (node: T.Object3D) => node.getWorldPosition(vec())
export const ease = (t: number, a = 0, b = 1) => T.MathUtils.smoothstep(t, a, b)

export function part(root: T.Object3D, name: string) {
  const match = root.getObjectByName(name)
  if (!match) throw new Error('Missing cover model part: ' + name)
  return match
}

export function joint(root: T.Object3D, name: string, side: HumanSide = 'right') {
  return part(root, name + '-' + side)
}

export function hand(root: T.Object3D, side: HumanSide = 'right') {
  return joint(root, 'hand', side)
}

export function arm(
  root: T.Object3D,
  angles: { shoulder: number; elbow: number },
  side: HumanSide = 'right',
) {
  joint(root, 'shoulder', side).rotation.set(angles.shoulder, 0, 0)
  joint(root, 'elbow', side).rotation.set(angles.elbow, 0, 0)
}

function rig(root: T.Object3D, side: HumanSide) {
  const fingers = humanHandRig(hand(root, side))
  if (!fingers) throw new Error('Missing cover hand rig: ' + side)
  return fingers
}

export function skinHands(root: T.Object3D, options: T.MeshStandardMaterialParameters) {
  for (const side of sides) {
    rig(root, side).mesh.material = new T.MeshStandardMaterial(options)
  }
}

export function fingerBones(root: T.Object3D) {
  const { fingers, thumb } = rig(root, 'right')
  return [...fingers, thumb]
}

export function curl(root: T.Object3D, t: number) {
  const bones = fingerBones(root)
  for (const [i, finger] of bones.entries()) {
    const u = ease(t, i === 4 ? 0.3 : 0.045 * (3 - i), i === 4 ? 1 : 0.82 + 0.055 * (3 - i))
    if (i === 4) {
      const axis = vec(0.52, -0.65, 0.56)
        .lerp(vec(0.07, -0.41, 0.97), u)
        .normalize()
      finger.proximal.quaternion.setFromUnitVectors(vec(0, -1, 0), axis)
      for (const bone of [finger.middle, finger.distal]) {
        bone.rotation.set(-0.19 - 0.11 * u, 0.01, -0.05 - 0.9 * u)
      }
    } else {
      finger.proximal.rotation.x = -0.088 - 1.14 * u
      finger.middle.rotation.x = -0.088 - 1.31 * u
      finger.distal.rotation.x = -0.088 - 0.91 * u
      finger.proximal.scale.y = [0.93, 1.03, 1.19, 1.42][i]
      finger.proximal.rotation.z = (i - 1.5) * 0.064 * (1 - u)
    }
  }
}
