import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

// Night forest, village opening and canyon reveal in episode 62. The route
// between the shots is a local composition and has no canonical scale.
export function build(onTerrain = false): THREE.Group {
  const { root, mesh, box, tube, ovoid, gable } = atlasKit()
  root.name = 'Forêt et relief entre Antokiba et Masadora'

  let seed = 62015
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  function lip(x: number) {
    return -6.8 + 1.15 * Math.cos(x * 0.41) + 0.45 * Math.sin(x * 0.93)
  }
  function rise(x: number, z: number) {
    return 0.42 * Math.sin(x * 0.29 + z * 0.18) + 0.22 * Math.cos(z * 0.72)
  }
  function path(z: number) {
    return 2.15 * Math.sin(z * 0.19) - 0.6
  }

  if (!onTerrain) box('#443e45', [33, 1.2, 39], [0, -6.5, 0.5])
  const land = new THREE.PlaneGeometry(1, 1, 32, 26)
  const positions = land.attributes.position
  const colors: number[] = []

  function sculptForestFloor() {
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i) * 32
      const z = THREE.MathUtils.lerp(lip(x), 19, 0.5 - positions.getY(i))
      positions.setXYZ(i, x, rise(x, z), z)
      const halfWidth = z > 1 && z < 7 ? 3.3 : 1.45
      const color = new THREE.Color(Math.abs(path(z) - x) < halfWidth ? '#92948b' : '#424b43')
      color.multiplyScalar(0.86 + random() * 0.23)
      colors.push(color.r, color.g, color.b)
    }
  }
  sculptForestFloor()
  land.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  land.computeVertexNormals()
  root.add(
    new THREE.Mesh(land, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })),
  )

  const bands = ['#8c7770', '#645965', '#a28c78', '#615460', '#79686c']

  const cutSides: number[] = []
  function formRockLayers() {
    for (let layer = 0; layer < bands.length; layer++) {
      const vertices: number[] = []
      const depth = 1.18
      for (let x = -16; x < 16; x++) {
        const top = (at: number) => [at, rise(at, lip(at)) - layer * depth, lip(at) - layer * 0.31]
        const low = (at: number) => [
          at,
          rise(at, lip(at)) - (layer + 1) * depth,
          lip(at) - (layer + 1) * 0.31,
        ]
        vertices.push(...top(x), ...low(x), ...top(x + 1), ...top(x + 1), ...low(x), ...low(x + 1))
      }
      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
      geometry.computeVertexNormals()
      root.add(
        new THREE.Mesh(
          geometry,
          new THREE.MeshStandardMaterial({ color: bands[layer], side: THREE.DoubleSide }),
        ),
      )
    }

    for (const [fromX, fromZ, toX, toZ] of [
      [-16, lip(-16), -16, 19],
      [-16, 19, 16, 19],
      [16, 19, 16, lip(16)],
    ]) {
      for (let i = 0; i < 32; i++) {
        const top = (at: number) => {
          const x = THREE.MathUtils.lerp(fromX, toX, at / 32)
          const z = THREE.MathUtils.lerp(fromZ, toZ, at / 32)
          return [x, rise(x, z), z]
        }
        const [x0, y0, z0] = top(i)
        const [x1, y1, z1] = top(i + 1)
        cutSides.push(x0, y0, z0, x0, -6, z0, x1, y1, z1, x1, y1, z1, x0, -6, z0, x1, -6, z1)
      }
    }
  }
  formRockLayers()
  const cut = new THREE.BufferGeometry()
  cut.setAttribute('position', new THREE.Float32BufferAttribute(cutSides, 3))
  cut.computeVertexNormals()
  if (!onTerrain)
    root.add(
      new THREE.Mesh(
        cut,
        new THREE.MeshStandardMaterial({ color: '#534a4b', side: THREE.DoubleSide }),
      ),
    )

  function addRockShelves() {
    for (const [x, z, width, length] of [
      [-11, -13.1, 5.2, 4],
      [-7.8, -15.8, 3.4, 4.7],
      [5.4, -15.1, 5, 4.5],
      [12.4, -12.7, 4.8, 4.8],
    ]) {
      for (let step = 0; step < 3; step++) {
        const shelf = tube({
          color: bands[step],
          top: 1,
          bottom: 1.12,
          height: 0.92,
          at: [x, -5.46 + step * 0.88, z],
          sides: 7,
        })
        shelf.scale.set(width * (0.95 - step * 0.15), 1, length * (0.82 - step * 0.15))
        shelf.rotation.y = x * 0.13
      }
    }
  }
  addRockShelves()

  const foliage = ['#293e3d', '#344948', '#40534b', '#4b5c4c']
  function plantTree(row: number, column: number) {
    const x = -14.5 + column * 3.2 + random() * 1.35
    const z = -4.8 + row * 3.55 + random() * 1.65
    const gap = Math.abs(path(z) - x)
    const clearing = z > 0 && z < 8 && x > -1 && x < 9
    if (clearing || gap < 2.25 || z < lip(x) + 0.65) return
    const y = rise(x, z)
    const height = 5.8 + random() * 3.9
    const thickness = 0.29 + random() * 0.28
    const bark = row > 3 ? '#624f43' : '#494746'
    tube({
      color: bark,
      top: thickness * 0.43,
      bottom: thickness,
      height,
      at: [x, y + height / 2, z],
      sides: 7,
    })
    const crown = foliage[(row + column) % foliage.length]
    ovoid(crown, [1.95, 1.38, 1.74], { at: [x, y + height * 0.91, z], angular: true })
    ovoid(crown, [1.54, 1.19, 1.58], { at: [x + 0.68, y + height * 0.97, z - 0.44], angular: true })
    for (let rootIndex = 0; rootIndex < 3; rootIndex++) {
      const bearing = (rootIndex * Math.PI * 2) / 3 + random()
      const foot = 0.62 + random() * 0.6
      const rootFlare = ovoid(bark, [0.19, 0.15, foot], {
        at: [x + Math.sin(bearing) * foot * 0.55, y + 0.085, z + Math.cos(bearing) * foot * 0.55],
      })
      rootFlare.rotation.y = bearing
    }
    if (gap < 6)
      ovoid('#48594d', [0.6, 0.36, 0.56], { at: [x - 0.55, y + 0.24, z + 0.5], angular: true })
  }

  function plantGrove() {
    for (let row = 0; row < 7; row++) {
      for (let column = 0; column < 10; column++) {
        plantTree(row, column)
      }
    }
  }
  plantGrove()

  for (const [x, z, turn] of [
    [-3.1, 10.5, 0.68],
    [5.6, 13.5, -0.5],
  ]) {
    const log = tube({
      color: '#655347',
      top: 0.24,
      bottom: 0.31,
      height: 3.1,
      at: [x, rise(x, z) + 0.19, z],
      sides: 8,
    })
    log.rotation.set(Math.PI / 2, 0, turn, 'YXZ')
    ovoid('#777970', [0.7, 0.38, 0.5], { at: [x + 1.5, rise(x + 1.5, z) + 0.15, z], angular: true })
  }

  for (const [x, z] of [
    [3.8, 4.6],
    [7, 1.7],
  ]) {
    const y = rise(x, z)
    box('#77716a', [2.4, 1.36, 1.96], [x, y + 0.68, z])
    gable('#4e4850', [2.7, 0.95, 2.26], [x, y + 1.34, z])
    box('#454043', [0.47, 0.86, 0.035], [x - 0.46, y + 0.43, z + 0.99])
  }

  // Narrow slabs keep the physical break visible through the last trees.
  for (let x = -14.6; x <= 14.6; x += 2.25) {
    const z = lip(x) + 0.36
    mesh('lip-rock', () => new THREE.IcosahedronGeometry(1, 0), {
      color: '#767279',
      at: [x, rise(x, z) + 0.1, z],
    }).scale.set(0.81 + random() * 0.36, 0.25, 0.48)
  }
  return root
}
