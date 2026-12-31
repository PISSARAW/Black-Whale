import { storeAtlasHouse } from '@black-whale/island-kit/three/atlasHouseRegistry'
import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Point = readonly [number, number]
type AtlasKit = ReturnType<typeof atlasKit>

const gateZ = 1.15
const darkWood = '#694333'
const red = '#873f35'
const ivory = '#e6cc98'
const foliage = ['#486344', '#5a7846', '#78964e', '#92a55e']

function groundShape(points: readonly Point[]) {
  return new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)))
}

function ground({ mesh, ovoid }: AtlasKit, onTerrain = false) {
  const outline = groundShape([
    [-4.7, -7.8],
    [4.5, -7.8],
    [6.8, -5.8],
    [6.5, 5.4],
    [4.9, 7.8],
    [-5.2, 7.8],
    [-6.9, 5.6],
    [-6.7, -5.7],
  ])
  if (!onTerrain)
    mesh(
      'plot',
      () =>
        new THREE.ExtrudeGeometry(outline, { depth: 0.3, bevelEnabled: false })
          .rotateX(-Math.PI / 2)
          .translate(0, -0.3, 0),
      { color: '#70884e', at: [0, 0, 0] },
    )

  const track = [
    [-7.8, 0.9, 2.45],
    [-5.9, 0.68, 2.32],
    [-4.15, 0.32, 2.37],
    [-2.4, -0.12, 2.47],
    [-0.5, -0.18, 2.55],
    [gateZ, 0, 2.62],
    [3.15, 0.31, 2.56],
    [5.4, 0.76, 2.47],
    [7.8, 1.09, 2.35],
  ] as const
  const path = groundShape([
    ...track.map(([z, center, halfWidth]): Point => [center - halfWidth, z]),
    ...track.map(([z, center, halfWidth]): Point => [center + halfWidth, z]).reverse(),
  ])
  mesh('dirt path', () => new THREE.ShapeGeometry(path).rotateX(-Math.PI / 2), {
    color: '#d2b88b',
    at: [0, 0.012, 0],
  })

  for (const [z, center, halfWidth] of track.slice(1, -1)) {
    for (const side of [-1, 1]) {
      ovoid('#9d9b6d', [0.2, 0.056, 0.105], {
        at: [center + side * (halfWidth - 0.15), 0.047, z],
        angular: true,
      })
      ovoid('#86994e', [0.36, 0.23, 0.32], {
        at: [center + side * (halfWidth + 0.22), 0.11, z + 0.28],
        angular: true,
      })
    }
  }
}

function entrance({ box, mesh, ovoid }: AtlasKit) {
  function shapeRelief(key: string, color: string, points: readonly Point[]) {
    const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)))
    const geometry = () => new THREE.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: false })
    mesh(key, geometry, { color, at: [0, 0, gateZ + 0.42] })
  }

  function mark(color: string, [x, y]: Point, [nextX, nextY]: Point) {
    const stroke = box(
      color,
      [0.035, Math.hypot(nextX - x, nextY - y), 0.038],
      [(x + nextX) / 2, (y + nextY) / 2, gateZ + 0.47],
    )
    stroke.rotation.z = Math.atan2(x - nextX, nextY - y)
  }

  for (const x of [-3.35, 3.35]) {
    box(darkWood, [0.98, 0.32, 0.87], [x, 0.16, gateZ])
    box('#9e704c', [0.84, 3.95, 0.76], [x, 1.98, gateZ])
    box('#b68859', [0.94, 0.19, 0.83], [x, 3.61, gateZ])
    box(darkWood, [0.99, 0.22, 0.87], [x, 3.92, gateZ])
    for (let grain = 0; grain < 3; grain++) {
      const offset = (grain - 1) * 0.21
      box('#795039', [0.026, 2.65 - grain * 0.4, 0.017], [x + offset, 1.8, gateZ - 0.386])
      box('#bc8d5f', [0.016, 2.13 + grain * 0.3, 0.019], [x + offset, 1.83, gateZ + 0.383])
    }
  }

  // The left column carries a pale mask and layered geometric inlays.
  const maskX = -3.35
  box(darkWood, [0.66, 2.56, 0.11], [maskX, 1.94, gateZ + 0.373])
  for (const [index, color] of [ivory, red, '#ba945e', ivory].entries()) {
    const y = 1.03 + index * 0.53
    box(color, [0.56, 0.07, 0.07], [maskX, y - 0.23, gateZ + 0.43])
    box(color, [0.24, 0.24, 0.06], [maskX, y, gateZ + 0.43]).rotation.z = Math.PI / 4
    box('#8b6951', [0.095, 0.095, 0.06], [maskX, y, gateZ + 0.47]).rotation.z = Math.PI / 4
  }
  for (const side of [-1, 1]) {
    shapeRelief(`mask wing ${side}`, '#a56947', [
      [maskX, 3.97],
      [maskX + side * 0.48, 4.37],
      [maskX + side * 1.13, 4.46],
      [maskX + side * 0.84, 4.11],
      [maskX + side * 0.39, 3.92],
    ])
    ovoid('#4c352b', [0.137, 0.144, 0.05], { at: [maskX + side * 0.19, 4.24, gateZ + 0.56] })
    ovoid('#d7b87d', [0.058, 0.066, 0.043], { at: [maskX + side * 0.19, 4.24, gateZ + 0.588] })
  }
  ovoid(ivory, [0.412, 0.38, 0.21], { at: [maskX, 4.18, gateZ + 0.35] })
  shapeRelief('mask chin', '#c19b64', [
    [-3.54, 4.02],
    [-3.16, 4.02],
    [-3.35, 3.8],
  ])

  // The opposite panel uses abstract marks below a carved branching motif.
  const panelX = 3.35
  box(red, [0.7, 2.95, 0.09], [panelX, 2.04, gateZ + 0.383])
  box('#c69656', [0.57, 2.8, 0.065], [panelX, 2.04, gateZ + 0.415])
  mark(ivory, [panelX, 2.54], [panelX, 3.39])
  for (const side of [-1, 1]) {
    mark(ivory, [panelX, 2.84], [panelX + side * 0.22, 3.11])
    mark(ivory, [panelX + side * 0.22, 3.11], [panelX + side * 0.17, 3.36])
    mark(darkWood, [panelX, 2.67], [panelX + side * 0.2, 2.81])
  }
  for (const [index, fork] of [0.14, -0.08, 0.11, -0.14, 0.06].entries()) {
    const y = 2.26 - index * 0.31
    mark(red, [panelX - 0.13, y], [panelX + 0.13, y + fork * 0.5])
    mark(red, [panelX + fork, y + 0.11], [panelX - fork * 0.6, y - 0.1])
  }
  shapeRelief('panel crown', '#ae7752', [
    [2.88, 3.98],
    [3.06, 4.31],
    [3.54, 4.38],
    [3.83, 3.98],
  ])
  box(ivory, [0.26, 0.12, 0.08], [panelX, 4.14, gateZ + 0.47])
}

