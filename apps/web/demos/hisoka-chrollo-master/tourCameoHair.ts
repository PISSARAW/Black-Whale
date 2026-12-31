import * as T from 'three'
import type { CameoHead, HeadSurface } from './tourCameoHeads'
import type { Point } from '../../src/lib/scenery/arena/types'

const hair = {
  wing: {
    base: 0x202129,
    crest: 0x444450,
    edge: 0x13151b,
    front: 0.112,
    back: -0.109,
    volume: 0.017,
  },
  zushi: {
    base: 0x624037,
    crest: 0x875847,
    edge: 0x4c302b,
    front: 0.105,
    back: -0.094,
    volume: 0.008,
  },
  gon: {
    base: 0x17221c,
    crest: 0x456748,
    edge: 0x101915,
    front: 0.091,
    back: -0.108,
    volume: 0.016,
  },
  mito: {
    base: 0xa14f38,
    crest: 0xe3895a,
    edge: 0x75392e,
    front: 0.115,
    back: -0.142,
    volume: 0.019,
  },
  killua: {
    base: 0xece5ea,
    crest: 0xfff8ef,
    edge: 0xb6b0bd,
    front: 0.099,
    back: -0.114,
    volume: 0.022,
  },
  alluka: {
    base: 0x231e2e,
    crest: 0x4d3d5d,
    edge: 0x15141c,
    front: 0.081,
    back: -0.11,
    volume: 0.018,
  },
  goreinu: {
    base: 0x362a21,
    crest: 0x644832,
    edge: 0x271f1a,
    front: 0.113,
    back: -0.09,
    volume: 0.013,
  },
  abengane: {
    base: 0x242127,
    crest: 0x4c4149,
    edge: 0x1e1a20,
    front: 0.106,
    back: -0.095,
    volume: 0.008,
  },
} as const
const tau = Math.PI * 2

export function cameoSurface(grid: {
  around: number
  height: number
  point: (u: number, v: number) => T.Vector3
}) {
  const { around, height, point } = grid
  const positions: number[] = [],
    uv: number[] = [],
    triangles: number[] = []
  for (let j = 0; j <= height; j++)
    for (let i = 0; i <= around; i++) {
      const u = i / around,
        v = j / height
      positions.push(...point(u, v))
      uv.push(u, v)
      if (i > 0 && j > 0) {
        const b = j * (around + 1) + i
        triangles.push(b - around - 2, b - around - 1, b, b - around - 2, b, b - 1)
      }
    }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.setIndex(triangles)
  geometry.computeVertexNormals()
  return geometry
}

