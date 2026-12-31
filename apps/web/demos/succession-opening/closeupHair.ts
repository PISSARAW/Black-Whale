import * as T from 'three'
import { kurapikaLock } from '@black-whale/scene-kit/tour/kurapikaGeometry'

export function arenaHair(head: T.Object3D) {
  const prior = head.getObjectByName('manga-layered-hair')
  if (prior) prior.visible = false
  const dark = new T.MeshStandardMaterial({ color: 0x6a284d, roughness: 0.75 })
  const scalp = new T.Mesh(new T.SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), dark)
  scalp.scale.set(0.167, 0.157, 0.156)
  scalp.position.set(0, 0.071, 0)
  head.add(scalp)
  for (let i = 0; i < 13; i++) {
    const angle = (2 * Math.PI * i) / 13
    const x = Math.sin(angle)
    const z = Math.cos(angle)
    const rise = 0.035 * Math.sin(i * 5.3) + 0.03 * z
    const geometry = kurapikaLock(T, {
      points: [
        [0.127 * x, 0.137 + 0.035 * z, 0.134 * z],
        [0.15 * x - 0.032, 0.211, 0.099 * z - 0.05],
        [0.163 * x - 0.069, 0.282 + rise * 0.65, 0.065 * z - 0.13],
        [0.14 * x - 0.112, 0.305 + rise, 0.066 * z - 0.221],
      ],
      width: 0.044,
      depth: 0.027,
      segments: 12,
      sides: 8,
    })
    head.add(new T.Mesh(geometry, dark))
  }
}

export function seatChrolloDetails(head: T.Object3D) {
  for (const child of head.children) {
    if (child.name.startsWith('face-eye-')) {
      child.position.x *= 0.84
      child.scale.x *= 0.91
      child.position.z -= 0.0025
    }
    const earring =
      child instanceof T.Mesh &&
      child.geometry.type === 'SphereGeometry' &&
      Math.abs(Math.abs(child.position.x) - 0.19) < 0.014 &&
      Math.abs(child.position.y + 0.055) < 0.012
    if (earring) {
      child.position.x *= 0.84
      child.position.y += 0.008
    }
  }
}
