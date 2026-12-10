import { storeAtlasHouse } from '../atlasHouseRegistry'
import * as THREE from 'three'
import { limeiroGround as ground } from '../../limeiroGround'
import { atlasKit } from '../atlasKit'

const roofs = ['#9b4e47', '#4b6c82', '#729268', '#9d6c48', '#58685e']
const walls = ['#e5dcae', '#e7dcbe', '#d2bd9e', '#e3ca9c']
const timber = '#435766'
const stone = '#e9ddc9'
const window = '#545758'

function mergeRepeats(root: THREE.Group) {
  const byShape = new Map<string, THREE.Mesh[]>()
  for (const child of root.children) {
    if (!(child instanceof THREE.Mesh) || Array.isArray(child.material)) continue
    const key = child.geometry.id + '/' + child.material.id
    const group = byShape.get(key) ?? []
    group.push(child)
    byShape.set(key, group)
  }
  for (const group of byShape.values()) {
    if (group.length < 3) continue
    const batch = new THREE.InstancedMesh(group[0].geometry, group[0].material, group.length)
    group.forEach((mesh, index) => {
      mesh.updateMatrix()
      batch.setMatrixAt(index, mesh.matrix)
    })
    batch.computeBoundingSphere()
    root.remove(...group)
    root.add(batch)
  }
}

