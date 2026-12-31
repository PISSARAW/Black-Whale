import * as T from 'three'
import type { AnimatedHuman } from '$film/tour/humanAnimation'
import { flat } from '../../src/lib/scenery/arena/set'
import type { Cameo } from './tourCameoHeads'
import { cameoSurface } from './tourCameoHair'
import { coverJoints } from './tourJointFinishes'
import type { Point } from '../../src/lib/scenery/arena/types'

type Ring = readonly [y: number, x: number, z: number]
type Wardrobe = {
  fabric: number
  fold: number
  trim: number
  under: number
  skin: number
  legs: number
}
const palette: Record<Cameo, Wardrobe> = {
  wing: {
    fabric: 0xe6d9d4,
    fold: 0xbdb0ad,
    trim: 0xf0e3db,
    under: 0xf2e5df,
    skin: 0xe4b89c,
    legs: 0x333743,
  },
  zushi: {
    fabric: 0xe7e2d7,
    fold: 0xada7a2,
    trim: 0xf1ebe0,
    under: 0x2d3034,
    skin: 0xda9f81,
    legs: 0xe1dcd4,
  },
  gon: {
    fabric: 0x4e8d4a,
    fold: 0x35693b,
    trim: 0xb55d47,
    under: 0x273c2b,
    skin: 0xe7b490,
    legs: 0x56834b,
  },
  mito: {
    fabric: 0x90434a,
    fold: 0x69343d,
    trim: 0xb35956,
    under: 0xb67c6c,
    skin: 0xeabca2,
    legs: 0x60454b,
  },
}
const tau = Math.PI * 2
const fitted = new WeakMap<T.Object3D, readonly Ring[]>()

function radii(rings: readonly Ring[], y: number) {
  const found = rings.findIndex(([height]) => height >= y)
  const i = found < 0 ? rings.length - 1 : Math.max(1, found),
    a = rings[i - 1],
    b = rings[i]
  const t = T.MathUtils.clamp((y - a[0]) / (b[0] - a[0]), 0, 1)
  return [T.MathUtils.lerp(a[1], b[1], t), T.MathUtils.lerp(a[2], b[2], t)]
}

export function shell(
  parent: T.Object3D,
  s: { rings: readonly Ring[]; colour: number; hem?: number },
) {
  const { rings, colour, hem = 0 } = s
  const geometry = cameoSurface({
    around: 28,
    height: 26,
    point(u, v) {
      const theta = (u - 0.5) * tau
      const y = T.MathUtils.lerp(rings[0][0], rings.at(-1)![0], v)
      const [x, z] = radii(rings, y)
      return new T.Vector3(
        x * Math.sin(theta),
        y + hem * (1 - v) ** 3 * Math.sin(theta - 0.45),
        z * Math.cos(theta),
      )
    },
  })
  const uv = geometry.getAttribute('uv'),
    tint: number[] = [],
    base = new T.Color(colour)
  for (let i = 0; i < uv.count; i++) {
    const a = uv.getX(i) * tau,
      v = uv.getY(i)
    const intensity =
      0.74 + (0.17 * (1 - Math.cos(a))) / 2 + 0.05 * v + 0.025 * Math.sin(a * 7 + v * 7)
    tint.push(base.r * intensity, base.g * intensity, base.b * intensity)
  }
  geometry.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  parent.add(
    new T.Mesh(geometry, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })),
  )
}

function subdivide(vertices: T.Vector3[], steps: number): T.Vector3[] {
  if (steps === 0) return vertices
  const [a, b, c] = vertices
  const middle = (a: T.Vector3, b: T.Vector3) => a.clone().lerp(b, 0.5)
  const ab = middle(a, b),
    bc = middle(b, c),
    ca = middle(c, a)
  return [
    [a, ab, ca],
    [ab, b, bc],
    [ca, bc, c],
    [ab, bc, ca],
  ].flatMap((points) => subdivide(points, steps - 1))
}

