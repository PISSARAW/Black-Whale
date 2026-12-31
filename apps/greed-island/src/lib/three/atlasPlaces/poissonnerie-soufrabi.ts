import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>

const darkWood = '#473025'
const timber = '#80563d'
const counterHeight = 0.9

function stall({ box }: Kit, x: number, z: number) {
  for (const dx of [-1.04, 1.04]) {
    for (const dz of [-0.62, 0.62]) {
      box(darkWood, [0.14, 0.8, 0.14], [x + dx, 0.4, z + dz])
    }
    box(timber, [0.095, 0.11, 1.2], [x + dx, 0.73, z])
  }
  for (const dz of [-0.65, 0.65]) {
    box(timber, [2.28, 0.18, 0.09], [x, 0.734, z + dz])
  }
  const boards = ['#c5a77c', '#d2b88e', '#cbb086', '#bfa17a', '#d0b38b']
  boards.forEach((color, index) => {
    box(color, [2.45, 0.105, 0.304], [x, counterHeight - 0.0525, z + (index - 2) * 0.309])
  })
}

function chair({ box }: Kit) {
  const z = -1.32
  for (const side of [-1, 1]) {
    const x = side * 0.335
    box(darkWood, [0.09, 1.32, 0.09], [x, 0.66, z - 0.31])
    box(darkWood, [0.09, 0.78, 0.09], [x, 0.39, z + 0.31])
    box(timber, [0.14, 0.075, 0.74], [x, 0.79, z])
    box(timber, [0.07, 0.08, 0.58], [x, 0.22, z])
  }
  box(timber, [0.76, 0.09, 0.69], [0, 0.46, z])
  box('#9e704b', [0.62, 0.245, 0.09], [0, 1.146, z - 0.31])
  box(timber, [0.62, 0.115, 0.085], [0, 0.938, z - 0.31])
}

function dish(
  { mesh }: Kit,
  { x, z, radius, color }: { x: number; z: number; radius: number; color: string },
) {
  const plate = mesh(
    'assiette à rebord',
    () => {
      const profile = [
        [0, 0],
        [0.65, 0],
        [0.8, 0.025],
        [0.98, 0.064],
        [1, 0.082],
        [0.92, 0.082],
        [0.75, 0.038],
        [0, 0.038],
      ]
      return new THREE.LatheGeometry(
        profile.map(([r, y]) => new THREE.Vector2(r, y)),
        24,
      )
    },
    { color, at: [x, counterHeight, z] },
  )
  plate.scale.set(radius, 1, radius)
}

function tray(
  { box }: Kit,
  { x, z, width, depth }: { x: number; z: number; width: number; depth: number },
) {
  box('#816349', [width, 0.04, depth], [x, counterHeight + 0.02, z])
  for (const side of [-1, 1]) {
    const y = counterHeight + 0.052
    box('#a6855c', [width, 0.104, 0.048], [x, y, z + (side * (depth - 0.048)) / 2])
    box('#a6855c', [0.048, 0.104, depth - 0.096], [x + (side * (width - 0.048)) / 2, y, z])
  }
}

function fish(
  { mesh, ovoid }: Kit,
  {
    x,
    z,
    length,
    angle,
    bodyColor,
    finColor,
  }: { x: number; z: number; length: number; angle: number; bodyColor: string; finColor: string },
) {
  const base = counterHeight + 0.048
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const at = (u: number, y: number, v: number): [number, number, number] => [
    x + length * (u * cos + v * sin),
    base + length * y,
    z + length * (v * cos - u * sin),
  ]

  ovoid(bodyColor, [length * 0.36, length * 0.092, length * 0.148], {
    at: at(0.06, 0.086, 0),
  }).rotation.y = angle
  const fins = mesh(
    'silhouette des nageoires',
    () => {
      const tail = new THREE.Shape()
        .moveTo(-0.2, 0)
        .lineTo(-0.56, -0.138)
        .lineTo(-0.485, 0)
        .lineTo(-0.56, 0.138)
        .closePath()
      const sideFin = new THREE.Shape()
        .moveTo(0.18, 0)
        .lineTo(-0.15, -0.203)
        .lineTo(-0.09, 0)
        .lineTo(-0.17, 0.17)
        .closePath()
      return new THREE.ShapeGeometry([tail, sideFin]).rotateX(-Math.PI / 2)
    },
    { color: finColor, at: at(0, 0.055, 0) },
  )
  fins.scale.setScalar(length)
  fins.rotation.y = angle

  for (const side of [-1, 1]) {
    ovoid('#d7c8a9', [length * 0.033, length * 0.023, length * 0.025], {
      at: at(0.298, 0.137, side * 0.064),
    })
    ovoid('#222b2c', [length * 0.018, length * 0.015, length * 0.015], {
      at: at(0.305, 0.153, side * 0.072),
    })
  }
}

function crab({ ovoid }: Kit, x: number, z: number) {
  const y = counterHeight + 0.1
  ovoid('#c95d43', [0.105, 0.055, 0.076], { at: [x, y, z], angular: true })
  for (const side of [-1, 1]) {
    for (const dz of [-0.037, 0.012, 0.057]) {
      const leg = ovoid('#a94835', [0.065, 0.012, 0.012], {
        at: [x + side * 0.094, y - 0.022, z + dz],
      })
      leg.rotation.y = side * (dz * 9 + 0.15)
    }
    const claw = ovoid('#dd7658', [0.041, 0.026, 0.059], {
      at: [x + side * 0.096, y, z + 0.089],
      angular: true,
    })
    claw.rotation.y = side * 0.3
  }
}

