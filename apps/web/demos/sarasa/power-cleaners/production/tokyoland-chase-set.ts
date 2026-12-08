import * as T from 'three'
import { box, group, oval } from '../models/geometry'
import { pitX, pitZ } from './tokyoland-trap-set'

export const streetX = 28
const walls = [0xc98d78, 0x8e9ba8, 0xddb785, 0xa59aa8, 0xbb796b, 0x889c93]
const dark = 0x524c60
const trim = 0xf3d7ac

function pavement(root: T.Group) {
  box(root, 'rue', [6.8, .10, 54], [0, -.046, 7], 0x7e818c)
  for (const side of [-1, 1]) {
    const x = side * 2.87
    box(root, 'trottoir', [1.32, .16, 54], [x, .056, 7], 0xc3aa9a)
    box(root, 'chant de trottoir', [.12, .17, 54], [side * 2.22, .051, 7], trim)
  }
  for (let i = 0; i < 13; i++) {
    box(root, 'marquage de chaussée', [.06, .005, 1.0], [0, .011, i * 2.35 - 8], 0xd0bb92, .002)
  }
}

function storefront(face: T.Group, color: number) {
  box(face, 'vitrine', [.05, 1.09, 1.60], [0, .94, .72], 0x62697b)
  box(face, 'porte', [.05, 1.52, .81], [0, .88, -.77], dark)
  box(face, 'linteau de boutique', [.20, .18, 2.91], [.17, 1.85, 0], trim)
  for (let stripe = 0; stripe < 11; stripe++) {
    const cloth = box(face, 'auvent rayé', [.54, .058, .26], [.34, 1.74, (stripe - 5) * .263],
      stripe % 2 ? trim : color)
    cloth.rotation.z = -.24
  }
  box(face, 'montant de vitrine', [.07, 1.09, .04], [.04, .94, .72], trim)
}

function blockFacade(root: T.Group, { side, index }: { side: number; index: number }) {
  const x = side * 4.93
  const z = index * 3.32 - 13
  const height = 3.12 + ((index * 5 + side + 1) % 7) * .41
  const coat = walls[(index + (side + 1) * 2) % walls.length]
  const building = group('façade de rue', root, [x, 0, z])
  box(building, 'maçonnerie', [3.34, height, 3.24], [0, height / 2, 0], coat)
  box(building, 'corniche', [3.48, .14, 3.33], [0, height - .08, 0], trim)
  const facade = group('devanture', building, [-side * 1.7, 0, 0])
  facade.rotation.y = side > 0 ? Math.PI : 0
  storefront(facade, coat)
  for (let row = 0; row < Math.floor(height - 2.04); row++) {
    for (const z of [-.98, 0, .98]) {
      const y = 2.23 + row * .91
      box(facade, 'embrasure', [.095, .60, .67], [.008, y, z], trim)
      box(facade, 'fenêtre', [.103, .50, .57], [.034, y, z], 0x6a7283)
      box(facade, 'traverse', [.108, .029, .58], [.042, y, z], 0xb8a397)
    }
  }
}

export function buildChaseStreet(scene: T.Scene) {
  const root = group('rue de sortie de Tokyoland', scene, [streetX, 0, 0])
  pavement(root)
  for (const side of [-1, 1])
    for (let index = 0; index < 12; index++) blockFacade(root, { side, index })
  for (let index = 0; index < 12; index++) {
    const height = 2.2 + ((index * 5 + 2) % 9) * .63
    const x = (index - 5.5) * 2.32
    const z = -21.4 - (index % 2) * 1.42
    box(root, 'toit au loin', [2.28, height, 2.26], [x, height / 2, z], index % 2 ? 0x879baa : 0x9ca5a5)
    for (let floor = 0; floor < Math.floor(height - 1); floor++) {
      box(root, 'fenêtres au loin', [1.32, .19, .035], [x, 1.24 + floor * .86, z + 1.14], 0x778697)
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
    const drop = oval(root, 'trace de peinture violette', [.04 + .028 * (index % 4), .008, .048 + .059 * (index % 3)],
      [Math.sin(along * 2.88) * 1.4 + noise * .12, .012, .92 + along * 4.42], index % 4 ? 0x745196 : 0xc187e3)
    drop.rotation.y = noise
  }
  root.visible = false
  return root
}