function badge(parent: T.Object3D, options: { path: Point[]; colour: number; layer?: number }) {
  const xy = options.path.map(([x, y]) => new T.Vector2(x, y))
  const rings = fitted.get(parent)!
  const lifted = (p: T.Vector3) => {
    const [x, z] = radii(rings, p.y)
    const front = z * Math.sqrt(Math.max(0, 1 - (p.x / x) ** 2))
    return [p.x, p.y, Math.max(front, p.z) + 0.004 * (options.layer ?? 1)]
  }
  const triangles = T.ShapeUtils.triangulateShape(xy, []).flatMap((face) =>
    subdivide(
      face.map((i) => new T.Vector3(...options.path[i])),
      3,
    ).flatMap(lifted),
  )
  const mesh = new T.BufferGeometry()
  mesh.setAttribute('position', new T.Float32BufferAttribute(triangles, 3))
  parent.add(
    new T.Mesh(mesh, new T.MeshBasicMaterial({ color: options.colour, side: T.DoubleSide })),
  )
}

function seam(parent: T.Object3D, s: { path: Point[]; width: number; colour: number }) {
  const path = new T.CatmullRomCurve3(s.path.map((p) => new T.Vector3(...p)))
  parent.add(new T.Mesh(new T.TubeGeometry(path, 18, s.width, 6, false), flat(s.colour)))
}

function button(parent: T.Object3D, s: { at: Point; radius: number; colour: number }) {
  const button = new T.Mesh(new T.SphereGeometry(s.radius, 12, 8), flat(s.colour))
  button.position.set(...s.at)
  button.scale.z = 0.48
  parent.add(button)
}

function chest(rig: AnimatedHuman, who: Cameo) {
  const m = palette[who],
    wide = who === 'zushi' ? 1.09 : who === 'mito' ? 0.93 : 1
  const torso = rig.torso
  torso.clear()
  torso.scale.setScalar(1)
  const rings: Ring[] = [
    [-0.39, 0.171, 0.123],
    [-0.331, 0.174, 0.138],
    [-0.153, 0.152, 0.125],
    [0.051, 0.174, 0.143],
    [0.189, 0.202, 0.154],
    [0.235, 0.198, 0.143],
    [0.284, 0.146, 0.108],
    [0.307, 0.087, 0.07],
  ]
  const garment = rings.map(([y, x, z]) => [y, x * wide, z] as const)
  fitted.set(torso, garment)
  shell(torso, { rings: garment, colour: m.fabric, hem: who === 'wing' ? 0.025 : 0.006 })
  rig.pelvis.visible = false
  const waist = rig.pelvis.position.y
  shell(rig.figure, {
    rings: [
      [waist - 0.075, 0.161, 0.115],
      [waist + 0.025, 0.142, 0.102],
    ],
    colour: m.legs,
  })
  const neck = rig.torso.position.y + 0.27
  shell(rig.figure, {
    rings: [
      [neck, 0.074, 0.069],
      [neck + 0.091, 0.055, 0.058],
      [rig.head.position.y - 0.093, 0.063, 0.064],
    ],
    colour: m.skin,
  })
}

function formalShirt(torso: T.Object3D, m: Wardrobe) {
  badge(torso, {
    path: [
      [-0.065, 0.297, 0.077],
      [0.066, 0.298, 0.077],
      [0.038, 0.232, 0.14],
      [0, 0.184, 0.159],
      [-0.042, 0.239, 0.142],
    ],
    colour: m.under,
  })
  seam(torso, {
    path: [
      [0.008, 0.204, 0.153],
      [0.01, 0.061, 0.148],
      [0.014, -0.122, 0.125],
      [0.02, -0.359, 0.113],
    ],
    width: 0.005,
    colour: m.fold,
  })
  for (const [y, z] of [
    [0.12, 0.154],
    [0.012, 0.143],
    [-0.102, 0.128],
    [-0.217, 0.129],
    [-0.315, 0.138],
  ]) {
    button(torso, { at: [0.022, y, z], radius: 0.006, colour: 0xf4eee3 })
  }
  for (const side of [-1, 1])
    badge(torso, {
      path: [
        [side * 0.069, 0.312, 0.067],
        [side * 0.12, 0.264, 0.1],
        [side * 0.064, 0.191, 0.156],
        [side * 0.016, 0.251, 0.133],
      ],
      colour: m.trim,
      layer: 2,
    })
}

