import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

const cabinet = '#33262a'
const recess = '#1c171d'
const brass = '#bd9252'
const red = '#8a303b'
const darkRed = '#522631'
const cream = '#bdad95'

function illuminate(mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>) {
  mesh.material.emissive.copy(mesh.material.color)
  mesh.material.emissiveIntensity = 0.48
  return mesh
}

export function slotMachine(display: string, reelOffset: number) {
  const { root, box, tube } = atlasKit()
  box(recess, [0.71, 0.09, 0.72], [0, 0.045, 0.02])
  box(cabinet, [0.65, 1.76, 0.58], [0, 0.96, 0])
  box(darkRed, [0.56, 0.59, 0.025], [0, 0.38, 0.296])
  box(brass, [0.46, 0.018, 0.018], [0, 0.16, 0.313])
  box(brass, [0.172, 0.081, 0.032], [0, 0.69, 0.306])
  box(recess, [0.129, 0.029, 0.02], [0, 0.69, 0.329])

  box(brass, [0.605, 0.36, 0.047], [0, 1.43, 0.3])
  box(recess, [0.551, 0.304, 0.022], [0, 1.43, 0.33])
  const symbols = ['#903751', '#62755c', '#9c613e']
  for (const [index, x] of [-0.17, 0, 0.17].entries()) {
    const drum = tube({
      color: '#fff0cb',
      top: 0.125,
      bottom: 0.125,
      height: 0.145,
      at: [x, 1.43, 0.243],
      sides: 20,
    })
    drum.rotation.z = Math.PI / 2
    illuminate(drum)
    const ink = symbols[(index + reelOffset) % symbols.length]
    const symbol = box(ink, [0.072, 0.072, 0.012], [x, 1.43, 0.369])
    symbol.rotation.z = Math.PI / 4
    box(ink, [0.062, 0.011, 0.013], [x, 1.503, 0.344]).rotation.x = -0.55
    box(ink, [0.062, 0.011, 0.013], [x, 1.357, 0.344]).rotation.x = 0.55
  }

  box(cabinet, [0.65, 0.26, 0.54], [0, 1.89, -0.02]).rotation.x = -0.12
  box(brass, [0.582, 0.232, 0.032], [0, 1.854, 0.286]).rotation.x = -0.12
  illuminate(box(display, [0.516, 0.165, 0.02], [0, 1.854, 0.31])).rotation.x = -0.12
  for (const x of [-0.19, 0.19]) {
    box('#ffefd8', [0.014, 0.106, 0.01], [x, 1.853, 0.324]).rotation.x = -0.12
  }

  box(brass, [0.635, 0.12, 0.355], [0, 1.046, 0.386]).rotation.x = 0.39
  box(recess, [0.597, 0.058, 0.319], [0, 1.092, 0.398]).rotation.x = 0.39
  for (const [index, x] of [-0.18, -0.065, 0.05, 0.22].entries()) {
    const button = tube({
      color: index === 3 ? '#dc8d8a' : '#f7d695',
      top: 0.033,
      bottom: 0.04,
      height: 0.026,
      at: [x, 1.105, 0.453],
      sides: 12,
    })
    button.rotation.x = 0.39
  }
  return root
}

function floor({ box }: ReturnType<typeof atlasKit>) {
  box('#35282f', [10.5, 0.28, 8.65], [0, -0.14, 0])
  box('#42343c', [10.35, 0.025, 8.5], [0, 0, 0])
  for (const z of [-1.745, 2.71]) {
    box('#69313b', [10.33, 0.015, 1.6], [0, 0.018, z])
    for (const offset of [-0.68, 0.68]) {
      box('#955b52', [10.32, 0.009, 0.024], [0, 0.029, z + offset])
      box('#4e313a', [10.32, 0.009, 0.04], [0, 0.029, z + offset * 1.1])
    }
  }
  for (const z of [-3.6, 0.84]) {
    box('#241f25', [10.32, 0.024, 1.65], [0, 0.024, z + 0.12])
  }
}

function walls({ box }: ReturnType<typeof atlasKit>) {
  box(darkRed, [10.5, 3.88, 0.22], [0, 1.94, -4.215])
  box(darkRed, [0.22, 3.88, 4.48], [-5.14, 1.94, -2.055])
  box('#bb9c7d', [10.15, 0.19, 0.17], [0, 3.49, -4.05])
  box('#bb9c7d', [0.17, 0.19, 4.42], [-4.99, 3.49, -2.08])

  for (const x of [-3.85, -1.28, 1.28, 3.85]) {
    box('#624047', [2.28, 2.83, 0.04], [x, 1.49, -4.08])
    box('#482b36', [2.24, 0.27, 0.03], [x, 2.965, -4.06])
    box('#78605a', [1.95, 0.022, 0.018], [x, 3.103, -4.035])
  }
}