function surroundings({ root, box, ovoid, tree, tube }: AtlasKit, onTerrain = false) {
  const trunks = [
    [-5.2, 6.4, 3.1],
    [-4.8, 4.2, 2.46],
    [-6.05, 2.86, 2.8],
    [-5.8, -0.9, 2.22],
    [5.55, 6.8, 3.14],
    [6.02, 4.5, 2.1],
    [6.06, 2.45, 2.68],
    [5.96, -0.34, 1.98],
  ] as const
  for (const [index, [x, z, height]] of trunks.entries()) {
    tree([x, 0, z], height, foliage[index % foliage.length])
    ovoid(foliage[(index + 2) % foliage.length], [0.68, 0.49, 0.5], {
      at: [x * 0.86, 0.32, z - 0.35],
      angular: true,
    })
  }

  const fronts = [
    [-4.2, -5.85, 1.47, 1.55, '#bda177', '#8d614b'],
    [-2.05, -6.73, 1.06, 1.37, '#d3b88a', '#a16b4b'],
    [4.18, -5.95, 1.49, 1.62, '#c6a579', '#805648'],
    [5.38, -4.17, 0.9, 1.2, '#c9ae89', '#a57252'],
  ] as const
  for (const [x, z, radius, height, wall, roof] of fronts) {
    if (
      onTerrain &&
      storeAtlasHouse(root, {
        at: [x, z],
        size: [radius * 2, height, radius * 2],
        wall,
        roof,
        floors: 1,
        use: 'home',
        shell: 'dome',
        name: 'Maison ronde de Bunzen',
      })
    )
      continue
    tube({ color: wall, top: radius, bottom: radius, height, at: [x, height / 2, z], sides: 14 })
    tube({
      color: roof,
      top: 0.04,
      bottom: radius + 0.18,
      height: radius * 1.15,
      at: [x, height + radius * 0.535, z],
      sides: 14,
    })
    box('#66493a', [0.42, 0.82, 0.08], [x, 0.41, z + radius - 0.012])
  }
}

export function buildGate(onTerrain = false) {
  const kit = atlasKit()
  if (onTerrain) {
    ground(kit, true)
    surroundings(kit, true)
  }
  entrance(kit)
  kit.root.position.z = -gateZ
  const root = new THREE.Group()
  root.name = 'Seuil de Bunzen et approche du village'
  root.add(kit.root)
  return root
}

export function build(): THREE.Group {
  // OVA episode 80, 09:29–09:45. The crowns and the ground beyond the threshold are interpretive.
  const kit = atlasKit()
  kit.root.name = 'Seuil de Bunzen'
  ground(kit)
  entrance(kit)
  surroundings(kit)
  return kit.root
}