function trainingGi(torso: T.Object3D, m: Wardrobe) {
  badge(torso, {
    path: [
      [-0.079, 0.311, 0.065],
      [0.084, 0.311, 0.068],
      [0.108, 0.248, 0.134],
      [0.001, 0.087, 0.156],
      [-0.109, 0.255, 0.138],
    ],
    colour: m.under,
  })
  badge(torso, {
    path: [
      [-0.101, 0.294, 0.099],
      [-0.147, 0.258, 0.115],
      [-0.059, 0.087, 0.153],
      [0.005, -0.039, 0.14],
      [0.04, 0.01, 0.15],
      [-0.014, 0.118, 0.165],
    ],
    colour: 0xc9c2b8,
    layer: 2,
  })
  badge(torso, {
    path: [
      [0.101, 0.294, 0.099],
      [0.147, 0.258, 0.115],
      [0.058, 0.088, 0.153],
      [-0.118, -0.209, 0.109],
      [-0.146, -0.147, 0.099],
      [0.014, 0.118, 0.165],
    ],
    colour: m.trim,
    layer: 3,
  })
  shell(torso, {
    rings: [
      [-0.325, 0.157, 0.137],
      [-0.29, 0.165, 0.141],
      [-0.245, 0.161, 0.135],
    ],
    colour: 0xd9d3c8,
  })
  button(torso, { at: [-0.038, -0.283, 0.144], radius: 0.038, colour: m.trim })
  for (const side of [-1, 1])
    badge(torso, {
      path: [
        [-0.039, -0.271, 0.155],
        [-0.04 + side * 0.048, -0.292, 0.144],
        [-0.045 + side * 0.097, -0.416, 0.143],
        [-0.045 + side * 0.062, -0.432, 0.141],
      ],
      colour: m.trim,
    })
}

function greenJacket(torso: T.Object3D, m: Wardrobe) {
  badge(torso, {
    path: [
      [-0.072, 0.314, 0.063],
      [0.072, 0.314, 0.063],
      [0.06, 0.241, 0.138],
      [0, 0.212, 0.155],
      [-0.063, 0.241, 0.138],
    ],
    colour: m.under,
  })
  for (const side of [-1, 1])
    badge(torso, {
      path: [
        [side * 0.069, 0.335, 0.072],
        [side * 0.105, 0.278, 0.119],
        [side * 0.052, 0.221, 0.153],
        [side * 0.016, 0.242, 0.145],
      ],
      colour: m.trim,
      layer: 2,
    })
  seam(torso, {
    path: [
      [0.009, 0.228, 0.151],
      [0.006, 0.128, 0.156],
      [0.003, 0.014, 0.143],
      [0.003, -0.141, 0.124],
      [0.006, -0.351, 0.128],
    ],
    width: 0.008,
    colour: m.trim,
  })
  for (const side of [-1, 1])
    seam(torso, {
      path: [
        [side * 0.071, -0.145, 0.114],
        [side * 0.107, -0.116, 0.104],
        [side * 0.133, -0.092, 0.078],
      ],
      width: 0.0037,
      colour: m.fold,
    })
  shell(torso, {
    rings: [
      [-0.386, 0.143, 0.119],
      [-0.352, 0.15, 0.126],
    ],
    colour: m.trim,
  })
}

function redJacket(rig: AnimatedHuman, m: Wardrobe) {
  const t = rig.torso
  badge(t, {
    path: [
      [-0.066, 0.314, 0.064],
      [0.066, 0.314, 0.064],
      [0.078, 0.232, 0.144],
      [0.003, 0.117, 0.154],
      [-0.078, 0.232, 0.144],
    ],
    colour: m.skin,
  })
  for (const side of [-1, 1])
    badge(t, {
      path: [
        [side * 0.078, 0.346, 0.065],
        [side * 0.124, 0.31, 0.095],
        [side * 0.121, 0.219, 0.138],
        [side * 0.055, 0.168, 0.153],
        [side * 0.053, 0.263, 0.132],
      ],
      colour: m.trim,
      layer: 2,
    })
  seam(t, {
    path: [
      [-0.049, 0.276, 0.127],
      [0, 0.224, 0.151],
      [0.048, 0.275, 0.127],
    ],
    width: 0.005,
    colour: 0x405e56,
  })
  for (const side of [-1, 1])
    button(t, { at: [side * 0.032, 0.242, 0.147], radius: 0.013, colour: 0x578c80 })
  button(t, { at: [0, 0.224, 0.155], radius: 0.016, colour: 0x72a39a })
  for (const y of [0.093, -0.035, -0.173, -0.278])
    button(t, { at: [0.015, y, y > 0.04 ? 0.15 : 0.135], radius: 0.007, colour: 0xc68a75 })
  shell(rig.figure, {
    rings: [
      [0.276, 0.199, 0.158],
      [0.395, 0.193, 0.158],
      [0.55, 0.189, 0.147],
      [0.72, 0.175, 0.132],
      [0.828, 0.148, 0.118],
    ],
    colour: m.legs,
  })
}

