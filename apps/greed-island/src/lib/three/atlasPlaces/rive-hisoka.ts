import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Point = [number, number, number]

const waterY = 0.02
const baseY = -0.85
const stations = Array.from({ length: 49 }, (_, index) => -13 + (26 * index) / 48)

function shore(x: number) {
  return -0.8 + 3.8 * Math.exp(-((x - 6) ** 2) / 42) + 0.23 * Math.sin(x * 0.83)
}

function front(x: number) {
  return 9.5 - Math.max(0, Math.abs(x) - 11)
}

function back(x: number) {
  return -8.8 + Math.max(0, Math.abs(x) - 11)
}

function ground(x: number, z: number) {
  const inland = THREE.MathUtils.smoothstep(shore(x) - z, 0, 1.65)
  return waterY + inland * (0.53 + 0.08 * Math.sin(x * 0.68 + z * 0.72))
}

function terrain(rows: Point[][], colors?: number[]) {
  const width = rows[0].length
  const triangles: number[] = []
  for (let row = 0; row < rows.length - 1; row++) {
    for (let column = 0; column < width - 1; column++) {
      const a = row * width + column
      const b = a + width
      triangles.push(a, a + 1, b, b, a + 1, b + 1)
    }
  }
  const geometry = new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(rows.flat(2), 3))
    .setIndex(triangles)
  if (colors) geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return geometry
}

function addTerrain({ root }: ReturnType<typeof atlasKit>) {
  const divisions = Array.from({ length: 29 }, (_, index) => index / 28)
  const bank = stations.map((x) =>
    divisions.map((u): Point => {
      const z = THREE.MathUtils.lerp(back(x), shore(x), u)
      return [x, ground(x, z), z]
    }),
  )
  const water = stations.map((x) =>
    [0, 0.075, 0.28, 0.64, 1].map((u): Point => [
      x,
      waterY,
      THREE.MathUtils.lerp(shore(x), front(x), u),
    ]),
  )
  const grass = new THREE.Color('#536b49')
  const bareEarth = new THREE.Color('#aea082')
  const dampEarth = new THREE.Color('#6d7662')
  const bankColors = bank.flatMap((row) =>
    row.flatMap(([x, , z]) => {
      const clearing = Math.exp(-((x - 3.4) ** 2) / 24 - (z + 0.58) ** 2 / 2.4)
      const margin = 1 - THREE.MathUtils.smoothstep(shore(x) - z, 0.13, 0.67)
      const patch = Math.sin(x * 2.1 + z) * Math.cos(z * 2.7 + x * 0.43)
      return grass
        .clone()
        .lerp(bareEarth, THREE.MathUtils.smoothstep(clearing + patch * 0.19, 0.25, 0.81))
        .lerp(dampEarth, margin)
        .toArray()
    }),
  )
  const waterColors = ['#9caeaa', '#7c9b9e', '#648892', '#577681', '#4d6976'].flatMap((tint) =>
    new THREE.Color(tint).toArray(),
  )
  root.add(
    new THREE.Mesh(
      terrain(bank, bankColors),
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }),
    ),
    new THREE.Mesh(
      terrain(
        water,
        stations.flatMap(() => waterColors),
      ),
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.48 }),
    ),
  )

  const bankEdges = [bank.map((row) => row[0]), bank[0], bank[bank.length - 1]]
  const waterEdges = [water.map((row) => row[row.length - 1]), water[0], water[water.length - 1]]
  for (const [edges, color] of [
    [bankEdges, '#514f43'],
    [waterEdges, '#40585f'],
  ] as const) {
    const material = new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide })
    for (const edge of edges) {
      root.add(
        new THREE.Mesh(
          terrain(
            edge.map(([x, y, z]) => [
              [x, y, z],
              [x, baseY, z],
            ]),
          ),
          material,
        ),
      )
    }
  }
}

