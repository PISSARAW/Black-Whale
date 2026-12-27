import * as THREE from 'three'
import { BanquetDetailBuilder as Builder } from '../../../tour/banquetDetailBuilder'
import { hash } from '../../nature/field'

// Fill the gaps between the cropped manga sets. Keep the centre lane clear.
function outskirts(b: Builder) {
  b.box([650, 0.5, 650], { at: [0, -0.36, 0], colour: 0x86725e })
  for (let i = 0; i < 165; i++) {
    const a = 2 * Math.PI * hash(i, 10),
      r = 86 + hash(i, 11) * 96
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r,
      h = 6 + hash(i, 13) * 19
    b.sphere([15 + hash(i, 2) * 16, h, 18], { at: [x, -2, z], colour: i % 2 ? 0x72695f : 0x867865 })
  }
}
function rooftops(b: Builder) {
  for (const s of [-1, 1])
    for (let i = 0; i < 80; i++) {
      const x = s * ((i % 8) * 6 + 13),
        z = Math.floor(i / 8) * 6 - 48
      if (hash(i, s) < 0.2 || (Math.abs(x) < 15 && z >= -12)) continue
      const h = 2 + hash(i, 8 * s) * 5
      b.box([5, h, 5], { at: [x, h / 2 - 0.15, z], colour: i % 3 ? 0x9a8369 : 0x827565 })
      b.box([5.4, 0.25, 5.5], {
        at: [x, h - 0.1, z],
        rotation: [0, 0, (hash(i, 7) - 0.5) * 0.17],
        colour: i % 2 ? 0x594f42 : 0x695e52,
      })
      b.box([0.6, 1.3, 0.64], { at: [x + 1.6, h + 0.33, z + 1], colour: 0x79614b })
      b.box([1.1, 1.97, 0.09], { at: [x, 0.9, z + 2.5], colour: 0x594637 })
      b.box([0.12, 1.06, 0.92], { at: [x - s * 2.5, h - 1.42, z], colour: 0x332e27 })
      b.box([0.55, 0.1, 1.3], { at: [x - s * 2.68, h - 0.8, z], colour: 0x6a4837 })
      for (const side of [-1, 1])
        b.box([0.85, 1, 0.1], { at: [x + side, h - 1.42, z + 2.5], colour: 0x342f29 })
    }
}
function market(b: Builder) {
  for (const side of [-1, 1])
    for (const z of [-10, -2, 6]) {
      const x = side * 3.04
      b.cylinder({ radius: 0.065, height: 5.5 }, { at: [x, 2.75, z], colour: 0x453b31 })
      b.box([0.84, 0.09, 0.09], { at: [x, 5.21, z], colour: 0x433e35 })
      for (const offset of [-0.31, 0.31]) {
        b.cylinder({ radius: 0.065, height: 0.15 }, { at: [x + offset, 5.32, z], colour: 0x88857a })
        if (z === 6) continue
        for (let j = 0; j < 12; j++) {
          const t = (j + 0.5) / 12
          b.box([0.022, 0.022, 0.69], {
            at: [x + offset, 5.39 - 1.8 * t * (1 - t), z + 8 * t],
            rotation: [Math.atan((1.8 * (1 - 2 * t)) / 8), 0, 0],
            colour: 0x302d28,
          })
        }
      }
      b.box([0.08, 0.08, 3.8], { at: [side * 3.23, 2.34, z + 1.48], colour: 0x544537 })
      for (const end of [-0.31, 3.27])
        b.box([1.13, 0.08, 0.08], { at: [side * 3.78, 2.34, z + end], colour: 0x544537 })
      for (let i = 0; i < 5; i++) {
        const colour = [0x9b5038, 0x446161, 0xc0a575][(i + z + 12) % 3]!
        b.box([0.045, 0.57, 0.72], {
          at: [side * 3.25, 2.05, z + i * 0.74],
          rotation: [0, 0, side * 0.1],
          colour,
        })
        b.box([0.048, 0.036, 0.69], { at: [side * 3.228, 1.87, z + i * 0.74], colour: 0xd9bf8e })
      }
    }
}
function salvage(b: Builder) {
  // The cut at the back of the street set used to leave a flat horizon.
  for (let i = 0; i < 85; i++) {
    const x = (hash(i, 1) - 0.5) * 125,
      z = 55 + hash(i, 2) * 30,
      h = 3 + hash(i, 3) * 10
    b.sphere([10, h, 9], { at: [x, -1, z], colour: i % 2 ? 0x756955 : 0x625e50 })
    for (let j = 0; j < 9; j++)
      b.box([1.5, 0.85, 1.3], {
        at: [x + hash(i, j) * 7 - 3.5, h - 1.3, z - 3 + hash(i, 21 + j) * 6],
        rotation: [j, i, j * 0.7],
        colour: [0x786252, 0x514f47, 0x646e69][j % 3]!,
      })
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 42; i++) {
      const x = s * (23 + hash(i, s) * 38),
        z = 19 + hash(i, 8) * 28
      b.sphere([8, 3 + hash(i, 5) * 6, 6], {
        at: [x, -1.2, z],
        colour: i % 2 ? 0x756955 : 0x625e50,
      })
    }
}
function tapes(b: Builder) {
  // Sorting crate with labelled VHS tapes by the abandoned monitors.
  b.box([0.85, 0.58, 0.57], { at: [2.38, 0.29, 25.08], colour: 0x67513a })
  for (let i = 0; i < 4; i++)
    b.box([0.89, 0.09, 0.6], { at: [2.38, 0.1 + i * 0.15, 25.08], colour: 0x987550 })
  for (let i = 0; i < 3; i++) {
    const x = 2.12 + i * 0.24
    b.box([0.2, 0.125, 0.032], { at: [x, 0.646, 24.96], colour: 0x222326 })
    b.box([0.16, 0.036, 0.004], { at: [x, 0.684, 24.943], colour: i === 1 ? 0x6199b0 : 0xc2b692 })
    for (const dx of [-0.054, 0.054])
      b.cylinder(
        { radius: 0.022, height: 0.006 },
        { at: [x + dx, 0.631, 24.942], rotation: [Math.PI / 2, 0, 0], colour: 0xada997 },
      )
  }
}
export function landscape(late: boolean) {
  const b = new Builder(THREE)
  outskirts(b)
  rooftops(b)
  market(b)
  if (late) {
    salvage(b)
    tapes(b)
  }
  return b.finish('meteor-outskirts')
}