function paint(
  geometry: T.BufferGeometry,
  who: CameoHead,
  shade: (u: number, v: number) => number,
) {
  const colours = hair[who],
    uv = geometry.getAttribute('uv'),
    tint: number[] = []
  const edge = new T.Color(colours.edge),
    base = new T.Color(colours.base),
    crest = new T.Color(colours.crest)
  for (let i = 0; i < uv.count; i++) {
    const light = shade(uv.getX(i), uv.getY(i))
    const tone = edge
      .clone()
      .lerp(base, 0.55 + 0.45 * light)
      .lerp(crest, light)
    tint.push(tone.r, tone.g, tone.b)
  }
  geometry.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  return new T.Mesh(geometry, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
}

type Cap = { who: CameoHead; skin: HeadSurface; top: number }
function cap(head: T.Object3D, { who, skin, top }: Cap) {
  const c = hair[who]
  const geometry = cameoSurface({
    around: 144,
    height: 18,
    point(u, v) {
      const angle = (u - 0.5) * tau
      const side = T.MathUtils.smoothstep(Math.abs(angle), 0.77, 1.77)
      const jag =
        Math.sin(angle * (who === 'zushi' ? 91 : 27)) * (who === 'zushi' ? 0.0038 : 0.0048)
      const y = T.MathUtils.lerp(T.MathUtils.lerp(c.front, c.back, side) + jag, top, v)
      const p = skin(angle, y),
        thickness = c.volume * (1 - v)
      return p.add(
        new T.Vector3(
          Math.sin(angle) * thickness,
          c.volume * (0.49 + v * 0.54),
          Math.cos(angle) * thickness,
        ),
      )
    },
  })
  head.add(
    paint(
      geometry,
      who,
      (u, v) => 0.12 + 0.12 * Math.sin(u * (who === 'zushi' ? 450 : 73)) ** 2 + v * 0.22,
    ),
  )
}

type Lock = { root: Point; bend: Point; tip: Point; width: number; depth: number }
function lock(head: T.Object3D, s: Lock, who: CameoHead) {
  const route = new T.QuadraticBezierCurve3(
    new T.Vector3(...s.root),
    new T.Vector3(...s.bend),
    new T.Vector3(...s.tip),
  )
  const front = new T.Vector3(0, 0, 1)
  const geometry = cameoSurface({
    around: 10,
    height: 9,
    point(u, v) {
      const p = route.getPoint(v),
        tangent = route.getTangent(v)
      const across = front.clone().cross(tangent).normalize()
      const crown = tangent.clone().cross(across).normalize()
      const taper = Math.max(0.012, (1 - v) ** 0.88)
      return p
        .addScaledVector(across, Math.cos(u * tau) * s.width * taper)
        .addScaledVector(crown, Math.sin(u * tau) * s.depth * taper)
    },
  })
  const highlight = who === 'gon' ? 0.85 : who === 'mito' ? 0.78 : 0.51
  head.add(
    paint(
      geometry,
      who,
      (u, v) => highlight * Math.max(0, Math.sin(tau * u)) ** 2 * (0.33 + 0.67 * v),
    ),
  )
}

function wingHair(head: T.Object3D) {
  for (const side of [-1, 1])
    for (const i of [0, 1, 2, 3])
      lock(
        head,
        {
          root: [side * (0.014 + i * 0.024), 0.173 - i * 0.01, 0.092 - i * 0.02],
          bend: [side * (0.028 + i * 0.034), 0.155 + i * 0.006, 0.174 - i * 0.012],
          tip: [side * (0.025 + i * 0.062), 0.056 + i * 0.019, 0.158 - i * 0.028],
          width: 0.036 + i * 0.005,
          depth: 0.019,
        },
        'wing',
      )
}

function gonHair(head: T.Object3D) {
  const spikes: Point[] = [
    [-0.264, 0.226, 0.003],
    [-0.215, 0.326, -0.035],
    [-0.148, 0.374, -0.063],
    [-0.067, 0.429, -0.088],
    [0.023, 0.398, -0.102],
    [0.11, 0.378, -0.069],
    [0.21, 0.335, -0.049],
    [0.264, 0.248, -0.023],
  ]
  spikes.forEach((tip, i) =>
    lock(
      head,
      {
        root: [tip[0] * 0.56, 0.1 + Math.sin((i / 7) * Math.PI) * 0.046, 0.058],
        bend: [tip[0] * 0.76, 0.203, 0.033 - 0.012 * (i % 2)],
        tip,
        width: 0.078,
        depth: 0.083,
      },
      'gon',
    ),
  )
  for (const i of [-2, -1, 0, 1, 2])
    lock(
      head,
      {
        root: [i * 0.054, 0.121, -0.081],
        bend: [i * 0.065, 0.22, -0.141],
        tip: [i * 0.079, 0.34 - Math.abs(i) * 0.041, -0.22],
        width: 0.066,
        depth: 0.059,
      },
      'gon',
    )
}

function mitoHair(head: T.Object3D) {
  for (const side of [-1, 1]) {
    for (const i of [0, 1, 2, 3])
      lock(
        head,
        {
          root: [side * (0.024 + i * 0.029), 0.096 + i * 0.013, 0.136 - i * 0.015],
          bend: [side * (0.03 + i * 0.04), 0.238 - i * 0.014, 0.067],
          tip: [side * (0.058 + i * 0.025), 0.134 - i * 0.024, -0.153 + i * 0.009],
          width: 0.038,
          depth: 0.024,
        },
        'mito',
      )
    lock(
      head,
      {
        root: [side * 0.119, 0.141, 0.09],
        bend: [side * 0.165, 0.048, 0.133],
        tip: [side * 0.147, -0.131, 0.064],
        width: 0.036,
        depth: 0.023,
      },
      'mito',
    )
  }
  lock(
    head,
    {
      root: [-0.062, 0.134, 0.121],
      bend: [-0.051, 0.077, 0.169],
      tip: [-0.085, 0.006, 0.148],
      width: 0.022,
      depth: 0.015,
    },
    'mito',
  )
}

function killuaHair(head: T.Object3D) {
  const sweep: Point[] = [
    [-0.249, 0.134, 0.015],
    [-0.226, 0.202, -0.02],
    [-0.213, 0.265, -0.068],
    [-0.129, 0.312, -0.084],
    [-0.055, 0.294, -0.103],
    [0.032, 0.286, -0.089],
    [0.128, 0.28, -0.063],
    [0.197, 0.232, -0.026],
    [0.235, 0.169, 0.02],
  ]
  sweep.forEach((tip, i) =>
    lock(
      head,
      {
        root: [tip[0] * 0.56, 0.129, 0.053],
        bend: [tip[0] * 0.74, 0.178, 0.006 - 0.014 * (i % 2)],
        tip,
        width: 0.063,
        depth: 0.065,
      },
      'killua',
    ),
  )
  for (const [i, x] of [-0.137, -0.09, -0.038, 0.017, 0.067, 0.111].entries()) {
    lock(
      head,
      {
        root: [x - 0.036, 0.194 - Math.abs(x) * 0.2, 0.086],
        bend: [x - 0.016, 0.132, 0.198],
        tip: [x + 0.026, 0.019 + Math.abs(x) * 0.3, 0.159 - Math.abs(x) * 0.2],
        width: i % 2 ? 0.041 : 0.047,
        depth: 0.033,
      },
      'killua',
    )
  }
}

function allukaHair(head: T.Object3D) {
  for (const [i, x] of [-0.108, -0.069, -0.03, 0.009, 0.048, 0.087, 0.123].entries()) {
    lock(
      head,
      {
        root: [x * 0.84, 0.184, 0.073],
        bend: [x, 0.136, 0.178],
        tip: [x + 0.005, 0.04 + (i % 3) * 0.008, 0.164 - Math.abs(x) * 0.27],
        width: 0.025,
        depth: 0.018,
      },
      'alluka',
    )
  }
  for (const side of [-1, 1]) {
    lock(
      head,
      {
        root: [side * 0.126, 0.135, 0.073],
        bend: [side * 0.184, 0.014, 0.133],
        tip: [side * 0.152, -0.159, 0.082],
        width: 0.041,
        depth: 0.026,
      },
      'alluka',
    )
    for (let i = 0; i < 4; i++) {
      const x = side * (0.04 + i * 0.035),
        z = -0.105 + Math.max(0, i - 1) * 0.025
      lock(
        head,
        {
          root: [x, 0.129, z],
          bend: [x * 1.5, -0.135, z - 0.05],
          tip: [x * 1.87, -0.675 + 0.035 * (i % 2), z - 0.109],
          width: 0.075,
          depth: 0.036,
        },
        'alluka',
      )
    }
  }
}

function goreinuHair(head: T.Object3D) {
  for (const [i, x] of [-0.092, -0.057, -0.02, 0.02, 0.057, 0.091].entries()) {
    const height = 0.254 - Math.abs(x) * 0.27 + (i % 2) * 0.018
    lock(
      head,
      {
        root: [x, 0.121, 0.116],
        bend: [x - 0.009, 0.19, 0.114],
        tip: [x - 0.014, height, 0.063],
        width: 0.036,
        depth: 0.049,
      },
      'goreinu',
    )
  }
}

export function cameoHair(head: T.Object3D, options: Cap) {
  cap(head, options)
  const locks: Partial<Record<CameoHead, (head: T.Object3D) => void>> = {
    wing: wingHair,
    gon: gonHair,
    mito: mitoHair,
    killua: killuaHair,
    alluka: allukaHair,
    goreinu: goreinuHair,
  }
  locks[options.who]?.(head)
}
