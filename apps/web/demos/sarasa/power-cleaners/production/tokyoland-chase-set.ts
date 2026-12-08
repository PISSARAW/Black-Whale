import * as T from 'three'
import { box, group, oval } from '../models/geometry'
import { pitX, pitZ } from './tokyoland-trap-set'

export const streetX = 28
const walls = [0xc98d78, 0x8e9ba8, 0xddb785, 0xa59aa8, 0xbb796b, 0x889c93]
const dark = 0x524c60
const trim = 0xf3d7ac

function pavement(root: T.Group) {
  box(root, 'rue', { size: [6.8, 0.1, 54], at: [0, -0.046, 7], color: 0x7e818c })
  for (const side of [-1, 1]) {
    const x = side * 2.87
    box(root, 'trottoir', { size: [1.32, 0.16, 54], at: [x, 0.056, 7], color: 0xc3aa9a })
    box(root, 'chant de trottoir', {
      size: [0.12, 0.17, 54],
      at: [side * 2.22, 0.051, 7],
      color: trim,
    })
  }
  for (let i = 0; i < 13; i++) {
    box(root, 'marquage de chaussée', {
      size: [0.06, 0.005, 1.0],
      at: [0, 0.011, i * 2.35 - 8],
      color: 0xd0bb92,
      radius: 0.002,
    })
  }
}

function storefront(face: T.Group, color: number) {
  box(face, 'vitrine', { size: [0.05, 1.09, 1.6], at: [0, 0.94, 0.72], color: 0x62697b })
  box(face, 'porte', { size: [0.05, 1.52, 0.81], at: [0, 0.88, -0.77], color: dark })
  box(face, 'linteau de boutique', { size: [0.2, 0.18, 2.91], at: [0.17, 1.85, 0], color: trim })
  for (let stripe = 0; stripe < 11; stripe++) {
    const cloth = box(face, 'auvent rayé', {
      size: [0.54, 0.058, 0.26],
      at: [0.34, 1.74, (stripe - 5) * 0.263],
      color: stripe % 2 ? trim : color,
    })
    cloth.rotation.z = -0.24
  }
  box(face, 'montant de vitrine', { size: [0.07, 1.09, 0.04], at: [0.04, 0.94, 0.72], color: trim })
}

function blockFacade(root: T.Group, { side, index }: { side: number; index: number }) {
  const x = side * 4.93
  const z = index * 3.32 - 13
  const height = 3.12 + ((index * 5 + side + 1) % 7) * 0.41
  const coat = walls[(index + (side + 1) * 2) % walls.length]
  const building = group('façade de rue', root, [x, 0, z])
  box(building, 'maçonnerie', { size: [3.34, height, 3.24], at: [0, height / 2, 0], color: coat })
  box(building, 'corniche', { size: [3.48, 0.14, 3.33], at: [0, height - 0.08, 0], color: trim })
  const facade = group('devanture', building, [-side * 1.7, 0, 0])
  facade.rotation.y = side > 0 ? Math.PI : 0
  storefront(facade, coat)
  for (let row = 0; row < Math.floor(height - 2.04); row++) {
    for (const z of [-0.98, 0, 0.98]) {
      const y = 2.23 + row * 0.91
      box(facade, 'embrasure', { size: [0.095, 0.6, 0.67], at: [0.008, y, z], color: trim })
      box(facade, 'fenêtre', { size: [0.103, 0.5, 0.57], at: [0.034, y, z], color: 0x6a7283 })
      box(facade, 'traverse', { size: [0.108, 0.029, 0.58], at: [0.042, y, z], color: 0xb8a397 })
    }
  }
}

export function buildChaseStreet(scene: T.Scene) {
  const root = group('rue de sortie de Tokyoland', scene, [streetX, 0, 0])
  pavement(root)
  for (const side of [-1, 1])
    for (let index = 0; index < 12; index++) blockFacade(root, { side, index })
  for (let index = 0; index < 12; index++) {
    const height = 2.2 + ((index * 5 + 2) % 9) * 0.63
    const x = (index - 5.5) * 2.32
    const z = -21.4 - (index % 2) * 1.42
    box(root, 'toit au loin', {
      size: [2.28, height, 2.26],
      at: [x, height / 2, z],
      color: index % 2 ? 0x879baa : 0x9ca5a5,
    })
    for (let floor = 0; floor < Math.floor(height - 1); floor++) {
      box(root, 'fenêtres au loin', {
        size: [1.32, 0.19, 0.035],
        at: [x, 1.24 + floor * 0.86, z + 1.14],
        color: 0x778697,
      })
    }
  }
  root.visible = false
  return root
}

export function paintTrail(scene: T.Scene) {
  const root = group('trace laissée par Graffino', scene, [pitX, 0, pitZ])
  for (let index = 0; index < 22; index++) {
    const along = index / 21
    const noise = Math.sin(index * 2.4)
    const drop = oval(root, 'trace de peinture violette', {
      radii: [0.04 + 0.028 * (index % 4), 0.008, 0.048 + 0.059 * (index % 3)],
      at: [Math.sin(along * 2.88) * 1.4 + noise * 0.12, 0.012, 0.92 + along * 4.42],
      color: index % 4 ? 0x745196 : 0xc187e3,
    })
    drop.rotation.y = noise
  }
  root.visible = false
  return root
}
