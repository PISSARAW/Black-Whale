import * as THREE from 'three'
import { mangaBodyShape, mangaChestSurface } from '@black-whale/scene-kit/tour/mangaBody'
import { exposeArms, paintForearms, showShorts, type CostumeRig } from './editionCostumes'

type Point = readonly [x: number, y: number]
type Point3 = readonly [top: number, bottom: number, length: number]

function stitch({ model, paint, profile }: CostumeRig, points: readonly Point[], color: number) {
  const vertices = points.map(
    ([x, y]) => new THREE.Vector3(x, y, mangaChestSurface(profile, x, y) + 0.008),
  )
  const curve = new THREE.CatmullRomCurve3(vertices)
  const geometry = new THREE.TubeGeometry(curve, 16, 0.0055, 6, false)
  model.turns.add(new THREE.Mesh(geometry, paint(color, 1)))
}

function collar(rig: CostumeRig, color: number) {
  const { model, paint, profile } = rig
  const neck = mangaBodyShape(profile).neck
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.115, 0.085, 20), paint(color, 1))
  band.position.y = 1.49 * neck
  band.scale.z = 0.88
  model.turns.add(band)
}

function cuff(rig: CostumeRig, joint: string, { y, radius }: { y: number; radius: number }) {
  const { model, paint, profile } = rig
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 0.033, 14),
    paint(profile.accent, 1),
  )
  band.position.y = y
  model.turns.getObjectByName(joint)?.add(band)
}

export function matchRazorCostume(rig: CostumeRig) {
  paintForearms(rig, rig.profile.skin)
  showShorts(rig, false)
  collar(rig, rig.profile.accent)
  for (const side of ['left', 'right']) cuff(rig, `elbow-${side}`, { y: 0.085, radius: 0.087 })
}

export function matchKilluaCostume(rig: CostumeRig) {
  paintForearms(rig, rig.profile.shirt)
  collar(rig, rig.profile.shirt)
  const stripe = rig.paint(rig.profile.accent, 1)
  for (const [index, side] of ['left', 'right'].entries()) {
    const sign = index * 2 - 1
    stripeAlongLeg(rig.model.turns.getObjectByName(`hip-${side}`), stripe, [
      sign * 0.075,
      sign * 0.055,
      0.42,
    ])
    stripeAlongLeg(rig.model.turns.getObjectByName(`knee-${side}`), stripe, [
      sign * 0.054,
      sign * 0.04,
      0.39,
    ])
  }
}

function stripeAlongLeg(
  joint: THREE.Object3D | undefined,
  material: THREE.Material,
  [top, bottom, length]: Point3,
) {
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.005, Math.hypot(length, top - bottom), 0.015),
    material,
  )
  stripe.position.set((top + bottom) / 2, -length / 2, 0)
  stripe.rotation.z = Math.atan2(bottom - top, length)
  joint?.add(stripe)
}

export function addBellamVest(rig: CostumeRig, version: number) {
  if (version !== 1) return
  exposeArms(rig)
  const { model, paint, profile } = rig
  const { chest, neck } = mangaBodyShape(profile)
  for (const sign of [-1, 1]) {
    const trim = new THREE.PlaneGeometry(1, 1, 1, 14)
    const positions = trim.attributes.position
    for (let index = 0; index < positions.count; index += 1) {
      const progress = positions.getY(index) + 0.5
      const width = index % 2 ? 0.18 + (index % 4 === 1 ? 0.046 : -0.035) : 0
      const x = sign * chest * (0.03 + 0.46 * progress + width) * (1 - 0.25 * progress ** 5)
      const y = (1.162 + 0.279 * progress) * neck
      positions.setXYZ(index, x, y, mangaChestSurface(profile, x, y) + 0.012)
    }
    const cloth = paint(profile.accent, 1).clone()
    cloth.side = THREE.DoubleSide
    model.turns.add(new THREE.Mesh(trim, cloth))
  }
}

export function exposeOvaArms(rig: CostumeRig, version: number) {
  if (version === 1) exposeArms(rig)
}

export function addMontreuxGloves(rig: CostumeRig, version: number) {
  if (version !== 1) return
  exposeArms(rig)
  const { model, paint, profile } = rig
  for (const side of ['left', 'right']) {
    const hand = model.turns.getObjectByName(`hand-${side}`)
    if (!hand?.parent) continue
    const glove = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), paint(profile.accent, 1))
    glove.position.copy(hand.position).add(new THREE.Vector3(0, -0.07, 0.016))
    glove.scale.set(0.081, 0.111, 0.071)
    const cuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.053, 0.059, 0.054, 16),
      paint(0xeee7d9, 1),
    )
    cuff.position.copy(hand.position)
    hand.visible = false
    hand.parent.add(glove, cuff)
  }
}

export function stripeAbenganeCostume(rig: CostumeRig, version: number) {
  const { chest, neck } = mangaBodyShape(rig.profile)
  const stripe = rig.profile.accent
  collar(rig, stripe)
  stitch(
    rig,
    [
      [0, 0.87 * neck],
      [0, 1.14 * neck],
      [0, 1.45 * neck],
    ],
    stripe,
  )
  for (const height of [1.035, 1.172, 1.3]) {
    const y = height * neck
    const width = chest * 0.49
    stitch(
      rig,
      [
        [-width, y],
        [0, y],
        [width, y],
      ],
      stripe,
    )
  }
  if (version === 1) {
    for (const side of ['left', 'right']) cuff(rig, `elbow-${side}`, { y: -0.244, radius: 0.067 })
  }
}

function pocket(rig: CostumeRig, side: number, center: number) {
  const { model, paint, profile } = rig
  const { chest } = mangaBodyShape(profile)
  const x = side * chest * 0.46
  const edge = new THREE.Color(profile.jacket).multiplyScalar(0.76).getHex()
  const z = mangaChestSurface(profile, x, center)
  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.091, 0.102, 0.01), paint(edge, 1))
  panel.position.set(x, center, z)
  panel.rotation.y = side * 0.265
  const flap = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.029, 0.01), paint(profile.jacket, 1))
  flap.position.set(0, 0.036, 0.007)
  panel.add(flap)
  model.turns.add(panel)
}

export function styleFlightSuit(rig: CostumeRig, version: number) {
  if (version !== 1) return
  const { neck } = mangaBodyShape(rig.profile)
  collar(rig, 0x7f443a)
  stitch(
    rig,
    [
      [0, 0.87 * neck],
      [0, 1.17 * neck],
      [0, 1.46 * neck],
    ],
    0x574540,
  )
  for (const side of [-1, 1]) pocket(rig, side, 1.25 * neck)
}
