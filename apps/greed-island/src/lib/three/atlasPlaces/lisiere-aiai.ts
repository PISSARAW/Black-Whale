import { storeAtlasHouse } from '@black-whale/island-kit/three/atlasHouseRegistry'
import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type Point = readonly [number, number, number]

const halfWidth = 14
const halfDepth = 16
const pathFront = 15.92
const pathBack = -11.8

function pathCenter(z: number) {
  return (z + 11.8) * (z + 2.2) * 0.007 + 0.36 * Math.sin((z + 11.8) * 0.39)
}

function pathHalfWidth(z: number) {
  return 0.66 + (z + 12) * 0.04
}

function ground(x: number, z: number) {
  const rim = (1 - (x / halfWidth) ** 2) * (1 - (z / halfDepth) ** 2)
  const slope = 1.45 * Math.exp(-((z - 11.2) ** 2) / 37)
  const verge = Math.abs(x - pathCenter(z)) - pathHalfWidth(z)
  const bank = 0.52 * Math.exp(-((verge - 1.1) ** 2) / 1.5)
  return rim * (0.25 + slope + bank + 0.14 * Math.sin(x * 0.68 + z * 0.47))
}

function addTerrain({ root, box, mesh }: Kit) {
  box('#6e5c46', [halfWidth * 2, 0.63, halfDepth * 2], [0, -0.317, 0]).name = 'Socle de terre'
  const terrain = new THREE.PlaneGeometry(halfWidth * 2, halfDepth * 2, 72, 72)
  terrain.rotateX(-Math.PI / 2)
  const positions = terrain.getAttribute('position')
  const colors: number[] = []
  const underwood = new THREE.Color('#435b44')
  const grass = new THREE.Color('#91a560')
  const clearingGrass = new THREE.Color('#acb76d')
  const tint = new THREE.Color()
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i)
    const z = positions.getZ(i)
    positions.setY(i, ground(x, z))
    const meadowWidth = 5.3 - z * 0.21
    const meadow = 1 - THREE.MathUtils.smoothstep(Math.abs(x - pathCenter(z)), 2, meadowWidth + 2)
    const clearing = Math.exp(-(((x + 5.3) / 4.7) ** 4 + ((z - 1.3) / 5.6) ** 4))
    const dapple = Math.sin(x * 1.65 + z * 0.85) * Math.cos(z * 1.29 - x * 0.7)
    tint
      .copy(underwood)
      .lerp(grass, meadow)
      .lerp(clearingGrass, clearing * 0.83)
    tint.multiplyScalar(0.94 + dapple * 0.074)
    colors.push(tint.r, tint.g, tint.b)
  }
  terrain.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  terrain.computeVertexNormals()
  const surface = new THREE.Mesh(
    terrain,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  )
  surface.name = 'Pré en contrebas et clairière'
  root.add(surface)

  const ribbon = new THREE.PlaneGeometry(2, 1, 8, 92)
  ribbon.rotateX(-Math.PI / 2)
  const path = ribbon.getAttribute('position')
  for (let i = 0; i < path.count; i++) {
    const edge = path.getX(i)
    const z = THREE.MathUtils.lerp(pathBack, pathFront, path.getZ(i) + 0.5)
    const width = pathHalfWidth(z) + 0.08 * Math.sin(z * 1.32 + edge * 0.9)
    const x = pathCenter(z) + edge * width
    path.setXYZ(i, x, ground(x, z) + 0.028, z)
  }
  ribbon.computeVertexNormals()
  mesh('sente', () => ribbon, { color: '#c7ab77', at: [0, 0, 0] }).name =
    'Sente ocre dans l’axe d’Aiai'
}

