import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type Point = readonly [number, number, number]
type Fruit = 'apple' | 'pear' | 'citrus' | 'berries'

const bark = '#79523a'
const up = new THREE.Vector3(0, 1, 0)
const crown = [
  [[-2.65, 4.77, -0.5], [1.73, 1.08, 1.27], '#537a48'],
  [[-1.6, 5.57, -1.32], [1.82, 1.14, 1.32], '#668c4d'],
  [[0.38, 5.9, -1.4], [1.78, 1.26, 1.41], '#547d43'],
  [[2.23, 5.37, -0.83], [1.64, 1.14, 1.38], '#739653'],
  [[2.68, 4.71, 0.62], [1.53, 1.06, 1.31], '#577a43'],
  [[1.14, 5.21, 1.17], [1.52, 1.01, 1.26], '#708e4b'],
  [[-0.58, 5.21, 1.18], [1.54, 1.12, 1.22], '#608749'],
  [[-2.32, 4.68, 0.74], [1.51, 0.97, 1.19], '#668c48'],
  [[-0.26, 6.05, 0.06], [1.86, 1.13, 1.53], '#7a9951'],
] as const

const harvest: ReadonlyArray<
  readonly [type: Fruit, position: Point, size: number, crownIndex: number]
> = [
  ['apple', [-3.47, 4.65, 1.21], 0.35, 7],
  ['pear', [-2.86, 4.31, 1.63], 0.34, 7],
  ['citrus', [-2.25, 4.52, 1.92], 0.29, 7],
  ['apple', [-1.57, 4.35, 1.59], 0.27, 6],
  ['berries', [-0.87, 4.88, 2.19], 0.38, 6],
  ['pear', [0.07, 4.65, 2.16], 0.37, 6],
  ['apple', [0.83, 4.81, 2.27], 0.33, 5],
  ['citrus', [1.67, 5.12, 2.36], 0.35, 5],
  ['pear', [2.26, 4.66, 1.96], 0.29, 4],
  ['berries', [2.88, 4.52, 1.76], 0.39, 4],
  ['apple', [3.68, 4.71, 1.26], 0.31, 4],
  ['citrus', [3.78, 4.46, 0.44], 0.25, 4],
  ['pear', [2.97, 4.87, -1.66], 0.29, 3],
  ['berries', [1.96, 4.96, -2.04], 0.31, 3],
  ['apple', [0.78, 5.54, -2.63], 0.34, 2],
  ['citrus', [-0.36, 5.45, -2.47], 0.28, 2],
  ['pear', [-1.43, 5.11, -2.43], 0.35, 1],
  ['apple', [-2.48, 4.93, -2.18], 0.29, 1],
  ['berries', [-3.52, 4.49, -1.28], 0.33, 0],
]

function limb(
  kit: Kit,
  [start, end]: readonly [Point, Point],
  [bottom, top]: readonly [number, number],
) {
  const axis = new THREE.Vector3(...end).sub(new THREE.Vector3(...start))
  const midpoint = new THREE.Vector3(...start).addScaledVector(axis, 0.5)
  const branch = kit.tube({
    color: bark,
    top,
    bottom,
    height: axis.length(),
    at: midpoint.toArray(),
    sides: 9,
  })
  branch.quaternion.setFromUnitVectors(up, axis.normalize())
  return branch
}

function addFruit(
  kit: Kit,
  type: Fruit,
  { position: [x, y, z], size }: { position: Point; size: number },
) {
  const stalk = kit.tube({
    color: '#8e683d',
    top: size * 0.07,
    bottom: size * 0.1,
    height: size * 0.72,
    at: [x, y - size * 0.35, z],
    sides: 6,
  })
  stalk.rotation.z = -0.16
  const centerY = y - size * 1.47

  switch (type) {
    case 'apple':
      kit.ovoid('#c74036', [size, size * 0.78, size * 0.88], { at: [x, centerY, z] }).name = 'Pomme'
      break
    case 'pear':
      kit.ovoid('#d6ae47', [size * 0.77, size, size * 0.74], {
        at: [x, centerY - size * 0.14, z],
      }).name = 'Poire'
      kit.ovoid('#d6ae47', [size * 0.49, size * 0.62, size * 0.46], {
        at: [x, centerY + size * 0.58, z],
      })
      break
    case 'citrus':
      kit.ovoid('#e48132', [size * 0.83, size * 0.86, size * 0.83], { at: [x, centerY, z] }).name =
        'Agrume'
      break
    case 'berries':
      for (const [dx, dy, dz] of [
        [-0.46, 0.38, 0.04],
        [0.43, 0.35, -0.16],
        [0, 0.27, 0.43],
        [-0.29, -0.29, 0.16],
        [0.31, -0.29, 0.1],
        [0.02, -0.83, 0.08],
      ]) {
        kit.ovoid('#674071', [size * 0.46, size * 0.49, size * 0.46], {
          at: [x + dx * size, centerY + dy * size, z + dz * size],
        }).name = 'Baie'
      }
      break
  }

  const leaf = kit.ovoid('#a1b05c', [size * 0.55, size * 0.1, size * 0.27], {
    at: [x + size * 0.36, y - size * 0.35, z],
  })
  leaf.rotation.z = 0.42
}

export function build(): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Arbre des récoltes abondantes'

  const soil = kit.tube({
    color: '#655344',
    top: 4.55,
    bottom: 4.29,
    height: 0.41,
    at: [0, -0.24, 0],
    sides: 38,
  })
  soil.scale.z = 0.77
  const turf = kit.tube({
    color: '#82915c',
    top: 4.52,
    bottom: 4.55,
    height: 0.085,
    at: [0, -0.043, 0],
    sides: 38,
  })
  turf.scale.z = 0.77

  const middle: Point = [-0.15, 2.08, 0.11]
  const fork: Point = [0.1, 3.21, -0.02]
  limb(kit, [[0.09, -0.04, 0], middle], [0.72, 0.47]).name = 'Tronc'
  limb(kit, [middle, fork], [0.5, 0.37])
  limb(kit, [fork, [0.08, 5.58, -0.43]], [0.36, 0.15])

  for (const end of [
    [-1.53, 0.02, 0.91],
    [1.51, 0.02, 0.65],
    [-0.47, 0.02, -1.67],
  ] as const) {
    limb(kit, [[0.04, 0.44, 0], end], [0.35, 0.045])
  }

  for (const [index, [center, size, tint]] of crown.entries()) {
    const [x, y, z] = center
    const bend: Point = [x * 0.57, y - 0.8, z * 0.62]
    limb(kit, [fork, bend], [0.25, 0.14])
    limb(kit, [bend, center], [0.15, 0.063])
    const foliage = kit.mesh('foliage', () => new THREE.IcosahedronGeometry(1, 1), {
      color: tint,
      at: center,
    })
    foliage.scale.set(size[0], size[1], size[2])
    foliage.rotation.set(0.13, index * 0.72, Math.sin(index) * 0.18)
    foliage.name = 'Houppier'
  }

  for (const [type, position, size, crownIndex] of harvest) {
    limb(kit, [crown[crownIndex][0], position], [size * 0.2, size * 0.09])
    const first = kit.root.children.length
    addFruit(kit, type, { position, size })
    for (const fruit of kit.root.children.slice(first)) fruit.userData.harvestFruit = true
  }

  return kit.root
}
