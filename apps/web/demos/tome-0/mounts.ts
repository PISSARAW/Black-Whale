import * as T from 'three'
import { modelKit, type Point, INK } from '@black-whale/scene-kit/tour/nenModelPrimitives'
import { group } from '../../src/lib/scenery/kurta/forms'

const leather = 0x5c3326,
  edge = 0xa46939,
  metal = 0xe6b660,
  foot = 0x94633d
// Sections along the centreline. The last two values give half width and half depth.
type Ring = [number, number, number, number, number]
function loft(rings: Ring[], alongZ = false) {
  const positions: number[] = [],
    triangles: number[] = []
  const count = 20
  for (const [j, [x, y, z, rx, ry]] of rings.entries())
    for (let k = 0; k < count; k++) {
      const a = (k * Math.PI * 2) / count
      positions.push(
        x + rx * Math.cos(a),
        y + (alongZ ? ry * Math.sin(a) : 0),
        z + (alongZ ? 0 : -ry * Math.sin(a)),
      )
      if (j) {
        const i = j * count + k,
          n = j * count + ((k + 1) % count)
        triangles.push(i - count, n - count, i, i, n - count, n)
      }
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setIndex(triangles)
  geo.computeVertexNormals()
  return geo
}
// Narrow the barbs towards the tip while preserving the joint-local pivot.
function taper(m: T.Mesh, axis: 'y' | 'z') {
  const pos = m.geometry.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i),
      z = pos.getZ(i),
      t = axis === 'y' ? y : z
    const scale = 0.8 + 0.42 * t
    pos.setXYZ(i, pos.getX(i) * scale, axis === 'y' ? y : y * scale, axis === 'z' ? z : z * scale)
  }
  m.geometry.computeVertexNormals()
}
export function mount(
  ...[p, pack, x, z, yaw]: [p: T.Object3D, pack: boolean, x: number, z: number, yaw: number]
) {
  const root = group(p, pack ? 'Monture de bât' : 'Monture de selle', [x, 0, z])
  root.rotation.y = yaw
  root.userData = { role: pack ? 'bat' : 'selle', rig: 'Tour · oiseau', height: 3.05 }
  const glow = (color: number) => new T.MeshBasicMaterial({ color })
  const kit = modelKit({ THREE: T, root, glow, skin: glow(0xffffff) })
  const shades = new Map<number, T.MeshLambertMaterial>()
  const body = group(root, 'Bassin', [0, 1.34, 0]),
    neck = group(body, 'Cou', [0, 0.19, 0.53])
  const head = group(neck, 'Tête', [0, 0.98, 0.275])
  const pale = pack ? 0xf0dfbb : 0xffedc4,
    base = pack ? 0x9e8067 : 0xd19a58
  const plumage = pack
    ? [0x92725e, 0xb69977, 0xd3b789, 0xe2caa0]
    : [0xad673c, 0xcf854b, 0xe4ac61, 0xf2cc87]
  const oval = (
    ...[into, name, colour, at, radii]: [
      into: T.Object3D,
      name: string,
      colour: number,
      at: Point,
      radii: Point,
    ]
  ) => kit.oval({ into, name, colour, at, radii })
  const cord = (
    ...[into, name, colour, radius, points]: [
      into: T.Object3D,
      name: string,
      colour: number,
      radius: number,
      points: Point[],
    ]
  ) => kit.tube({ into, name, colour, radius, points })
  const box = (
    ...[into, name, colour, at, dimensions]: [
      into: T.Object3D,
      name: string,
      colour: number,
      at: Point,
      dimensions: Point,
    ]
  ) => kit.box({ into, name, colour, at, dimensions })
  const surface = (
    ...[into, name, colour, geometry]: [
      into: T.Object3D,
      name: string,
      colour: number,
      geometry: T.BufferGeometry,
    ]
  ) => kit.add({ into, name, colour, geometry, at: [0, 0, 0] })
  oval(body, 'Poitrine', base, [0, 0, 0], [0.614, 0.59, 1.01])
  oval(body, 'Plastron', pale, [0, 0.02, 0.56], [0.49, 0.511, 0.5])
  surface(
    neck,
    'Gorge',
    pale,
    loft([
      [0, -0.17, 0.03, 0.441, 0.442],
      [0, 0.13, 0.06, 0.36, 0.359],
      [0, 0.36, 0.115, 0.244, 0.273],
      [0, 0.58, 0.137, 0.183, 0.21],
      [0, 0.833, 0.2, 0.185, 0.21],
      [0, 1, 0.26, 0.23, 0.22],
    ]),
  )
  oval(head, 'Crâne', pale, [0, 0, 0], [0.27, 0.289, 0.315])
  const beak = group(head, 'Bec', [0, -0.019, 0.199])
  surface(
    beak,
    'Mandibule supérieure',
    0xe8a13f,
    loft(
      [
        [0, 0, 0, 0.187, 0.134],
        [0, 0.015, 0.129, 0.232, 0.17],
        [0, 0.016, 0.32, 0.201, 0.157],
        [0, -0.019, 0.456, 0.144, 0.115],
        [0, -0.087, 0.567, 0.062, 0.07],
        [0, -0.184, 0.59, 0.002, 0.003],
      ],
      true,
    ),
  )
  oval(beak, 'Mandibule inférieure', 0xb16134, [0, -0.099, 0.19], [0.18, 0.09, 0.235])
  for (const s of [-1, 1]) {
    const tag = s < 0 ? 'G' : 'D'
    oval(head, 'Contour ' + tag, INK, [s * 0.218, 0.022, 0.122], [0.062, 0.116, 0.106])
    oval(head, 'Œil ' + tag, 0xfffae7, [s * 0.226, 0.026, 0.13], [0.061, 0.105, 0.094])
    oval(head, 'Iris ' + tag, 0x382a23, [s * 0.263, 0.026, 0.166], [0.034, 0.077, 0.052])
    oval(head, 'Reflet ' + tag, 0xffffff, [s * 0.287, 0.063, 0.18], [0.011, 0.019, 0.016])
    oval(beak, 'Narine', 0x623821, [s * 0.199, 0.086, 0.165], [0.013, 0.018, 0.037])
    cord(beak, 'Commissure', 0x5f331e, 0.009, [
      [s * 0.17, -0.07, 0],
      [s * 0.202, -0.065, 0.16],
      [s * 0.156, -0.077, 0.36],
      [s * 0.063, -0.096, 0.54],
    ])
    for (let j = 0; j < 3; j++) {
      const h = 0.5 - j * 0.069
      oval(
        head,
        'Huppe',
        plumage[1 + j],
        [s * (0.047 + j * 0.03), 0.184, -0.146 - j * 0.017],
        [0.038, 0.052, h * 0.68],
      ).rotation.x = 0.83 - j * 0.19
    }
    for (let l = 0; l < 6; l++) {
      const a = 0.135 + l * 0.215
      const tuft = oval(
        body,
        'Plumes du jabot',
        l % 2 ? 0xecd29e : pale,
        [s * 0.412 * Math.sin(a), -0.075 + 0.096 * Math.sin(a), 0.57 + 0.436 * Math.cos(a)],
        [0.108, 0.263 + 0.067 * Math.cos(l * 2), 0.079],
      )
      taper(tuft, 'y')
      tuft.rotation.z = s * 0.32
      tuft.rotation.y = s * a
    }
    const wing = group(body, 'Aile ' + tag, [s * 0.467, 0.095, 0.18])
    oval(wing, 'Couverture', plumage[1], [0, 0, -0.27], [0.202, 0.385, 0.698])
    for (let row = 0; row < 3; row++)
      for (let j = 0; j < 7; j++) {
        const t = j / 6
        const feather = oval(
          wing,
          'Rémige ' + row + '-' + j,
          plumage[row + (j % 2)],
          [
            s * (0.121 + row * 0.026 - 0.091 * (2 * t - 1) ** 2),
            -0.187 + 0.157 * row + 0.115 * t,
            0.159 - t * 0.99,
          ],
          [0.066, 0.135, 0.296 - 0.041 * row],
        )
        taper(feather, 'z')
        feather.rotation.x = -0.89 + 0.61 * t
        feather.rotation.y = s * (0.22 - 0.57 * t)
      }
    const leg = group(body, 'Cuisse ' + tag, [s * 0.29, -0.22, s * 0.112])
    oval(leg, 'Culotte', base, [0, -0.122, 0.023], [0.203, 0.325, 0.219])
    const hock = group(leg, 'Jarret ' + tag, [0, -0.557, -0.118])
    cord(leg, 'Tibiotarse', foot, 0.073, [
      [0, -0.13, 0.052],
      [0, -0.32, 0.031],
      [0, -0.557, -0.118],
    ])
    oval(hock, 'Articulation', foot, [0, 0, 0], [0.092, 0.088, 0.085])
    cord(hock, 'Tarse', foot, 0.057, [
      [0, 0, 0],
      [0, -0.23, 0.041],
      [0, -0.49, 0.112],
    ])
    const toes = group(hock, 'Pied ' + tag, [0, -0.486, 0.112])
    for (let k = -1; k <= 1; k++) {
      const l = k === 0 ? 0.34 : 0.24
      cord(toes, 'Doigt', foot, 0.047, [
        [0, 0.03, 0],
        [k * 0.078, -0.023, l * 0.57],
        [k * 0.131, -0.027, l],
      ])
      oval(toes, 'Ongle', 0x493627, [k * 0.136, -0.041, l + 0.024], [0.043, 0.031, 0.067])
    }
    cord(toes, 'Ergot', foot, 0.038, [
      [0, 0.02, 0],
      [0, -0.019, -0.08],
      [0, -0.033, -0.143],
    ])
  }
  for (let i = -4; i <= 4; i++) {
    const plume = oval(
      body,
      'Rectrice',
      plumage[Math.abs(i) % 4],
      [i * 0.075, 0.194, -0.943 + Math.abs(i) * 0.041],
      [0.116, 0.103, 0.524 - Math.abs(i) * 0.04],
    )
    plume.rotation.order = 'YXZ'
    plume.rotation.y = -i * 0.128
    plume.rotation.x = 0.58 - Math.abs(i) * 0.114
  }
  for (const [y, r, c] of [
    [0.63, 0.213, leather],
    [0.68, 0.207, metal],
    [0.58, 0.218, metal],
  ]) {
    const ring = surface(
      neck,
      'Collier',
      c,
      new T.TorusGeometry(r, c === leather ? 0.052 : 0.012, 8, 36),
    )
    ring.rotation.x = Math.PI / 2
    ring.position.set(0, y, 0.15)
  }
  oval(neck, 'Médaillon', metal, [0, 0.532, 0.403], [0.072, 0.094, 0.026])
  const saddle = group(body, 'Harnachement', [0, 0.542, -0.13])
  oval(saddle, 'Tapis tissé', pack ? 0x835045 : 0x25565b, [0, -0.037, 0], [0.533, 0.134, 0.627])
  oval(saddle, 'Selle', leather, [0, 0.041, 0], [0.397, 0.107, 0.547])
  group(saddle, 'Assise avant', [0, 0.152, 0.206])
  group(saddle, 'Assise arrière', [0, 0.152, -0.227])
  for (const s of [-1, 1]) {
    cord(saddle, 'Sangle', leather, 0.031, [
      [s * 0.21, 0.086, 0.12],
      [s * 0.56, -0.224, 0.12],
      [s * 0.622, -0.63, 0.12],
      [s * 0.37, -0.985, 0.12],
      [0, -1.12, 0.12],
    ])
    cord(body, 'Rêne', leather, 0.015, [
      [s * 0.198, 0.837, 0.687],
      [s * 0.293, 0.594, 0.345],
      [s * 0.25, 0.721, 0.138],
    ])
    const loop = surface(saddle, 'Étrier', metal, new T.TorusGeometry(0.098, 0.014, 7, 24))
    loop.rotation.y = Math.PI / 2
    loop.position.set(s * 0.694, -0.684, 0.137)
    cord(saddle, 'Étrivière', edge, 0.019, [
      [s * 0.34, 0.068, 0.136],
      [s * 0.644, -0.294, 0.134],
      [s * 0.695, -0.594, 0.136],
    ])
  }
  if (pack) {
    const cargo = group(saddle, 'Paquetage')
    for (const s of [-1, 1]) {
      box(cargo, 'Sacoche', 0x987044, [s * 0.59, -0.163, -0.121], [0.34, 0.475, 0.61])
      box(cargo, 'Rabat', 0xc69b61, [s * 0.59, 0.059, -0.121], [0.38, 0.092, 0.648])
      for (const v of [-1, 1])
        box(cargo, 'Boucle', leather, [s * 0.781, -0.077, -0.121 + v * 0.19], [0.022, 0.33, 0.054])
    }
    box(cargo, 'Malle', 0xb88e55, [0, 0.336, -0.115], [0.933, 0.49, 0.754])
    for (const s of [-1, 1])
      box(cargo, 'Courroie', leather, [s * 0.326, 0.335, -0.115], [0.066, 0.51, 0.772])
    const roll = surface(
      cargo,
      'Couverture roulée',
      0x677665,
      new T.CylinderGeometry(0.144, 0.144, 1.14, 24),
    )
    roll.rotation.z = Math.PI / 2
    roll.position.set(0, 0.714, -0.163)
    for (const s of [-1, 1]) {
      const r = surface(cargo, 'Lien', leather, new T.TorusGeometry(0.145, 0.022, 6, 24))
      r.rotation.y = Math.PI / 2
      r.position.set(s * 0.322, 0.715, -0.163)
    }
  }
  root.traverse((m) => {
    if (m instanceof T.Mesh) {
      const c = m.material.color.getHex()
      if (!shades.has(c)) shades.set(c, new T.MeshLambertMaterial({ color: c, side: T.DoubleSide }))
      m.material = shades.get(c)
      m.castShadow = m.receiveShadow = true
    }
  })
  return root
}
