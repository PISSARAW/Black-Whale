import { storeAtlasHouse } from '../atlasHouseRegistry'
import type { Group } from 'three'
import { atlasKit } from '../atlasKit'

export function build(onTerrain = false, openHouses = false): Group {
  const { root, box, tube, ovoid, gable, tree } = atlasKit()
  root.name = 'Village des faux bandits'

  // Extérieur bleu et pièce chaude de 2011. Le plan du hameau et la coupe sont interprétés.
  if (!onTerrain)
    tube({ color: '#374843', top: 16, bottom: 15.8, height: 0.6, at: [0, -0.3, 0], sides: 24 })
  ovoid('#58605a', [3.3, 0.08, 7.5], { at: [-2.7, 0.02, 6] })
  for (const [x, z, height] of [
    [-10, 5, 9],
    [9, 7, 10.4],
    [-8, -5, 9],
    [11, -4, 8.6],
    [6, -12, 8.5],
    [0, -12.4, 9.2],
    [-10, -9, 8.4],
    [-13, 1, 7.5],
  ]) {
    tree([x, 0, z], height, '#334e53')
    for (let i = 0; i < 4; i++) {
      const bearing = 0.3 + (i * Math.PI) / 2
      const rootTip = ovoid('#514f4c', [0.26, 0.19, 1.2], {
        at: [x + Math.sin(bearing) * 0.8, 0.13, z + Math.cos(bearing) * 0.8],
        angular: true,
      })
      rootTip.rotation.y = bearing
    }
  }
  for (let i = 0; i < 13; i++) {
    const side = i % 2 ? -1 : 1
    ovoid(i % 3 ? '#53605b' : '#66716a', [0.4, 0.16, 0.27], {
      at: [-2.7 + side * (2.6 + (i % 3) * 0.55), 0.11, 12 - i * 0.87],
      angular: true,
    })
  }

  function addVillageBuildings() {
    for (const [x, z, w] of [
      [-8.3, -7, 5.4],
      [8, -8.3, 4.7],
    ]) {
      if (openHouses)
        storeAtlasHouse(root, {
          at: [x, z],
          size: [w, 2.45, 4.3],
          wall: '#4f5557',
          roof: '#383f49',
          floors: 1,
          use: 'home',
          name: 'Maison du village des faux bandits',
        })
      const start = root.children.length
      box('#4f5557', [w, 2.45, 4.3], [x, 1.275, z])
      gable('#383f49', [w + 1.25, 1.65, 5.5], [x, 2.5, z])
      box('#4e4648', [1, 1.65, 0.09], [x, 0.9, z + 2.18])
      if (openHouses)
        for (const part of root.children.slice(start)) part.userData.closedShell = true
    }
  }
  addVillageBuildings()
  if (onTerrain) return root

  root.add(buildCommonHouse())
  return root
}

export function buildCommonHouse() {
  const { root, box, tube, gable } = atlasKit()
  root.name = 'Maison commune des faux bandits'

  // La découpe de l’avant-toit et du mur donne à voir le couchage et le plancher.
  box('#57423a', [8.8, 0.33, 7.5], [0, 0.17, 0])
  for (let i = 0; i < 12; i++) {
    box(i % 3 ? '#aa7751' : '#996648', [0.71, 0.09, 7.42], [-3.96 + i * 0.72, 0.37, 0])
  }
  box('#916a52', [8.75, 2.75, 0.17], [0, 1.77, -3.69])
  box('#67524c', [0.21, 2.75, 7.4], [-4.3, 1.77, 0])
  box('#7a6257', [3.15, 2.75, 0.18], [-2.8, 1.77, 3.69])
  box('#523c34', [1.32, 2.17, 0.12], [-2.6, 1.48, 3.81])
  for (let i = 0; i < 5; i++) {
    box('#82664e', [0.019, 1.98, 0.024], [-3.14 + i * 0.22, 1.47, 3.89])
    box('#543f3b', [3.14, 0.058, 0.04], [-2.8, 0.52 + i * 0.54, 3.8])
  }
  box('#8b6954', [1.64, 0.16, 0.64], [-2.6, 0.09, 3.99])
  gable('#3e4651', [10.4, 2.18, 3.48], [0, 3.15, -2.17])
  const eave = box('#434956', [5.65, 0.17, 4.58], [-2.63, 4.19, 1.48])
  eave.rotation.z = Math.atan2(2.18, 5.2)
  for (const x of [-4.16, -1.2, 4.09]) {
    box('#664c40', [0.22, 2.77, 0.23], [x, 1.79, 3.58])
  }
  box('#6e503e', [8.6, 0.19, 0.23], [0, 3.13, 3.58])
  box('#734f39', [8.5, 0.21, 0.26], [0, 3.12, -0.48])

  for (const x of [-2.65, 0, 2.65]) {
    box('#b7c8c1', [1.79, 1.27, 0.12], [x, 1.9, -3.57])
    for (let i = -2; i <= 2; i++) box('#7e6856', [0.048, 1.28, 0.055], [x + i * 0.44, 1.9, -3.48])
    for (let i = -2; i <= 2; i++) box('#7e6856', [1.79, 0.044, 0.055], [x, 1.9 + i * 0.31, -3.48])
  }

  box('#e9ddd3', [1.8, 0.13, 3.26], [2.4, 0.5, -0.86])
  box('#fcf2e7', [1.32, 0.15, 0.62], [2.4, 0.63, -2.05])

  function furnishCommonHouse() {
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 5; col++) {
        box(
          (row + col) % 2 ? '#f0dff0' : '#8e719e',
          [0.33, 0.05, 0.32],
          [1.74 + col * 0.33, 0.585, -1.55 + row * 0.32],
        )
      }
    }
    for (const [x, z] of [
      [0.35, -1.8],
      [-1.25, -2.3],
    ]) {
      tube({ color: '#8e6752', top: 0.16, bottom: 0.11, height: 0.29, at: [x, 0.55, z] })
      tube({ color: '#60483e', top: 0.13, bottom: 0.13, height: 0.02, at: [x, 0.705, z] })
    }
  }
  furnishCommonHouse()
  return root
}
