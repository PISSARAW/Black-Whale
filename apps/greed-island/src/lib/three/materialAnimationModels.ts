import * as THREE from 'three'
import { materialForm } from '../cards/effects/materialForm'
import { makeCardModel } from './cardModels'
import type { Frame, Shot } from './materialAnimations'
import { cardGold } from './cardMesh'
import { cuboid, faceted, iron, ivory, oval } from './materialGeometry'

export function droplets(root: THREE.Object3D, color: number, count = 18) {
  return Array.from({ length: count }, () =>
    faceted(root, { at: [0, 0, 0], size: 0.057, color: color }),
  )
}
export function shower(pieces: THREE.Object3D[], p: number, height: number) {
  for (const [index, piece] of pieces.entries()) {
    const elapsed = (p * 1.8 + index * 0.119) % 1
    const a = index * 2.399963
    const r = 0.1 + (index % 7) * 0.052
    piece.position.set(
      Math.cos(a) * r * elapsed,
      0.09 + height * (1 - elapsed ** 2),
      Math.sin(a) * r * elapsed,
    )
    piece.scale.setScalar(Math.sin(elapsed * Math.PI))
  }
}

export const outputs: Record<string, [number, 'grain' | 'bowl' | 'fish' | 'document']> = {
  gold: [cardGold, 'grain'],
  silver: [iron, 'grain'],
  pearl: [ivory, 'grain'],
  fruit: [0xd09a47, 'bowl'],
  fish: [0x77c8d6, 'fish'],
  water: [0x72cade, 'bowl'],
  food: [0xd6ac60, 'bowl'],
  meals: [0xc6ad76, 'document'],
  photos: [ivory, 'document'],
  letters: [ivory, 'document'],
  fuel: [0x8db58e, 'bowl'],
  earth: [0xa28265, 'grain'],
  blocks: [0xaa7665, 'grain'],
}

export function yieldModel(root: THREE.Object3D, output: [string, number]) {
  const [color, shape] = outputs[output[0]] ?? [cardGold, 'grain']
  const result = new THREE.Group()
  root.add(result)
  if (shape === 'document') {
    cuboid(result, { at: [0, 0.12, 0], size: [0.47, 0.35, 0.03], color: color })
    cuboid(result, { at: [0, 0.12, 0.025], size: [0.34, 0.245, 0.017], color: 0x879a91 })
  } else if (shape === 'fish') {
    oval(result, { at: [0, 0.19, 0], size: [0.26, 0.13, 0.08], color: color })
    faceted(result, { at: [0.24, 0.18, 0], size: 0.12, color: color }).scale.z = 0.38
  } else if (shape === 'bowl') {
    oval(result, { at: [0, 0.09, 0], size: [0.26, 0.12, 0.26], color: ivory })
    oval(result, { at: [0, 0.15, 0], size: [0.235, 0.066, 0.235], color: color })
  } else {
    for (let n = 0; n < Math.min(7, output[1]); n++) {
      const grain = faceted(result, {
        at: [Math.cos(n * 2.4) * n * 0.04, 0.1, Math.sin(n * 2.4) * n * 0.035],
        size: 0.09,
        color: color,
      })
      grain.rotation.z = n * 0.77
    }
  }
  return result
}

export function model(shot: Shot, form = materialForm(shot.id)) {
  const prop = {
    key: -1,
    id: shot.id,
    form,
    name: shot.event.subject || shot.id,
    size: 1,
    point: shot.cue.from.point,
    broken: shot.event.broken,
  }
  const mesh = makeCardModel(prop)
  shot.root.add(mesh)
  return mesh
}

export function turnToCamera(root: THREE.Object3D, { camera }: Frame) {
  root.rotation.y = Math.atan2(
    camera.position.x - root.position.x,
    camera.position.z - root.position.z,
  )
}
