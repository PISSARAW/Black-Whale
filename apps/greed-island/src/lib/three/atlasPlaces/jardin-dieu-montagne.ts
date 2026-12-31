import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type Point = readonly [number, number, number]

const halfWidth = 12
const halfDepth = 13
const foliage = ['#34594a', '#3f694f', '#51774d', '#648354', '#527b61']

function trailCenter(z: number) {
  return Math.sin(z * 0.21 - 0.3) * 1.65 + z * 0.075
}

function trailWidth(z: number) {
  return 0.53 + (z + halfDepth) * 0.026 + Math.sin(z * 0.8) * 0.065
}

function ground(x: number, z: number) {
  const rim = (1 - (x / halfWidth) ** 2) * (1 - (z / halfDepth) ** 2)
  const bank = THREE.MathUtils.smoothstep(Math.abs(x - trailCenter(z)), 1.1, 4)
  const rise = THREE.MathUtils.smoothstep(-z, -5, 11)
  return rim * (0.24 + bank * (0.8 + rise * 1.3 + Math.sin(x * 0.9 + z * 0.6) * 0.26))
}

function addGround({ root, box }: Kit) {
  box('#574936', [halfWidth * 2, 0.6, halfDepth * 2], [0, -0.3, 0]).name = 'Coupe de terre'

  const terrain = new THREE.PlaneGeometry(halfWidth * 2, halfDepth * 2, 96, 104)
  terrain.rotateX(-Math.PI / 2)
  const positions = terrain.getAttribute('position')
  const colors: number[] = []
  const moss = new THREE.Color('#536844')
  const shade = new THREE.Color('#314b3e')
  const dirt = new THREE.Color('#b19669')
  const leafLitter = new THREE.Color('#66563b')
  const color = new THREE.Color()

  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i)
    const z = positions.getZ(i)
    const distance = Math.abs(x - trailCenter(z))
    const edge = trailWidth(z)
    const entrance = THREE.MathUtils.smoothstep(z, -5, 12)
    const path = 1 - THREE.MathUtils.smoothstep(distance, edge - 0.18, edge + 0.26)
    const mottling = Math.sin(x * 3.1 + z * 1.8) * Math.cos(z * 2.9 - x * 1.5)
    positions.setY(i, ground(x, z) + 0.003)
    color.copy(shade).lerp(moss, 0.24 + entrance * 0.55 + mottling * 0.16)
    color.lerp(leafLitter, path).lerp(dirt, path * entrance)
    colors.push(color.r, color.g, color.b)
  }

  terrain.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  terrain.computeVertexNormals()
  const floor = new THREE.Mesh(
    terrain,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  )
  floor.name = 'Sente de l’entrée et sol forestier'
  root.add(floor)
}

function addCanopy({ mesh, ovoid, tube, tree }: Kit) {
  const crown = new THREE.IcosahedronGeometry(1, 1)
  const up = new THREE.Vector3(0, 1, 0)
  const limbAxis = new THREE.Vector3()
  const bark = '#5b493a'

  function limb(start: Point, end: Point, radius: number) {
    limbAxis.set(end[0] - start[0], end[1] - start[1], end[2] - start[2])
    const branch = tube({
      color: bark,
      top: 0.36,
      bottom: 1,
      height: 1,
      at: [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2, (start[2] + end[2]) / 2],
      sides: 7,
    })
    branch.scale.set(radius, limbAxis.length(), radius)
    branch.quaternion.setFromUnitVectors(up, limbAxis.normalize())
  }

  const thresholdTrees = [
    [-2.7, 7.1, 6.7],
    [5.1, 5.4, 5.1],
    [-4.6, 1.9, 7.6],
    [4.1, -0.6, 6.5],
  ] as const

  for (const [index, [x, z, height]] of thresholdTrees.entries()) {
    const y = ground(x, z)
    const fork: Point = [x - 0.14, y + height * 0.68, z + 0.15]
    const spread = x < 0 ? 1 : -1
    limb([x, y - 0.07, z], fork, height * 0.09)

    for (const [dx, dz] of [
      [-1.25, 0.45],
      [0.42, 1.15],
      [1.12, -0.57],
    ]) {
      const endX = x + dx
      const endZ = z + dz
      limb([x, y + 0.48, z], [endX, ground(endX, endZ) + 0.02, endZ], 0.22)
    }

    for (const [layer, [dx, dy, dz]] of [
      [-0.16, 1, -0.06],
      [0.24, 0.83, -0.11],
      [0.23, 0.9, 0.18],
    ].entries()) {
      const tip: Point = [x + dx * height * spread, y + dy * height, z + dz * height]
      limb(fork, tip, height * 0.043)
      const leaves = mesh('houppier', () => crown, {
        color: foliage[(index + layer) % foliage.length],
        at: tip,
      })
      leaves.scale.set(height * 0.29, height * 0.16, height * 0.28)
      leaves.rotation.y = index * 0.91 + layer * 1.37
      leaves.name = 'Houppier de lisière'
    }
  }

  for (let row = 0; row < 5; row++) {
    for (let column = 0; column < 7; column++) {
      const index = row * 7 + column
      const x = (column - 3) * 3.0 + Math.sin(index * 2.14) * 0.73
      const z = 5.1 - row * 3.75 + Math.cos(index * 2.61) * 0.78
      if (row < 3 && Math.abs(x - trailCenter(z)) < (row === 0 ? 5.2 : 3.3)) continue
      const height = 3.35 + (index % 4) * 0.56 + row * 0.52
      tree([x, ground(x, z), z], height, foliage[index % foliage.length])
      ovoid(foliage[(index + 2) % foliage.length], [height * 0.19, height * 0.16, height * 0.22], {
        at: [x + Math.cos(index) * 0.8, ground(x, z) + height * 0.73, z + 0.85],
        angular: true,
      })
    }
  }
}

