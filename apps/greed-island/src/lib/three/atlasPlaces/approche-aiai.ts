import { storeAtlasHouse } from '@black-whale/island-kit/three/atlasHouseRegistry'
import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { paving, traveller } from '../aiaiPaving'
import { addMangaBuilding } from '../aiaiPrincessModel'

type Kit = ReturnType<typeof atlasKit>

const cream = '#e9cfa9'
const pink = '#a46172'
const stone = '#ba927d'
const shadow = '#574052'
const foliage = ['#49684c', '#617a51', '#78915c']

function addApproach(kit: Kit, onTerrain = false) {
  const { box, mesh, tree, gable } = kit
  const banks = '#7b895b'
  if (!onTerrain) {
    box('#684f46', [22, 0.65, 24], [0, -0.54, 0])
    box(banks, [21.9, 0.21, 23.9], [0, -0.105, 0])
  }

  const path = new THREE.Shape()
    .moveTo(-4.3, -11.97)
    .quadraticCurveTo(-3.15, -7, -1.6, -3.2)
    .lineTo(1.6, -3.2)
    .quadraticCurveTo(2.5, -7.5, 3.8, -11.97)
    .closePath()
  mesh('approach-path', () => new THREE.ShapeGeometry(path, 16), {
    color: '#cb9b69',
    at: [0, 0.015, 0],
  }).rotation.x = -Math.PI / 2

  function mound({
    color,
    size,
    x,
    z,
  }: {
    color: string
    size: [number, number, number]
    x: number
    z: number
  }) {
    const slope = mesh(
      'approach-mound',
      () => {
        const geometry = new THREE.IcosahedronGeometry(1, 0)
        const positions = geometry.getAttribute('position')
        for (let index = 0; index < positions.count; index++) {
          positions.setY(index, Math.max(0, positions.getY(index)))
        }
        geometry.computeVertexNormals()
        return geometry
      },
      { color, at: [x, -0.04, z] },
    )
    slope.scale.set(...size)
    slope.updateMatrixWorld()
    return slope
  }

  const groundRay = new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, -1, 0))
  function groundHeight(x: number, z: number, terrain: THREE.Mesh[]) {
    groundRay.ray.origin.set(x, 10, z)
    return Math.max(0, groundRay.intersectObjects(terrain, false)[0]?.point.y ?? 0)
  }

  for (const side of [-1, 1]) {
    const terrain = [
      mound({ color: '#82895b', size: [4.25, 1.03, 4], x: side * 7.3, z: 8.3 }),
      mound({ color: '#687e51', size: [3.7, 1.2, 3.85], x: side * 7.8, z: 5.2 }),
    ]
    for (let index = 0; index < 6; index++) {
      const x = side * (5.4 + (index % 3) * 1.79)
      const z = 7.1 + (index % 2) * 2.8
      tree(
        [x, groundHeight(x, z, terrain) - 0.035, z],
        1.9 + (index % 4) * 0.41,
        foliage[index % foliage.length],
      )
    }
  }

  function plantHillsides() {
    // The climb and the upper buildings compress the depth of the arrival panorama.
    const hill = [
      mound({ color: '#7a8058', size: [10.35, 3.8, 5.1], x: 0, z: -7.6 }),
      mound({ color: '#8d8965', size: [6.9, 4.2, 4.35], x: -0.5, z: -8.1 }),
    ]
    for (const side of [-1, 1]) {
      for (let index = 0; index < 5; index++) {
        const x = side * (4.85 + (index % 3) * 1.38)
        const z = -5.15 - index * 1.31
        tree([x, groundHeight(x, z, hill) - 0.035, z], 1.7 + (index % 3) * 0.29, foliage[index % 3])
        const w = 1.6 + (index % 2) * 0.49
        const h = 1.67 + (index % 3) * 0.32
        const houseX = side * (6.2 + (index % 3) * 1.45)
        const houseZ = 1.5 - index * 2.08
        if (
          onTerrain &&
          storeAtlasHouse(kit.root, {
            at: [houseX, houseZ],
            size: [w, h, 1.72],
            wall: index % 2 ? '#d7aaa2' : cream,
            roof: index % 2 ? '#a65770' : '#bd7180',
            floors: 1,
            use: 'home',
          })
        )
          continue
        const y = groundHeight(houseX, houseZ, hill)
        box(index % 2 ? '#d7aaa2' : cream, [w, h, 1.72], [houseX, y + h / 2, houseZ])
        gable(index % 2 ? '#a65770' : '#bd7180', [w + 0.2, 0.91, 1.87], [houseX, y + h, houseZ])
        box(shadow, [0.32, 0.51, 0.09], [houseX, y + 0.95, houseZ + 0.865])
      }
    }
  }
  plantHillsides()
}

