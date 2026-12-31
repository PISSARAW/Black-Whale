import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>

const fountainZ = -0.55
const basinRadius = 3.05
const waterRadius = 2.64
const pavementRadius = basinRadius * 1.7
const stone = ['#68788b', '#708093', '#647487', '#758397']
const paving = ['#78879a', '#818fa0', '#748498', '#8492a2']

type Band = {
  inner: number
  outer: number
  bottom: number
  height: number
  count: number
  joint: number
  offset: number
  colors: readonly string[]
}

function layStoneBand(kit: Kit, band: Band) {
  const { inner, outer, bottom, height, count, joint, offset, colors } = band
  const pitch = (2 * Math.PI) / count
  const halfAngle = (pitch - joint / outer) / 2
  const shape = new THREE.Shape()
  shape.absarc(0, 0, outer, -halfAngle, halfAngle, false)
  shape.lineTo(inner * Math.cos(halfAngle), inner * Math.sin(halfAngle))
  shape.absarc(0, 0, inner, halfAngle, -halfAngle, true)
  shape.closePath()
  const key = `soufrabi-${inner}-${outer}-${height}`

  for (let i = 0; i < count; i++) {
    const block = kit.mesh(
      key,
      () =>
        new THREE.ExtrudeGeometry(shape, {
          depth: height,
          bevelEnabled: false,
          curveSegments: 3,
        }).rotateX(-Math.PI / 2),
      { color: colors[(i * 3 + Math.floor(i / 5)) % colors.length], at: [0, bottom, fountainZ] },
    )
    block.rotation.y = (i + offset) * pitch
  }
}

function buildBasin(kit: Kit) {
  const { tube } = kit
  tube({
    color: '#525f71',
    top: pavementRadius,
    bottom: pavementRadius,
    height: 0.055,
    at: [0, 0.01, fountainZ],
    sides: 96,
  })
  for (const [inner, outer, offset] of [
    [basinRadius, 4.12, 0.5],
    [4.15, pavementRadius, 0],
  ]) {
    layStoneBand(kit, {
      inner,
      outer,
      bottom: 0.035,
      height: 0.035,
      count: 36,
      joint: 0.041,
      offset,
      colors: paving,
    })
  }

  tube({
    color: '#48596b',
    top: 2.965,
    bottom: 2.965,
    height: 0.42,
    at: [0, 0.23, fountainZ],
    sides: 96,
  })
  for (const bottom of [0.07, 0.24]) {
    layStoneBand(kit, {
      inner: 2.76,
      outer: 2.985,
      bottom,
      height: 0.157,
      count: 30,
      joint: 0.026,
      offset: bottom === 0.07 ? 0 : 0.5,
      colors: stone,
    })
  }
  layStoneBand(kit, {
    inner: waterRadius,
    outer: basinRadius,
    bottom: 0.405,
    height: 0.21,
    count: 26,
    joint: 0.019,
    offset: 0.3,
    colors: ['#909eac', '#8a99a9', '#8494a3'],
  })
  tube({
    color: '#315976',
    top: waterRadius + 0.01,
    bottom: waterRadius + 0.01,
    height: 0.026,
    at: [0, 0.48, fountainZ],
    sides: 96,
  })

  const drumRadius = waterRadius / 3
  tube({
    color: '#66798e',
    top: drumRadius,
    bottom: drumRadius,
    height: 0.3,
    at: [0, 0.59, fountainZ],
    sides: 48,
  })
  tube({
    color: '#8a9db0',
    top: drumRadius,
    bottom: drumRadius,
    height: 0.055,
    at: [0, 0.7675, fountainZ],
    sides: 48,
  })
}

const facades = [
  { x: -9.14, width: 3.55, height: 4.6, front: -7.52, color: '#414959', lit: true },
  { x: -5.44, width: 3.81, height: 5.2, front: -7.64, color: '#4c4b60', lit: false },
  { x: -1.65, width: 3.66, height: 5.55, front: -7.69, color: '#3e485f', lit: true },
  { x: 2.15, width: 3.83, height: 4.8, front: -7.54, color: '#485368', lit: true },
  { x: 5.89, width: 3.54, height: 5.35, front: -7.74, color: '#3f4b60', lit: false },
  { x: 9.36, width: 3.28, height: 4.4, front: -7.65, color: '#514d60', lit: true },
]

function buildFacade({ box }: Kit, facade: (typeof facades)[number], index: number) {
  const { x, width, height, front, color, lit } = facade
  const dark = '#273346'
  const trim = '#576577'
  const glow = '#c3935b'
  const floor = 0.1
  box(color, [width, height, 2.95], [x, floor + height / 2, front - 1.475])
  box('#363f53', [width + 0.1, 0.19, 3.06], [x, floor + height, front - 1.475])
  box(trim, [width, 0.13, 0.13], [x, 2.43, front + 0.042])
  box(dark, [width - 0.45, 1.84, 0.11], [x, 1.11, front + 0.021])
  if (lit) {
    const glass = box(glow, [width - 0.64, 1.64, 0.038], [x, 1.13, front + 0.088])
    glass.material.emissive.set('#b36b32')
    glass.material.emissiveIntensity = 0.65
  }
  for (const side of [-1, 0, 1]) {
    const windowX = x + (side * width) / 3.6
    const windowY = 3.53 + (height - 4.4) * 0.34
    box(dark, [0.65, 0.93, 0.09], [windowX, windowY, front + 0.03])
    box(trim, [0.74, 0.072, 0.16], [windowX, windowY - 0.49, front + 0.044])
    if ((index + side + 3) % 4 === 0) {
      box(glow, [0.49, 0.75, 0.042], [windowX, windowY, front + 0.079])
    }
  }
  for (const side of [-1, 1]) {
    box(dark, [0.065, 1.71, 0.065], [x + (side * width) / 6, 1.13, front + 0.102])
  }
  box(trim, [width - 0.39, 0.12, 0.27], [x, 0.18, front + 0.1])
}

function buildWalkway({ box }: Kit) {
  box('#626f80', [22.15, 0.1, 2.13], [0, 0.045, -7.09])
  for (let i = 0; i < 22; i++) {
    const x = i - 10.5
    box(paving[i % paving.length], [0.975, 0.034, 2.03], [x, 0.097, -7.09])
  }
  const amber = '#e6b07e'
  for (const x of [-7.25, 0.25, 7.72]) {
    box('#343e50', [0.27, 0.32, 0.2], [x, 1.42, -7.47])
    const lens = box(amber, [0.18, 0.21, 0.05], [x, 1.41, -7.35])
    lens.material.emissive.set('#d27d38')
    lens.material.emissiveIntensity = 0.9
  }
}

export function buildFountain(): THREE.Group {
  const kit = atlasKit()
  buildBasin(kit)
  kit.root.position.z = -fountainZ
  const root = new THREE.Group()
  root.add(kit.root)
  return root
}

export function build(onTerrain = false): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Place à fontaine de Soufrabi'

  // Le socle cadre la bordure bâtie et le dégagement visibles dans la série de 2011.
  if (!onTerrain) kit.box('#4e5e70', [23, 0.68, 20], [0, -0.34, -0.85])
  buildBasin(kit)
  buildWalkway(kit)
  facades.forEach((facade, index) => buildFacade(kit, facade, index))
  return kit.root
}
