import * as THREE from 'three'
import { BanquetDetailBuilder } from '../../../src/lib/tour/banquetDetailBuilder'
import { buildCemetery } from './cemetery'
import { burialOfferings, positionTree } from './graveSetting'
import { addTree } from './searchForest'

// Vol. 38, p. 142: a broad rounded stone on a raised footing, with a
// recessed panel above the inscription. The lettering is not legible.
function headstone() {
  const b = new BanquetDetailBuilder(THREE)
  const shape = new THREE.Shape()
  shape.moveTo(-0.355, 0)
  shape.lineTo(-0.355, 0.51)
  shape.quadraticCurveTo(-0.355, 0.625, -0.25, 0.646)
  shape.quadraticCurveTo(0, 0.69, 0.25, 0.646)
  shape.quadraticCurveTo(0.355, 0.625, 0.355, 0.51)
  shape.lineTo(0.355, 0)
  shape.closePath()
  b.add(
    new THREE.ExtrudeGeometry(shape, {
      depth: 0.16,
      bevelSize: 0.015,
      bevelThickness: 0.015,
      bevelSegments: 2,
    }),
    { at: [0, 0.15, -0.08], colour: 0xb1aca1 },
  )
  b.box([1.06, 0.24, 0.49], { at: [0, 0.012, 0], colour: 0x827e73 })
  b.box([0.94, 0.07, 0.42], { at: [0, 0.158, 0], colour: 0xa39e92 })
  b.box([0.43, 0.088, 0.008], { at: [0, 0.612, 0.097], colour: 0x645f55 })
  b.box([0.402, 0.065, 0.007], { at: [0, 0.612, 0.102], colour: 0x9c988e })
  for (const [row, n] of [15, 11, 13].entries()) {
    for (let i = 0; i < n; i++) {
      const h = 0.004 + 0.01 * Math.abs(Math.sin(i * 17 + row))
      b.box([0.019, h, 0.005], {
        at: [(i - (n - 1) / 2) * 0.021, 0.61 - row * 0.082 + 0.004 * Math.sin(i * 12 + row), 0.105],
        rotation: [0, 0, Math.sin(i * 5)],
        colour: 0x494941,
      })
    }
  }
  // The foot of the stone is banked with small flowers in the first panel.
  for (let i = 0; i < 54; i++) {
    const x = 0.46 * Math.sin(i * 2.4)
    const z = 0.153 + 0.054 * Math.cos(i * 4.17)
    const y = 0.203 + 0.022 * Math.sin(i * 3.45)
    b.sphere([0.048, 0.042, 0.053], {
      at: [x, y, z],
      colour: [0x556139, 0x677045, 0x474e2e][i % 3],
    })
    if (i % 3 === 0) continue
    const colour = [0xe3d3a9, 0xd5c8af, 0xb78684, 0xcbac83][i % 4]
    for (let j = 0; j < 5; j++) {
      const angle = j * Math.PI * 0.4
      b.sphere([0.014, 0.012, 0.016], {
        at: [
          x + 0.019 * Math.cos(angle),
          y + 0.033 + 0.012 * Math.sin(angle),
          z + 0.026 + 0.014 * Math.sin(angle),
        ],
        colour,
      })
    }
    b.sphere([0.01, 0.01, 0.01], { at: [x, y + 0.042, z + 0.038], colour: 0xb89453 })
  }
  const stone = b.finish('salassa-headstone')
  stone.position.set(2.56, 0, -0.55)
  return stone
}

// Place the film's trees along the avenue, leaving the central path open.
function avenue() {
  const b = new BanquetDetailBuilder(THREE)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 24; i++) {
      const seed = i * 73 + side * 11
      const end = i < 12
      const x = side * (end ? 2.45 + (i % 6) * 2.12 : 11.2 + 1.6 * Math.cos(i * 3))
      const z = end ? -10.4 - 3.1 * Math.floor(i / 6) : -8.7 + (i - 12) * 1.71
      addTree(
        b,
        { x, z, seed, height: 8.4 + 1.7 * Math.sin(seed), radius: 0.28 + 0.08 * Math.cos(seed) },
        () => -0.09,
      )
    }
  }
  return b.finish('cemetery-wooded-avenue')
}

export function visitCemetery() {
  const cemetery = buildCemetery(true)
  positionTree(cemetery.getObjectByName('cemetery-old-tree')!)
  const { mound, flowers } = burialOfferings()
  // Rest the stems on the ellipsoid, including the outer bouquet on the slope.
  for (const bunch of flowers) {
    const dx = (bunch.position.x - mound.position.x) / mound.scale.x
    const dz = (bunch.position.z - mound.position.z) / mound.scale.z
    bunch.position.y = mound.position.y + mound.scale.y * Math.sqrt(1 - dx * dx - dz * dz) + 0.004
    bunch.rotation.x = Math.PI / 2 - 0.04
  }
  const bank = new BanquetDetailBuilder(THREE)
  bank.sphere([1.28, 0.23, 1.24], { at: [3.87, -0.125, -0.96], colour: 0x686044 })
  cemetery.add(bank.finish('earth-under-roots'))
  cemetery.add(headstone(), mound, ...flowers, avenue())
  return cemetery
}
