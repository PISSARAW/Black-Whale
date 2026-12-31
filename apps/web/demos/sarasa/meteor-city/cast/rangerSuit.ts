import * as THREE from 'three'
import type { CostumeContext } from '../../../../src/lib/scenery/meteor-city/cast/castModel'

type Point = readonly [number, number, number]
type XY = readonly [number, number]

export interface RangerCostume {
  suit: number
  trim: number
  crest: keyof typeof crests
  brow: number
}

interface Surface {
  name: string
  at?: Point
  size?: Point
  paint: THREE.Material
}

const paint = new Map<string, THREE.MeshStandardMaterial>()

function finish(colour: number, roughness: number, metalness = 0) {
  const key = `${colour}:${roughness}:${metalness}`
  const existing = paint.get(key)
  if (existing) return existing
  const created = new THREE.MeshStandardMaterial({
    color: colour,
    roughness,
    metalness,
    side: THREE.DoubleSide,
  })
  paint.set(key, created)
  return created
}

const ivory = finish(0xe4ddca, 0.49)
const dark = finish(0x182338, 0.72)
const smoke = finish(0x111c30, 0.18, 0.23)
const blueReflection = finish(0x527b96, 0.31, 0.16)
const hardware = finish(0x877e6b, 0.39, 0.42)
const sphere = new THREE.SphereGeometry(1, 32, 20)
const box = new THREE.BoxGeometry(1, 1, 1)

function mount(parent: THREE.Object3D, geometry: THREE.BufferGeometry, surface: Surface) {
  const mesh = new THREE.Mesh(geometry, surface.paint)
  mesh.name = surface.name
  if (surface.at) mesh.position.set(...surface.at)
  if (surface.size) mesh.scale.set(...surface.size)
  parent.add(mesh)
  return mesh
}

function rings(parent: THREE.Object3D, profile: readonly XY[], surface: Surface) {
  const shape = profile.map(([radius, y]) => new THREE.Vector2(radius, y))
  return mount(parent, new THREE.LatheGeometry(shape, 28), surface)
}

function shape(parent: THREE.Object3D, contour: readonly XY[], surface: Surface) {
  const outline = new THREE.Shape(contour.map(([x, y]) => new THREE.Vector2(x, y)))
  return mount(parent, new THREE.ShapeGeometry(outline), surface)
}

const crests = {
  bolt: [
    [-0.18, 1],
    [0.65, 1],
    [0.26, 0.22],
    [0.7, 0.22],
    [-0.38, -1],
    [-0.14, -0.2],
    [-0.65, -0.2],
  ],
  petal: [
    [0, 0.65],
    [0.44, 0.94],
    [0.85, 0.69],
    [0.96, 0.21],
    [0.52, -0.42],
    [0, -0.92],
    [-0.52, -0.42],
    [-0.96, 0.21],
    [-0.85, 0.69],
    [-0.44, 0.94],
  ],
  prism: [
    [0, 1],
    [0.82, 0],
    [0, -1],
    [-0.82, 0],
  ],
  sun: [
    [0, 1],
    [0.71, 0.71],
    [1, 0],
    [0.71, -0.71],
    [0, -1],
    [-0.71, -0.71],
    [-1, 0],
    [-0.71, 0.71],
  ],
  leaf: [
    [-0.82, -0.85],
    [-0.78, 0.02],
    [-0.48, 0.6],
    [0.82, 0.9],
    [0.68, 0.09],
    [0.15, -0.72],
  ],
  wave: [
    [-0.94, 0.14],
    [-0.44, 0.63],
    [0.18, 0.56],
    [0.51, 0.13],
    [0.93, 0.24],
    [0.63, -0.54],
    [0.03, -0.63],
    [-0.4, -0.15],
    [-0.93, -0.28],
  ],
  star: [
    [0, 1],
    [0.26, 0.29],
    [1, 0],
    [0.26, -0.29],
    [0, -1],
    [-0.26, -0.29],
    [-1, 0],
    [-0.26, 0.29],
  ],
} as const satisfies Record<string, readonly XY[]>