function archOpening({
  radius,
  spring,
  width,
  height,
}: {
  radius: number
  spring: number
  width: number
  height: number
}) {
  return new THREE.Shape()
    .moveTo(-width / 2, 0)
    .lineTo(-radius, 0)
    .lineTo(-radius, spring)
    .absarc(0, spring, radius, Math.PI, 0, true)
    .lineTo(radius, 0)
    .lineTo(width / 2, 0)
    .lineTo(width / 2, height)
    .lineTo(-width / 2, height)
    .closePath()
}

function addGate({ root, box, mesh, tube, ovoid }: Kit, onTerrain = false) {
  const wallZ = 3.65
  mesh(
    'gate-opening',
    () =>
      new THREE.ExtrudeGeometry(
        archOpening({ radius: 1.4, spring: 1.65, width: 4.2, height: 3.75 }),
        {
          depth: 0.96,
          bevelEnabled: false,
        },
      ),
    { color: cream, at: [0, 0, wallZ - 0.48] },
  )
  mesh(
    'gate-surround',
    () => {
      const surround = new THREE.Shape()
        .moveTo(-1.63, 0)
        .lineTo(-1.4, 0)
        .lineTo(-1.4, 1.65)
        .absarc(0, 1.65, 1.4, Math.PI, 0, true)
        .lineTo(1.4, 0)
        .lineTo(1.63, 0)
        .lineTo(1.63, 1.65)
        .absarc(0, 1.65, 1.63, 0, Math.PI)
        .closePath()
      return new THREE.ExtrudeGeometry(surround, { depth: 0.14, bevelEnabled: false })
    },
    { color: '#b1787c', at: [0, 0, wallZ + 0.44] },
  )
  box('#d7a09c', [0.23, 0.31, 0.16], [0, 3.17, wallZ + 0.56])
  box(pink, [18.2, 0.16, 1.18], [0, 3.79, wallZ])
  box('#c9919b', [18.1, 0.1, 1.24], [0, 3.91, wallZ])
  for (const side of [-1, 1]) {
    box(cream, [7, 3.75, 0.96], [side * 5.6, 1.875, wallZ])
    box(stone, [6.88, 0.23, 0.58], [side * 5.58, 0.115, wallZ + 0.72])
    for (let index = 0; index < 4; index++) {
      const x = side * (2.65 + index * 1.58)
      box('#d4ad95', [0.2, 3.44, 0.16], [x, 1.72, wallZ + 0.47])
      box('#a27678', [0.37, 1.05, 0.07], [x + side * 0.66, 2.41, wallZ + 0.49])
      ovoid('#a27678', [0.185, 0.24, 0.038], { at: [x + side * 0.66, 2.93, wallZ + 0.49] })
      for (const spread of [-0.32, 0.34]) {
        ovoid(index % 2 ? '#8b9b61' : '#a2a870', [0.44, 0.24, 0.25], {
          at: [x + spread, 0.34, wallZ + 0.74],
          angular: true,
        })
      }
    }
  }

  if (onTerrain)
    storeAtlasHouse(root, {
      at: [8.98, 3.65],
      size: [2.92, 4.38, 2.92],
      wall: cream,
      roof: '#c58a98',
      floors: 2,
      shell: 'hip',
      use: 'hall',
      name: 'Tour de la porte',
    })
  else {
    tube({
      color: cream,
      top: 1.19,
      bottom: 1.46,
      height: 4.38,
      at: [8.98, 2.19, wallZ],
      sides: 24,
    })
    tube({
      color: stone,
      top: 1.49,
      bottom: 1.49,
      height: 0.22,
      at: [8.98, 0.23, wallZ],
      sides: 24,
    })
    tube({ color: pink, top: 1.3, bottom: 1.28, height: 0.19, at: [8.98, 4.35, wallZ], sides: 24 })
    tube({
      color: '#c58a98',
      top: 0.04,
      bottom: 1.31,
      height: 0.98,
      at: [8.98, 4.93, wallZ],
      sides: 24,
    })
    for (const angle of [-0.7, 0, 0.7, 1.4]) {
      box(
        '#8e6771',
        [0.23, 0.85, 0.08],
        [8.98 + Math.sin(angle) * 1.29, 2.88, wallZ + Math.cos(angle) * 1.29],
      ).rotation.y = angle
    }
  }
}

