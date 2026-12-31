import * as THREE from 'three'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import type { CastModel } from '../../../src/lib/scenery/meteor-city/cast/castModel'

export const cabinFloor = 0.6875
export const cometOccupants = [
  { id: 'van-child-rust', x: -0.49, z: 0.53, yaw: 1.82, hood: 0xa39a87 },
  { id: 'van-child-olive', x: 0.37, z: -0.94, yaw: 1.45, hood: 0xb5ab96 },
  { id: 'van-child-plum', x: -0.47, z: -0.62, yaw: 1.32, hood: 0x918a7f },
] as const

export function coverCometOccupant(cast: CastModel, colour: number) {
  const shape = [
    [0, -0.33],
    [0.19, -0.32],
    [0.23, -0.24],
    [0.215, -0.13],
    [0.228, 0.01],
    [0.232, 0.14],
    [0.192, 0.236],
    [0.119, 0.275],
    [0, 0.282],
  ]
  const cloth = new THREE.LatheGeometry(
    shape.map(([radius, y]) => new THREE.Vector2(radius, y)),
    40,
  )
  const vertices = cloth.getAttribute('position')
  for (let index = 0; index < vertices.count; index++) {
    const x = vertices.getX(index)
    const y = vertices.getY(index)
    const z = vertices.getZ(index)
    const angle = Math.atan2(z, x)
    const fold = Math.sin(angle * 5 + y * 5) * 0.055 + Math.sin(angle * 9 - y * 8) * 0.042
    vertices.setXYZ(
      index,
      x * (1 + fold) + 0.039 * (y + 0.14),
      y + 0.018 * Math.sin(angle * 3),
      z * (1 + fold),
    )
  }
  cloth.computeVertexNormals()
  const hood = new THREE.Mesh(
    cloth,
    new THREE.MeshStandardMaterial({ color: colour, roughness: 0.98 }),
  )
  hood.name = 'capuche-en-toile'
  hood.receiveShadow = true
  hood.position.z = 0.021
  for (const child of cast.rig.head.children) child.visible = false
  cast.rig.head.add(hood)
}

function restOnFloor(cast: CastModel) {
  const { root } = cast.model
  root.updateWorldMatrix(true, true)
  const cabinSpace = root.parent!.matrixWorld.clone().invert()
  const transform = new THREE.Matrix4()
  const point = new THREE.Vector3()
  let bottom = Infinity
  root.traverseVisible((part) => {
    if (!(part instanceof THREE.Mesh)) return
    transform.multiplyMatrices(cabinSpace, part.matrixWorld)
    const vertices = part.geometry.getAttribute('position')
    for (let index = 0; index < vertices.count; index++) {
      point.fromBufferAttribute(vertices, index).applyMatrix4(transform)
      bottom = Math.min(bottom, point.y)
    }
  })
  root.position.y += cabinFloor + 0.004 - bottom
}

export function poseCometOccupant(cast: CastModel, t: number, index: number) {
  const { model } = cast
  const mark = cometOccupants[index]
  const lying = index === 1
  const breath = Math.sin(t * 2.4 + index * 1.67)
  model.root.position.set(mark.x, cabinFloor, mark.z)
  model.root.rotation.set(lying ? Math.PI / 2 : 0, mark.yaw, 0, 'XYZ')
  model.animate(t + 220, 'idle', {
    motion(rig) {
      rig.figure.rotation.x += lying ? -0.03 : 0.11
      rig.torso.rotation.x += 0.012 * breath
      rig.head.rotation.x = lying ? 0.11 : 0.28 + 0.014 * breath
      rig.head.rotation.z = lying ? -0.11 : 0.09 * (index - 1)
      for (const [side, sign] of [-1, 1].entries()) {
        rig.legs[side].rotation.set(
          lying ? -0.49 - 0.22 * side : -2.13 + 0.045 * side,
          0,
          0.06 * sign,
        )
        rig.knees[side].rotation.x = lying ? 0.43 + 0.67 * side : 1.01 - 0.073 * side
        rig.arms[side].rotation.set(lying ? -0.43 - 0.38 * side : -0.68, 0.1 * sign, 0.18 * sign)
        model.joints.elbows[side].rotation.x = lying ? -0.76 - 0.34 * side : -0.95 - 0.36 * side
      }
    },
  })
  const { rig } = cast
  for (const [side, sign] of [-1, 1].entries()) {
    const root = rig.arms[side]
    const hinge = model.joints.elbows[side]
    const end = model.joints.hands[side]
    let point: THREE.Vector3
    if (lying) {
      point = rig.torso.localToWorld(new THREE.Vector3(sign * 0.079, -0.085 - 0.15 * side, 0.19))
    } else if (index === 0) {
      point = rig.head.localToWorld(new THREE.Vector3(sign * 0.135, -0.275, 0.24))
    } else {
      point = rig.knees[side].localToWorld(new THREE.Vector3(sign * 0.065, 0.11, 0.07))
    }
    const pole = rig.torso.localToWorld(new THREE.Vector3(sign * 0.42, -0.23, 0.16))
    reachHumanLimb({ root, hinge, end }, point, {
      weight: 1,
      pole,
      reference: root.quaternion.clone(),
    })
    humanHandRig(end)?.pose('relaxed', 0.8)
  }
  restOnFloor(cast)
}