function badge(
  parent: THREE.Object3D,
  style: RangerCostume,
  surface: { at: Point; size: number; name: string },
) {
  const [x, y, z] = surface.at
  const radius = surface.size
  mount(parent, sphere, {
    name: `${surface.name}-bezel`,
    at: [x, y, z],
    size: [radius, radius, radius * 0.26],
    paint: hardware,
  })
  mount(parent, sphere, {
    name: `${surface.name}-inset`,
    at: [x, y, z + radius * 0.19],
    size: [radius * 0.82, radius * 0.82, radius * 0.17],
    paint: dark,
  })
  shape(parent, crests[style.crest], {
    name: surface.name,
    at: [x, y, z + radius * 0.39],
    size: [radius * 0.6, radius * 0.6, 1],
    paint: finish(style.trim, 0.35),
  })
}

function helmetDepth(x: number, y: number) {
  const dx = x / 0.223
  const dy = (y - 0.025) / 0.249
  return 0.232 * Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy))
}

interface VisorPanel {
  width: number
  top: number
  bottom: number
  bow: number
  lift: number
}

function visorGeometry(panel: VisorPanel) {
  const positions: number[] = []
  const indices: number[] = []
  const slices = 34
  const rows = 5
  for (let column = 0; column <= slices; column++) {
    const u = (2 * column) / slices - 1
    const sweep = u * u
    const top = panel.top + panel.bow * sweep
    const bottom = panel.bottom + (panel.bow + 0.017) * sweep
    for (let row = 0; row <= rows; row++) {
      const t = row / rows
      const x = u * (panel.width - 0.009 * (2 * t - 1) ** 2)
      const y = THREE.MathUtils.lerp(bottom, top, t)
      positions.push(x, y, helmetDepth(x, y) + panel.lift)
    }
  }
  for (let column = 0; column < slices; column++) {
    for (let row = 0; row < rows; row++) {
      const first = column * (rows + 1) + row
      const right = first + rows + 1
      indices.push(first, right, right + 1, first, right + 1, first + 1)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function helmet(head: THREE.Object3D, style: RangerCostume) {
  for (const component of head.children) component.visible = false
  mount(head, sphere, {
    name: 'clean-ranger-helmet',
    at: [0, 0.025, 0],
    size: [0.218, 0.246, 0.229],
    paint: finish(style.suit, 0.28, 0.14),
  })
  const panel = { width: 0.17, top: 0.073, bottom: -0.036, bow: style.brow, lift: 0.008 }
  mount(head, visorGeometry({ ...panel, width: 0.183, top: 0.084, bottom: -0.048, lift: 0.006 }), {
    name: 'clean-ranger-visor-gasket',
    paint: ivory,
  })
  mount(head, visorGeometry(panel), { name: 'clean-ranger-visor', paint: smoke })
  mount(head, visorGeometry({ ...panel, width: 0.156, top: 0.057, bottom: 0.052, lift: 0.009 }), {
    name: 'clean-ranger-visor-reflection',
    paint: blueReflection,
  })
  mount(head, sphere, {
    name: 'clean-ranger-mask-trim',
    at: [0, -0.123, 0.112],
    size: [0.134, 0.046, 0.079],
    paint: ivory,
  })
  for (const x of [-0.055, 0, 0.055]) {
    mount(head, box, {
      name: 'clean-ranger-mask-vent',
      at: [x, -0.132, 0.185 - x * x * 2.2],
      size: [0.026, 0.008, 0.006],
      paint: dark,
    })
  }
  for (const side of [-1, 1]) {
    mount(head, sphere, {
      name: 'clean-ranger-ear-cap',
      at: [side * 0.207, -0.01, -0.016],
      size: [0.028, 0.058, 0.052],
      paint: dark,
    })
    mount(head, sphere, {
      name: 'clean-ranger-ear-fastener',
      at: [side * 0.231, -0.01, -0.016],
      size: [0.008, 0.026, 0.026],
      paint: hardware,
    })
  }
  badge(head, style, {
    at: [0, 0.158, helmetDepth(0, 0.158)],
    size: 0.045,
    name: 'clean-ranger-forehead-mark',
  })
}

function harness({ rig }: CostumeContext, style: RangerCostume) {
  const torso = rig.torso
  const chevron: XY[] = [
    [-0.173, 0.238],
    [0, 0.111],
    [0.173, 0.238],
    [0.173, 0.18],
    [0, 0.053],
    [-0.173, 0.18],
  ]
  const front = 0.192 / torso.scale.z
  const panelZ = front + 0.002
  shape(torso, chevron, {
    name: 'clean-ranger-chevron',
    at: [0, 0, front],
    paint: ivory,
  })
  shape(
    torso,
    chevron.map(([x, y]): XY => [x * 0.92, y * 0.65 + 0.065]),
    {
      name: 'clean-ranger-chevron-piping',
      at: [0, 0.012, panelZ],
      paint: finish(style.trim, 0.63),
    },
  )
  badge(torso, style, {
    at: [0, 0.184, front + 0.005],
    size: 0.055,
    name: 'clean-ranger-chest-mark',
  })
  shape(
    torso,
    chevron.map(([x, y]): XY => [x * 0.85, y]),
    {
      name: 'clean-ranger-back-chevron',
      at: [0, 0, -front],
      paint: finish(style.trim, 0.49),
    },
  )
  rings(
    rig.figure,
    [
      [0.073, -0.035],
      [0.078, -0.029],
      [0.068, 0.03],
      [0.064, 0.038],
    ],
    {
      name: 'clean-ranger-collar',
      at: [0, 1.52, 0],
      paint: dark,
    },
  )
  rings(
    rig.figure,
    [
      [0.172, -0.04],
      [0.18, -0.034],
      [0.18, 0.032],
      [0.173, 0.041],
    ],
    {
      name: 'clean-ranger-belt',
      at: [0, 0.844, 0],
      size: [1.01, 1, 0.85],
      paint: dark,
    },
  )
  badge(rig.figure, style, { at: [0, 0.844, 0.158], size: 0.071, name: 'clean-ranger-buckle' })
  for (const side of [-1, 1]) {
    mount(rig.figure, box, {
      name: 'clean-ranger-belt-cartridge',
      at: [side * 0.135, 0.841, 0.11],
      size: [0.035, 0.065, 0.025],
      paint: ivory,
    }).rotation.y = side * 0.67
  }
}

function glovesAndBoots({ rig, model }: CostumeContext, style: RangerCostume) {
  const accent = finish(style.trim, 0.46)
  for (const [index, arm] of rig.arms.entries()) {
    const side = index ? 1 : -1
    const outer = mount(arm, sphere, {
      name: 'clean-ranger-shoulder-seam',
      at: [side * 0.025, -0.106, 0.007],
      size: [0.059, 0.102, 0.07],
      paint: finish(style.suit, 0.43),
    })
    outer.rotation.z = side * 0.15
    const elbow = model.joints.elbows[index]
    for (const part of elbow.children) {
      if (part.name === 'sleeve-cuff') part.visible = false
    }
    rings(
      elbow,
      [
        [0.043, -0.296],
        [0.05, -0.284],
        [0.062, -0.184],
        [0.066, -0.149],
        [0.061, -0.137],
      ],
      {
        name: 'clean-ranger-gauntlet',
        paint: ivory,
      },
    )
    rings(
      elbow,
      [
        [0.066, -0.178],
        [0.069, -0.174],
        [0.07, -0.145],
        [0.065, -0.141],
      ],
      {
        name: 'clean-ranger-gauntlet-trim',
        paint: accent,
      },
    )
    mount(elbow, box, {
      name: 'clean-ranger-gauntlet-fastener',
      at: [0, -0.214, 0.058],
      size: [0.037, 0.037, 0.01],
      paint: hardware,
    })

    const knee = model.joints.knees[index]
    rings(
      knee,
      [
        [0.053, -0.46],
        [0.062, -0.441],
        [0.075, -0.35],
        [0.083, -0.224],
        [0.077, -0.204],
      ],
      {
        name: 'clean-ranger-greave',
        size: [1, 1, 0.96],
        paint: ivory,
      },
    )
    rings(
      knee,
      [
        [0.083, -0.253],
        [0.086, -0.248],
        [0.086, -0.22],
        [0.082, -0.215],
      ],
      {
        name: 'clean-ranger-boot-trim',
        paint: accent,
      },
    )
    const shoeSurface = model.joints.feet[index].children[1]
    if (shoeSurface instanceof THREE.Mesh) shoeSurface.material = ivory
  }
}

export function dressRanger(context: CostumeContext, style: RangerCostume) {
  helmet(context.rig.head, style)
  harness(context, style)
  glovesAndBoots(context, style)
}