export function build(onTerrain = false): THREE.Group {
  const { root, box, tube, gable, tree, ovoid } = atlasKit()
  root.name = 'Limeiro'
  if (!onTerrain) {
    const terrain = new THREE.PlaneGeometry(61, 58, 46, 44).rotateX(-Math.PI / 2)
    const points = terrain.attributes.position
    const colors: number[] = []
    for (let i = 0; i < points.count; i++) {
      const x = points.getX(i)
      const z = points.getZ(i)
      const y = ground(x, z)
      points.setY(i, y)
      const grass = new THREE.Color(y > 4 ? '#526445' : '#839950')
      grass.multiplyScalar(0.94 + 0.08 * Math.sin(x * 1.8 + z * 0.82))
      colors.push(grass.r, grass.g, grass.b)
    }
    terrain.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    terrain.computeVertexNormals()
    root.add(
      new THREE.Mesh(terrain, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })),
    )
  }

  function road(nodes: readonly (readonly [number, number, number])[], color: string) {
    const verts: number[] = []
    for (const [x, z, width] of nodes) {
      for (const edge of [-width, width]) verts.push(x + edge, ground(x + edge, z) + 0.055, z)
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
    geometry.setIndex(
      nodes
        .slice(1)
        .flatMap((_, i) => [2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2]),
    )
    geometry.computeVertexNormals()
    root.add(
      new THREE.Mesh(
        geometry,
        new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.98 }),
      ),
    )
  }

  road(
    [
      [-1, 29, 3.3],
      [0, 25, 3],
      [1, 21, 2.8],
      [0, 17, 2.2],
      [-1, 13, 1.9],
      [-3, 10, 1.4],
      [-4, 7, 1.5],
    ],
    '#ddc88c',
  )
  road(
    [
      [-3, 6, 3.1],
      [-3, 3, 3.4],
      [-2, 0, 3.1],
      [-2, -3, 2],
      [-1, -6, 1.2],
    ],
    '#b6a58c',
  )
  for (let i = 0; i < 9; i++) {
    const z = 27.3 - i * 1.85
    const x = -4.1 + 0.62 * Math.sin(i * 0.5)
    box('#776b43', [0.15, 0.72, 0.18], [x, ground(x, z) + 0.34, z])
  }

  function house({
    x,
    z,
    seed,
    tall = false,
    rotation = 0,
  }: {
    x: number
    z: number
    seed: number
    tall?: boolean
    rotation?: number
  }) {
    const [w, d, h] = tall
      ? [3.2, 4.2, 4.7]
      : [3.45 + (seed % 3) * 0.2, 3.65, 2.15 + (seed % 4) * 0.39]
    const y = ground(x, z) - 0.24
    if (
      onTerrain &&
      storeAtlasHouse(root, {
        at: [x, z],
        size: [w, h, d],
        wall: walls[seed % walls.length],
        roof: roofs[seed % roofs.length],
        yaw: rotation,
        floors: tall ? 3 : 2,
        use: tall ? 'workshop' : 'home',
      })
    )
      return
    const start = root.children.length
    box(walls[seed % walls.length], [w, h, d], [0, h * 0.5, 0])
    gable(roofs[seed % roofs.length], [w + 0.43, tall ? 1.55 : 1.13, d + 0.45], [0, h, 0])
    box(walls[seed % walls.length], [w - 0.1, 0.49, d - 0.02], [0, h + 0.24, 0])
    box('#695747', [0.74, 1.14, 0.09], [0, 0.57, d * 0.5])

    function addHouseWindows() {
      for (const dx of [-0.95, 0.95]) {
        box('#445563', [0.39, 0.56, 0.08], [dx, h - 0.72, d / 2])
        if (tall) box('#445563', [0.39, 0.56, 0.08], [dx, h - 1.93, d / 2])
      }
      if (tall) {
        for (const dx of [-1.46, 0, 1.46]) box(timber, [0.12, h, 0.09], [dx, h / 2, d / 2 + 0.01])
        for (const level of [1.32, 2.58, 3.8, 4.63])
          box(timber, [w, 0.13, 0.09], [0, level, d / 2 + 0.01])
        for (const side of [-1, 1]) {
          const brace = box(timber, [0.11, 1.25, 0.09], [side * 0.72, 3.2, d / 2 + 0.015])
          brace.rotation.z = side * 0.66
        }
      }
    }
    addHouseWindows()
    for (const part of root.children.slice(start)) {
      part.position.applyAxisAngle(THREE.Object3D.DEFAULT_UP, rotation)
      part.position.add(new THREE.Vector3(x, y, z))
      part.rotateOnWorldAxis(THREE.Object3D.DEFAULT_UP, rotation)
    }
  }

  function addTownAndParade() {
    // The manga approach and the televised parade are two independent compositions.
    for (let i = 0; i < 4; i++)
      house({ x: 9 + i * 0.29, z: 24 - i * 4.0, seed: i + 8, tall: false, rotation: -Math.PI / 2 })
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 8; col++) {
        const x = -23 + col * 5.4 + (row % 2) * 1.4
        const z = 9.3 - row * 5.35 + 0.67 * Math.sin(col * 1.6)
        if (Math.abs(x + 3) > 5.2)
          house({
            x,
            z,
            seed: col * 3 + row * 2,
            tall: false,
            rotation: row % 2 === 0 ? 0 : Math.PI / 2,
          })
      }
    }
    for (let i = 0; i < 3; i++) {
      house({ x: -7.3, z: 4.3 - i * 3.5, seed: 5 + i, tall: true, rotation: Math.PI / 2 })
      house({ x: 2.1, z: 4.3 - i * 3.5, seed: 9 + i, tall: true, rotation: -Math.PI / 2 })
    }

    for (const [x, z] of [
      [-21, 3],
      [-16, -3],
      [12, 4],
      [19, -1],
      [23, 6],
    ]) {
      if (
        onTerrain &&
        storeAtlasHouse(root, {
          at: [x, z],
          size: [1.95, 4.7, 2.05],
          wall: '#bdb99b',
          roof: '#617479',
          floors: 2,
          use: 'hall',
          shell: 'terrace',
          name: 'Tour de la ville basse',
          key: 'tour-' + x,
        })
      )
        continue
      const y = ground(x, z)
      box('#bdb99b', [1.95, 4.7, 2.05], [x, y + 2.15, z])
      box('#617479', [2.25, 0.25, 2.29], [x, y + 4.57, z])
      box('#555959', [0.39, 0.66, 0.08], [x, y + 3.65, z + 1.04])
    }

    function addParadeVegetation() {
      for (let i = 0; i < 47; i++) {
        const x = -28 + (i % 16) * 3.65 + 0.7 * Math.sin(i * 1.47)
        const z = -6.5 - Math.floor(i / 16) * 6.55 + 1.2 * Math.cos(i * 2.4)
        if (Math.abs(x - 1) < 8.5 && z < -8.5) continue
        tree(
          [x, ground(x, z) - 0.18, z],
          2.65 + (i % 5) * 0.29,
          ['#38553f', '#4f6448', '#536c4d'][i % 3],
        )
      }
      for (let i = 0; i < 8; i++) {
        const x = -25 + i * 6.5
        const z = -8.5 + 2 * Math.sin(i)
        ovoid('#b4ab96', [2.65, 1.05, 2.05], { at: [x, ground(x, z) - 0.28, z], angular: true })
      }
    }
    addParadeVegetation()
  }
  addTownAndParade()
  const castleX = 1
  const castleZ = -15
  const castleY = ground(castleX, castleZ) - 0.14

  function addCastle() {
    if (onTerrain) {
      storeAtlasHouse(root, {
        at: [castleX, castleZ],
        size: [12.4, 9.2, 8.65],
        wall: stone,
        roof: '#617678',
        floors: 3,
        use: 'hall',
        shell: 'hip',
        name: 'Citadelle de la ville haute',
        key: 'citadelle',
      })
    } else {
      box('#c1b2a1', [13.35, 0.95, 9.4], [castleX, castleY + 0.45, castleZ])
      box(stone, [12.4, 5.8, 8.65], [castleX, castleY + 3.62, castleZ])
      box('#d2c4b8', [11.3, 0.32, 8.95], [castleX, castleY + 4, castleZ])
      box(stone, [8.6, 3.05, 6.6], [castleX, castleY + 7.72, castleZ - 0.78])
      box('#d6c6b7', [9.06, 0.27, 6.9], [castleX, castleY + 9.18, castleZ - 0.78])
      gable('#617678', [8.9, 1.28, 6.9], [castleX, castleY + 9.26, castleZ - 0.78])
      box('#5a625d', [0.76, 1.18, 0.12], [castleX, castleY + 1.64, castleZ + 4.35])
      for (const dx of [-4, -2.7, -1.35, 0, 1.35, 2.7, 4]) {
        box(window, [0.27, 0.65, 0.09], [castleX + dx, castleY + 3.06, castleZ + 4.35])
        box('#bcaca0', [0.52, 1.18, 0.13], [castleX + dx * 0.82, castleY + 7.28, castleZ + 2.57])
        box('#676762', [0.24, 0.72, 0.16], [castleX + dx * 0.82, castleY + 7.15, castleZ + 2.6])
      }
      const towers = [
        [-5.7, 3.2, 7.2],
        [5.7, 3.2, 7.2],
        [-4.7, -2.95, 9.35],
        [4.7, -2.95, 10.1],
      ]
      for (const [x, z, h] of towers) {
        tube({
          color: stone,
          top: 0.95,
          bottom: 1.08,
          height: h,
          at: [castleX + x, castleY + h / 2, castleZ + z],
          sides: 8,
        })
        tube({
          color: '#d3c4b2',
          top: 1.13,
          bottom: 1.1,
          height: 0.28,
          at: [castleX + x, castleY + h - 0.08, castleZ + z],
          sides: 8,
        })
        tube({
          color: '#526467',
          top: 0.08,
          bottom: 1.18,
          height: 2.2,
          at: [castleX + x, castleY + h + 1.05, castleZ + z],
          sides: 8,
        })
        tube({
          color: '#997e5e',
          top: 0.035,
          bottom: 0.035,
          height: 0.54,
          at: [castleX + x, castleY + h + 2.38, castleZ + z],
          sides: 6,
        })
      }
      for (let i = 0; i < 11; i++) {
        const z = castleZ + 4.75 + i * 0.43
        const y = Math.max(ground(castleX, z) + 0.03, castleY + 0.92 - i * 0.22)
        box('#c2b49d', [1.77 + i * 0.055, 0.26, 0.52], [castleX, y - 0.1, z])
      }
    }
  }
  addCastle()
  const cartZ = 26
  const cartY = ground(5.5, cartZ)
  box('#846744', [1.58, 0.26, 0.83], [5.5, cartY + 0.58, cartZ])
  for (const side of [-1, 1]) {
    const wheel = tube({
      color: '#534738',
      top: 0.31,
      bottom: 0.31,
      height: 0.14,
      at: [5.5, cartY + 0.31, cartZ + side * 0.51],
      sides: 10,
    })
    wheel.rotation.x = Math.PI / 2
  }

  mergeRepeats(root)
  return root
}
