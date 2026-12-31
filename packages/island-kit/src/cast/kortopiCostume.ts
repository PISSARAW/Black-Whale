import * as THREE from 'three'
import { mangaBodyShape } from '@black-whale/scene-kit/tour/mangaBody'
import { CANON } from '@black-whale/scene-kit/tour/humanProportions'
import type { CostumeRig } from './editionCostumes'

function hairLock(angle: number, index: number) {
  const x = Math.sin(angle)
  const z = Math.cos(angle)
  const gap = z > 0 && x > 0.19 && x < 0.54
  const root = new THREE.Vector3(x * 0.076, 0.238, z * 0.084)
  const side = new THREE.Vector3(x * 0.189, 0.11, z * 0.205)
  const length = gap ? 0.069 : -0.304 + (index % 5) * 0.023
  const end = new THREE.Vector3(x * 0.162 + 0.018, length, z * 0.169)
  return taperedLock([root, side, end], 0.037)
}

function taperedLock(points: THREE.Vector3[], radius: number) {
  const curve = new THREE.CatmullRomCurve3(points)
  const geometry = new THREE.TubeGeometry(curve, 10, radius, 8, false)
  const positions = geometry.attributes.position
  for (let ring = 0; ring <= 10; ring += 1) {
    const t = ring / 10
    const center = curve.getPointAt(t)
    const thickness = Math.sin(t * Math.PI) * 0.8 + (1 - t) * 0.48
    for (let point = 0; point <= 8; point += 1) {
      const i = ring * 9 + point
      positions.setXYZ(
        i,
        THREE.MathUtils.lerp(center.x, positions.getX(i), thickness),
        THREE.MathUtils.lerp(center.y, positions.getY(i), thickness),
        THREE.MathUtils.lerp(center.z, positions.getZ(i), thickness),
      )
    }
  }
  return geometry
}

function addMane(rig: CostumeRig) {
  const { model, paint, profile } = rig
  const head = model.turns.getObjectByName('manga-head:kortopi')
  if (!head) return

  for (const name of ['face-eye-left', 'face-relief', 'face-mouth']) {
    const feature = head.getObjectByName(name)
    if (feature) feature.visible = false
  }
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), paint(profile.hair, 1))
  cap.position.set(0, 0.135, -0.017)
  cap.scale.set(0.188, 0.123, 0.175)
  cap.name = 'kortopi-ova-mane'
  head.add(cap)

  const shades = [profile.hair, 0x8795a0, 0xb9c6cd, 0x9caab5].map((color) => paint(color, 1))
  for (let index = 0; index < 24; index += 1) {
    const angle = (index / 24) * Math.PI * 2
    head.add(new THREE.Mesh(hairLock(angle, index), shades[index % shades.length]))
  }
  const lowerFringe = taperedLock(
    [
      new THREE.Vector3(0.103, 0, 0.187),
      new THREE.Vector3(0.065, -0.105, 0.209),
      new THREE.Vector3(0.033, -0.26, 0.16),
    ],
    0.049,
  )
  head.add(new THREE.Mesh(lowerFringe, shades[3]))
}

function addCoat({ model, paint, profile }: CostumeRig) {
  const { waist, neck } = mangaBodyShape(profile)
  const skirt = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        [0, 0.37],
        [waist * 1.12, 0.37],
        [waist * 1.27, 0.46],
        [waist * 1.16, 0.81],
        [waist * 1.05, 0.98],
        [0, 0.98],
      ].map(([x, y]) => new THREE.Vector2(x, y * neck)),
      24,
    ).scale(1, 1, 0.81),
    paint(profile.jacket, 1),
  )
  skirt.name = 'kortopi-ova-coat'
  model.turns.add(skirt)
}

function addBoots({ model, paint, profile }: CostumeRig) {
  const material = paint(profile.accent, 1)
  for (const side of ['left', 'right']) {
    const knee = model.turns.getObjectByName(`knee-${side}`)
    if (!knee) continue
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.063, 0.046, 0.31, 16), material)
    shaft.position.y = -0.279
    shaft.scale.z = 0.89
    const toe = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), material)
    toe.position.set(0, -CANON.shin + 0.055, 0.083)
    toe.scale.set(0.062, 0.052, 0.13)
    const shoe = knee.children[1]
    if (shoe) shoe.visible = false
    knee.add(shaft, toe)
  }
}

export function addKortopiCostume(rig: CostumeRig, version: number) {
  if (version !== 1) return
  addMane(rig)
  addCoat(rig)
  addBoots(rig)
}
