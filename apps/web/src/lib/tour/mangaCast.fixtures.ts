import { expect } from 'vitest'
import * as THREE from 'three'
import { type HumanLook } from '@black-whale/scene-kit/tour/humanFigure'

export const glow = (color: number, opacity: number) =>
  new THREE.MeshBasicMaterial({ color, opacity, transparent: opacity < 1 })

export function seen(id: string): HumanLook {
  return {
    id,
    kind: 'avatar',
    spaceId: 'room',
    tierId: 'tier-1',
    at: [0, 0],
    y: 0,
    size: 0.42,
    colour: 0xffffff,
    stage: 0,
    hidden: false,
    human: { role: 'witness', identity: id, pose: 'idle', aura: 'none' },
  }
}

export function mesh(root: THREE.Object3D, name: string) {
  const node = root.getObjectByName(name)
  expect(node, name).toBeInstanceOf(THREE.Mesh)
  return node as THREE.Mesh
}
