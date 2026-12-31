import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type Point = readonly [number, number, number]

const color = {
  ground: '#8a8c7f',
  stone: '#666c62',
  stoneLight: '#b6b5a4',
  grout: '#92988b',
  plaster: '#e8dfc7',
  plasterShade: '#c4b8a2',
  plinth: '#555b54',
  window: '#52777a',
  reflection: '#97bbb6',
  timber: '#583a31',
  rafter: '#6f4135',
  eave: '#76362c',
  tile: '#a6503d',
  rib: '#c47a58',
  gold: '#dbac46',
  panel: '#b05236',
  door: '#ae3d30',
  green: '#536959',
}

interface Roof {
  at: Point
  length: number
  span: number
  rise: number
  ridge: 'x' | 'z'
  finials?: boolean
}

function curl(kit: Kit, at: Point, roof: Roof) {
  const shape = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.24, 0.015, 0),
    new THREE.Vector3(0.45, 0.17, 0),
    new THREE.Vector3(0.48, 0.42, 0),
    new THREE.Vector3(0.36, 0.5, 0),
  ])
  const curlGeometry = () => new THREE.TubeGeometry(shape, 12, 0.048, 6, false)
  const first = kit.mesh('manor-curl', curlGeometry, { color: color.gold, at })
  const [x, y, z] = at
  const opposite: Point =
    roof.ridge === 'x' ? [x - roof.length + 0.2, y, z] : [x, y, z - roof.length + 0.2]
  const second = kit.mesh('manor-curl', curlGeometry, { color: color.gold, at: opposite })
  const orientation = roof.ridge === 'x' ? 0 : -Math.PI / 2
  first.rotation.y = orientation
  second.rotation.y = orientation + Math.PI
}

function roof(kit: Kit, spec: Roof) {
  const {
    at: [x, y, z],
    length,
    span,
    rise,
    ridge,
    finials,
  } = spec
  const alongX = ridge === 'x'
  const point = (along: number, height: number, cross: number): Point =>
    alongX ? [x + along, y + height, z + cross] : [x + cross, y + height, z + along]
  const plank = (tint: string, size: Point, at: Point) => {
    const [a, b, c] = size
    return kit.box(tint, alongX ? size : [c, b, a], at)
  }
  kit.gable(color.plaster, [span - 0.55, rise - 0.13, length - 0.5], [x, y, z]).rotation.y = alongX
    ? Math.PI / 2
    : 0
  plank(color.eave, [length, 0.16, span + 0.07], [x, y - 0.05, z])
  const incline = Math.atan2(rise, span / 2)
  const slope = Math.hypot(span / 2, rise)
  const ribs = Math.round(length / 0.24)

  for (const sign of [-1, 1]) {
    const tilt = alongX ? sign * incline : -sign * incline
    const cross = (sign * span) / 4
    const face = plank(color.tile, [length, 0.09, slope], point(0, rise / 2, cross))
    face.rotation[alongX ? 'x' : 'z'] = tilt
    for (let rib = 0; rib <= ribs; rib++) {
      const along = (rib / ribs - 0.5) * (length - 0.12)
      const seam = plank(color.rib, [0.024, 0.031, slope], point(along, rise / 2 + 0.065, cross))
      seam.rotation[alongX ? 'x' : 'z'] = tilt
    }
    plank(color.eave, [length + 0.08, 0.105, 0.085], point(0, 0.015, (sign * span) / 2))
  }

  plank(color.eave, [length + 0.09, 0.14, 0.16], point(0, rise + 0.033, 0))
  if (finials) curl(kit, point(length / 2 - 0.1, rise + 0.09, 0), spec)
}

function window({
  kit,
  at,
  size,
  side = 0,
}: {
  kit: Kit
  at: Point
  size: readonly [number, number]
  side?: number
}) {
  const [x, y, z] = at
  const [width, height] = size
  const center = new THREE.Vector3(x, y, z)
  const place = (tint: string, dimensions: Point, offset: Point) => {
    const position = new THREE.Vector3(...offset).applyAxisAngle(new THREE.Vector3(0, 1, 0), side)
    position.add(center)
    kit.box(tint, dimensions, [position.x, position.y, position.z]).rotation.y = side
  }

  place(color.timber, [width, height, 0.1], [0, 0, 0])
  place(color.window, [width - 0.12, height - 0.12, 0.024], [0, 0, 0.06])
  place(
    color.reflection,
    [width * 0.23, height * 0.57, 0.02],
    [-width * 0.19, height * 0.045, 0.079],
  )
  place(color.timber, [0.044, height, 0.035], [0, 0, 0.08])
  place(color.timber, [width, 0.047, 0.035], [0, height * 0.12, 0.08])
  place(color.plasterShade, [width + 0.16, 0.08, 0.16], [0, -height / 2, 0.037])
}

