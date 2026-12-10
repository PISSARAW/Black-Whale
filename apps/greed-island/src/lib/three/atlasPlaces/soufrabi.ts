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

  function box({
    color,
    w,
    h,
    d,
    x,
    y,
    z,
    yaw = 0,
  }: {
    color: string
    w: number
    h: number
    d: number
    x: number
    y: number
    z: number
    yaw?: number
  }) {
    const block: Block = [w, h, d, x, y, z, yaw]
    const batch = batches.get(color)
    if (batch) batch.push(block)
    else batches.set(color, [block])
  }

  function slab({
    plan,
    top,
    depth,
    color,
  }: {
    plan: Plan
    top: number
    depth: number
    color: string
  }) {
    const shape = new THREE.Shape(plan.map(([x, z]) => new THREE.Vector2(x, -z)))
    const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false })
    geometry.rotateX(-Math.PI / 2)
    const mesh = new THREE.Mesh(geometry, material(color))
    mesh.position.y = top - depth
    root.add(mesh)
  }

  function cylinder({
    color,
    top,
    bottom,
    h,
    x,
    y,
    z,
  }: {
    color: string
    top: number
    bottom: number
    h: number
    x: number
    y: number
    z: number
  }) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, h, 12), material(color))
    mesh.position.set(x, y, z)
    root.add(mesh)
  }

  function bank({
    points,
    width,
    height,
    color,
  }: {
    points: Plan
    width: number
    height: number
    color: string
  }) {
    slab({
      plan: [
        ...points,
        ...points
          .slice()
          .reverse()
          .map(([x, z]) => [x, z + width] as const),
      ],
      top: height,
      depth: 0.045,
      color,
    })
  }

  if (!onTerrain) box({ color: '#1e4663', w: 44, h: 0.85, d: 32, x: 0, y: -0.7, z: 2.3 })
  slab({
    plan: [[-22, -13.7], [22, -13.7], ...shore.slice().reverse()],
    top: 0,
    depth: 0.68,
    color: rock,
  })
  bank({
    points: shore.map(([x, z]) => [x, z - 1.05]),
    width: 1.05,
    height: 0.06,
    color: '#a39984',
  })
  bank({
    points: shore.map(([x, z]) => [x, z + 0.1]),
    width: 0.21,
    height: -0.263,
    color: '#8cb0b2',
  })
  bank({
    points: shore.map(([x, z]) => [x, z + 0.56]),
    width: 0.08,
    height: -0.244,
    color: '#527d8a',
  })
  for (let i = 0; i < 48; i++) {
    const x = (random() - 0.5) * 41
    const z = 10.1 + random() * 7
    box({
      color: i % 4 === 0 ? '#608697' : '#315a75',
      w: 0.2 + random() * 1.3,
      h: 0.022,
      d: 0.08,
      x,
      y: -0.267,
      z,
      yaw: 0.12,
    })
  }

  // The town recedes into the hillside in three bands rather than a single wall.
  const terraces = [
    { height: 0.5, back: -5.2, front: -1.5, start: -17.5, end: 12.5 },
    { height: 1.82, back: -9.1, front: -5.0, start: -19, end: 11 },
    { height: 3.25, back: -13.1, front: -8.7, start: -16.5, end: 9.5 },
  ]
  const stairAxes = [-10.2, -0.95, 7.7]
  function buildResidentialTerraces() {
    for (const [level, row] of terraces.entries()) {
      const { height, back, front, start, end } = row
      slab({
        plan: [
          [start, back],
          [end - 1, back],
          [end, front - 0.55],
          [start + 0.5, front],
        ],
        top: height,
        depth: height,
        color: level === 0 ? paving : ridge,
      })
      const spans = [start + 1, ...stairAxes.flatMap((x) => [x - 0.92, x + 0.92]), end - 1]
      function addTerraceHouse(x: number, edge: number) {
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
          return w + 0.24
        }
        box({ color, w, h, d, x: cx, y: height + h / 2, z })
        box({ color: roof, w: w + 0.12, h: 0.16, d: d + 0.13, x: cx, y: height + h, z })
        box({ color, w: w + 0.11, h: 0.2, d: 0.09, x: cx, y: height + h + 0.13, z: face })
        for (const dx of [-w * 0.24, w * 0.24]) {
          box({
            color: '#363c4d',
            w: 0.42,
            h: 0.62,
            d: 0.09,
            x: cx + dx,
            y: height + h * 0.72,
            z: face + 0.03,
          })
          if (random() > 0.15)
            box({
              color: light,
              w: 0.26,
              h: 0.44,
              d: 0.095,
              x: cx + dx,
              y: height + h * 0.72,
              z: face + 0.048,
            })
        }
        box({
          color: '#333a4e',
          w: 0.62,
          h: 1.12,
          d: 0.08,
          x: cx,
          y: height + 0.56,
          z: face + 0.035,
        })
        function addShopCanopy() {
          if (level < 2 && random() > 0.19) {
            box({
              color: light,
              w: 0.45,
              h: 0.49,
              d: 0.1,
              x: cx,
              y: height + 0.76,
              z: face + 0.077,
            })
            box({
              color: '#834b4b',
              w: w * 0.75,
              h: 0.12,
              d: 0.55,
              x: cx,
              y: height + 1.25,
              z: face + 0.26,
            })
            box({
              color: '#a77956',
              w: 0.29,
              h: 0.28,
              d: 0.56,
              x: cx + w * 0.35,
              y: height + 1.65,
              z: face + 0.2,
            })
          }
        }
        addShopCanopy()

        return w + 0.24
      }

      for (let span = 0; span < spans.length; span += 2) {
        let x = spans[span]
        const edge = spans[span + 1]
        while (x < edge - 1.3) {
          x += addTerraceHouse(x, edge)
        }
      }
    }
  }
  buildResidentialTerraces()

  function addPublicStairs() {
    for (const x of stairAxes) {
      for (let tier = 0; tier < 2; tier++) {
        const lower = terraces[tier]
        const higher = terraces[tier + 1]
        for (let i = 0; i < 7; i++) {
          const depth = 1.93
          const stepHeight = ((i + 1) * (higher.height - lower.height)) / 7
          box({
            color: i % 2 ? paving : '#8b8378',
            w: 1.52,
            h: stepHeight,
            d: depth / 7 + 0.025,
            x,
            y: lower.height + stepHeight / 2,
            z: higher.front + depth * (1 - (i + 0.5) / 7),
          })
        }
      }
    }
    for (const x of [-13.3, -6.0, 3.2, 9.6]) {
      box({ color: '#343946', w: 0.085, h: 1.12, d: 0.08, x, y: 1.06, z: -2.13 })
      box({ color: '#343946', w: 0.27, h: 0.08, d: 0.24, x, y: 1.62, z: -2.13 })
      box({ color: light, w: 0.17, h: 0.25, d: 0.17, x, y: 1.74, z: -2.13 })
      box({ color: '#343946', w: 0.25, h: 0.08, d: 0.24, x, y: 1.9, z: -2.13 })
    }
  }
  addPublicStairs()

  function buildHarborHeadland() {
    // A rocky spur carries the lower complex and a tall visual beacon.
    slab({
      plan: [
        [11.1, -3.4],
        [20.8, -3.0],
        [22, 5.2],
        [20.4, 7.8],
        [15.1, 5.9],
        [11.1, 2.3],
      ],
      top: 1.3,
      depth: 1.3,
      color: ridge,
    })
    slab({
      plan: [
        [9.3, -1.6],
        [14.2, -0.9],
        [17.6, 2.1],
        [16.9, 3.0],
        [13.1, 0.2],
        [9.1, -0.45],
      ],
      top: 1.33,
      depth: 1.33,
      color: paving,
    })
    for (let i = 0; i < 5; i++) {
      const height = 0.5 + (i + 1) * 0.166
      box({ color: ridge, w: 0.28, h: height, d: 0.75, x: 8.0 + i * 0.26, y: height / 2, z: -1.32 })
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
      box({ color: '#596373', w: 5.1, h: 1.8, d: 2.7, x: 17.7, y: 2.2, z: 0.1, yaw: -0.18 })
      box({ color: roof, w: 5.4, h: 0.17, d: 2.98, x: 17.7, y: 3.14, z: 0.1, yaw: -0.18 })
    }
    for (const x of [15.55, 19.55])
      cylinder({ color: rock, top: 0.53, bottom: 0.65, h: 2.3, x, y: 2.45, z: 1 })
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
      cylinder({ color: '#727b87', top: 0.55, bottom: 0.87, h: 5.1, x: 18.5, y: 3.85, z: 2.1 })
      cylinder({ color: roof, top: 0.89, bottom: 0.82, h: 0.21, x: 18.5, y: 6.43, z: 2.1 })
      cylinder({ color: light, top: 0.52, bottom: 0.55, h: 0.61, x: 18.5, y: 6.79, z: 2.1 })
      cylinder({ color: '#6c5861', top: 0.03, bottom: 0.79, h: 0.55, x: 18.5, y: 7.32, z: 2.1 })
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
  }
  buildHarborHeadland()

  const canopy = new THREE.IcosahedronGeometry(1, 1)
  for (const [x, y, z] of [
    [-20.4, 0, -9.8],
    [-18.7, 1.82, -7.3],
    [-5.0, 3.25, -12.0],
    [7.6, 3.25, -11.9],
    [13.2, 0, -8.9],
  ]) {
    box({ color: '#4f4449', w: 0.19, h: 0.94, d: 0.19, x, y: y + 0.46, z })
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
