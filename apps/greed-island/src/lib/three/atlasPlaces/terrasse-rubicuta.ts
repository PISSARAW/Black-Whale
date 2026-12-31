import { storeAtlasHouse } from '@black-whale/island-kit/three/atlasHouseRegistry'
import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type Point = THREE.Vector2
type Bounds = readonly [west: number, east: number, back: number, front: number]

const terrace: Bounds = [-6.25, 6.25, -2.48, 2.13]
const treePit: Bounds = [-4.54, -3.39, 0.65, 1.8]
const stone = ['#979999', '#ada69a', '#b4aa96', '#99998d', '#a8a8a1', '#b8af9e']
const timber = '#573a2e'
const xAxis = new THREE.Vector2(1, 0)
const zAxis = new THREE.Vector2(0, 1)

function clip(points: Point[], normal: Point, limit: number) {
  const clipped: Point[] = []
  for (let index = 0; index < points.length; index++) {
    const start = points[index]
    const end = points[(index + 1) % points.length]
    const from = start.dot(normal) - limit
    const to = end.dot(normal) - limit
    if (from <= 0) clipped.push(start)
    if ((from < 0 && to > 0) || (from > 0 && to < 0)) {
      clipped.push(start.clone().lerp(end, from / (from - to)))
    }
  }
  return clipped
}

function pavingPieces(cell: Point[]) {
  const [west, east, back, front] = treePit
  const minusX = xAxis.clone().negate()
  const minusZ = zAxis.clone().negate()
  const insideSides = clip(clip(cell, minusX, -west), xAxis, east)
  const inPit = clip(clip(insideSides, minusZ, -back), zAxis, front)
  if (inPit.length < 3) return [cell]
  return [
    clip(cell, xAxis, west),
    clip(cell, minusX, -east),
    clip(insideSides, zAxis, back),
    clip(insideSides, minusZ, -front),
  ]
}

function buildPavement({ mesh }: Kit) {
  const [west, east, back, front] = terrace
  const boundary = [
    new THREE.Vector2(west, back),
    new THREE.Vector2(east, back),
    new THREE.Vector2(east, front),
    new THREE.Vector2(west, front),
  ]
  const sites: Point[] = []
  for (let row = 0; row < 9; row++) {
    for (let column = 0; column < 20; column++) {
      const index = row * 20 + column
      sites.push(
        new THREE.Vector2(
          west + 0.2 + column * 0.63 + (row % 2) * 0.23 + Math.sin(index * 9.17) * 0.16,
          back + 0.24 + row * 0.51 + Math.cos(index * 13.41) * 0.15,
        ),
      )
    }
  }
  const batches = stone.map((): THREE.Shape[] => [])
  sites.forEach((site, index) => {
    let cell = boundary
    for (const neighbor of sites) {
      const normal = neighbor.clone().sub(site)
      if (normal.lengthSq() < 0.0001 || normal.lengthSq() > 2.9) continue
      cell = clip(cell, normal, normal.dot(site) + normal.lengthSq() / 2)
    }
    for (const piece of pavingPieces(cell)) {
      if (piece.length < 3) continue
      const center = piece.reduce((sum, point) => sum.add(point), new THREE.Vector2())
      center.divideScalar(piece.length)
      const outline = piece.map((point) => point.clone().lerp(center, 0.065))
      const face = outline.map((point) => new THREE.Vector2(point.x, -point.y))
      batches[(index * 19 + Math.floor(index / 7)) % stone.length].push(new THREE.Shape(face))
    }
  })
  batches.forEach((shapes, index) => {
    const tile = mesh(`rubicuta-paving-${index}`, () => new THREE.ShapeGeometry(shapes), {
      color: stone[index],
      at: [0, 0.012, 0],
    })
    tile.rotation.x = -Math.PI / 2
  })
}

