import { storeAtlasHouse } from '../atlasHouseRegistry'
import * as THREE from 'three'
import { atlasKit } from '../atlasKit'

type Kit = ReturnType<typeof atlasKit>

const cream = '#e9cfa9'
const pink = '#a46172'
const stone = '#ba927d'
const shadow = '#574052'
const foliage = ['#49684c', '#617a51', '#78915c']

function paving(kit: Kit, width: number, rows: number, front: number, colors: readonly string[]) {
  const columns = Math.round(width / 0.82)
  const pitch = width / columns
  for (let row = 0; row < rows; row++) {
    const offset = (row % 2) * pitch * 0.5
    for (let col = 0; col <= columns; col++) {
      const center = col * pitch - width / 2 + offset
      const left = Math.max(-width / 2, center - pitch / 2)
      const right = Math.min(width / 2, center + pitch / 2)
      if (right - left < 0.06) continue
      kit.box(
        colors[(row * 3 + col) % colors.length],
        [right - left - 0.023, 0.045, 0.52],
        [(left + right) / 2, 0.027, front - row * 0.55],
      )
    }
  }
}

function traveller(kit: Kit, x: number, z: number, ground: number, coat: string) {
  const { box, ovoid } = kit
  box('#42404a', [0.07, 0.28, 0.09], [x - 0.058, ground + 0.14, z - 0.034])
  box('#42404a', [0.07, 0.28, 0.09], [x + 0.058, ground + 0.14, z + 0.036])
  ovoid(coat, [0.15, 0.2, 0.095], [x, ground + 0.42, z])
  ovoid('#c6a691', [0.083, 0.105, 0.08], [x, ground + 0.67, z])
  ovoid('#544747', [0.086, 0.049, 0.083], [x, ground + 0.73, z])
}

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
  mesh(
    'approach-path',
    () => new THREE.ShapeGeometry(path, 16),
    '#cb9b69',
    [0, 0.015, 0],
  ).rotation.x = -Math.PI / 2

  function mound(color: string, size: [number, number, number], x: number, z: number) {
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
      color,
      [x, -0.04, z],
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
      mound('#82895b', [4.25, 1.03, 4], side * 7.3, 8.3),
      mound('#687e51', [3.7, 1.2, 3.85], side * 7.8, 5.2),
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

  // The climb and the upper buildings compress the depth of the arrival panorama.
  const hill = [
    mound('#7a8058', [10.35, 3.8, 5.1], 0, -7.6),
    mound('#8d8965', [6.9, 4.2, 4.35], -0.5, -8.1),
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

function archOpening(radius: number, spring: number, width: number, height: number) {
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
      new THREE.ExtrudeGeometry(archOpening(1.4, 1.65, 4.2, 3.75), {
        depth: 0.96,
        bevelEnabled: false,
      }),
    cream,
    [0, 0, wallZ - 0.48],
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
    '#b1787c',
    [0, 0, wallZ + 0.44],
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
      ovoid('#a27678', [0.185, 0.24, 0.038], [x + side * 0.66, 2.93, wallZ + 0.49])
      for (const spread of [-0.32, 0.34]) {
        ovoid(
          index % 2 ? '#8b9b61' : '#a2a870',
          [0.44, 0.24, 0.25],
          [x + spread, 0.34, wallZ + 0.74],
          true,
        )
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
    tube(cream, 1.19, 1.46, 4.38, [8.98, 2.19, wallZ], 24)
    tube(stone, 1.49, 1.49, 0.22, [8.98, 0.23, wallZ], 24)
    tube(pink, 1.3, 1.28, 0.19, [8.98, 4.35, wallZ], 24)
    tube('#c58a98', 0.04, 1.31, 0.98, [8.98, 4.93, wallZ], 24)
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
  paving(kit, 4.18, 18, 4.58, ['#d4a985', '#e3b897', '#cda48f', '#dcac8e'])
  const colors = [cream, '#e5ad96', '#ecc29d', '#a67f91', '#bb8d97', '#957489']
  for (const side of [-1, 1]) {
    const angle = (-side * Math.PI) / 2
    for (let index = 0; index < 4; index++) {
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
        continue
      box(colors[colorIndex], [2.65, h, 1.79], [side * 3.2, h / 2, z])
      gable(side === -1 ? '#aa5c71' : '#8a526c', [1.93, 0.9, 2.83], [side * 3.2, h, z]).rotation.y =
        angle
      box(side === -1 ? '#c29187' : '#77596d', [0.14, 0.11, 1.79], [side * 1.87, 1.62, z])
      box(shadow, [0.09, 1.05, 1.22], [side * 1.85, 0.66, z])
      box(
        index % 2 ? '#a1636f' : '#b58476',
        [0.52, 0.075, 1.48],
        [side * 1.62, 1.33, z],
      ).rotation.z = side * 0.22
      for (const window of [-0.44, 0.44]) {
        box(
          side === -1 ? '#b88375' : '#745869',
          [0.095, 0.68, 0.49],
          [side * 1.85, h - 0.66, z + window],
        )
        box(shadow, [0.075, 0.52, 0.33], [side * 1.8, h - 0.65, z + window])
      }
      tube('#9e6554', 0.15, 0.11, 0.26, [side * 1.65, 0.15, z + 0.7], 8)
      ovoid('#6d8657', [0.17, 0.19, 0.15], [side * 1.65, 0.34, z + 0.7], true)
    }
  }
  traveller(kit, -0.83, 4.93, 0.03, '#755877')
  traveller(kit, 0.45, 1.6, 0.05, '#5e7668')
  traveller(kit, -0.3, -2.95, 0.05, '#b27164')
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
    tube('#a75570', 0.03, 1.65, 2.18, [0, 9.41, -7.87], 8)
    box('#98757b', [0.4, 1.14, 0.09], [0, 7.68, -6.64])
    for (const side of [-1, 1]) {
      const x = side * 3.48
      tube('#e5c7a6', 0.91, 1.03, 3.55, [x, 5.45, -6.65], 12)
      tube('#bc8790', 0.96, 0.96, 0.17, [x, 7.22, -6.65], 12)
      tube('#a85e75', 0.04, 0.98, 1.39, [x, 7.98, -6.65], 12)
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
    '#e8739f',
    [0.2, 12.22, -7.62],
  )
  balloon.material.roughness = 0.35
  balloon.rotation.set(-0.1, 0.19, -0.09)
}

function addMangaBuilding(kit: Kit, onTerrain = false) {
  const { box, gable } = kit
  function section(name: string, start: number) {
    const section = new THREE.Group()
    section.name = name
    section.add(...kit.root.children.slice(start))
    kit.root.add(section)
    return section
  }
  const dark = '#545158'
  const band = '#8f8b86'
  const wall = '#bab6ab'
  const ledge = '#d7d0bd'
  if (!onTerrain) {
    box('#666069', [10.4, 0.66, 10.6], [0, -0.39, 0])
    box('#a39b95', [10.36, 0.065, 10.56], [0, -0.03, 0])
  }
  const paversStart = kit.root.children.length
  paving(kit, 10.24, 11, 4.97, ['#b9b0a5', '#cabfb0', '#afa7a1', '#c0b9ad'])
  const pavers = section('Parvis pavé', paversStart)

  const stepsStart = kit.root.children.length
  const facadeZ = 0.87
  const platformTop = 0.82
  const stairWidth = 6.6
  for (let step = 0; step < 5; step++) {
    const lip = 3.95 - step * 0.46
    const thickness = (step + 1) * (platformTop / 5)
    const depth = lip - facadeZ
    box(
      step % 2 ? '#b5ada4' : '#aaa29b',
      [stairWidth, thickness, depth],
      [0, thickness / 2, facadeZ + depth / 2],
    )
    box(ledge, [stairWidth + 0.06, 0.041, 0.13], [0, thickness - 0.02, lip - 0.018])
    for (const x of [-1.66, 0, 1.66]) {
      box('#918984', [0.018, 0.088, 0.018], [x, thickness - 0.088, lip + 0.006])
    }
  }
  box(ledge, [8.8, platformTop, 4.42], [0, platformTop / 2, -1.35])
  for (const x of [-3.88, 3.88]) {
    box(band, [0.07, 0.02, 0.58], [x, platformTop, 0.54])
  }
  const steps = section('Escalier et seuil', stepsStart)

  const portalStart = kit.root.children.length
  const thresholdX = -1.15
  const openingWidth = 1.55
  box(dark, [openingWidth, 1.85, 0.12], [thresholdX, 1.75, 0.25])
  box(wall, [2.38, 2.32, 3.33], [-3.12, 1.98, -0.96])
  box(wall, [4.66, 2.32, 3.33], [1.95, 1.98, -0.96])
  box(wall, [openingWidth, 0.47, 3.33], [thresholdX, 2.905, -0.96])
  box('#746c68', [1.86, 0.18, 0.28], [thresholdX, 2.66, 0.79])
  for (const x of [-1.99, -0.31]) {
    box('#928981', [0.13, 1.81, 0.22], [x, 1.725, 0.76])
  }
  const portal = section('Façade et encadrement', portalStart)

  const roofStart = kit.root.children.length
  box('#e0d9c9', [8.78, 0.13, 3.6], [0, 3.14, -0.96])
  gable('#726b69', [3.8, 1.33, 8.87], [0, 3.17, -0.96]).rotation.y = Math.PI / 2
  const roofSlope = Math.atan2(1.33, 1.9)
  for (let index = 0; index < 15; index++) {
    box('#8d8279', [0.035, 0.04, 2.33], [-4.16 + index * 0.59, 3.86, 0]).rotation.x = roofSlope
  }
  box('#a6998c', [8.92, 0.11, 0.13], [0, 3.18, 0.94])
  const roof = section('Toiture et tuiles', roofStart)

  const towerStart = kit.root.children.length
  const towerX = 2.63
  const towerZ = -2.67
  const towerFront = towerZ + 1.03
  box('#a8a39c', [2.43, 4.75, 2.27], [towerX, 3.19, towerZ])
  box('#b9b3a5', [2.13, 2.11, 2.04], [towerX, 6.62, towerZ])
  for (const y of [4.8, 5.57, 7.13]) {
    box(band, [2.55, 0.14, 2.32], [towerX, y, towerZ])
    box(ledge, [2.6, 0.065, 2.38], [towerX, y + 0.084, towerZ])
  }
  for (const y of [5.14, 6.43]) {
    for (const x of [towerX - 0.48, towerX + 0.48]) {
      box(dark, [0.23, 0.62, 0.12], [x, y, towerFront + 0.085])
    }
  }
  // The upper face is a section through the tower at the edge of the manga panel.
  box('#716b6b', [2.14, 0.045, 2.05], [towerX, 7.68, towerZ])
  const tower = section('Tour', towerStart)

  const visitorsStart = kit.root.children.length
  traveller(kit, -2.74, 1.39, platformTop, '#78757c')
  traveller(kit, 0.91, 1.19, platformTop, '#8e817a')
  traveller(kit, 2.7, 2.28, 0.655, '#696970')
  const visitors = section('Voyageurs', visitorsStart)
  return { pavers, steps, portal, roof, tower, visitors }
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
