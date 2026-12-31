import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

export function build(): THREE.Group {
  const { root, mesh, box, tube, ovoid } = atlasKit()
  root.name = 'Caveau de Riquewihr'
  const stone = '#d1c5a5'
  const plinth = '#595957'
  const wood = '#624333'
  const iron = '#323934'
  const steel = '#9bada8'

  // Seuil, terrasse, comptoir et lavage selon l’OVA 74. L’enseigne au chat
  // provient du manga et de 2011. La coupe montre le lavage dans une travée séparée.
  box('#63574e', [16, 0.6, 12], [0, -0.3, 0])
  const streetColors = ['#938a7c', '#a09888', '#857f73']
  const streetTiles = streetColors.map(() => [] as [number, number, number][])
  const indoorTiles: [number, number, number][][] = [[], []]

  function layFloorTiles() {
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 23; col++) {
        streetTiles[(row * 7 + (col % 5)) % 3].push([
          -7.58 + col * 0.678 + (row % 2) * 0.22,
          0.075,
          2.26 + row * 0.55,
        ])
      }
    }
    for (let row = 0; row < 10; row++) {
      for (let col = 0; col < 22; col++) {
        if (col === 14) continue
        indoorTiles[(row + col) % 2].push([-7.55 + col * 0.71, 0.05, -5.51 + row * 0.79])
      }
    }
  }
  layFloorTiles()
  function pave(
    geometry: THREE.BoxGeometry,
    positions: [number, number, number][][],
    colors: string[],
  ) {
    const matrix = new THREE.Matrix4()
    for (const [index, points] of positions.entries()) {
      const tiles = new THREE.InstancedMesh(
        geometry,
        new THREE.MeshStandardMaterial({ color: colors[index], roughness: 0.94 }),
        points.length,
      )
      points.forEach(([x, y, z], i) => tiles.setMatrixAt(i, matrix.makeTranslation(x, y, z)))
      tiles.instanceMatrix.needsUpdate = true
      root.add(tiles)
    }
  }
  const patioStart = root.children.length
  pave(new THREE.BoxGeometry(0.64, 0.08, 0.51), streetTiles, streetColors)
  const patio = new THREE.Group()
  patio.name = 'Terrasse du Caveau de Riquewihr'
  patio.add(...root.children.slice(patioStart))
  root.add(patio)
  const floorStart = root.children.length
  pave(new THREE.BoxGeometry(0.68, 0.1, 0.76), indoorTiles, ['#b98272', '#6f8d9f'])
  const indoor = new THREE.Group()
  indoor.name = 'Carrelage intérieur du Caveau'
  indoor.add(...root.children.slice(floorStart))
  root.add(indoor)
  const wallStart = root.children.length
  box('#748276', [10.1, 4, 0.16], [-2.7, 2, -5.92])
  box(plinth, [10.1, 1, 0.21], [-2.7, 0.5, -5.81])
  box('#788479', [0.18, 3.7, 7.8], [-7.73, 1.85, -1.95])
  for (let x = -6.9; x < 3; x += 2.2) box(wood, [0.18, 0.27, 1.15], [x, 3.81, -5.27])

  const walls = new THREE.Group()
  walls.name = 'Murs du Caveau et traverses du plafond'
  walls.add(...root.children.slice(wallStart))
  root.add(walls)

  const frontStart = root.children.length
  const frontZ = 1.36

  function buildFacadeBays() {
    for (const [x, width] of [
      [-7.38, 0.72],
      [-2.28, 0.78],
      [0.92, 0.78],
    ]) {
      box(plinth, [width, 0.78, 0.48], [x, 0.39, frontZ])
      box(stone, [width, 3.28, 0.43], [x, 2.42, frontZ])
      for (let row = 0; row < 6; row++)
        box('#ab9e85', [width, 0.025, 0.016], [x, 1.06 + row * 0.48, frontZ + 0.224])
    }
    box(stone, [9.05, 0.66, 0.44], [-3.22, 3.73, frontZ])
    box(plinth, [4.38, 0.72, 0.52], [-4.84, 0.36, frontZ])
    box(wood, [4.36, 2.39, 0.2], [-4.84, 1.93, frontZ])
    for (let col = 0; col < 7; col++) {
      for (let row = 0; row < 4; row++) {
        const glass = ['#768689', '#8e9b91', '#9caa9d', '#aba797'][
          (col * 5 + row * 3 + (col % 3)) % 4
        ]
        box(glass, [0.52, 0.49, 0.04], [-6.65 + col * 0.6, 1.08 + row * 0.55, frontZ + 0.127])
      }
    }
    box(wood, [2.28, 0.12, 0.72], [-0.67, 0.14, frontZ])
    box(wood, [2.25, 0.13, 0.115], [-0.66, 2.84, frontZ + 0.03])
    for (let stripe = 0; stripe < 13; stripe++) {
      const color = stripe % 2 ? '#4d79a5' : '#e9e9d8'
      const x = -7.46 + stripe * 0.681
      box(color, [0.683, 0.065, 1.7], [x, 3.36, 2.34]).rotation.x = 0.22
      box(color, [0.684, 0.26, 0.075], [x, 3.04, 3.17])
    }
  }
  buildFacadeBays()

  const signZ = 3.17
  box(iron, [1.76, 0.06, 0.08], [0.07, 4.93, signZ])
  box(iron, [0.055, 0.06, 1.66], [0.94, 4.93, 2.33])
  box(stone, [0.54, 1.32, 0.42], [0.92, 4.28, frontZ])
  box(iron, [1.55, 0.92, 0.1], [0, 4.09, signZ])
  box('#e0cb9a', [1.43, 0.8, 0.07], [0, 4.09, signZ + 0.058])
  ovoid(iron, [0.25, 0.205, 0.06], { at: [0, 4.12, signZ + 0.107] })
  for (const side of [-1, 1]) {
    box(iron, [0.047, 0.43, 0.06], [side * 0.61, 4.71, signZ])
    tube({
      color: iron,
      top: 0,
      bottom: 0.101,
      height: 0.18,
      at: [side * 0.164, 4.3, signZ + 0.107],
      sides: 3,
    })
    ovoid('#d7ba82', [0.033, 0.022, 0.018], { at: [side * 0.085, 4.15, signZ + 0.166] })
    box(iron, [0.036, 0.31, 0.025], [side * 0.49, 4.09, signZ + 0.109])
    const scroll = Array.from({ length: 19 }, (_, index) => {
      const fraction = index / 18
      const angle = fraction * Math.PI * 1.75
      const radius = 0.22 * (1 - 0.74 * fraction)
      return new THREE.Vector3(
        side * (0.32 + radius * Math.cos(angle)),
        4.94 + radius * Math.sin(angle),
        signZ,
      )
    })
    mesh(
      'volute-' + side,
      () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(scroll), 18, 0.019, 6),
      { color: iron, at: [0, 0, 0] },
    )
  }
  for (const dx of [-0.05, 0, 0.05])
    box(iron, [0.028, 0.094, 0.028], [-0.49 + dx, 4.24, signZ + 0.11])
  ovoid(iron, [0.083, 0.105, 0.026], { at: [0.49, 4.23, signZ + 0.112] })

  const front = new THREE.Group()
  front.name = 'Façade et enseigne du Caveau de Riquewihr'
  front.add(...root.children.slice(frontStart))
  root.add(front)

  function stool({
    x,
    z,
    color,
    back = false,
  }: {
    x: number
    z: number
    color: string
    back?: boolean
  }) {
    tube({ color: wood, top: 0.075, bottom: 0.092, height: 0.52, at: [x, 0.4, z] })
    tube({ color, top: 0.28, bottom: 0.28, height: 0.07, at: [x, 0.71, z], sides: 10 })
    if (back) {
      for (const offset of [-0.19, 0.19])
        box(wood, [0.053, 0.4, 0.06], [x + offset, 0.92, z + 0.19])
      box(color, [0.48, 0.155, 0.06], [x, 1.09, z + 0.19])
    }
  }
  for (const x of [-5.64, -3.4]) {
    tube({ color: wood, top: 0.067, bottom: 0.095, height: 0.95, at: [x, 0.63, 4.41] })
    tube({ color: '#aa8c64', top: 0.57, bottom: 0.57, height: 0.1, at: [x, 1.13, 4.41], sides: 14 })
    stool({ x: x - 0.72, z: 4.69, color: '#b49b77', back: true })
    stool({ x: x + 0.72, z: 4.69, color: '#b49b77', back: true })
  }
  tube({ color: wood, top: 0.026, bottom: 0.035, height: 2.72, at: [-5.64, 1.47, 4.41] })
  tube({
    color: '#e1d7b4',
    top: 0.035,
    bottom: 1.08,
    height: 0.31,
    at: [-5.64, 2.74, 4.41],
    sides: 10,
  })
  box(wood, [0.61, 1.02, 0.07], [0.91, 0.69, 3.85]).rotation.x = -0.18
  box('#424939', [0.51, 0.77, 0.07], [0.91, 0.75, 3.9]).rotation.x = -0.18

  patio.add(...root.children.slice(root.children.indexOf(front) + 1))

  const drinksStart = root.children.length
  box(wood, [6.8, 1, 0.98], [-2.72, 0.59, -3.72])
  box('#a9835d', [7.03, 0.145, 1.15], [-2.72, 1.14, -3.71])
  for (let i = 0; i < 5; i++) stool({ x: -5.3 + i * 1.26, z: -2.58, color: '#ad664e' })
  for (const x of [-4.85, -3.55]) {
    tube({
      color: '#e3d3ab',
      top: 0.32,
      bottom: 0.34,
      height: 0.07,
      at: [x, 1.25, -3.48],
      sides: 16,
    })
    ovoid('#c59c53', [0.245, 0.086, 0.245], { at: [x, 1.31, -3.48] })
  }
  for (const x of [-5.1, -3.15, -1.2]) {
    tube({ color: iron, top: 0.023, bottom: 0.023, height: 0.75, at: [x, 3.53, -3.98], sides: 6 })
    tube({
      color: '#a37155',
      top: 0.12,
      bottom: 0.33,
      height: 0.26,
      at: [x, 3.08, -3.98],
      sides: 14,
    })
    ovoid('#efc884', [0.14, 0.091, 0.14], { at: [x, 2.96, -3.98] })
  }

  const drinks = new THREE.Group()
  drinks.name = 'Bar du Caveau, tabourets et suspensions'
  drinks.add(...root.children.slice(drinksStart))
  root.add(drinks)

  const washStart = root.children.length
  box('#788479', [4.5, 3.12, 0.14], [5.66, 1.56, -5.91])
  box(wood, [3.95, 1.02, 1.37], [5.55, 0.59, -4.55])
  box('#c7b695', [4.16, 0.13, 1.51], [5.55, 1.12, -4.54])
  box(steel, [1.53, 0.16, 0.89], [4.75, 1.21, -4.51])
  box('#576a66', [1.2, 0.03, 0.61], [4.75, 1.306, -4.51])

  function furnishWashroom() {
    tube({ color: steel, top: 0.05, bottom: 0.05, height: 0.46, at: [4.72, 1.46, -4.93] })
    box(steel, [0.1, 0.095, 0.39], [4.72, 1.67, -4.77])
    for (let i = 0; i < 6; i++) {
      box(steel, [0.035, 0.047, 0.65], [5.72 + i * 0.13, 1.213, -4.58])
      tube({
        color: '#e7dec1',
        top: 0.25,
        bottom: 0.253,
        height: 0.045,
        at: [6.92, 1.21 + i * 0.052, -4.51],
        sides: 12,
      })
      ovoid('#e9e7da', [0.064, 0.047, 0.069], {
        at: [4.43 + (i % 3) * 0.25, 1.32, -4.63 + Math.floor(i / 3) * 0.2],
      })
    }
    for (const [x, color] of [
      [6.2, '#536647'],
      [6.48, '#74664a'],
    ] as const) {
      tube({ color, top: 0.105, bottom: 0.105, height: 0.32, at: [x, 1.36, -4.98] })
      tube({ color, top: 0.038, bottom: 0.046, height: 0.18, at: [x, 1.61, -4.98] })
    }
  }
  furnishWashroom()
  stool({ x: 5.58, z: -2.61, color: '#a34740' })
  const wash = new THREE.Group()
  wash.name = 'Travée de lavage du Caveau de Riquewihr'
  wash.add(...root.children.slice(washStart))
  root.add(wash)
  return root
}