function structure({ root, box, tube }: ReturnType<typeof atlasKit>) {
  for (const x of [-4.98, 0, 4.98]) {
    box(red, [0.3, 3.52, 0.32], [x, 1.76, -3.945])
    box(cream, [0.46, 0.25, 0.48], [x, 3.48, -3.945])
    box(darkRed, [0.41, 0.15, 0.43], [x, 0.09, -3.945])
  }
  box('#81434b', [10.5, 0.25, 0.51], [0, 3.76, -3.94])
  box('#a66e5e', [10.5, 0.065, 0.54], [0, 3.64, -3.94])
  for (const x of [-3.83, -1.28, 1.28, 3.83]) {
    box(cream, [0.15, 0.36, 0.16], [x, 3.37, -3.9])
  }

  box(red, [0.3, 3.52, 0.32], [-4.99, 1.76, 0.03])
  box(cream, [0.46, 0.25, 0.48], [-4.99, 3.48, 0.03])
  box(darkRed, [0.41, 0.15, 0.43], [-4.99, 0.09, 0.03])
  box('#81434b', [0.49, 0.25, 4.34], [-4.99, 3.76, -1.99])
  box('#723940', [6.9, 0.21, 0.34], [-1.69, 3.77, 0.03])

  for (const [x, z] of [
    [-2.55, -3.7],
    [2.55, -3.7],
    [-2.7, 0.03],
    [0.4, 0.03],
  ]) {
    tube({ color: brass, top: 0.207, bottom: 0.17, height: 0.12, at: [x, 3.625, z], sides: 16 })
    illuminate(
      tube({
        color: '#ffdb91',
        top: 0.143,
        bottom: 0.143,
        height: 0.028,
        at: [x, 3.56, z],
        sides: 16,
      }),
    )
    const light = new THREE.PointLight('#ffbf72', 12, 5)
    light.position.set(x, 3.49, z)
    root.add(light)
  }
}

function seat({ box, tube }: ReturnType<typeof atlasKit>) {
  box('#542934', [0.44, 0.08, 0.42], [0, 0.54, 0])
  box('#a15051', [0.46, 0.08, 0.44], [0, 0.6, 0])
  tube({ color: '#625252', top: 0.04, bottom: 0.053, height: 0.48, at: [0, 0.263, 0], sides: 10 })
  tube({ color: '#493d44', top: 0.166, bottom: 0.188, height: 0.047, at: [0, 0.043, 0], sides: 12 })
}

export function casinoSeat() {
  const kit = atlasKit()
  seat(kit)
  return kit.root
}

export function buildCasinoFixtures() {
  const kit = atlasKit()
  const { root } = kit

  const machines = ['#e7b864', '#c885a2', '#f0d7a7'].map(slotMachine)
  const seatModel = casinoSeat()
  // Deux files ouvertes sur une bande de circulation, d’après les vues intérieures de l’ép. 66.
  for (const [row, { start, count, z }] of [
    { start: -4.35, count: 10, z: -3.63 },
    { start: -4.32, count: 8, z: 0.81 },
  ].entries()) {
    for (let index = 0; index < count; index++) {
      const x = start + index * 0.925 + (index >= 5 ? 0.38 : 0)
      const post = machines[(index + row) % machines.length].clone()
      post.position.set(x, 0.037, z)
      const stool = seatModel.clone()
      stool.position.set(x, 0.024, z + 1.02)
      const pair = new THREE.Group()
      pair.add(post, stool)
      root.add(pair)
    }
  }
  return root
}

export function buildCasinoFinishes() {
  const paving = atlasKit()
  const finish = atlasKit()
  paving.root.name = 'Sol et tapis de la salle de jeu'
  finish.root.name = 'Boiseries, piliers, poutres et luminaires de Dorias'
  floor(paving)
  walls(finish)
  structure(finish)
  return { floor: paving.root, structure: finish.root }
}

export function build(): THREE.Group {
  const root = new THREE.Group()
  root.name = 'Casino de Dorias · salle de jeu en coupe (2011)'
  const finishes = buildCasinoFinishes()
  root.add(finishes.floor, finishes.structure, buildCasinoFixtures())
  return root
}