function addTreeLine({ tube, ovoid }: ReturnType<typeof atlasKit>) {
  const crowns = ['#455f4c', '#56705b', '#60786a', '#6a8174']
  for (let row = 0; row < 2; row++) {
    for (let index = 0; index < 12; index++) {
      const x = -11.9 + index * 2.13 + Math.sin(index * 3.7 + row) * 0.46
      const z = -4.7 - row * 2.28 + Math.cos(index * 2.4) * 0.58
      const height = 3.65 + 1.4 * (0.5 + 0.5 * Math.sin(index * 2.8 + row))
      const y = ground(x, z)
      tube({
        color: row ? '#647870' : '#46574c',
        top: 0.13,
        bottom: 0.25,
        height,
        at: [x, y + height / 2, z],
        sides: 7,
      })
      ovoid(crowns[(index + row * 2) % crowns.length], [1.32, 0.89 + height * 0.12, 1.18], {
        at: [x + 0.16, y + height - 0.13, z],
        angular: true,
      })
    }
  }
}

function addForegroundTree({ tube, ovoid }: ReturnType<typeof atlasKit>) {
  const x = 9.2
  const z = 0.59
  const y = ground(x, z)
  const bark = '#41433a'
  const foot = tube({
    color: bark,
    top: 0.63,
    bottom: 1.04,
    height: 1.35,
    at: [x, y + 0.67, z],
    sides: 9,
  })
  foot.rotation.y = 0.13
  const trunk = tube({
    color: bark,
    top: 0.4,
    bottom: 0.65,
    height: 5.48,
    at: [x + 0.18, y + 4.07, z - 0.17],
    sides: 9,
  })
  trunk.rotation.set(-0.06, 0.13, -0.07)
  for (let index = 0; index < 5; index++) {
    const angle = 0.31 + (index * Math.PI * 2) / 5
    const rootX = x + Math.cos(angle) * 0.92
    const rootZ = z + Math.sin(angle) * 0.83
    const root = ovoid(index % 2 ? '#4a4b3b' : bark, [1.11, 0.28, 0.31], {
      at: [rootX, ground(rootX, rootZ) + 0.13, rootZ],
      angular: true,
    })
    root.rotation.y = -angle
  }
  const branches: { start: Point; end: Point }[] = [
    { start: [x, y + 3.67, z], end: [x - 2.07, y + 6.14, z - 0.14] },
    { start: [x + 0.27, y + 4.91, z - 0.03], end: [x + 1.73, y + 6.82, z - 0.57] },
    { start: [x + 0.29, y + 4.49, z - 0.13], end: [x - 0.15, y + 6.52, z - 1.84] },
  ]
  for (const branch of branches) {
    const start = new THREE.Vector3(...branch.start)
    const end = new THREE.Vector3(...branch.end)
    const center = start.clone().lerp(end, 0.5)
    const direction = end.clone().sub(start)
    const limb = tube({
      color: bark,
      top: 0.13,
      bottom: 0.33,
      height: direction.length(),
      at: center.toArray(),
      sides: 7,
    })
    limb.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize())
    ovoid('#3c5745', [1.91, 1.08, 1.6], { at: end.toArray(), angular: true })
  }
  ovoid('#4c624b', [2.4, 1.22, 1.96], { at: [x + 0.2, y + 7.16, z - 0.35], angular: true })
}

function addBankGrass({ root }: ReturnType<typeof atlasKit>) {
  const blades: number[] = []
  for (let tuft = 0; tuft < 39; tuft++) {
    const x = -12.64 + tuft * 0.65
    const z = shore(x) - 0.44 - 0.28 * Math.cos(tuft * 4.1)
    for (let index = 0; index < 7; index++) {
      const baseX = x + (index - 3) * 0.054
      const baseZ = z + 0.13 * Math.sin(tuft + index * 2.7)
      const y = ground(baseX, baseZ) - 0.012
      const height = 0.16 + 0.24 * (0.5 + 0.5 * Math.sin(tuft * 2.7 + index))
      blades.push(
        baseX - 0.029,
        y,
        baseZ,
        baseX + 0.029,
        y,
        baseZ,
        baseX + (index - 3) * 0.052,
        y + height,
        baseZ + 0.07,
      )
    }
  }
  const geometry = new THREE.BufferGeometry().setAttribute(
    'position',
    new THREE.Float32BufferAttribute(blades, 3),
  )
  geometry.computeVertexNormals()
  root.add(
    new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ color: '#667950', side: THREE.DoubleSide }),
    ),
  )
}