function addWoodland({ mesh, ovoid, tube }: Kit, onTerrain: boolean) {
  const forestFloor = onTerrain ? () => 0 : ground
  const up = new THREE.Vector3(0, 1, 0)
  const crowns = new THREE.IcosahedronGeometry(1, 1)

  function trunk(bark: string, [from, to]: readonly [Point, Point], radius: number) {
    const start = new THREE.Vector3(...from)
    const end = new THREE.Vector3(...to)
    const middle = start.clone().lerp(end, 0.5)
    const axis = end.sub(start)
    const limb = tube({
      color: bark,
      top: radius * 0.58,
      bottom: radius,
      height: axis.length(),
      at: [middle.x, middle.y, middle.z],
      sides: 7,
    })
    limb.quaternion.setFromUnitVectors(up, axis.normalize())
  }

  const leaves = ['#385a43', '#50734c', '#658551', '#79925c']
  const distantLeaves = ['#45625b', '#57756a', '#648373', '#708f80']
  function tree([x, z, height]: readonly [number, number, number], index: number, distant = false) {
    const y = forestFloor(x, z)
    const shift = Math.cos(index * 2.2) * height * 0.17
    const bark = distant ? '#687671' : '#655244'
    const fork: Point = [x + shift * 0.2, y + height * 0.62, z]
    const apex: Point = [x + shift, y + height, z - 0.16]
    const spur: Point = [x - shift * 0.8, y + height * 0.87, z + height * 0.18]
    trunk(bark, [[x, y - 0.06, z], fork], height * 0.072)
    trunk(bark, [fork, apex], height * 0.042)
    trunk(bark, [fork, spur], height * 0.038)
    const palette = distant ? distantLeaves : leaves
    for (const [layer, at] of [apex, spur].entries()) {
      const crown = mesh('houppier', () => crowns, {
        color: palette[(index + layer) % palette.length],
        at,
      })
      crown.scale.set(height * 0.31, height * 0.21, height * 0.31)
      crown.rotation.y = index * 0.93 + layer * 1.97
    }
  }

  // Les fûts de la fenêtre boisée restent en dehors de l’axe de la sente.
  const nearTrees = [
    [-4.7, 11.7, 6.8],
    [-9.0, 11.2, 7.5],
    [-11.1, 7.5, 6.8],
    [-10.65, 3.2, 5.7],
    [7.6, 10.1, 6.7],
    [10.55, 11.5, 6.3],
    [10.7, 6.65, 6.1],
    [6.25, 4.8, 6.3],
    [-10.2, -1.6, 5.9],
    [-8.0, -4.8, 5.0],
    [-4.75, -5.9, 5.2],
    [5.4, -2.0, 5.3],
    [8.25, -2.85, 6.25],
    [11.4, -0.85, 6.0],
  ] as const
  nearTrees.forEach((point, index) => tree(point, index))
  for (const side of [-1, 1]) {
    for (let index = 0; index < 8; index++) {
      const x = side * (7.2 + ((index * 5) % 8) * 0.72)
      const z = -6.9 - (index % 3) * 1.54 - (index % 2) * 0.57
      tree([x, z, 3.65 + (index % 4) * 0.52], index, true)
    }
  }

  const shrubs = [
    [-4.6, 7.8, 0.92],
    [-6.4, 6.9, 0.67],
    [-8.1, 7.25, 0.86],
    [-10.8, 4.9, 0.89],
    [-9.1, -3.1, 0.84],
    [-6.6, -3.95, 0.51],
    [-4.55, -4.55, 0.68],
    [-3.35, -7.0, 0.52],
    [4.1, 11.9, 0.62],
    [5.2, 8.15, 0.88],
    [7.35, 7.15, 0.74],
    [5.95, 2.55, 0.72],
    [5.65, -2.9, 0.75],
    [8.2, -4.0, 0.58],
    [3.45, -4.6, 0.4],
    [4.2, -8.0, 0.48],
  ] as const
  for (const [index, [x, z, size]] of shrubs.entries()) {
    for (let lobe = 0; lobe < 3; lobe++) {
      const bushX = x + (lobe - 1) * size * 0.62
      const bushZ = z + Math.sin(lobe * 2.1 + index) * size * 0.45
      const y = forestFloor(bushX, bushZ)
      const bush = ovoid(leaves[(index + lobe) % leaves.length], [size, size * 0.64, size * 0.78], {
        at: [bushX, y + size * 0.29, bushZ],
        angular: true,
      })
      bush.rotation.y = index * 1.77 + lobe
    }
  }
}

