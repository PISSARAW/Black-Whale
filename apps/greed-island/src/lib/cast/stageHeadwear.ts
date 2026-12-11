import * as THREE from 'three'
import type { CostumeRig } from './editionCostumes'

function attach(
  head: THREE.Object3D,
  {
    geometry,
    material,
    at,
    scale,
  }: {
    geometry: THREE.BufferGeometry
    material: THREE.Material
    at: readonly [number, number, number]
    scale?: readonly [number, number, number]
  },
) {
  const visual = new THREE.Mesh(geometry, material)
  visual.position.set(...at)
  if (scale) visual.scale.set(...scale)
  head.add(visual)
  return visual
}

export function portHeadwear({ model, paint }: CostumeRig) {
  const head = model.turns.getObjectByName('manga-head:responsable-du-port')
  if (!head) return
  const peak = paint(0x424757, 1)
  attach(head, {
    geometry: new THREE.CylinderGeometry(0.17, 0.18, 0.06, 18),
    material: peak,
    at: [0, 0.16, 0],
    scale: [1, 1, 0.95],
  })
  attach(head, {
    geometry: new THREE.SphereGeometry(1, 12, 8),
    material: peak,
    at: [0, 0.125, 0.15],
    scale: [0.12, 0.015, 0.1],
  })
  const coral = paint(0x896a55, 1)
  for (const sign of [-1, 1]) {
    const stem = [
      new THREE.Vector3(sign * 0.16, 0.115, -0.026),
      new THREE.Vector3(sign * 0.27, 0.195, -0.036),
      new THREE.Vector3(sign * 0.29, 0.302, -0.065),
    ]
    const twig = [
      stem[1],
      new THREE.Vector3(sign * 0.342, 0.226, -0.025),
      new THREE.Vector3(sign * 0.361, 0.275, -0.016),
    ]
    for (const branch of [stem, twig])
      head.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(branch), 9, 0.016, 7, false),
          coral,
        ),
      )
  }
}

export function frogHat({ model, paint, profile }: CostumeRig) {
  const head = model.turns.getObjectByName('manga-head:vendeur-de-cartes-de-sort')
  if (!head) return
  const fabric = paint(profile.jacket, 1)
  attach(head, {
    geometry: new THREE.SphereGeometry(1, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    material: fabric,
    at: [0, 0.081, 0],
    scale: [0.189, 0.161, 0.167],
  })
  for (const sign of [-1, 1]) {
    attach(head, {
      geometry: new THREE.SphereGeometry(0.048, 14, 10),
      material: fabric,
      at: [sign * 0.11, 0.225, 0.064],
    })
    attach(head, {
      geometry: new THREE.SphereGeometry(0.032, 14, 10),
      material: paint(0xdfebec, 1),
      at: [sign * 0.11, 0.228, 0.095],
      scale: [1, 1, 0.26],
    })
    attach(head, {
      geometry: new THREE.CircleGeometry(0.011, 12),
      material: paint(0x354e6e, 1),
      at: [sign * 0.11, 0.228, 0.106],
    })
  }
}

export function hagakushiHelmet({ model, paint }: CostumeRig) {
  const head = model.turns.getObjectByName('manga-head:hagakushi')
  if (!head) return
  const fabric = paint(0x262a34, 1)
  attach(head, {
    geometry: new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
    material: fabric,
    at: [0, 0.065, -0.007],
    scale: [0.181, 0.162, 0.167],
  })
  attach(head, {
    geometry: new THREE.SphereGeometry(1, 16, 10),
    material: fabric,
    at: [0, -0.077, 0.091],
    scale: [0.145, 0.096, 0.092],
  })
  const forehead = paint(0x555e72, 1)
  attach(head, {
    geometry: new THREE.BoxGeometry(0.111, 0.045, 0.02),
    material: forehead,
    at: [0, 0.09, 0.158],
  })
}

export function sabazushiBeret({ model, paint, profile }: CostumeRig, version: number) {
  const head = model.turns.getObjectByName('manga-head:sabazushi')
  if (!head || version !== 2) return
  const beret = attach(head, {
    geometry: new THREE.SphereGeometry(1, 18, 12),
    material: paint(profile.accent, 1),
    at: [0.023, 0.19, 0.006],
    scale: [0.185, 0.06, 0.164],
  })
  beret.rotation.z = -0.22
}