function addStreet(kit: Kit, onTerrain = false) {
  const { box, gable, tube, ovoid } = kit
  box('#a47d72', [4.2, 0.044, 10.1], [0, 0.013, -0.2])
  paving({
    kit,
    width: 4.18,
    rows: 18,
    front: 4.58,
    colors: ['#d4a985', '#e3b897', '#cda48f', '#dcac8e'],
  })
  const colors = [cream, '#e5ad96', '#ecc29d', '#a67f91', '#bb8d97', '#957489']
  function addShop(side: number, index: number, angle: number) {
    const z = 2.05 - index * 1.79
    const h = 2.63 + ((index + (side + 1)) % 3) * 0.37
    const colorIndex = (side === -1 ? 0 : 3) + (index % 3)
    if (
      onTerrain &&
      storeAtlasHouse(kit.root, {
        at: [side * 3.2, z],
        size: [1.79, h, 2.65],
        yaw: angle,
        wall: colors[colorIndex],
        roof: side === -1 ? '#aa5c71' : '#8a526c',
        floors: index % 2 ? 2 : 1,
        use: 'shop',
        name: 'Boutique de la porte',
      })
    )
      return
    box(colors[colorIndex], [2.65, h, 1.79], [side * 3.2, h / 2, z])
    gable(side === -1 ? '#aa5c71' : '#8a526c', [1.93, 0.9, 2.83], [side * 3.2, h, z]).rotation.y =
      angle
    box(side === -1 ? '#c29187' : '#77596d', [0.14, 0.11, 1.79], [side * 1.87, 1.62, z])
    box(shadow, [0.09, 1.05, 1.22], [side * 1.85, 0.66, z])
    box(index % 2 ? '#a1636f' : '#b58476', [0.52, 0.075, 1.48], [side * 1.62, 1.33, z]).rotation.z =
      side * 0.22
    function addWindows() {
      for (const window of [-0.44, 0.44]) {
        box(
          side === -1 ? '#b88375' : '#745869',
          [0.095, 0.68, 0.49],
          [side * 1.85, h - 0.66, z + window],
        )
        box(shadow, [0.075, 0.52, 0.33], [side * 1.8, h - 0.65, z + window])
      }
    }
    addWindows()
    tube({
      color: '#9e6554',
      top: 0.15,
      bottom: 0.11,
      height: 0.26,
      at: [side * 1.65, 0.15, z + 0.7],
      sides: 8,
    })
    ovoid('#6d8657', [0.17, 0.19, 0.15], { at: [side * 1.65, 0.34, z + 0.7], angular: true })
  }

  for (const side of [-1, 1]) {
    const angle = (-side * Math.PI) / 2
    for (let index = 0; index < 4; index++) {
      addShop(side, index, angle)
    }
  }
  traveller({ kit, x: -0.83, z: 4.93, ground: 0.03, coat: '#755877' })
  traveller({ kit, x: 0.45, z: 1.6, ground: 0.05, coat: '#5e7668' })
  traveller({ kit, x: -0.3, z: -2.95, ground: 0.05, coat: '#b27164' })
}

