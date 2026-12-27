import * as T from 'three'
import type { CostumeContext } from '../sarasa/meteor-city/cast/castModel'

type V = [number, number, number]
type Host = T.Object3D

function part(
  parent: Host,
  name: string,
  color: number,
  geometry: T.BufferGeometry,
  at: V = [0, 0, 0],
  flat = false,
) {
  const options = { color, side: T.DoubleSide }
  const m = new T.Mesh(
    geometry,
    flat ? new T.MeshBasicMaterial(options) : new T.MeshLambertMaterial(options),
  )
  m.name = name
  m.position.set(...at)
  parent.add(m)
  return m
}
function line(parent: Host, name: string, color: number, width: number, pts: V[]) {
  return part(
    parent,
    name,
    color,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))),
      Math.max(14, pts.length * 2),
      width,
      7,
    ),
  )
}
function cloth(p: Host, name: string, c: number, rows: number[][], depth = 0.82) {
  const m = part(
    p,
    name,
    c,
    new T.LatheGeometry(
      rows.map(([y, r]) => new T.Vector2(r, y)),
      40,
    ),
  )
  m.scale.z = depth
  return m
}
// A lock has a rounded spine, two bevelled edges and a fine tip.
function lock(p: Host, c: number, pts: V[], width: number, side = false) {
  const path = new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v)))
  const verts: number[] = [],
    tri: number[] = []
  for (let i = 0; i <= 12; i++) {
    const t = i / 12,
      mid = path.getPoint(t),
      tangent = path.getTangent(t)
    const across = new T.Vector3()
      .crossVectors(tangent, new T.Vector3(side ? Math.sign(mid.x) : 0, 0, side ? 0 : 1))
      .normalize()
    const normal = new T.Vector3().crossVectors(across, tangent).normalize()
    const r = width * (0.69 + 0.55 * Math.sin(t * Math.PI)) * (1 - t ** 3.25) + 0.0001
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4
      verts.push(
        ...mid
          .clone()
          .addScaledVector(across, Math.cos(a) * r)
          .addScaledVector(normal, Math.sin(a) * r * 0.38)
          .toArray(),
      )
      if (i) {
        const v = i * 8 + j,
          n = i * 8 + ((j + 1) % 8)
        tri.push(v - 8, n - 8, v, v, n - 8, n)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  geo.setIndex(tri)
  geo.computeVertexNormals()
  part(p, 'Mèche', c, geo)
}
function hair(head: Host, dark: boolean) {
  const g = head.getObjectByName('manga-layered-hair')!
  g.clear()
  g.scale.setScalar(1)
  const colors = dark
    ? [0x301b20, 0x422523, 0x29191c, 0x512f29]
    : [0xf3d573, 0xffe795, 0xe7be55, 0xffeda1]
  const cap = new T.SphereGeometry(1, 56, 25, 0, Math.PI * 2, 0, Math.PI * 0.89)
  const attr = cap.getAttribute('position')
  for (let i = 0; i < attr.count; i++) {
    const x = attr.getX(i),
      y = attr.getY(i),
      z = attr.getZ(i)
    const lift = T.MathUtils.smoothstep(z, 0.08, 0.77)
    const rise = lift * T.MathUtils.smoothstep(-y, -0.25, 0.78)
    const side = T.MathUtils.smoothstep(Math.abs(x), 0.31, 0.86)
    attr.setXYZ(
      i,
      x * (dark ? 0.235 : 0.222),
      0.063 +
        y * 0.244 +
        rise * 0.246 +
        (dark ? 0.114 * side * T.MathUtils.smoothstep(-y, 0.01, 0.64) : 0),
      z * 0.238 - 0.024,
    )
  }
  cap.computeVertexNormals()
  part(g, 'Calotte', colors[0], cap)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 8; j++) {
      const a = 1.02 + j * 0.285,
        dx = s * Math.sin(a),
        dz = Math.cos(a)
      const end = dark ? -0.019 - 0.012 * Math.cos(j) : -0.112 - 0.052 * Math.sin(j * 2.15)
      lock(
        g,
        colors[(j + 1) % 3],
        [
          [dx * 0.109, 0.238, dz * 0.127 - 0.018],
          [dx * 0.201, 0.153, dz * 0.218 - 0.015],
          [dx * 0.213, 0.044, dz * 0.229 - 0.016],
          [dx * (dark ? 0.175 : 0.184), end, dz * 0.192 - 0.051],
        ],
        dark ? 0.046 : 0.051,
        Math.abs(dx) > 0.65,
      )
    }
    if (!dark) {
      lock(
        g,
        colors[1],
        [
          [s * 0.113, 0.211, 0.085],
          [s * 0.188, 0.132, 0.113],
          [s * 0.177, 0.01, 0.101],
          [s * 0.152, -0.165, 0.093],
        ],
        0.035,
        true,
      )
      lock(
        g,
        colors[0],
        [
          [s * 0.125, 0.203, 0.013],
          [s * 0.223, 0.117, 0.021],
          [s * 0.218, -0.044, 0.012],
          [s * 0.183, -0.147, -0.046],
        ],
        0.032,
        true,
      )
    }
  }
  const tips = dark
    ? [-0.187, -0.157, -0.119, -0.087, -0.048, -0.014, 0.028, 0.064, 0.092, 0.13, 0.177]
    : [-0.185, -0.152, -0.109, -0.072, -0.015, 0.031, 0.067, 0.115, 0.156, 0.198]
  tips.forEach((x, j) => {
    const end = (
      dark
        ? [0.012, 0.062, 0.083, 0.05, 0.059, 0.089, 0.056, 0.043, 0.075, 0.054, 0.017]
        : [-0.054, 0.015, 0.064, 0.04, 0.004, 0.058, 0.031, 0.072, 0.046, -0.016]
    )[j]
    const z = 0.207 - 0.085 * (x / 0.193) ** 2
    const sweep = dark ? 0.024 * Math.cos(j * 0.43) : 0.033 * Math.cos(j * 1.63) + 0.014
    lock(
      g,
      colors[[1, 0, 1, 2, 0, 1, 0, 1, 0, 2, 1][j]],
      [
        [x * 0.49 + 0.024, 0.251, 0.069],
        [x * 0.68 + 0.046, 0.188, z * 0.88 + 0.022],
        [x + sweep, 0.112, z + 0.012],
        [x, end, z - 0.003],
      ],
      dark ? 0.025 : 0.029,
    )
  })
  if (dark) {
    // The highlight follows the fringe, split where the locks change direction.
    for (const [a, b] of [
      [-1.22, -0.63],
      [-0.574, -0.22],
      [-0.164, 0.42],
      [0.477, 0.74],
      [0.81, 1.22],
    ]) {
      const pts: V[] = Array.from({ length: 12 }, (_, k) => {
        const t = a + ((b - a) * k) / 11
        return [0.237 * Math.sin(t), 0.163 + 0.009 * Math.sin(t * 8), 0.233 * Math.cos(t) - 0.005]
      })
      lock(g, 0x805448, pts, 0.009)
    }
    for (const s of [-1, 1]) {
      const ear = part(
        g,
        'Oreille',
        0xf2c5a3,
        new T.SphereGeometry(1, 16, 12),
        [s * 0.174, -0.038, 0.023],
        true,
      )
      ear.scale.set(0.031, 0.044, 0.024)
    }
  }
}
function face({ rig }: CostumeContext, dark: boolean) {
  const h = rig.head
  h.scale.multiplyScalar(dark ? 1.14 : 1.115)
  hair(h, dark)
  for (const s of [-1, 1]) {
    const suffix = s < 0 ? 'left' : 'right'
    const eye = h.getObjectByName('face-eye-' + suffix)!
    eye.position.set(s * 0.068, 0.002, 0.175)
    eye.scale.set(dark ? 0.97 : 1.035, dark ? 1.22 : 1.28, 1)
    const pupil = eye.getObjectByName('eye-pupil')!
    pupil.scale.set(0.97, 1.16, 1)
    const tint = part(
      pupil,
      'Iris',
      dark ? 0x774938 : 0x51677b,
      new T.RingGeometry(0.012, 0.0185, 32),
      [0, 0, 0.0021],
      true,
    )
    tint.scale.y = 1.02
    const brow = h.getObjectByName('face-brow-' + suffix)!
    brow.position.y = 0.056
    brow.rotation.z = s * (dark ? -0.06 : 0.19)
    const glint = part(
      pupil,
      'Reflet',
      0xfff9df,
      new T.CircleGeometry(0.0048, 16),
      [-0.006, 0.009, 0.0035],
      true,
    )
    glint.scale.y = 1.25
  }
  const mouth = h.getObjectByName('face-mouth') as T.Mesh
  const corners = dark ? 0.045 : 0.032
  const curve = new T.QuadraticBezierCurve3(
    new T.Vector3(-corners, 0.003, -0.003),
    new T.Vector3(0, dark ? -0.018 : 0.008, 0.002),
    new T.Vector3(corners, 0.003, -0.003),
  )
  mouth.geometry = new T.TubeGeometry(curve, 24, 0.0026, 6)
  mouth.position.set(0, -0.093, 0.174)
}
function outfit(ctx: CostumeContext, dark: boolean) {
  const { model, profile, rig } = ctx
  const { jacket, accent, shirt } = profile
  const t = rig.torso
  // The throat stays underneath the jaw when the head pitches.
  part(
    t,
    'Cou Kurta',
    profile.skin,
    new T.CylinderGeometry(0.065, 0.067, 1, 24),
    [0, 0.4, 0],
    true,
  ).scale.y = 0.125
  const back = (x: number, y: number): V => [
    x,
    y,
    -0.77 * Math.sqrt(Math.max(0.001, 0.18 ** 2 - x * x)) - 0.009,
  ]
  if (dark) {
    line(t, 'Galon du dos', accent, 0.011, [
      back(-0.139, 0.249),
      back(-0.137, 0.067),
      back(-0.107, 0.023),
      back(0, 0.01),
      back(0.107, 0.023),
      back(0.137, 0.067),
      back(0.139, 0.249),
    ])
  } else {
    cloth(
      t,
      'Pèlerine bleue',
      jacket,
      [
        [0.089, 0.275],
        [0.19, 0.25],
        [0.249, 0.217],
        [0.316, 0.105],
      ],
      0.78,
    )
    cloth(
      t,
      'Galon de pèlerine',
      accent,
      [
        [0.082, 0.279],
        [0.102, 0.275],
      ],
      0.79,
    )
  }
  for (const [r, c] of [
    [dark ? 0.065 : 0.105, accent],
    [dark ? 0.053 : 0.071, dark ? jacket : shirt],
    [0.018, accent],
  ]) {
    const y = dark ? 0.127 : -0.09
    line(
      t,
      'Médaillon dorsal',
      c,
      0.009,
      Array.from({ length: 41 }, (_, i) => {
        const a = (i * Math.PI) / 20,
          x = r * Math.cos(a)
        return [
          x,
          y + r * Math.sin(a),
          -0.77 * Math.sqrt((dark ? 0.19 : 0.174) ** 2 - x * x) - 0.008,
        ] as V
      }),
    )
  }
  // The two parts overlap at the hips to keep the embroidered hem on the pelvis.
  cloth(
    t,
    'Gilet',
    jacket,
    [
      [-0.27, 0.152],
      [-0.12, 0.154],
      [0.019, 0.164],
      [0.158, 0.187],
      [0.232, 0.196],
      [0.258, 0.167],
      [0.303, 0.094],
    ],
    0.767,
  )
  cloth(
    t,
    'Doublure',
    jacket,
    [
      [0.361, 0.093],
      [0.36, 0.046],
    ],
    0.96,
  )
  cloth(
    t,
    'Col droit',
    jacket,
    [
      [0.268, 0.11],
      [0.301, 0.102],
      [0.366, 0.091],
    ],
    0.96,
  )
  cloth(
    t,
    'Bord du col',
    accent,
    [
      [0.352, 0.096],
      [0.368, 0.095],
    ],
    0.97,
  )
  cloth(
    rig.pelvis,
    'Pan de tunique',
    jacket,
    [
      [-0.244, 0.238],
      [-0.174, 0.227],
      [-0.036, 0.205],
      [0.081, 0.19],
      [0.156, 0.156],
    ],
    0.736,
  )
  cloth(
    rig.pelvis,
    'Ourlet',
    accent,
    [
      [-0.244, 0.24],
      [-0.224, 0.237],
    ],
    0.742,
  )
  for (const s of [-1, 1]) {
    const k = s === -1 ? 0 : 1,
      arm = rig.arms[k],
      elbow = model.joints.elbows[k],
      leg = rig.legs[k],
      knee = rig.knees[k]
    cloth(
      arm,
      'Manche de toile',
      shirt,
      [
        [-0.337, 0.068],
        [-0.235, 0.081],
        [-0.063, 0.089],
        [0.003, 0.075],
        [0.04, 0.037],
        [0.061, 0],
      ],
      1,
    )
    cloth(
      elbow,
      'Manche froncée',
      shirt,
      [
        [-0.253, 0.049],
        [-0.19, 0.079],
        [-0.151, 0.083],
        [-0.052, 0.073],
        [0.022, 0.069],
      ],
      1,
    )
    cloth(
      elbow,
      'Poignet',
      accent,
      [
        [-0.25, 0.055],
        [-0.217, 0.061],
      ],
      1,
    )
    cloth(
      leg,
      'Culotte',
      profile.trousers,
      [
        [-0.463, 0.086],
        [-0.368, 0.098],
        [-0.2, 0.102],
        [-0.107, 0.097],
      ],
      0.98,
    )
    cloth(
      knee,
      'Pantalon bouffant',
      profile.trousers,
      [
        [-0.252, 0.064],
        [-0.193, 0.086],
        [-0.171, 0.094],
        [-0.068, 0.085],
        [0.036, 0.09],
      ],
      1,
    )
    cloth(
      knee,
      'Bottine',
      dark ? 0x4c3026 : 0x282534,
      [
        [-0.421, 0.066],
        [-0.287, 0.073],
        [-0.226, 0.075],
      ],
      0.99,
    )
    cloth(
      knee,
      'Revers',
      accent,
      [
        [-0.253, 0.076],
        [-0.222, 0.078],
      ],
      1,
    )
    for (let j = 0; j < 2; j++)
      line(knee, 'Lacet', accent, 0.005, [
        [s * 0.037, -0.274 - j * 0.035, 0.064],
        [0, -0.288 - j * 0.035, 0.075],
        [-s * 0.037, -0.301 - j * 0.035, 0.064],
      ])
  }
  const hem = (x: number, y: number): V => {
    const r = 0.205 - y * 0.14
    return [x, y, 0.74 * Math.sqrt(Math.max(0.001, r * r - x * x)) + 0.007]
  }
  if (dark) {
    cloth(
      rig.pelvis,
      'Ceinture écrue',
      accent,
      [
        [0.006, 0.205],
        [0.054, 0.199],
      ],
      0.754,
    )
    line(t, 'Tige', accent, 0.009, [
      [0, -0.293, 0.145],
      [0, -0.241, 0.132],
      [0, -0.11, 0.124],
      [0, 0.057, 0.14],
      [0, 0.115, 0.148],
    ])
    line(
      t,
      'Croissant',
      accent,
      0.012,
      Array.from({ length: 19 }, (_, i) => {
        const a = (i * Math.PI) / 18
        return [0.087 * Math.cos(a), 0.178 - 0.067 * Math.sin(a), 0.135 + 0.014 * Math.sin(a)] as V
      }),
    )
    part(t, 'Soleil', accent, new T.SphereGeometry(0.023, 16, 10), [0, 0.201, 0.149])
    line(
      rig.pelvis,
      'U brodé',
      accent,
      0.016,
      Array.from({ length: 23 }, (_, i) => {
        const a = (i * Math.PI) / 22
        return hem(0.117 * Math.cos(a), -0.014 - 0.166 * Math.sin(a))
      }),
    )
  } else {
    for (const s of [-1, 1]) {
      line(t, 'Encolure', accent, 0.015, [
        [0, 0.184, 0.153],
        [s * 0.065, 0.22, 0.145],
        [s * 0.128, 0.252, 0.086],
        [s * 0.161, 0.256, 0.028],
        [s * 0.149, 0.256, -0.037],
      ])
      line(rig.pelvis, 'Biais', accent, 0.014, [
        hem(0, -0.081),
        hem(s * 0.073, -0.123),
        hem(s * 0.14, -0.178),
        hem(s * 0.198, -0.222),
      ])
      line(
        rig.pelvis,
        'Spirale',
        accent,
        0.013,
        Array.from({ length: 32 }, (_, i) => {
          const a = i * 0.211,
            r = 0.066 * (1 - i / 39)
          return hem(s * (0.069 - r * Math.cos(a)), 0.017 - r * Math.sin(a))
        }),
      )
    }
    line(t, 'Patte centrale', accent, 0.013, [
      [0, -0.265, 0.137],
      [0, -0.106, 0.126],
      [0, 0.06, 0.142],
      [0, 0.184, 0.154],
      [0, 0.256, 0.14],
      [0, 0.279, 0.112],
      [0, 0.365, 0.095],
    ])
    line(rig.pelvis, 'Jonction', accent, 0.014, [hem(0, -0.085), hem(0, 0), hem(0, 0.085)])
  }
}
export function dressChild(ctx: CostumeContext) {
  const dark = ctx.profile.likeness === 'lukso-pairo'
  face(ctx, dark)
  outfit(ctx, dark)
}