// La plongée de 2011 fixe l’agencement. La coupe conserve le mur de fond et ouvre l’avant.
export function build(): THREE.Group {
  const kit = atlasKit()
  const { root, box } = kit
  root.name = 'Poissonnerie de Soufrabi'

  box('#72523a', [7.6, 0.24, 5.2], [0, -0.12, 0.15])
  box('#af8458', [7.57, 0.035, 5.16], [0, -0.016, 0.16])
  root.add(buildFishFloorMarks(), buildFishFurnishings())
  return root
}

export function buildFishFloorMarks() {
  const { root, ovoid } = atlasKit()
  root.name = 'Marques du plancher de la poissonnerie'
  for (const [x, z, width, angle] of [
    [-2.35, 0.84, 0.39, 0.3],
    [2.81, 1.58, 0.21, -0.72],
    [-1.28, 1.87, 0.25, 0.54],
    [0.74, -1.44, 0.16, -0.16],
  ]) {
    ovoid('#a0764f', [width, 0.003, 0.022], { at: [x, 0.003, z] }).rotation.y = angle
  }

  return root
}

export function buildFishFurnishings() {
  const kit = atlasKit()
  const { root, box, ovoid, tube } = kit
  box('#53382a', [7.6, 2.92, 0.17], [0, 1.46, -2.35])
  const plankColors = ['#83583d', '#916347', '#875c43', '#95654a']
  for (let row = 0; row < 13; row++) {
    box(plankColors[row % plankColors.length], [7.6, 0.213, 0.07], [0, 0.112 + row * 0.223, -2.255])
  }
  box(darkWood, [0.16, 2.92, 0.11], [-1.03, 1.46, -2.21])
  box(timber, [7.65, 0.12, 0.27], [0, 2.94, -2.34])
  for (const [x, y, width, height, angle] of [
    [-0.73, 1.85, 0.25, 0.34, 0.08],
    [-0.33, 2.02, 0.3, 0.43, -0.09],
    [0.12, 1.83, 0.34, 0.24, 0.06],
    [0.58, 1.91, 0.26, 0.37, -0.1],
    [0.91, 1.64, 0.25, 0.19, 0.07],
  ]) {
    const paper = box('#d5c29a', [width, height, 0.014], [x, y, -2.21])
    paper.rotation.z = angle
    for (const dy of [-0.14, 0.04, 0.22]) {
      box(
        '#9d8768',
        [width * (dy === -0.14 ? 0.48 : 0.68), 0.014, 0.005],
        [x - Math.sin(angle) * dy * height, y + Math.cos(angle) * dy * height, -2.2],
      ).rotation.z = angle
    }
  }

  chair(kit)
  stall(kit, -2.27, -0.7)
  stall(kit, 2.27, -0.7)
  tray(kit, { x: -2.27, z: -0.17, width: 2.08, depth: 0.42 })
  dish(kit, { x: -2.81, z: -0.91, radius: 0.46, color: '#c7c3a9' })
  dish(kit, { x: -1.72, z: -0.91, radius: 0.43, color: '#aeb8ac' })
  dish(kit, { x: 2.26, z: -0.922, radius: 0.55, color: '#d3c8a9' })
  tray(kit, { x: 2.28, z: -0.155, width: 2.05, depth: 0.42 })

  for (let i = 0; i < 6; i++) {
    fish(kit, {
      x: -3.08 + i * 0.322,
      z: -0.19,
      length: 0.31,
      angle: Math.PI / 2 - 0.16,
      bodyColor: '#bd6658',
      finColor: '#92534d',
    })
  }
  for (let i = 0; i < 3; i++) {
    fish(kit, {
      x: -2.81,
      z: -1.09 + i * 0.18,
      length: 0.56,
      angle: -0.1,
      bodyColor: '#758879',
      finColor: '#566c5e',
    })
    fish(kit, {
      x: -1.72,
      z: -1.08 + i * 0.17,
      length: 0.49,
      angle: 0.11,
      bodyColor: '#809ca3',
      finColor: '#5a7784',
    })
    fish(kit, {
      x: 2.43 + i * 0.29,
      z: -0.19,
      length: 0.3,
      angle: Math.PI / 2,
      bodyColor: '#889a97',
      finColor: '#526d73',
    })
    crab(kit, 1.52 + i * 0.28, -0.207)
  }
  fish(kit, {
    x: 2.28,
    z: -0.92,
    length: 1.04,
    angle: -0.27,
    bodyColor: '#9bb0b5',
    finColor: '#637e89',
  })

  box(darkWood, [0.08, 0.07, 0.67], [0.06, 2.89, -1.93])
  tube({
    color: '#352823',
    top: 0.014,
    bottom: 0.014,
    height: 0.47,
    at: [0.06, 2.65, -1.618],
    sides: 6,
  })
  tube({ color: '#685340', top: 0.049, bottom: 0.065, height: 0.1, at: [0.06, 2.397, -1.618] })
  const bulb = ovoid('#ffe6ad', [0.083, 0.116, 0.083], { at: [0.06, 2.274, -1.618] })
  bulb.material.emissive.set('#ffbf63')
  bulb.material.emissiveIntensity = 1.4
  const light = new THREE.PointLight('#ffc375', 8, 4)
  light.position.set(0.06, 2.19, -1.618)
  root.add(light)

  return root
}
