import * as T from 'three'
import type { AnimatedHuman } from '$film/tour/humanAnimation'
import { reachHumanLimb } from '$film/tour/humanLimbReach'
import { stage, box, type Build } from './tourArchitecture'
import type { Point } from '../../src/lib/scenery/arena/types'

export function hand(rig: AnimatedHuman, index: number) {
  return rig.arms[index].getObjectByName(index === 0 ? 'hand-left' : 'hand-right')!
}

export function wrist(rig: AnimatedHuman, index: number, target: Point) {
  const end = hand(rig, index),
    hinge = end.parent!,
    root = rig.arms[index]
  root.rotation.set(0, 0, index === 0 ? 0.08 : -0.08)
  hinge.rotation.set(-0.32, 0, 0)
  const destination = rig.figure.localToWorld(new T.Vector3(...target))
  const pole = rig.figure.localToWorld(new T.Vector3(index === 0 ? -0.41 : 0.41, 0.8, 0.19))
  reachHumanLimb({ root, hinge, end }, destination, { pole })
}

export function bothHands(rig: AnimatedHuman, left: Point, right: Point) {
  wrist(rig, 0, left)
  wrist(rig, 1, right)
}

function feet(rig: AnimatedHuman) {
  return rig.knees.map((knee, i) => knee.getObjectByName(i === 0 ? 'foot-left' : 'foot-right')!)
}

export function knees(
  rig: AnimatedHuman,
  angles: readonly [number, number][],
  { spread = 0.05, ground = 0.003 }: { spread?: number; ground?: number },
) {
  rig.legs.forEach((limb, i) => {
    limb.rotation.set(angles[i][0], 0, (i === 0 ? -1 : 1) * spread)
    rig.knees[i].rotation.set(angles[i][1], 0, 0)
  })
  rig.figure.updateWorldMatrix(true, true)
  const floor = Math.min(...feet(rig).map((sole) => new T.Box3().setFromObject(sole, true).min.y))
  rig.figure.parent!.position.y += ground - floor
  rig.figure.updateWorldMatrix(true, true)
}

export function upperBody(rig: AnimatedHuman) {
  const hinge = rig.legs[0].position.clone().lerp(rig.legs[1].position, 0.5)
  const joints = [rig.torso, rig.head, ...rig.arms].map((node) => ({
    node,
    from: node.position.clone(),
  }))
  const garments = rig.figure.children
    .filter((node) => node instanceof T.Mesh && node.position.y > rig.torso.position.y - 0.1)
    .map((node) => ({ node, from: node.position.clone(), orientation: node.quaternion.clone() }))
  return (pitch: number, roll = 0) => {
    const lean = new T.Euler(pitch, 0, roll)
    for (const { node, from } of joints) {
      node.position.copy(from).sub(hinge).applyEuler(lean).add(hinge)
    }
    const turn = new T.Quaternion().setFromEuler(lean)
    for (const { node, from, orientation } of garments) {
      node.position.copy(from).sub(hinge).applyQuaternion(turn).add(hinge)
      node.quaternion.copy(turn).multiply(orientation)
    }
    rig.torso.rotation.set(pitch, 0, roll)
  }
}

export function contactShadow(set: Build, rig: AnimatedHuman, rug = false) {
  rig.figure.updateWorldMatrix(true, true)
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')!
  const falloff = ctx.createRadialGradient(32, 32, 1, 32, 32, 31)
  falloff.addColorStop(0, 'rgba(24,18,24,.29)')
  falloff.addColorStop(0.55, 'rgba(24,18,24,.13)')
  falloff.addColorStop(1, 'rgba(24,18,24,0)')
  ctx.fillStyle = falloff
  ctx.fillRect(0, 0, 64, 64)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  const material = new T.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  })
  const patches = [...feet(rig), ...(rug ? [rig.legs[0], rig.knees[0]] : [])]
  for (const [i, point] of patches.entries()) {
    const at = point.getWorldPosition(new T.Vector3())
    const patch = new T.Mesh(
      new T.PlaneGeometry(i < 2 ? 0.37 : 0.56, i < 2 ? 0.44 : 0.59),
      material,
    )
    patch.position.set(at.x, rug ? 0.021 : 0.002, at.z)
    patch.rotation.x = -Math.PI / 2
    set.root.add(patch)
  }
}

