import { Mesh, MeshLambertMaterial } from 'three'
import { expect, it } from 'vitest'
import { buildCastModel } from '../meteor-city/cast/castModel'
import { founderWardrobe } from './foundingWardrobe'

it.each([
  ['chrollo-lucilfer', 0x171620],
  ['pakunoda', 0x292831],
  ['shalnark', 0xb09c7f],
  ['machi-komacine', 0xc4b49f],
  ['feitan-portor', 0xac9f87],
  ['franklin-bordeau', 0xa69b85],
  ['uvogin', 0x89887a],
  ['nobunaga-hazama', 0xa69b8a],
] as const)('attaches the visible costume to the torso of %s', (identity, colour) => {
  const { model, rig } = buildCastModel({ identity, design: {}, age: 'older' })
  const original = new Set(rig.torso.children)
  founderWardrobe({ ...model, rig }, identity)
  const fabrics = rig.torso.children.flatMap((part) => {
    if (original.has(part) || !part.visible || !(part instanceof Mesh)) return []
    if (!(part.material instanceof MeshLambertMaterial)) return []
    expect(part.geometry.getAttribute('position').count).toBeGreaterThan(0)
    return [part.material.color.getHex()]
  })
  expect(fabrics).toContain(colour)
})