function addUnderstory({ ovoid }: Kit) {
  for (let index = 0; index < 36; index++) {
    const side = index % 2 === 0 ? -1 : 1
    const z = 11.6 - Math.floor(index / 2) * 1.32
    const x = trailCenter(z) + side * (trailWidth(z) + 0.48 + ((index * 7) % 13) * 0.47)
    const y = ground(x, z)
    const size = 0.38 + (index % 5) * 0.09
    ovoid('#586352', [size * 0.84, size * 0.43, size * 0.66], {
      at: [x, y + size * 0.13, z],
      angular: true,
    })
    for (let leaf = 0; leaf < 5; leaf++) {
      const angle = leaf * Math.PI * 0.4 + index
      const frond = ovoid(
        foliage[(index + leaf) % foliage.length],
        [size * 0.14, size * 0.1, size * 0.82],
        {
          at: [
            x + Math.sin(angle) * size * 0.39,
            y + size * 0.3,
            z + Math.cos(angle) * size * 0.39,
          ],
          angular: true,
        },
      )
      frond.rotation.order = 'YXZ'
      frond.rotation.set(-0.49, angle, 0)
    }
  }
}

function addFauna({ ovoid }: Kit) {
  for (const [x, z, scale, coat] of [
    [3.8, 10.1, 1, '#b88351'],
    [4.82, 9.3, 0.72, '#c19b6b'],
    [-1.4, 5.24, 0.81, '#856f58'],
  ] as const) {
    const y = ground(x, z)
    const body = ovoid(coat, [0.31 * scale, 0.25 * scale, 0.43 * scale], {
      at: [x, y + 0.24 * scale, z],
      angular: true,
    })
    body.name = 'Silhouette animale du sous-bois'
    ovoid(coat, [0.19 * scale, 0.19 * scale, 0.21 * scale], {
      at: [x, y + 0.44 * scale, z + 0.26 * scale],
      angular: true,
    })
    for (const side of [-1, 1]) {
      const ear = ovoid('#c3a382', [0.072 * scale, 0.16 * scale, 0.067 * scale], {
        at: [x + side * 0.106 * scale, y + 0.65 * scale, z + 0.24 * scale],
        angular: true,
      })
      ear.rotation.z = side * -0.3
    }
  }

  for (const [x, z] of [
    [-0.18, 8.7],
    [2.4, 3.8],
  ]) {
    const y = ground(x, z) + 1.25
    ovoid('#503e44', [0.07, 0.075, 0.21], { at: [x, y, z], angular: true }).name =
      'Silhouette ailée'
    for (const side of [-1, 1]) {
      const wing = ovoid('#8ab4ac', [0.34, 0.065, 0.22], {
        at: [x + side * 0.24, y + 0.11, z],
        angular: true,
      })
      wing.rotation.z = side * 0.46
    }
  }
}

export function build(): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Jardin du dieu de la montagne'
  addGround(kit)
  addCanopy(kit)
  addUnderstory(kit)
  addFauna(kit)
  return kit.root
}
