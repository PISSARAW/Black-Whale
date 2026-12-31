import { storeAtlasHouse } from '@black-whale/island-kit/three/atlasHouseRegistry'
import type * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

export function build(onTerrain = false, openHouses = false): THREE.Group {
  const { root, box, tube, gable } = atlasKit()
  root.name = 'Antokiba · annonces, rassemblement et tournoi'

  // Les trois socles isolent des cadrages dont les liaisons restent indéterminées.
  if (!onTerrain) {
    box('#9e8d75', [10, 0.6, 9], [-16, -0.3, -5])
    box('#938a78', [13, 0.65, 12], [-2.7, -0.325, -4.8])
    box('#6b7867', [19, 0.7, 18], [15.2, -0.35, 2.8])
  }

  const mortar = '#645147'
  const plaster = '#d9aa77'
  const frame = '#764c3d'
  const firstBuilding = root.children.length
  if (openHouses)
    storeAtlasHouse(root, {
      at: [-16, -6.8],
      size: [9.4, 4.7, 3.8],
      wall: plaster,
      roof: '#9b514a',
      floors: 2,
      use: 'hall',
      name: 'Maison des annonces',
    })
  box('#b77c67', [9.4, 2.5, 3.8], [-16, 1.25, -6.8])
  box(plaster, [9.3, 2.2, 3.75], [-16, 3.6, -6.8])
  gable('#9b514a', [9.8, 2, 4], [-16, 4.7, -6.8])
  for (const x of [-20.5, -18.3, -16, -13.7, -11.5]) {
    box(frame, [0.18, 2.2, 0.12], [x, 3.6, -4.89])
    if (x === -11.5) continue
    box('#4d4946', [0.85, 0.95, 0.12], [x + 1.1, 3.72, -4.86])
    box('#d7ba88', [0.075, 0.88, 0.13], [x + 1.1, 3.72, -4.83])
  }
  box(frame, [9.4, 0.16, 0.14], [-16, 2.55, -4.89])
  box(mortar, [4.1, 1.96, 0.24], [-14.45, 1.4, -4.78])
  box('#ebdfbb', [3.84, 1.72, 0.08], [-14.45, 1.4, -4.62])
  box('#9c664d', [3.54, 0.2, 0.025], [-14.45, 2.01, -4.57])

  function addStorefrontDetails() {
    for (const x of [-15.34, -14.45, -13.56]) {
      box('#ad9b7c', [0.044, 1.1, 0.025], [x, 1.26, -4.57])
    }
    for (const y of [0.83, 1.12, 1.41, 1.7]) {
      box('#ad9b7c', [3.56, 0.035, 0.025], [-14.45, y, -4.57])
    }
    for (let i = 0; i < 13; i++) {
      const x = -20.1 + (i % 5) * 0.63
      const y = 0.74 + Math.floor(i / 5) * 0.53 + Math.sin(i * 2) * 0.1
      const sheet = box(
        i % 3 ? '#e5cda9' : '#eadfc7',
        [0.36 + (i % 2) * 0.09, 0.39, 0.025],
        [x, y, -4.88],
      )
      sheet.rotation.z = Math.sin(i * 4) * 0.12
    }

    if (openHouses)
      for (const part of root.children.slice(firstBuilding)) part.userData.closedShell = true
  }
  addStorefrontDetails()
  const limestone = '#c9b797'

  function buildContestSteps() {
    for (let i = 0; i < 6; i++) {
      const height = 0.28 * (i + 1)
      box(i % 2 ? '#c1ae91' : limestone, [11.4, height, 0.69], [-2.9, height / 2, -5.15 - i * 0.65])
    }
    box(limestone, [11.4, 1.7, 1.1], [-2.9, 0.85, -9])
    box('#d9b670', [11.5, 3.5, 0.66], [-2.9, 2.3, -9.93])
    for (const x of [-5.2, -0.8]) {
      box('#5d5750', [1.52, 1.58, 0.11], [x, 2.39, -9.54])
      tube({
        color: '#5d5750',
        top: 0.76,
        bottom: 0.76,
        height: 0.1,
        at: [x, 3.17, -9.54],
        sides: 16,
      }).rotation.x = Math.PI / 2
    }
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 10; col++) {
        const tone = ['#b2a48a', '#b9aa8f', '#c4b598'][(row * 2 + col) % 3]
        const tile = box(
          tone,
          [1.055, 0.07, 0.69],
          [-7.9 + col * 1.1 + (row % 2) * 0.31, 0.025, -4.53 + row * 0.77],
        )
        tile.rotation.y = Math.sin(col * 5 + row * 3) * 0.085
      }
    }
  }
  buildContestSteps()

  box('#7f886a', [17.6, 0.12, 16.8], [15.2, 0.058, 2.85])
  box('#c9c1a8', [17.7, 5, 0.68], [15.2, 2.5, -5.75])
  box('#554e43', [17.6, 0.22, 0.76], [15.2, 3.58, -5.75])

  function addContestGroundDetails() {
    for (let i = 0; i < 11; i++) {
      const x = 7.65 + i * 1.51
      box('#ad6553', [1.26, 2.82, 0.12], [x, 1.9, -5.36])
      box('#534d45', [0.32, 0.42, 0.13], [x, 4.19, -5.34])
    }
    for (const side of [-1, 1]) {
      for (let row = 0; row < 5; row++) {
        const height = 0.41 * (row + 1)
        const x = 15.2 + side * (4.6 + row * 0.79)
        box('#8d9781', [0.84, height, 14.8], [x, height / 2, 3.2])
      }
    }
    for (let i = 0; i < 14; i++) {
      box(i % 3 ? '#c4a581' : '#b59676', [0.46, 0.23, 3.3], [12.1 + i * 0.48, 0.94, -0.7])
    }
    for (const x of [12.4, 15.2, 18]) {
      for (const z of [-2, 0.55]) box(frame, [0.25, 0.82, 0.29], [x, 0.41, z])
    }
    box('#5a4b3b', [5.45, 2.5, 0.22], [15.2, 2.08, -2.72])
    box('#547f65', [5.11, 2.17, 0.08], [15.2, 2.08, -2.57])
    for (const x of [14.23, 15.2, 16.17]) box('#c5d0aa', [0.04, 1.64, 0.018], [x, 2, -2.52])
    for (const y of [1.46, 1.94, 2.42]) box('#c5d0aa', [4.38, 0.04, 0.018], [15.2, y, -2.52])
  }
  addContestGroundDetails()
  return root
}
