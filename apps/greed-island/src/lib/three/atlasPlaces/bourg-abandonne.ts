import { storeAtlasHouse } from '../atlasHouseRegistry'
import * as THREE from 'three'
import { atlasKit } from '../atlasKit'

const earth = '#bd925f'
const plasterFoot = '#a98156'
const timber = '#554239'
const brace = '#69503c'

type House = {
  side: -1 | 1
  ends: readonly [back: number, front: number]
  face: number
  depth: number
  height: number
  rise: number
  plaster: string
  roof: string
  cutaway?: boolean
}

export function build(onTerrain = false): THREE.Group {
  const { root, mesh, box, gable, ovoid } = atlasKit()
  root.name = 'Bourg abandonné'

  const ground = new THREE.Shape()
    .moveTo(-7.3, -9.9)
    .lineTo(-7.8, -8.6)
    .lineTo(-7.55, 9.75)
    .lineTo(-6.5, 11.5)
    .lineTo(6.5, 11.75)
    .lineTo(7.85, 10.1)
    .lineTo(7.75, -8.85)
    .lineTo(6.55, -10.35)
    .closePath()

  if (!onTerrain)
    mesh(
      'village-base',
      () => new THREE.ExtrudeGeometry(ground, { depth: 0.48, bevelEnabled: false }),
      earth,
      [0, -0.48, 0],
    ).rotation.x = -Math.PI / 2

  const street = new THREE.Shape()
    .moveTo(-2.44, -10.02)
    .lineTo(-2.65, -4.7)
    .lineTo(-2.47, 2.67)
    .lineTo(-2.69, 7.72)
    .lineTo(-3.65, 11.61)
    .lineTo(3.75, 11.66)
    .lineTo(2.46, 7.76)
    .lineTo(2.56, 1.53)
    .lineTo(2.41, -4.5)
    .lineTo(2.58, -10.19)
    .closePath()
  mesh(
    'village-street',
    () => new THREE.ShapeGeometry(street),
    '#c9a371',
    [0, 0.008, 0],
  ).rotation.x = -Math.PI / 2

  function house({
    side,
    ends: [back, front],
    face,
    depth,
    height,
    rise,
    plaster,
    roof,
    cutaway,
  }: House) {
    const length = front - back
    const center = (back + front) / 2
    if (
      onTerrain &&
      storeAtlasHouse(root, {
        at: [face + (side * depth) / 2, center],
        size: [length, height, depth],
        yaw: (-side * Math.PI) / 2,
        wall: plaster,
        roof,
        floors: 1,
        use: 'home',
        name: 'Maison du bourg abandonné',
      })
    )
      return
    const outer = face + side * depth
    const ridge = (outer + face) / 2

    function span(
      material: string,
      from: number,
      to: number,
      low: number,
      high: number,
      thickness: number,
      x = face,
    ) {
      box(material, [thickness, high - low, to - from], [x, (low + high) / 2, (from + to) / 2])
    }

    const openingWidth = cutaway ? 1.15 : 0.84
    const openingStart = back + length * 0.17
    const openingEnd = openingStart + openingWidth
    const windowStart = front - 1.66
    const windowEnd = front - 0.63
    const sill = 1.18
    const doorTop = height * 0.75
    const windowTop = height * 0.79
    const trimX = face - side * 0.115

    // Real gaps in the plaster leave the doors and windows recessed into the frame.
    for (const [from, to] of [
      [back, openingStart],
      [openingEnd, windowStart],
      [windowEnd, front],
    ]) {
      span(plaster, from, to, 0, height, 0.22)
    }
    span(plaster, openingStart, openingEnd, doorTop, height, 0.22)
    span(plaster, windowStart, windowEnd, 0, sill, 0.22)
    span(plaster, windowStart, windowEnd, windowTop, height, 0.22)

    for (const [from, to] of [
      [back, openingStart],
      [openingEnd, front],
    ]) {
      span(plasterFoot, from, to, 0, 0.34, 0.28)
      span(brace, from, to, 0.35, 0.43, 0.28, trimX)
      span(brace, from, to, 0.66, 0.735, 0.155, trimX)
    }
    for (const z of [back + 0.08, openingStart, openingEnd, windowStart, windowEnd, front - 0.08]) {
      const isWindow = z === windowStart || z === windowEnd
      span(timber, z - 0.065, z + 0.065, isWindow ? sill - 0.03 : 0.08, height, 0.27, trimX)
    }
    span(timber, back, front, height - 0.18, height, 0.29, trimX)
    span(
      timber,
      openingStart - 0.07,
      openingEnd + 0.07,
      doorTop - 0.055,
      doorTop + 0.095,
      0.3,
      trimX,
    )
    span(timber, windowStart - 0.14, windowEnd + 0.14, sill - 0.075, sill + 0.055, 0.39, trimX)
    span(
      timber,
      windowStart - 0.07,
      windowEnd + 0.07,
      windowTop - 0.05,
      windowTop + 0.08,
      0.3,
      trimX,
    )
    span(brace, windowStart + 0.49, windowStart + 0.55, sill, windowTop, 0.12, face)
    span('#978064', openingStart - 0.08, openingEnd + 0.08, 0, 0.1, 0.44, trimX)

    const braceRun = windowStart - openingEnd - 0.13
    const braceRise = height - 0.94
    const diagonal = box(
      brace,
      [0.19, Math.hypot(braceRun, braceRise), 0.14],
      [trimX, 0.77 + braceRise / 2, (windowStart + openingEnd) / 2],
    )
    diagonal.rotation.x = side * Math.atan2(braceRun, braceRise)

    box('#5e4d3e', [depth, 0.08, length], [ridge, 0.041, center])
    box('#8a7057', [0.19, height, length], [outer, height / 2, center])
    box(plaster, [depth, height, 0.18], [ridge, height / 2, back + 0.09])
    gable(plaster, [depth, rise, 0.18], [ridge, height, back + 0.09])

    const roofFront = cutaway ? front - 1.95 : front + 0.19
    const roofBack = back - 0.19
    const roofLength = roofFront - roofBack
    const roofCenter = (roofFront + roofBack) / 2
    const halfSpan = depth / 2 + 0.25
    const pitch = Math.atan2(rise, depth / 2)
    const roofWidth = halfSpan / Math.cos(pitch)
    for (const slope of [-1, 1]) {
      const panel = box(
        roof,
        [roofWidth, 0.12, roofLength],
        [
          ridge + (slope * halfSpan) / 2,
          height + rise - (halfSpan * Math.tan(pitch)) / 2,
          roofCenter,
        ],
      )
      panel.rotation.z = -slope * pitch
      for (let rib = 0.16; rib < roofLength; rib += 0.54) {
        const seam = box(
          '#735342',
          [roofWidth, 0.055, 0.046],
          [panel.position.x, panel.position.y + 0.06, roofBack + rib],
        )
        seam.rotation.z = panel.rotation.z
      }
      const fascia = box(
        timber,
        [roofWidth + 0.045, 0.18, 0.13],
        [panel.position.x, panel.position.y - 0.026, roofFront],
      )
      fascia.rotation.z = panel.rotation.z
    }
    box(brace, [0.15, 0.14, roofLength + 0.1], [ridge, height + rise + 0.078, roofCenter])

    if (cutaway) {
      // The open end exposes the room and the near post supporting the small overhang.
      span(timber, front - 0.1, front + 0.06, 0.05, height, 0.22, outer)
      box(timber, [depth, 0.17, 0.19], [ridge, height - 0.08, front - 0.04])
      for (let board = 0; board < 4; board++) {
        const y = 0.24 + board * 0.24
        span(brace, back + 0.15, front - 0.1, y - 0.09, y + 0.09, 0.074, outer - side * 0.1)
      }

      const tableX = outer - side * 0.95
      const tableZ = front - 1.21
      box('#96704d', [0.92, 0.13, 1.3], [tableX, 0.89, tableZ])
      for (const dx of [-0.32, 0.32]) {
        for (const dz of [-0.49, 0.49]) {
          box(timber, [0.11, 0.79, 0.11], [tableX + dx, 0.44, tableZ + dz])
        }
      }

      const frame = new THREE.Group()
      root.add(frame)
      frame.position.set(outer - side * 0.225, 1.55, front - 1.31)
      frame.rotation.x = 0.17
      for (const [dy, dz, h, w] of [
        [-0.31, 0, 0.07, 0.52],
        [0.31, 0, 0.07, 0.52],
        [0, -0.23, 0.55, 0.06],
        [0, 0.23, 0.55, 0.06],
      ]) {
        const bar = box('#ad835c', [0.05, h, w], [0, dy, dz])
        frame.add(bar)
      }

      const postX = face - side * 0.68
      const postZ = front - 0.28
      box(timber, [0.2, height - 0.42, 0.2], [postX, (height - 0.42) / 2, postZ])
      const canopy = box(
        '#80604b',
        [0.94, 0.135, 1.56],
        [face - side * 0.39, height - 0.34, front - 0.77],
      )
      canopy.rotation.z = side * 0.16
    } else {
      box(plaster, [depth, height, 0.18], [ridge, height / 2, front - 0.09])
      gable(plaster, [depth, rise, 0.18], [ridge, height, front - 0.09])
      for (const x of [face + side * 0.1, outer - side * 0.1]) {
        box(timber, [0.16, height, 0.15], [x, height / 2, front + 0.035])
      }
      box(timber, [depth, 0.15, 0.16], [ridge, height - 0.07, front + 0.035])
      box(brace, [0.13, rise, 0.17], [ridge, height + rise / 2, front + 0.015])
      box(plasterFoot, [depth, 0.35, 0.16], [ridge, 0.175, front + 0.013])
    }
  }

  // The number of buildings, the section through the room, and the street ends are inferred.
  const houses: House[] = [
    {
      side: -1,
      ends: [2.28, 6.72],
      face: -2.72,
      depth: 3.74,
      height: 3.16,
      rise: 1.25,
      plaster: '#c4a17a',
      roof: '#936a50',
    },
    {
      side: -1,
      ends: [-2.32, 2.25],
      face: -2.82,
      depth: 4.28,
      height: 3.45,
      rise: 0.91,
      plaster: '#b28a62',
      roof: '#855f4d',
    },
    {
      side: -1,
      ends: [-7.58, -2.34],
      face: -2.91,
      depth: 3.83,
      height: 2.92,
      rise: 0.97,
      plaster: '#c2a581',
      roof: '#97705a',
    },
    {
      side: 1,
      ends: [0.93, 5.7],
      face: 2.71,
      depth: 3.77,
      height: 2.88,
      rise: 0.68,
      plaster: '#bc946c',
      roof: '#976c52',
      cutaway: true,
    },
    {
      side: 1,
      ends: [-3.34, 0.9],
      face: 2.69,
      depth: 4.09,
      height: 3.02,
      rise: 0.96,
      plaster: '#c5a37b',
      roof: '#8b6550',
    },
    {
      side: 1,
      ends: [-7.64, -3.37],
      face: 2.77,
      depth: 3.39,
      height: 2.69,
      rise: 0.64,
      plaster: '#b39169',
      roof: '#9e7b5d',
    },
  ]
  houses.forEach(house)

  for (let index = 0; index < 32; index++) {
    const side = index % 2 ? -1 : 1
    const x = side * (2.43 + (index % 5) * 0.07)
    const z = 7.18 - index * 0.48
    const stone = ovoid(
      index % 3 ? '#aa845e' : '#927459',
      [0.095 + (index % 4) * 0.052, 0.028 + (index % 4) * 0.014, 0.13],
      [x, 0.021, z],
      true,
    )
    stone.rotation.y = index * 2.4
  }
  for (const [x, z, width, length] of [
    [-0.7, 7.45, 0.66, 0.89],
    [1.73, 4.4, 0.43, 1.11],
    [-1.4, 0.8, 0.5, 0.85],
    [0.64, -4.34, 0.59, 1.37],
    [-1.16, -9.56, 0.49, 1.28],
  ]) {
    ovoid('#c6a06e', [width, 0.008, length], [x, 0.008, z], true)
  }
  for (const [x, z, width] of [
    [-4.7, -9.3, 0.72],
    [4.6, -8.32, 0.58],
    [5.43, -9.5, 0.83],
  ]) {
    ovoid('#ac9368', [width, 0.065, 0.23], [x, 0.021, z], true)
  }
  return root
}