function hall(kit: Kit) {
  kit.box(color.plinth, [19.25, 0.62, 7.1], [0, 0.31, -3.2])
  kit.box(color.plaster, [18.9, 2.78, 6.75], [0, 1.95, -3.2])
  kit.box(color.plasterShade, [19.06, 0.17, 6.94], [0, 0.67, -3.2])
  for (const x of [-4.56, -3.48, -2.4, -1.32, 1.32, 2.4, 3.48, 4.56]) {
    window({ kit, at: [x, 2.24, 0.19], size: [0.68, 0.96] })
  }
  roof(kit, { at: [0, 3.35, -3.2], span: 7.55, length: 19.7, rise: 1.8, ridge: 'x', finials: true })

  for (const sign of [-1, 1]) {
    const x = sign * 6.85
    kit.box(color.plinth, [4.23, 0.69, 6.5], [x, 0.345, -1.55])
    kit.box(color.plaster, [3.95, 3, 6.2], [x, 2.18, -1.55])
    kit.box(color.plasterShade, [4.11, 0.14, 6.36], [x, 0.71, -1.55])
    for (const offset of [-1.17, 0, 1.17]) {
      window({ kit, at: [x + offset, 2.37, 1.58], size: [0.72, 1.19] })
      window({
        kit,
        at: [x + sign * 2.01, 2.22, -0.5 + offset],
        size: [0.68, 1.08],
        side: (sign * Math.PI) / 2,
      })
    }
    window({ kit, at: [x, 4.15, 1.79], size: [0.59, 0.55] })
    roof(kit, { at: [x, 3.69, -1.49], span: 4.7, length: 6.98, rise: 1.5, ridge: 'z' })
  }
}

function tower(kit: Kit) {
  kit.box(color.plaster, [5.5, 2.74, 3.9], [0, 5.02, -3.38])
  kit.box(color.plasterShade, [5.57, 0.15, 3.97], [0, 4.7, -3.38])
  for (const x of [-1.8, -0.6, 0.6, 1.8]) {
    window({ kit, at: [x, 5.63, -1.4], size: [0.72, 1.04] })
  }
  roof(kit, { at: [0, 6.37, -3.38], span: 4.55, length: 6.3, rise: 1.19, ridge: 'x' })

  kit.box(color.plaster, [3.55, 1.48, 2.76], [0, 7.41, -3.46])
  for (const x of [-1.07, 0, 1.07]) {
    window({ kit, at: [x, 7.66, -2.05], size: [0.64, 0.73] })
  }
  roof(kit, {
    at: [0, 8.15, -3.46],
    span: 3.47,
    length: 4.26,
    rise: 1.14,
    ridge: 'x',
    finials: true,
  })
}

function screen(kit: Kit, x: number) {
  const z = 6.07
  kit.box(color.panel, [2.78, 2.29, 0.23], [x, 1.565, z])
  for (let row = 0; row <= 4; row++) {
    const y = 0.44 + row * 0.56
    kit.box(color.timber, [2.78, 0.056, 0.07], [x, y, z + 0.125])
    for (let column = 0; column <= 5; column++) {
      const studX = x - 1.38 + column * 0.552
      kit.ovoid(color.timber, [0.047, 0.046, 0.024], { at: [studX, y, z + 0.166] })
    }
  }
  for (let column = 0; column <= 5; column++) {
    const gridX = x - 1.38 + column * 0.552
    kit.box(color.timber, [0.043, 2.25, 0.063], [gridX, 1.56, z + 0.125])
  }
  kit.box(color.plinth, [2.83, 0.41, 0.3], [x, 0.205, z])
}

function openDoor(kit: Kit) {
  const hinge = new THREE.Vector3(-1.28, 1.57, 6)
  const axis = new THREE.Vector3(0, 1, 0)
  const angle = Math.PI * 0.4
  const panel = (tint: string, size: Point, offset: Point) => {
    const at = new THREE.Vector3(...offset).applyAxisAngle(axis, angle).add(hinge)
    kit.box(tint, size, [at.x, at.y, at.z]).rotation.y = angle
  }
  panel(color.green, [1.32, 2.31, 0.16], [0.66, 0, 0])
  panel(color.door, [1.17, 2.15, 0.18], [0.66, 0, 0])
  panel(color.gold, [0.11, 0.15, 0.2], [1.15, -0.09, 0.02])
}

function threshold(kit: Kit) {
  kit.box(color.stoneLight, [8.52, 0.41, 3.7], [0, 0.205, 4.77])
  kit.box(color.stone, [2.83, 0.24, 0.45], [0, 0.12, 6.82])
  kit.box(color.stoneLight, [2.98, 0.12, 0.41], [0, 0.06, 7.21])
  kit.box(color.timber, [8.42, 0.26, 0.32], [0, 2.79, 6.05])
  for (const x of [-4.15, -1.31, 1.31, 4.15]) {
    kit.box(color.plasterShade, [0.38, 0.39, 0.44], [x, 0.465, 6.06])
    kit.box(color.door, [0.24, 2.15, 0.25], [x, 1.73, 6.06])
  }
  for (const x of [-2.84, 2.84]) screen(kit, x)
  for (const x of [-4.07, 4.07]) {
    kit.box(color.timber, [0.2, 2.29, 2.95], [x, 1.56, 4.55])
    kit.box(color.plinth, [0.26, 0.39, 3.02], [x, 0.2, 4.55])
  }
  for (let i = -10; i <= 10; i++) {
    kit.box(color.rafter, [0.075, 0.09, 3.89], [i * 0.4, 2.83, 4.67])
  }
  roof(kit, { at: [0, 2.96, 4.64], span: 4, length: 9.1, rise: 0.92, ridge: 'x' })
  openDoor(kit)
}