function addSkyline({ root, box, tube, gable, mesh }: Kit, onTerrain = false) {
  if (onTerrain) {
    storeAtlasHouse(root, {
      at: [0, -7.65],
      size: [8.6, 8.6, 5.5],
      wall: '#f1d6b1',
      roof: '#ad697b',
      floors: 3,
      use: 'hall',
      shell: 'hip',
      name: 'Halle du ballon-cœur',
    })
  } else {
    box('#aa927c', [8.5, 1.6, 5.4], [0, 2.905, -7.65])
    box('#bf9d85', [8.6, 0.16, 5.5], [0, 3.64, -7.65])
    box('#f1d6b1', [7.6, 2.12, 4.35], [0, 4.7, -7.8])
    box('#cfaa93', [7.9, 0.22, 4.53], [0, 5.77, -7.8])
    gable('#ad697b', [7.85, 1.2, 4.62], [0, 5.86, -7.8])
    box('#efd5b1', [2.42, 3.75, 2.42], [0, 6.42, -7.87])
    box('#c18e88', [2.65, 0.22, 2.66], [0, 8.22, -7.87])
    tube({
      color: '#a75570',
      top: 0.03,
      bottom: 1.65,
      height: 2.18,
      at: [0, 9.41, -7.87],
      sides: 8,
    })
    box('#98757b', [0.4, 1.14, 0.09], [0, 7.68, -6.64])
    for (const side of [-1, 1]) {
      const x = side * 3.48
      tube({
        color: '#e5c7a6',
        top: 0.91,
        bottom: 1.03,
        height: 3.55,
        at: [x, 5.45, -6.65],
        sides: 12,
      })
      tube({
        color: '#bc8790',
        top: 0.96,
        bottom: 0.96,
        height: 0.17,
        at: [x, 7.22, -6.65],
        sides: 12,
      })
      tube({
        color: '#a85e75',
        top: 0.04,
        bottom: 0.98,
        height: 1.39,
        at: [x, 7.98, -6.65],
        sides: 12,
      })
      box('#9e7880', [0.31, 0.82, 0.08], [x, 6.43, -5.72])
      for (const window of [1.04, 2.05]) {
        box('#95747c', [0.33, 0.83, 0.07], [side * window, 4.95, -5.61])
      }
    }
  }
  const heart = new THREE.Shape()
    .moveTo(0, -1.3)
    .bezierCurveTo(-0.49, -0.73, -2.15, 0.04, -2.17, 1.05)
    .bezierCurveTo(-2.2, 2.18, -0.8, 2.45, 0, 1.51)
    .bezierCurveTo(0.8, 2.45, 2.2, 2.18, 2.17, 1.05)
    .bezierCurveTo(2.15, 0.04, 0.49, -0.73, 0, -1.3)
    .closePath()
  const balloon = mesh(
    'heart-balloon',
    () =>
      new THREE.ExtrudeGeometry(heart, {
        depth: 0.38,
        bevelSize: 0.23,
        bevelThickness: 0.33,
        bevelSegments: 4,
        curveSegments: 16,
      }),
    { color: '#e8739f', at: [0.2, 12.22, -7.62] },
  )
  balloon.material.roughness = 0.35
  balloon.rotation.set(-0.1, 0.19, -0.09)
}

export function buildPrincessReference() {
  return addMangaBuilding(atlasKit(), true)
}

export function build(): THREE.Group {
  const root = new THREE.Group()
  root.name = 'Approche d’Aiai et bâtiment de la quête de la princesse'

  const anime = atlasKit()
  anime.root.name = 'Approche, porte et grande rue · 2011'
  addApproach(anime)
  addGate(anime)
  addStreet(anime)
  addSkyline(anime)
  anime.root.position.x = -7.2

  const manga = atlasKit()
  manga.root.name = 'Bâtiment de l’indice · manga, chapitre 159'
  manga.root.position.set(10.6, 0, 1.5)
  addMangaBuilding(manga)

  root.add(anime.root, manga.root)
  return root
}

export function buildWalkableAiaiGate() {
  const kit = atlasKit()
  kit.root.name = 'Porte et grande rue d’Aiai'
  addGate(kit, true)
  addStreet(kit, true)
  return kit.root
}

export function buildAiaiOutskirts() {
  const approach = atlasKit()
  approach.root.name = 'Approche boisée d’Aiai'
  addApproach(approach, true)
  const skyline = atlasKit()
  skyline.root.name = 'Panorama des tours et du ballon-cœur'
  addSkyline(skyline, true)
  return { approach: approach.root, skyline: skyline.root }
}
