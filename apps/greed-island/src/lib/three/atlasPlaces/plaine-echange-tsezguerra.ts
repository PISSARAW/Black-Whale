import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>

const trees = [
  [-11.9, -4.4, 3.2],
  [-7.4, -7.9, 2.45],
  [-1.6, -8.1, 2.25],
  [5.1, -8.7, 2.55],
  [11.7, -5.8, 2.9],
  [13.1, 1.8, 2.7],
] as const

const rockGroups = [
  [-11.4, 4.1, 0.9],
  [-12.2, -1.65, 0.72],
  [10, 4.5, 0.75],
  [14, -2.35, 0.95],
] as const

const turn = Math.PI * 2
const smooth = THREE.MathUtils.smoothstep

function ridge(x: number, z: number) {
  const foothills = Math.exp(-Math.pow((z + 11.6 + Math.sin(x * 0.34) * 0.67) / 2.1, 2))
  const peaks = 1.13 + 0.5 * Math.sin(x * 0.49 + 0.4) + 0.24 * Math.sin(x * 0.86)
  return foothills * peaks
}

function groundHeight(x: number, z: number) {
  const edge = smooth(Math.hypot(x / 17, z / 11), 0.28, 1)
  const rolling = 0.12 + 0.15 * Math.sin(x * 0.42 + z * 0.29) + 0.13 * Math.cos(z * 0.58)
  return rolling * edge + ridge(x, z)
}

function outline(angle: number) {
  const radius = 1 + 0.023 * Math.sin(angle * 5 + 0.5) + 0.021 * Math.cos(angle * 7)
  return [17.6 * radius * Math.cos(angle), 13.7 * radius * Math.sin(angle)] as const
}

function treeShade(x: number, z: number) {
  let shade = 0
  for (const [treeX, treeZ, height] of trees) {
    const dx = x - treeX
    const dz = z - treeZ
    const length = dx * 0.61 - dz * 0.79
    const width = Math.abs(dx * 0.79 + dz * 0.61)
    const end = height * 1.15
    shade = Math.max(
      shade,
      (1 - smooth(width, 0.35, height * 0.43)) *
        smooth(length, -0.5, 0.22) *
        (1 - smooth(length, end * 0.68, end)),
    )
  }
  return shade
}

function meadow(root: THREE.Group) {
  const segments = 144
  const rings = 68
  const bottom = -0.67
  const rim = Array.from({ length: segments }, (_, index) => outline((index / segments) * turn))
  const positions = [0, groundHeight(0, 0), 0]
  const colors: number[] = []
  const indices: number[] = []
  const green = new THREE.Color('#5b7c42')
  const lightGrass = new THREE.Color('#8a9e55')
  const earth = new THREE.Color('#b3a078')
  const hill = new THREE.Color('#687e8b')
  const color = new THREE.Color()

  function addColor(x: number, z: number) {
    const broadVariation = Math.sin(x * 0.48 - z * 0.6) * Math.cos(z * 0.43 + x * 0.24)
    const fineVariation = Math.sin(x * 2.1 + z * 1.9) * Math.sin(z * 2.3 - x * 0.7)
    const clearing = Math.hypot(x / 9.2, (z - 1) / 4.4)
    const exposed = smooth(broadVariation + fineVariation * 0.3, 0.49, 0.93)
    const distance = smooth(-z + 0.53 * Math.sin(x * 0.4), 7.7, 12.2)
    color
      .copy(green)
      .lerp(lightGrass, 0.42 + broadVariation * 0.28 + fineVariation * 0.09)
      .lerp(earth, 0.67 * exposed * smooth(clearing, 0.75, 1.35))
      .lerp(hill, distance * 0.92)
      .multiplyScalar(1 - treeShade(x, z) * 0.2)
    colors.push(color.r, color.g, color.b)
  }

  addColor(0, 0)
  for (let ring = 1; ring <= rings; ring += 1) {
    for (const [index, [rimX, rimZ]] of rim.entries()) {
      const x = (rimX * ring) / rings
      const z = (rimZ * ring) / rings
      positions.push(x, groundHeight(x, z), z)
      addColor(x, z)

      const current = 1 + segments * (ring - 1) + index
      const next = 1 + segments * (ring - 1) + ((index + 1) % segments)
      if (ring === 1) indices.push(0, next, current)
      else
        indices.push(current - segments, next, current, current - segments, next - segments, next)
    }
  }

  const field = new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    .setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    .setIndex(indices)
  field.computeVertexNormals()
  root.add(
    new THREE.Mesh(field, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })),
  )

  const edgePositions = [0, bottom, 0]
  const edgeIndices: number[] = []
  for (const [index, [x, z]] of rim.entries()) {
    edgePositions.push(x, bottom, z, x, groundHeight(x, z), z)
    const a = index * 2 + 1
    const b = ((index + 1) % segments) * 2 + 1
    edgeIndices.push(a, a + 1, b, b, a + 1, b + 1, 0, a, b)
  }
  const skirt = new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(edgePositions, 3))
    .setIndex(edgeIndices)
  skirt.computeVertexNormals()
  root.add(
    new THREE.Mesh(skirt, new THREE.MeshStandardMaterial({ color: '#655840', roughness: 1 })),
  )
}