function addWindow({ box }: Kit, [x, y, z]: [number, number, number], width = 0.65) {
  const height = 0.88
  box(timber, [width + 0.16, height + 0.15, 0.07], [x, y, z])
  box('#6e8889', [width, height, 0.04], [x, y, z + 0.038])
  box('#ddcfaa', [0.038, height, 0.028], [x, y, z + 0.067])
  for (const offset of [-0.23, 0, 0.23]) {
    box('#ddcfaa', [width, 0.036, 0.028], [x, y + offset, z + 0.067])
  }
  box('#bcab8c', [width + 0.18, 0.065, 0.16], [x, y - 0.52, z + 0.04])
}

type House = {
  x: number
  width: number
  height: number
  rise: number
  plaster: string
  tile: string
}

function addRoof({ box, gable }: Kit, house: House, [front, depth]: [number, number]) {
  const { x, width, height, rise, plaster, tile } = house
  const halfWidth = width / 2
  const center = front - depth / 2
  const pitch = Math.atan2(rise, halfWidth)
  const slopeLength = Math.hypot(halfWidth, rise)
  gable(plaster, [width, rise, depth], [x, height, center])
  box(timber, [0.1, rise - 0.12, 0.09], [x, height + (rise - 0.12) / 2, front + 0.02])
  for (const side of [-1, 1]) {
    box(
      tile,
      [slopeLength + 0.18, 0.13, depth + 0.33],
      [x + (side * halfWidth) / 2, height + rise / 2 + 0.04, center],
    ).rotation.z = -side * pitch
    box(
      timber,
      [slopeLength + 0.12, 0.1, 0.065],
      [x + (side * halfWidth) / 2, height + rise / 2 + 0.04, front + 0.18],
    ).rotation.z = -side * pitch
    for (let course = 1; course <= 6; course++) {
      const fraction = course / 7
      box(
        '#8b4937',
        [0.045, 0.045, depth + 0.31],
        [x + side * halfWidth * fraction, height + rise * (1 - fraction) + 0.126, center],
      )
    }
  }
  box(tile, [0.15, 0.12, depth + 0.35], [x, height + rise + 0.065, center])
}

function addHouse(kit: Kit, house: House) {
  const { box } = kit
  const { x, width, height, plaster } = house
  const front = -2.51
  const depth = 1.96
  const floor = 2.22
  box(plaster, [width, height, depth], [x, height / 2, front - depth / 2])
  box('#b7a488', [width, 0.21, 0.22], [x, 0.1, front + 0.015])
  for (const y of [floor, height - 0.07]) {
    box(timber, [width + 0.01, 0.15, 0.11], [x, y, front + 0.026])
  }
  for (const side of [-1, 1]) {
    box(
      timber,
      [0.13, height - 0.15, 0.12],
      [x + side * (width / 2 - 0.075), height / 2 + 0.05, front + 0.03],
    )
    addWindow(kit, [x + side * width * 0.22, (height + floor) / 2 - 0.03, front + 0.04])
    box(
      timber,
      [0.085, 0.56, 0.09],
      [x + side * (width / 2 - 0.23), floor + 0.28, front + 0.037],
    ).rotation.z = side * 0.55
  }
  const door = x - width * 0.22
  box(timber, [0.91, 1.97, 0.1], [door, 1.05, front + 0.047])
  box('#88624a', [0.72, 1.83, 0.046], [door, 0.98, front + 0.107])
  box('#baa98c', [1.01, 0.095, 0.31], [door, 0.049, front + 0.15])
  addWindow(kit, [x + width * 0.22, 1.29, front + 0.04], 0.72)
  addRoof(kit, house, [front, depth])
}

function addParapet({ box }: Kit) {
  const z = 2.31
  const blocks = ['#c5b99f', '#d2c7af', '#bdb29b', '#d6cbb2']
  box('#a49982', [12.49, 0.56, 0.44], [0, 0.28, z])
  for (let course = 0; course < 2; course++) {
    for (let block = 0; block < 16; block++) {
      const left = Math.max(-6.25, -6.25 + block * 0.82 - course * 0.39)
      const right = Math.min(6.25, -6.25 + (block + 1) * 0.82 - course * 0.39)
      const width = right - left
      box(
        blocks[(block * 7 + course) % blocks.length],
        [width - 0.014, 0.265, 0.49],
        [(left + right) / 2, 0.133 + course * 0.28, z],
      )
    }
  }
  box('#ddd2b9', [12.57, 0.15, 0.64], [0, 0.61, z])
  for (let cap = 0; cap < 12; cap++) {
    box('#e0d5bd', [1.037, 0.038, 0.62], [-5.76 + cap * 1.048, 0.696, z])
  }
}

