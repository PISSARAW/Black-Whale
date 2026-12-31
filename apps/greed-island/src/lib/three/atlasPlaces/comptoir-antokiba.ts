import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

export function build(): THREE.Group {
  const { root, box, mesh } = atlasKit()
  root.name = 'Comptoir d’échange d’Antokiba'

  const plaster = '#dacbb4'
  const limestone = '#c9ae8b'
  const wine = '#8d4b44'
  const darkWood = '#473b32'
  const glass = new THREE.MeshStandardMaterial({
    color: '#b8d5ca',
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
    roughness: 0.25,
  })

  box('#6e5c4c', [10.8, 0.28, 7.24], [0, -0.15, 0.27])
  box('#88775f', [10.7, 0.08, 5.66], [0, -0.035, -0.48])
  const tiles = ['#c5b496', '#d2c2a5', '#d9c9ae', '#cbbb9e']

  function layExchangeTiles() {
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 13; col++) {
        box(
          tiles[(col + row * 3) % tiles.length],
          [0.8, 0.045, 0.78],
          [(col - 6) * 0.819, 0.012, (row - 3) * 0.8 - 0.48],
        )
      }
    }
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 15; col++) {
        box(
          tiles[(col * 3 + row + 1) % tiles.length],
          [0.675, 0.065, 0.47],
          [(col - 7) * 0.69 + (row === 1 ? 0.14 : -0.14), -0.005, 2.62 + row * 0.485],
        )
      }
    }
  }
  layExchangeTiles()

  // La coupe ouvre la façade à droite de la travée conservée et retire la toiture.
  box(plaster, [10.66, 3.78, 0.28], [0, 1.91, -3.22])
  box(plaster, [0.28, 3.78, 5.6], [-5.19, 1.91, -0.34])
  box(limestone, [10.72, 0.11, 0.33], [0, 3.83, -3.22])
  box(limestone, [0.33, 0.11, 5.55], [-5.19, 3.83, -0.33])
  box(wine, [10.45, 0.24, 0.08], [0, 0.17, -3.04])
  box(wine, [0.08, 0.24, 5.35], [-5.01, 0.17, -0.34])

  const archX = -2.51
  const spring = 2.12
  const radius = 0.98
  const facadeZ = 2.05
  mesh(
    'linteau cintré',
    () => {
      const shape = new THREE.Shape().moveTo(-5.33, spring).lineTo(archX - radius, spring)
      shape.absarc(archX, spring, radius, Math.PI, 0, true)
      shape.lineTo(-1.16, spring).lineTo(-1.16, 3.78).lineTo(-5.33, 3.78).closePath()
      return new THREE.ExtrudeGeometry(shape, { depth: 0.54, bevelEnabled: false })
    },
    { color: plaster, at: [0, 0, facadeZ] },
  )
  box(plaster, [0.37, 2.12, 0.54], [-1.345, 1.06, 2.32])
  box(plaster, [0.22, 2.12, 0.54], [-5.22, 1.06, 2.32])
  box(wine, [4.17, 0.07, 0.045], [-3.245, 3.42, 2.614])
  box(wine, [4.17, 0.07, 0.045], [-3.245, 3.62, 2.614])
  box(darkWood, [1.93, 0.06, 0.68], [archX, 0.031, 2.32])
  for (const side of [-1, 1]) {
    box(limestone, [0.19, spring, 0.14], [archX + side * 1.065, spring / 2, 2.612])
  }
  for (let index = 0; index < 11; index++) {
    const angle = ((index + 0.5) * Math.PI) / 11
    box(
      index === 5 ? '#dbc4a1' : limestone,
      [0.29, 0.19, 0.14],
      [archX + Math.cos(angle) * 1.065, spring + Math.sin(angle) * 1.065, 2.612],
    ).rotation.z = angle - Math.PI / 2
  }

  const windowX = -4.3
  box(wine, [1.62, 0.71, 0.54], [windowX, 0.355, 2.32])
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      box(
        row % 2 ? '#a86952' : '#9a594a',
        [0.35, 0.148, 0.035],
        [windowX + (col - 1.5) * 0.375 + (row % 2 ? 0.047 : -0.047), 0.103 + row * 0.168, 2.6],
      )
    }
  }
  box(limestone, [1.7, 0.12, 0.69], [windowX, 0.744, 2.32])
  box(darkWood, [1.64, 0.1, 0.16], [windowX, 2.09, 2.44])
  box(darkWood, [1.64, 0.07, 0.16], [windowX, 1.48, 2.44])
  for (const x of [-5.08, -4.3, -3.52]) {
    box(darkWood, [0.074, 1.3, 0.16], [x, 1.44, 2.44])
  }
  box('#b8d5ca', [1.55, 1.26, 0.025], [windowX, 1.443, 2.44]).material = glass

  const fixtures = buildAntokibaExchangeFittings()
  root.add(fixtures.cases, fixtures.mapWall, fixtures.desk)
  return root
}

function mapOutline() {
  const shape = new THREE.Shape()
    .moveTo(-0.2, -0.02)
    .lineTo(-0.13, 0.092)
    .lineTo(-0.04, 0.076)
    .lineTo(0.008, 0.13)
    .lineTo(0.18, 0.082)
    .lineTo(0.12, -0.013)
    .lineTo(0.16, -0.072)
    .lineTo(-0.018, -0.11)
    .lineTo(-0.075, -0.067)
    .closePath()
  return new THREE.ShapeGeometry(shape)
}