function addRipples({ root }: ReturnType<typeof atlasKit>) {
  const y = waterY + 0.012
  const rings = [0.71, 1.21, 1.82, 2.48]
  for (const [index, radius] of rings.entries()) {
    const points = Array.from({ length: 48 }, (_, step) => {
      const angle = (step / 48) * Math.PI * 2
      const distance = radius * (1 + 0.026 * Math.sin(angle * 3 + index))
      return new THREE.Vector3(
        -4.3 + Math.cos(angle) * distance,
        y,
        4.61 + Math.sin(angle) * distance,
      )
    })
    root.add(
      new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(points),
        new THREE.LineBasicMaterial({
          color: '#c4d6d3',
          opacity: 0.54 - index * 0.085,
          transparent: true,
        }),
      ),
    )
  }
}

function addMist({ root }: ReturnType<typeof atlasKit>) {
  const geometry = new THREE.PlaneGeometry(1, 1)
  const veils = [
    { x: -4.5, y: 0.32, z: 2.1, width: 15.3, depth: 4.7, tilt: -1.32, density: 0.31 },
    { x: -0.9, y: 0.62, z: 5.3, width: 21.3, depth: 3.8, tilt: -1.3, density: 0.21 },
    { x: -1.9, y: 1.18, z: -6.21, width: 24.7, depth: 2.6, tilt: -0.39, density: 0.36 },
    { x: 0.8, y: 1.79, z: -7.34, width: 22.8, depth: 3.65, tilt: -0.36, density: 0.28 },
  ]
  for (const veil of veils) {
    const material = new THREE.ShaderMaterial({
      uniforms: {
        tint: { value: new THREE.Color('#cedcde') },
        density: { value: veil.density },
      },
      vertexShader: `
        varying vec2 point;
        void main() {
          point = uv * 2.0 - 1.0;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 tint;
        uniform float density;
        varying vec2 point;
        void main() {
          vec2 offset = vec2(point.x, point.y + 0.14 * sin(point.x * 7.5));
          float opacity = (1.0 - smoothstep(0.16, 0.92, length(offset))) * density;
          gl_FragColor = vec4(tint, opacity);
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
    const mist = new THREE.Mesh(geometry, material)
    mist.position.set(veil.x, veil.y, veil.z)
    mist.rotation.x = veil.tilt
    mist.scale.set(veil.width, veil.depth, 1)
    root.add(mist)
  }
}

export function build(onTerrain = false): THREE.Group {
  // Épisode 68 (2011) : eau claire, berge basse et lisière voilée.
  const kit = atlasKit()
  kit.root.name = 'Rive où le groupe retrouve Hisoka'
  if (!onTerrain)
    kit.mesh(
      'socle',
      () => {
        const perimeter = [
          ...stations.map((x) => new THREE.Vector2(x, -front(x))),
          ...stations.map((x) => new THREE.Vector2(x, -back(x))).reverse(),
        ]
        return new THREE.ExtrudeGeometry(new THREE.Shape(perimeter), {
          depth: 0.34,
          bevelEnabled: false,
        }).rotateX(-Math.PI / 2)
      },
      { color: '#414641', at: [0, baseY - 0.34, 0] },
    )
  if (!onTerrain) addTerrain(kit)
  addTreeLine(kit)
  addForegroundTree(kit)
  addBankGrass(kit)
  addRipples(kit)
  addMist(kit)
  return kit.root
}
