import * as THREE from 'three'
import type { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { paving, traveller } from './aiaiPaving'

type Kit = ReturnType<typeof atlasKit>

export function addMangaBuilding(kit: Kit, onTerrain = false) {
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
  paving({
    kit,
    width: 10.24,
    rows: 11,
    front: 4.97,
    colors: ['#b9b0a5', '#cabfb0', '#afa7a1', '#c0b9ad'],
  })
  const pavers = section('Parvis pavé', paversStart)

  const stepsStart = kit.root.children.length
  const facadeZ = 0.87
  const platformTop = 0.82
  const stairWidth = 6.6

  function addEntranceSteps() {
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
  }
  addEntranceSteps()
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
  traveller({ kit, x: -2.74, z: 1.39, ground: platformTop, coat: '#78757c' })
  traveller({ kit, x: 0.91, z: 1.19, ground: platformTop, coat: '#8e817a' })
  traveller({ kit, x: 2.7, z: 2.28, ground: 0.655, coat: '#696970' })
  const visitors = section('Voyageurs', visitorsStart)
  return { pavers, steps, portal, roof, tower, visitors }
}