// The mantle follows the shoulders. The embroidered coat follows the pelvis.
export function dressElder({ rig, profile, model }: CostumeContext) {
  const { torso: t, pelvis: p } = rig
  const green = profile.jacket,
    gold = profile.accent,
    edge = profile.shirt
  cloth(
    p,
    'Habit du doyen',
    green,
    [
      [-0.55, 0.338],
      [-0.4, 0.344],
      [-0.18, 0.335],
      [0.06, 0.312],
      [0.24, 0.288],
      [0.43, 0.272],
    ],
    0.81,
  )
  cloth(
    p,
    'Ourlet doré',
    gold,
    [
      [-0.551, 0.342],
      [-0.505, 0.345],
    ],
    0.82,
  )
  cloth(
    t,
    'Pèlerine du doyen',
    green,
    [
      [-0.13, 0.418],
      [-0.056, 0.405],
      [0.154, 0.363],
      [0.25, 0.285],
      [0.32, 0.134],
    ],
    0.8,
  )
  cloth(
    t,
    'Parement vert amande',
    edge,
    [
      [-0.134, 0.423],
      [-0.105, 0.419],
    ],
    0.805,
  )
  const project = (x: number, y: number, r: number): V => [
    x,
    y,
    0.81 * Math.sqrt(Math.max(0.0001, r * r - x * x)) + 0.009,
  ]
  for (const sign of [-1, 1]) {
    const scroll = (host: Host, x: number, y: number, r: number, radius: number, w: number) => {
      const pts = Array.from({ length: 61 }, (_, i) => {
        const a = i * 0.168 - 1.6,
          d = r * (1 - i / 70)
        return project(sign * (x + Math.cos(a) * d), y + Math.sin(a) * d, radius)
      })
      part(
        host,
        'Volute en fil d’or',
        gold,
        new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(...q))), 72, w, 8),
      )
    }
    scroll(p, 0.172, -0.113, 0.119, 0.336, 0.021)
    scroll(p, 0.061, -0.462, 0.046, 0.345, 0.013)
    line(t, 'Revers', edge, 0.013, [
      project(0.014 * sign, -0.115, 0.417),
      project(0.026 * sign, 0.021, 0.393),
      project(0.076 * sign, 0.19, 0.335),
    ])
    line(t, 'Broderie de la cape', gold, 0.013, [
      [0.265 * sign, 0.187, 0.178],
      [0.298 * sign, 0.086, 0.2],
      [0.266 * sign, 0.009, 0.246],
      [0.226 * sign, 0.025, 0.269],
      [0.24 * sign, 0.057, 0.255],
    ])
    const k = sign < 0 ? 0 : 1
    cloth(
      rig.arms[k],
      'Manche verte',
      green,
      [
        [-0.31, 0.1],
        [-0.13, 0.104],
        [0.015, 0.104],
        [0.071, 0.071],
        [0.092, 0.014],
      ],
      1,
    )
    cloth(
      model.joints.elbows[k],
      'Poignet amande',
      edge,
      [
        [-0.25, 0.066],
        [-0.2, 0.079],
        [-0.17, 0.08],
      ],
      1,
    )
  }
  for (const y of [-0.24, -0.36])
    part(p, 'Bouton', gold, new T.SphereGeometry(0.016, 12, 8), [0, y, 0.28])
}