function paving(kit: Kit) {
  const width = 3.52
  const length = 11.2
  const z = 6.33
  kit.box(color.stoneLight, [width, 0.06, length], [0, 0.018, z])
  for (const sign of [-1, 1]) {
    kit.box(color.grout, [0.095, 0.034, length], [(sign * width) / 2, 0.03, z])
    for (let index = -15; index <= 15; index++) {
      const intercept = index * 0.51
      const start = Math.max(-width / 2, -length / 2 - intercept)
      const end = Math.min(width / 2, length / 2 - intercept)
      if (end <= start) continue
      const middle = (start + end) / 2
      const seam = kit.box(
        color.grout,
        [Math.hypot(end - start, end - start), 0.012, 0.022],
        [middle, 0.051, z + sign * (middle + intercept)],
      )
      seam.rotation.y = (-sign * Math.PI) / 4
    }
  }
}

function plantedBorders(kit: Kit) {
  for (const sign of [-1, 1]) {
    const x = sign * 10.85
    kit.box(color.stoneLight, [1.85, 0.21, 12.2], [x, 0.08, 1.4])
    kit.box('#64705a', [1.67, 0.067, 11.97], [x, 0.205, 1.4])
    for (let index = 0; index < 18; index++) {
      const offset = Math.sin(index * 2.4) * 0.42
      kit.ovoid(index % 3 === 0 ? '#85936a' : '#596e4e', [0.48, 0.29, 0.53], {
        at: [x + offset, 0.38, index * 0.64 - 4.1],
        angular: true,
      })
    }
    kit.tree([x, 0.23, -3.32], 2.9)
    kit.tree([x, 0.23, 2.91], 2.23)
  }
}

function sentry(kit: Kit) {
  const x = 2.17
  const z = 6.47
  for (const offset of [-0.105, 0.105]) {
    kit.box(color.timber, [0.146, 0.14, 0.25], [x + offset, 0.49, z + 0.03])
    kit.tube({
      color: '#444e58',
      top: 0.083,
      bottom: 0.062,
      height: 0.47,
      at: [x + offset, 0.75, z],
      sides: 8,
    })
  }
  kit.tube({ color: '#536474', top: 0.22, bottom: 0.19, height: 0.48, at: [x, 1.18, z], sides: 8 })
  kit.tube({
    color: color.timber,
    top: 0.197,
    bottom: 0.195,
    height: 0.063,
    at: [x, 1.01, z],
    sides: 8,
  })
  for (const sign of [-1, 1]) {
    const arm = kit.tube({
      color: '#536474',
      top: 0.074,
      bottom: 0.06,
      height: 0.41,
      at: [x + sign * 0.226, 1.16, z],
      sides: 8,
    })
    arm.rotation.z = sign * 0.19
  }
  kit.ovoid('#c09a79', [0.135, 0.165, 0.119], { at: [x, 1.5, z] })
  kit.tube({
    color: '#3e4849',
    top: 0.118,
    bottom: 0.15,
    height: 0.08,
    at: [x, 1.626, z],
    sides: 10,
  })
}

function basementDiagram(kit: Kit) {
  const x = 6.2
  const z = 11.99
  // The four strokes count levels. The isolated gold marker denotes the room at B4.
  const inset = kit.box('#353c39', [3.95, 1.15, 0.05], [x, -0.705, z])
  inset.name = 'Schéma des niveaux souterrains'
  for (let index = 0; index < 4; index++) {
    const level = kit.box(
      color.grout,
      [1.72, 0.037, 0.035],
      [x - 0.59, -0.354 - 0.228 * index, z + 0.04],
    )
    level.name = `B${index + 1}`
  }
  const b4 = kit.box(color.gold, [0.16, 0.16, 0.05], [x + 0.77, -1.038, z + 0.047])
  b4.rotation.z = Math.PI / 4
  b4.name = 'B4 · pièce secrète rapportée'
}

export function build(): THREE.Group {
  const kit = atlasKit()
  kit.box('#444d46', [24.5, 1.42, 20.95], [0, -0.76, 1.5])
  kit.box(color.ground, [24.5, 0.13, 20.95], [0, -0.065, 1.5])
  kit.box(color.stone, [24.56, 0.15, 21.01], [0, -1.41, 1.5])
  kit.box(color.stoneLight, [24.56, 0.055, 21.01], [0, -0.133, 1.5])
  paving(kit)
  plantedBorders(kit)
  hall(kit)
  tower(kit)
  threshold(kit)
  sentry(kit)
  basementDiagram(kit)
  return kit.root
}