function addSkyline({ root, box, gable, mesh, tube }: Kit, onTerrain: boolean) {
  const hill = new THREE.IcosahedronGeometry(1, 1)
  const positions = hill.getAttribute('position')
  for (let i = 0; i < positions.count; i++) {
    positions.setY(i, Math.max(0, positions.getY(i)))
  }
  hill.computeVertexNormals()
  for (const [x, z, width, height, color] of [
    [-8, -14.05, 5.7, 3.0, '#667e84'],
    [-3.3, -14.35, 5.0, 2.6, '#738a94'],
    [3.3, -14.4, 5.7, 3.1, '#6d8693'],
    [8.7, -13.6, 4.9, 2.8, '#5e7885'],
  ] as const) {
    const ridge = mesh('collines', () => hill, { color, at: [x, 0, z] })
    ridge.scale.set(width, height, 1.6)
    ridge.name = 'Colline bleutée'
  }

  const walls = ['#ccb29e', '#d2b5a0', '#bd9e94']
  const roofs = ['#ad6675', '#984d62', '#b77680']
  for (const side of [-1, 1]) {
    for (let index = 0; index < 6; index++) {
      const x = side * (1.7 + index * 1.62)
      const z = -11.6 - ((index + 1) % 3) * 0.52
      const tone = (index + (side + 1)) % roofs.length
      const width = 1.36 + (index % 2) * 0.31
      const height = 0.82 + ((index * 2) % 4) * 0.29
      if (
        onTerrain &&
        storeAtlasHouse(root, {
          at: [x, z],
          size: [width, height, 1.19],
          wall: walls[tone],
          roof: roofs[tone],
          floors: 1,
          use: 'home',
          name: 'Maison de la lisière',
        })
      )
        continue
      const y = ground(x, z)
      box(walls[tone], [width, height, 1.19], [x, y + height / 2, z])
      gable(roofs[tone], [width + 0.15, 0.57, 1.34], [x, y + height, z])
      box('#795963', [0.19, 0.3, 0.05], [x, y + height * 0.64, z + 0.6])
    }
  }

  const towerZ = -12.65
  if (onTerrain)
    storeAtlasHouse(root, {
      at: [0, towerZ],
      size: [1.32, 3.07, 1.19],
      wall: '#d7bba3',
      roof: '#9d5568',
      floors: 2,
      use: 'hall',
      name: 'Tour de la lisière',
    })
  else {
    box('#d7bba3', [1.32, 3.07, 1.19], [0, 1.55, towerZ]).name = 'Tour centrale d’Aiai'
    box('#a76572', [1.48, 0.14, 1.34], [0, 3.03, towerZ])
    gable('#9d5568', [1.57, 0.74, 1.4], [0, 3.08, towerZ])
    box('#77545e', [0.25, 0.49, 0.04], [0, 2.46, towerZ + 0.61])
  }
  const heart = new THREE.Shape()
    .moveTo(0, -0.81)
    .bezierCurveTo(-0.49, -0.42, -1.05, -0.03, -1.05, 0.47)
    .bezierCurveTo(-1.06, 1.1, -0.36, 1.2, 0, 0.69)
    .bezierCurveTo(0.36, 1.2, 1.06, 1.1, 1.05, 0.47)
    .bezierCurveTo(1.05, -0.03, 0.49, -0.42, 0, -0.81)
    .closePath()
  mesh(
    'ballon-cœur',
    () =>
      new THREE.ExtrudeGeometry(heart, {
        depth: 0.24,
        bevelEnabled: true,
        bevelSize: 0.13,
        bevelThickness: 0.15,
        bevelSegments: 3,
        curveSegments: 12,
      }).translate(0, 0, -0.12),
    { color: '#e07b97', at: [0, 5.25, towerZ] },
  ).name = 'Ballon en cœur et repère de visée'
  tube({
    color: '#b37584',
    top: 0.055,
    bottom: 0.025,
    height: 0.13,
    at: [0, 4.36, towerZ],
    sides: 6,
  })
}

export function build(onTerrain = false): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Chemin et clairière aux abords d’Aiai'
  if (!onTerrain) addTerrain(kit)
  addWoodland(kit, onTerrain)
  addSkyline(kit, onTerrain)
  return kit.root
}