export function buildAntokibaExchangeFittings() {
  const { root, box, mesh } = atlasKit()
  const limestone = '#c9ae8b'
  const wine = '#8d4b44'
  const timber = '#654a38'
  const darkWood = '#473b32'
  const brass = '#ad8d58'
  const paper = '#e9d8b3'
  const glass = new THREE.MeshStandardMaterial({
    color: '#b8d5ca',
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
    roughness: 0.25,
  })

  function installDisplayCases() {
    // Les deux vitrines encadrent une allée dans l’axe du seuil.
    for (const x of [-3.82, -1.15]) {
      box(timber, [1.12, 0.68, 2.05], [x, 0.37, -0.32])
      box(darkWood, [1.18, 0.09, 2.11], [x, 0.12, -0.32])
      box(limestone, [1.19, 0.08, 2.12], [x, 0.75, -0.32])
      for (const z of [-0.96, -0.31, 0.34]) {
        box('#767962', [0.77, 0.025, 0.48], [x, 0.802, z])
        box(paper, [0.69, 0.025, 0.4], [x, 0.826, z])
        mesh('contour de carte', mapOutline, {
          color: '#8a9b70',
          at: [x - 0.07, 0.843, z],
        }).rotation.set(-Math.PI / 2, 0, z * 0.45)
        box(brass, [0.115, 0.013, 0.065], [x + 0.21, 0.846, z + 0.095])
      }
      for (const z of [-1.34, 0.7]) {
        box(brass, [1.11, 0.037, 0.037], [x, 1.015, z])
        box('#b8d5ca', [1.08, 0.215, 0.018], [x, 0.908, z]).material = glass
        for (const dx of [-0.55, 0.55]) box(brass, [0.035, 0.235, 0.035], [x + dx, 0.906, z])
      }
      for (const dx of [-0.55, 0.55]) {
        box(brass, [0.035, 0.037, 2.04], [x + dx, 1.015, -0.32])
        box('#b8d5ca', [0.018, 0.215, 2.02], [x + dx, 0.908, -0.32]).material = glass
      }
      box('#b8d5ca', [1.085, 0.023, 2.02], [x, 1.016, -0.32]).material = glass
    }
  }
  installDisplayCases()

  const cases = new THREE.Group()
  cases.add(...root.children)
  box(timber, [4.12, 2.73, 0.24], [-2.84, 1.54, -2.985])
  for (const y of [0.89, 1.62, 2.35]) {
    box(darkWood, [4.18, 0.07, 0.36], [-2.84, y - 0.33, -2.905])
    for (let col = 0; col < 5; col++) {
      const x = -4.4 + col * 0.78
      box(paper, [0.66, 0.53, 0.035], [x, y, -2.84])
      mesh('contour de carte', mapOutline, {
        color: '#a2a27a',
        at: [x - 0.035, y + 0.045, -2.818],
      }).rotation.z = col % 2 ? 0.23 : -0.14
      box('#987459', [0.19, 0.028, 0.014], [x + 0.12, y - 0.16, -2.814])
      for (const dx of [-0.29, 0.29]) {
        for (const dy of [-0.216, 0.216])
          box(brass, [0.038, 0.038, 0.021], [x + dx, y + dy, -2.813])
      }
    }
  }

  const mapWall = new THREE.Group()
  mapWall.add(...root.children)
  // Le tableau et le plateau sombre signalent le poste de renseignements.
  box(wine, [4.64, 2.17, 0.11], [2.67, 2.36, -3.02])
  box(timber, [4.05, 1.65, 0.15], [2.67, 2.44, -2.94])
  box(paper, [3.87, 1.47, 0.08], [2.67, 2.44, -2.845])
  for (let row = 0; row < 4; row++) {
    box('#a48a6f', [3.77, 0.018, 0.012], [2.67, 1.89 + row * 0.3, -2.797])
    for (let col = 0; col < 8; col++) {
      const x = 1.06 + col * 0.46
      const y = 2.02 + row * 0.3
      box('#766448', [0.13 + ((row + col) % 3) * 0.045, 0.028, 0.015], [x, y, -2.79])
      box(
        '#a18b68',
        [0.084 + ((row * 2 + col) % 3) * 0.025, 0.019, 0.015],
        [x - 0.04, y - 0.056, -2.788],
      )
    }
  }
  for (let col = 0; col < 7; col++) {
    box('#ad9775', [0.014, 1.28, 0.012], [1.291 + col * 0.46, 2.45, -2.797])
  }
  box(timber, [4.3, 0.88, 0.95], [2.68, 0.485, -0.94])
  box(darkWood, [4.55, 0.155, 1.15], [2.68, 1.002, -0.94])
  box(darkWood, [4.38, 0.09, 1.02], [2.68, 0.11, -0.94])
  for (const x of [1.3, 2.68, 4.06]) {
    box('#a17855', [1.18, 0.54, 0.045], [x, 0.51, -0.448])
    box('#79583f', [1.05, 0.41, 0.027], [x, 0.51, -0.417])
  }
  box('#746b51', [0.64, 0.055, 0.4], [3.48, 1.108, -0.97])
  box('#5a635b', [0.64, 0.34, 0.052], [3.48, 1.26, -0.837]).rotation.x = -0.42
  box(paper, [0.49, 0.023, 0.32], [1.61, 1.092, -0.76]).rotation.y = 0.16
  box('#bd9c6f', [0.36, 0.019, 0.26], [2.14, 1.091, -0.91]).rotation.y = -0.24

  return { cases, mapWall, desk: root }
}