export function seated(
  set: Build,
  rig: AnimatedHuman,
  style: { seat: number; legs: number; size: number; back?: true },
) {
  knees(
    rig,
    [
      [-1.48, 1.48],
      [-1.48, 1.48],
    ],
    { spread: 0.045 },
  )
  const root = rig.figure.parent!
  const hip = rig.legs[0].getWorldPosition(new T.Vector3())
  const height = Math.max(0.28, hip.y - rig.figure.scale.y * 0.061)
  const stool = stage()
  stool.root.position.set(root.position.x, 0, root.position.z)
  stool.root.rotation.y = root.rotation.y
  const width = style.size
  const seatDepth = style.back ? 0.51 : 0.43
  box(stool, [width, 0.044, seatDepth], { at: [0, height - 0.022, -0.078], color: style.seat })
  box(stool, [width - 0.042, 0.062, seatDepth - 0.05], {
    at: [0, height - 0.075, -0.081],
    color: style.legs,
  })
  for (const x of [-0.393 * width, 0.393 * width]) {
    for (const z of [-seatDepth * 0.46 - 0.062, seatDepth * 0.4 - 0.062]) {
      const tall = style.back && z < 0
      const end = tall ? height + 0.4 : height - 0.05
      const post = box(stool, [0.055, end, 0.055], { at: [x, end * 0.5, z], color: style.legs })
      post.rotation.x = tall ? -0.035 : 0
    }
    box(stool, [0.043, 0.043, seatDepth - 0.082], {
      at: [x, height * 0.4, -0.079],
      color: style.legs,
    })
  }
  box(stool, [width * 0.81, 0.046, 0.048], {
    at: [0, height * 0.4, -seatDepth * 0.395 - 0.067],
    color: style.legs,
  })
  if (style.back)
    box(stool, [width * 0.9, 0.259, 0.065], {
      at: [0, height + 0.275, -seatDepth * 0.46 - 0.077],
      color: style.seat,
    })
  set.root.add(stool.root)
}

export function onFloor(set: Build, rig: AnimatedHuman, style: 'alluka' | 'killua') {
  if (style === 'alluka') {
    knees(
      rig,
      [
        [-1.43, 0.17],
        [-1.49, 0.24],
      ],
      { spread: 0.081, ground: 0.027 },
    )
    for (const [name, y, z] of [
      ['alluka-skirt', 0.7, 0.167],
      ['alluka-hem', 0.61, 0.337],
    ] as const) {
      const cloth = rig.figure.getObjectByName(name)!
      cloth.position.set(0, y, z)
      cloth.rotation.x = -1.07
      cloth.scale.x = 1.15
    }
    const root = rig.figure.parent!
    const heel = rig.legs[0]
      .getWorldPosition(new T.Vector3())
      .lerp(rig.legs[1].getWorldPosition(new T.Vector3()), 0.5)
    const height = Math.max(0.033, heel.y - 0.043)
    const pillow = new T.Mesh(
      new T.SphereGeometry(1, 24, 16),
      new T.MeshBasicMaterial({ color: 0x907b83 }),
    )
    pillow.position.set(heel.x, height * 0.5 + 0.012, heel.z)
    pillow.scale.set(0.24, height * 0.51, 0.17)
    pillow.rotation.y = root.rotation.y
    set.root.add(pillow)
  } else {
    const rug = 0.026
    knees(
      rig,
      [
        [-0.61, 2.27],
        [-1.54, 1.54],
      ],
      { spread: 0.075, ground: rug },
    )
    // Keep the forward sole and the resting knee supported by the same surface.
    const rearKnee = rig.knees[0].getObjectByName('witness-knee-cap')!
    const forward = feet(rig)[1]
    const root = rig.figure.parent!
    root.position.y += rug - new T.Box3().setFromObject(forward, true).min.y
    let up = -0.88,
      down = -0.25
    for (let i = 0; i < 9; i++) {
      const pitch = (up + down) * 0.5
      rig.legs[0].rotation.x = pitch
      rig.figure.updateWorldMatrix(true, true)
      const clearance = new T.Box3().setFromObject(rearKnee, true).min.y
      if (clearance > rug) up = pitch
      else down = pitch
    }
    rig.legs[0].rotation.x = (up + down) * 0.5
  }
}