function vegetation(kit: Kit) {
  const foliage = ['#486941', '#5a7b47', '#688949', '#73934d']
  for (const [index, [x, z, height]] of trees.entries()) {
    const y = groundHeight(x, z)
    const trunk = kit.tube({
      color: '#67533d',
      top: height * 0.022,
      bottom: height * 0.046,
      height: height * 0.78,
      at: [x, y + height * 0.37, z],
      sides: 7,
    })
    trunk.rotation.z = Math.sin(index * 2.3) * 0.075
    for (let cluster = 0; cluster < 5; cluster += 1) {
      const angle = (cluster / 5) * turn + index * 1.23
      const spread = height * 0.28
      const crown = kit.ovoid(
        foliage[(index + cluster) % foliage.length],
        [height * 0.32, height * (0.17 + 0.025 * Math.sin(angle)), height * 0.28],
        {
          at: [
            x + Math.cos(angle) * spread,
            y + height * (0.79 + 0.07 * Math.cos(angle)),
            z + Math.sin(angle) * spread,
          ],
          angular: true,
        },
      )
      crown.rotation.y = angle
    }
    kit.ovoid(
      foliage[(index + 2) % foliage.length],
      [height * 0.32, height * 0.22, height * 0.27],
      { at: [x, y + height * 0.87, z], angular: true },
    )
  }

  const blades: number[] = []
  for (let tuft = 0; tuft < 110; tuft += 1) {
    const angle = tuft * 2.39996323
    const distance = 0.61 + ((tuft * 0.618034) % 1) * 0.33
    const x = Math.cos(angle) * distance * 15.9
    const z = Math.sin(angle) * distance * 10.2
    if (Math.hypot(x / 9.8, (z - 1.2) / 4.1) < 1) continue
    const y = groundHeight(x, z)

    for (let blade = 0; blade < 5; blade += 1) {
      const heading = angle + (blade / 5) * turn
      const dx = Math.cos(heading)
      const dz = Math.sin(heading)
      const height = 0.1 + 0.09 * (1 + Math.cos(tuft * 1.8 + blade))
      blades.push(
        x + dx * 0.045 - dz * 0.033,
        y - 0.02,
        z + dz * 0.045 + dx * 0.033,
        x + dx * 0.045 + dz * 0.033,
        y - 0.02,
        z + dz * 0.045 - dx * 0.033,
        x + dx * 0.18,
        y + height,
        z + dz * 0.18,
      )
    }
  }
  const geometry = new THREE.BufferGeometry().setAttribute(
    'position',
    new THREE.Float32BufferAttribute(blades, 3),
  )
  geometry.computeVertexNormals()
  kit.root.add(
    new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ color: '#62793e', side: THREE.DoubleSide, roughness: 1 }),
    ),
  )
}

export function build(): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Plaine de l’échange entre Tsezguerra et les Bombers'
  meadow(kit.root)
  vegetation(kit)

  const ochres = ['#8d765b', '#a28b65', '#79634b']
  for (const [index, [centerX, centerZ, scale]] of rockGroups.entries()) {
    for (let stone = 0; stone < 6; stone += 1) {
      const angle = stone * 2.39996323 + index
      const distance = Math.sqrt(stone) * 0.63 * scale
      const x = centerX + Math.cos(angle) * distance
      const z = centerZ + Math.sin(angle) * distance
      const size = scale * (1.12 - 0.13 * stone)
      const rock = kit.ovoid(
        ochres[(index + stone) % ochres.length],
        [size, size * 0.58, size * 0.78],
        { at: [x, groundHeight(x, z) + size * 0.21, z], angular: true },
      )
      rock.rotation.set(0.13, angle, -0.1)
    }
  }
  return kit.root
}
