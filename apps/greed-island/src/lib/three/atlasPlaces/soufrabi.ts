import { storeAtlasHouse } from '../atlasHouseRegistry'
import * as THREE from 'three'
import { soufrabiShore as shore } from '../../atlasDistricts'

type Plan = readonly (readonly [number, number])[]
type Block = [number, number, number, number, number, number, number]

const walls = ['#666c77', '#555e73', '#686777', '#556676', '#80726d']
const rock = '#4d5964'
const ridge = '#69717a'
const paving = '#817a72'
const roof = '#454b62'
const light = '#ffc67a'

// Episode 67 establishes the bay and lamp-lit approaches. The dimensions
// and the continuous walk to the promontory are a local interpretation.
export function build(onTerrain = false): THREE.Group {
  const root = new THREE.Group()
  root.name = 'Soufrabi'
  const batches = new Map<string, Block[]>()
  const palettes = new Map<string, THREE.MeshStandardMaterial>()
  const dummy = new THREE.Object3D()
  let seed = 671925

  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  function material(color: string) {
    let paint = palettes.get(color)
    if (!paint) {
      paint = new THREE.MeshStandardMaterial({
        color,
        roughness: color === '#1e4663' ? 0.42 : 0.92,
        emissive: color === light ? '#e38a36' : '#000000',
        emissiveIntensity: color === light ? 1.6 : 0,
      })
      palettes.set(color, paint)
    }
    return paint
  }

  function box(
    color: string,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    yaw = 0,
  ) {
    const block: Block = [w, h, d, x, y, z, yaw]
    const batch = batches.get(color)
    if (batch) batch.push(block)
    else batches.set(color, [block])
  }

  function slab(plan: Plan, top: number, depth: number, color: string) {
    const shape = new THREE.Shape(plan.map(([x, z]) => new THREE.Vector2(x, -z)))
    const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false })
    geometry.rotateX(-Math.PI / 2)
    const mesh = new THREE.Mesh(geometry, material(color))
    mesh.position.y = top - depth
    root.add(mesh)
  }

  function cylinder(
    color: string,
    top: number,
    bottom: number,
    h: number,
    x: number,
    y: number,
    z: number,
  ) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, h, 12), material(color))
    mesh.position.set(x, y, z)
    root.add(mesh)
  }

  function bank(points: Plan, width: number, height: number, color: string) {
    slab(
      [
        ...points,
        ...points
          .slice()
          .reverse()
          .map(([x, z]) => [x, z + width] as const),
      ],
      height,
      0.045,
      color,
    )
  }

  if (!onTerrain) box('#1e4663', 44, 0.85, 32, 0, -0.7, 2.3)
  slab([[-22, -13.7], [22, -13.7], ...shore.slice().reverse()], 0, 0.68, rock)
  bank(
    shore.map(([x, z]) => [x, z - 1.05]),
    1.05,
    0.06,
    '#a39984',
  )
  bank(
    shore.map(([x, z]) => [x, z + 0.1]),
    0.21,
    -0.263,
    '#8cb0b2',
  )
  bank(
    shore.map(([x, z]) => [x, z + 0.56]),
    0.08,
    -0.244,
    '#527d8a',
  )
  for (let i = 0; i < 48; i++) {
    const x = (random() - 0.5) * 41
    const z = 10.1 + random() * 7
    box(i % 4 === 0 ? '#608697' : '#315a75', 0.2 + random() * 1.3, 0.022, 0.08, x, -0.267, z, 0.12)
  }

  // The town recedes into the hillside in three bands rather than a single wall.
  const terraces = [
    { height: 0.5, back: -5.2, front: -1.5, start: -17.5, end: 12.5 },
    { height: 1.82, back: -9.1, front: -5.0, start: -19, end: 11 },
    { height: 3.25, back: -13.1, front: -8.7, start: -16.5, end: 9.5 },
  ]
  const stairAxes = [-10.2, -0.95, 7.7]
  for (const [level, row] of terraces.entries()) {
    const { height, back, front, start, end } = row
    slab(
      [
        [start, back],
        [end - 1, back],
        [end, front - 0.55],
        [start + 0.5, front],
      ],
      height,
      height,
      level === 0 ? paving : ridge,
    )
    const spans = [start + 1, ...stairAxes.flatMap((x) => [x - 0.92, x + 0.92]), end - 1]
    for (let span = 0; span < spans.length; span += 2) {
      let x = spans[span]
      const edge = spans[span + 1]
      while (x < edge - 1.3) {
        const w = Math.min(1.7 + random() * 1.65, edge - x)
        const h = 1.45 + random() * (level === 0 ? 1.35 : 1.85)
        const d = 1.9 + random() * 0.58
        const z = back + 1.64 + random() * 0.18
        const cx = x + w / 2
        const face = z + d / 2
        const color = walls[Math.floor(random() * walls.length)]
        if (onTerrain) {
          storeAtlasHouse(root, {
            at: [cx, z],
            size: [w, h, d],
            wall: color,
            roof,
            shell: 'terrace',
            floors: 1,
            use: level === 0 ? 'shop' : 'home',
          })
          for (let i = 0; i < 2; i++) random()
          if (level < 2) random()
          x += w + 0.24
          continue
        }
        box(color, w, h, d, cx, height + h / 2, z)
        box(roof, w + 0.12, 0.16, d + 0.13, cx, height + h, z)
        box(color, w + 0.11, 0.2, 0.09, cx, height + h + 0.13, face)
        for (const dx of [-w * 0.24, w * 0.24]) {
          box('#363c4d', 0.42, 0.62, 0.09, cx + dx, height + h * 0.72, face + 0.03)
          if (random() > 0.15)
            box(light, 0.26, 0.44, 0.095, cx + dx, height + h * 0.72, face + 0.048)
        }
        box('#333a4e', 0.62, 1.12, 0.08, cx, height + 0.56, face + 0.035)
        if (level < 2 && random() > 0.19) {
          box(light, 0.45, 0.49, 0.1, cx, height + 0.76, face + 0.077)
          box('#834b4b', w * 0.75, 0.12, 0.55, cx, height + 1.25, face + 0.26)
          box('#a77956', 0.29, 0.28, 0.56, cx + w * 0.35, height + 1.65, face + 0.2)
        }
        x += w + 0.24
      }
    }
  }

  for (const x of stairAxes) {
    for (let tier = 0; tier < 2; tier++) {
      const lower = terraces[tier]
      const higher = terraces[tier + 1]
      for (let i = 0; i < 7; i++) {
        const depth = 1.93
        const stepHeight = ((i + 1) * (higher.height - lower.height)) / 7
        box(
          i % 2 ? paving : '#8b8378',
          1.52,
          stepHeight,
          depth / 7 + 0.025,
          x,
          lower.height + stepHeight / 2,
          higher.front + depth * (1 - (i + 0.5) / 7),
        )
      }
    }
  }
  for (const x of [-13.3, -6.0, 3.2, 9.6]) {
    box('#343946', 0.085, 1.12, 0.08, x, 1.06, -2.13)
    box('#343946', 0.27, 0.08, 0.24, x, 1.62, -2.13)
    box(light, 0.17, 0.25, 0.17, x, 1.74, -2.13)
    box('#343946', 0.25, 0.08, 0.24, x, 1.9, -2.13)
  }

  // A rocky spur carries the lower complex and a tall visual beacon.
  slab(
    [
      [11.1, -3.4],
      [20.8, -3.0],
      [22, 5.2],
      [20.4, 7.8],
      [15.1, 5.9],
      [11.1, 2.3],
    ],
    1.3,
    1.3,
    ridge,
  )
  slab(
    [
      [9.3, -1.6],
      [14.2, -0.9],
      [17.6, 2.1],
      [16.9, 3.0],
      [13.1, 0.2],
      [9.1, -0.45],
    ],
    1.33,
    1.33,
    paving,
  )
  for (let i = 0; i < 5; i++) {
    const height = 0.5 + (i + 1) * 0.166
    box(ridge, 0.28, height, 0.75, 8.0 + i * 0.26, height / 2, -1.32)
  }
  if (onTerrain) {
    storeAtlasHouse(root, {
      at: [17.7, 0.1],
      size: [5.1, 1.8, 2.7],
      wall: '#596373',
      roof,
      floors: 1,
      shell: 'terrace',
      use: 'workshop',
      name: 'Atelier du promontoire',
    })
  } else {
    box('#596373', 5.1, 1.8, 2.7, 17.7, 2.2, 0.1, -0.18)
    box(roof, 5.4, 0.17, 2.98, 17.7, 3.14, 0.1, -0.18)
  }
  for (const x of [15.55, 19.55]) cylinder(rock, 0.53, 0.65, 2.3, x, 2.45, 1)
  if (onTerrain) {
    storeAtlasHouse(root, {
      at: [18.5, 2.1],
      size: [1.74, 5.1, 1.74],
      wall: '#727b87',
      roof,
      floors: 2,
      shell: 'hip',
      use: 'hall',
      name: 'Tour du fanal',
      key: 'tour-du-fanal',
    })
  } else {
    cylinder('#727b87', 0.55, 0.87, 5.1, 18.5, 3.85, 2.1)
    cylinder(roof, 0.89, 0.82, 0.21, 18.5, 6.43, 2.1)
    cylinder(light, 0.52, 0.55, 0.61, 18.5, 6.79, 2.1)
    cylinder('#6c5861', 0.03, 0.79, 0.55, 18.5, 7.32, 2.1)
  }

  for (const [x, z, yaw] of [
    [-13.6, 5.3, -0.35],
    [-9.6, 2.8, 0.5],
    [2.4, 4.1, -0.3],
  ]) {
    const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.39, 1.37, 3, 7), material('#4f555e'))
    hull.rotation.set(Math.PI / 2, yaw, 0, 'YXZ')
    hull.position.set(x, -0.34, z)
    root.add(hull)
  }

  const canopy = new THREE.IcosahedronGeometry(1, 1)
  for (const [x, y, z] of [
    [-20.4, 0, -9.8],
    [-18.7, 1.82, -7.3],
    [-5.0, 3.25, -12.0],
    [7.6, 3.25, -11.9],
    [13.2, 0, -8.9],
  ]) {
    box('#4f4449', 0.19, 0.94, 0.19, x, y + 0.46, z)
    const tree = new THREE.Mesh(canopy, material('#3e5b54'))
    tree.position.set(x, y + 1.22, z)
    tree.scale.set(0.77, 0.83, 0.85)
    root.add(tree)
  }

  const unit = new THREE.BoxGeometry()
  for (const [color, batch] of batches) {
    const mesh = new THREE.InstancedMesh(unit, material(color), batch.length)
    for (const [i, [w, h, d, x, y, z, yaw]] of batch.entries()) {
      dummy.position.set(x, y, z)
      dummy.rotation.y = yaw
      dummy.scale.set(w, h, d)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
    root.add(mesh)
  }
  return root
}