function sleeves(rig: AnimatedHuman, who: Cameo) {
  const m = palette[who],
    bulk = who === 'zushi' ? 1.19 : who === 'gon' ? 1.03 : 0.91
  for (const arm of rig.arms) {
    const elbow = arm.children[1],
      hand = elbow.getObjectByName('hand-left') ?? elbow.getObjectByName('hand-right')!
    arm.clear()
    elbow.clear()
    elbow.add(hand)
    arm.position.x *= 0.86
    const upper: Ring[] = [
      [-0.328, 0.046, 0.048],
      [-0.213, 0.054, 0.054],
      [-0.104, 0.063, 0.065],
      [-0.017, 0.067, 0.067],
      [0.025, 0.054, 0.055],
      [0.054, 0.024, 0.024],
    ]
    const lower: Ring[] = [
      [-0.277, 0.037, 0.039],
      [-0.212, 0.046, 0.043],
      [-0.099, 0.054, 0.051],
      [0.011, 0.052, 0.049],
    ]
    shell(arm, { rings: upper.map(([y, x, z]) => [y, x * bulk, z * bulk]), colour: m.fabric })
    arm.add(elbow)
    shell(elbow, { rings: lower.map(([y, x, z]) => [y, x * bulk, z * bulk]), colour: m.fabric })
    shell(elbow, {
      rings: [
        [-0.289, 0.038 * bulk, 0.041 * bulk],
        [-0.254, 0.041 * bulk, 0.044 * bulk],
      ],
      colour: m.trim,
    })
  }
}

function gonBoots(rig: AnimatedHuman, m: Wardrobe) {
  for (const [i, leg] of rig.legs.entries()) {
    const knee = rig.knees[i],
      foot = knee.children.find((child) => child.name.startsWith('foot-'))!
    leg.clear()
    knee.clear()
    leg.add(knee)
    knee.add(foot)
    shell(leg, {
      rings: [
        [-0.367, 0.078, 0.073],
        [-0.29, 0.073, 0.079],
        [-0.11, 0.087, 0.09],
        [0.039, 0.094, 0.093],
      ],
      colour: m.legs,
    })
    shell(leg, {
      rings: [
        [-0.457, 0.059, 0.059],
        [-0.346, 0.07, 0.069],
      ],
      colour: m.skin,
    })
    shell(knee, {
      rings: [
        [-0.35, 0.043, 0.045],
        [-0.19, 0.058, 0.056],
        [0.012, 0.058, 0.058],
      ],
      colour: m.skin,
    })
    shell(knee, {
      rings: [
        [-0.488, 0.047, 0.061],
        [-0.379, 0.047, 0.06],
        [-0.217, 0.069, 0.061],
        [-0.202, 0.074, 0.066],
      ],
      colour: 0x345e39,
    })
    for (let n = 0; n < 5; n++)
      seam(knee, {
        path: [
          [-0.021, -0.245 - n * 0.029, 0.061],
          [0, -0.254 - n * 0.029, 0.066],
          [0.021, -0.245 - n * 0.029, 0.061],
        ],
        width: 0.0024,
        colour: 0xa0ae7c,
      })
  }
}

export function dressCameo(rig: AnimatedHuman, who: Cameo) {
  const m = palette[who],
    keep = new Set([rig.head, rig.torso, rig.pelvis, ...rig.arms, ...rig.legs])
  rig.figure.remove(...rig.figure.children.filter((child) => !keep.has(child)))
  chest(rig, who)
  sleeves(rig, who)
  if (who === 'wing') formalShirt(rig.torso, m)
  if (who === 'zushi') trainingGi(rig.torso, m)
  if (who === 'gon') {
    greenJacket(rig.torso, m)
    gonBoots(rig, m)
  }
  if (who === 'mito') redJacket(rig, m)
  coverJoints(rig, {
    shoulder: { colour: m.fabric, radius: who === 'zushi' ? 0.074 : 0.063 },
    elbow: { colour: m.fabric, radius: who === 'zushi' ? 0.061 : 0.049 },
    knee: { colour: who === 'gon' ? m.skin : m.legs, radius: who === 'gon' ? 0.058 : 0.066 },
  })
}