function addTree({ tube, ovoid }: Kit, [x, z]: [number, number], scale: number) {
  const bark = '#71513a'
  const leaves = ['#476745', '#557c4c', '#668853', '#72945a']
  tube({
    color: bark,
    top: 0.105 * scale,
    bottom: 0.22 * scale,
    height: 2.7 * scale,
    at: [x, 1.35 * scale, z],
    sides: 8,
  })
  for (const side of [-1, 1]) {
    tube({
      color: bark,
      top: 0.052 * scale,
      bottom: 0.1 * scale,
      height: 1.15 * scale,
      at: [x + side * 0.29 * scale, 2.38 * scale, z - 0.08 * scale],
      sides: 7,
    }).rotation.z = -side * 0.48
  }
  for (let lobe = 0; lobe < 8; lobe++) {
    const angle = lobe * 2.39996
    const reach = 0.62 + (lobe % 3) * 0.1
    ovoid(leaves[lobe % leaves.length], [0.91 * scale, 0.77 * scale, 0.82 * scale], {
      at: [
        x + Math.cos(angle) * scale * reach,
        (2.91 + Math.sin(angle * 2) * 0.31) * scale,
        z + Math.sin(angle) * scale * reach,
      ],
      angular: true,
    }).rotation.y = angle
  }
}

export function build(onTerrain = false, openHouses = false): THREE.Group {
  const kit = atlasKit()
  const { root, box, ovoid } = kit
  root.name = 'Terrasse de Rubicuta'

  if (!onTerrain) box('#8a7b65', [12.5, 0.31, 8.29], [0, -0.215, -0.355])
  box('#625b52', [12.5, 0.07, 6.98], [0, -0.035, -1.03])
  box('#687452', [12.5, 0.075, 1.36], [0, -0.08, 3.12])
  buildPavement(kit)
  box('#79634b', [1.15, 0.035, 1.15], [-3.965, -0.008, 1.225])

  const houses: House[] = [
    { x: -4.62, width: 3.06, height: 3.91, rise: 1.59, plaster: '#e5d6b7', tile: '#a55940' },
    { x: -1.5, width: 3.1, height: 4.08, rise: 1.82, plaster: '#eadbbc', tile: '#a34d3c' },
    { x: 1.57, width: 2.98, height: 3.74, rise: 1.51, plaster: '#dfcfad', tile: '#9b593d' },
    { x: 4.62, width: 3.05, height: 3.96, rise: 1.7, plaster: '#e9dbbd', tile: '#a26445' },
  ]
  for (const house of houses) {
    if (openHouses)
      storeAtlasHouse(root, {
        at: [house.x, -3.49],
        size: [house.width, house.height, 1.96],
        wall: house.plaster,
        roof: house.tile,
        floors: 2,
        use: 'home',
        name: 'Maison de la terrasse',
      })
    const start = root.children.length
    addHouse(kit, house)
    if (openHouses) {
      // Retain these meshes only when measuring the original diorama.
      for (const part of root.children.slice(start)) part.userData.closedShell = true
    }
  }
  addParapet(kit)

  addTree(kit, [-3.965, 1.225], 1.11)
  addTree(kit, [-4.79, 3.17], 0.67)
  addTree(kit, [-2.7, 3.02], 0.73)
  addTree(kit, [-1.22, 3.2], 0.55)
  for (let shrub = 0; shrub < 12; shrub++) {
    const x = -5.78 + shrub * 1.04
    const height = 0.36 + Math.sin(shrub * 3.7) * 0.09
    ovoid(shrub % 2 ? '#59754b' : '#496747', [0.67, height, 0.48], {
      at: [x, height * 0.7, 3.02],
      angular: true,
    })
  }
  return root
}
