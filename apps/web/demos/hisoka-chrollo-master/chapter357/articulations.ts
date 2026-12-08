import * as T from 'three'
import type { AnimatedHuman } from '$filmTour/tour/humanAnimation'
import { shadeHisokaFabric } from '$filmTour/tour/hisokaFabric'
import { HISOKA_LEFT } from './hisokaBlocking'
import type { Role357 } from './types'

const rounded = new T.SphereGeometry(1, 24, 16)
const woven = shadeHisokaFabric(T, rounded.clone())
const axis = new T.Vector3(1, 0, 0)

function softened(mesh: T.Object3D, end: 'top' | 'bottom') {
  const ink = mesh.children[0] as T.Mesh
  const geometry = ink.geometry.clone()
  geometry.computeBoundingBox()
  const { min, max } = geometry.boundingBox!
  const points = geometry.getAttribute('position')
  const scale = ink.scale.x
  for (let i = 0; i < points.count; i++) {
    const y = points.getY(i)
    const distance = end === 'top' ? max.y - y : y - min.y
    // Keep the outside contour and remove its inflation near the overlapping caps.
    const padding = T.MathUtils.smoothstep(distance, 0.025, 0.107)
    const factor = T.MathUtils.lerp(0.994 / scale, 1, padding)
    points.setXYZ(i, points.getX(i) * factor, y * factor, points.getZ(i) * factor)
  }
  ink.geometry = geometry
}

function jointSurface(part: T.Object3D, fabric: boolean, name: string) {
  const fill = part.children[1] as T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>
  const material = fabric ? fill.material : new T.MeshBasicMaterial({ color: fill.material.color })
  const surface = new T.Mesh(fabric ? woven : rounded, material)
  surface.name = name
  surface.userData.articulationFinish = true
  return surface
}

function hinge(
  joint: T.Object3D,
  upper: T.Object3D | undefined,
  shape: {
    radius: number
    fabric: boolean
  },
) {
  if (upper) softened(upper, 'bottom')
  softened(joint.children[0], 'top')
  const pad = jointSurface(joint.children[0], shape.fabric, `${joint.name}-bridge`)
  joint.add(pad)
  return () => {
    const bend = T.MathUtils.smoothstep(Math.hypot(joint.rotation.x, joint.rotation.z), 0.28, 1.28)
    const radius = shape.radius * T.MathUtils.lerp(0.88, 1, bend)
    pad.scale.set(radius, radius * 0.95, radius * 0.99)
  }
}

function machiLeg(leg: T.Object3D, knee: T.Object3D) {
  const thigh = leg.children[0]
  thigh.children[0].visible = false
  knee.children[0].children[0].visible = false
  // Keep the original visible hem clear of the thigh through the full bend.
  const shorts = leg.children[2]
  shorts.position.y += 0.038
  shorts.scale.x *= 1.19
  shorts.scale.y *= 0.65
  shorts.scale.z *= 1.19
  return hinge(knee, undefined, { radius: 0.053, fabric: false })
}

function shoulder(rig: AnimatedHuman, arm: T.Object3D, fabric: boolean) {
  const cap = arm.children[2]
  cap.children[0].visible = false
  const bridge = jointSurface(cap, fabric, `${arm.name}-bridge`)
  rig.figure.add(bridge)
  const anchor = new T.Vector3(
    arm.position.x * 0.67,
    arm.position.y - rig.torso.position.y - 0.012,
    0,
  )
  const inside = new T.Vector3()
  const outside = new T.Vector3()
  const along = new T.Vector3()
  return () => {
    inside.copy(anchor)
    outside.set(0, -0.024, 0)
    rig.figure.worldToLocal(rig.torso.localToWorld(inside))
    rig.figure.worldToLocal(arm.localToWorld(outside))
    along.subVectors(outside, inside)
    bridge.position.copy(inside).lerp(outside, 0.53)
    bridge.scale.set(along.length() * 0.59 + 0.01, 0.041, 0.043)
    bridge.quaternion.setFromUnitVectors(axis, along.normalize())
  }
}

export function attachArticulations(rig: AnimatedHuman, role: Role357) {
  if (role !== 'machi' && role !== 'shalnark' && role !== 'hisoka') return
  const fabric = role === 'hisoka'
  const moves = rig.arms.flatMap((arm, i) => {
    const elbow = hinge(rig.joints!.elbows[i], role === 'machi' ? undefined : arm.children[0], {
      radius: role === 'machi' ? 0.04 : fabric ? 0.05 : 0.04,
      fabric,
    })
    const update = [elbow, shoulder(rig, arm, fabric)]
    // Hisoka's other knee is part of the animated gum prosthesis.
    if (role === 'machi') update.push(machiLeg(rig.legs[i], rig.knees[i]))
    else if (!fabric || i === HISOKA_LEFT)
      update.push(
        hinge(rig.knees[i], rig.legs[i].children[0], { radius: fabric ? 0.064 : 0.054, fabric }),
      )
    return update
  })
  return () => moves.forEach((update) => update())
}
