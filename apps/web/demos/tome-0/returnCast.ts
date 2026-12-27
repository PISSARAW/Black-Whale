import * as T from 'three'
import { actor } from './cast'
import { mount } from './mounts'
import { castGroup } from './crowd'
import { wood, brass } from './scenery'
type O = T.Object3D
type V = [number, number, number]
export const part = (o: O, n: string) => o.getObjectByName(n)!
export const pos = (o: O) => o.getWorldPosition(new T.Vector3())
function mesh(p: O, name: string, c: number, g: T.BufferGeometry, x: number, y: number, z: number) {
  const m = new T.Mesh(g, new T.MeshLambertMaterial({ color: c, side: T.DoubleSide }))
  m.name = name
  m.position.set(x, y, z)
  m.castShadow = true
  m.receiveShadow = true
  p.add(m)
  return m
}
function egg(
  p: O,
  name: string,
  c: number,
  x: number,
  y: number,
  z: number,
  a: number,
  b: number,
  d: number,
) {
  return mesh(p, name, c, new T.SphereGeometry(1, 20, 14).scale(a, b, d), x, y, z)
}
function box(
  p: O,
  name: string,
  c: number,
  x: number,
  y: number,
  z: number,
  a: number,
  b: number,
  d: number,
) {
  return mesh(p, name, c, new T.BoxGeometry(a, b, d), x, y, z)
}
function line(p: O, name: string, c: number, r: number, ...pts: V[]) {
  return mesh(
    p,
    name,
    c,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v))),
      pts.length * 5,
      r,
      8,
    ),
    0,
    0,
    0,
  )
}
function lock(p: O, c: number, a: V, b: V, d: V, w: number) {
  const curve = new T.QuadraticBezierCurve3(
    ...([a, b, d].map((v) => new T.Vector3(...v)) as [T.Vector3, T.Vector3, T.Vector3]),
  )
  const g = new T.TubeGeometry(curve, 12, w, 10),
    v = g.attributes.position
  for (let j = 0; j <= 12; j++) {
    const center = curve.getPointAt(j / 12)
    for (let i = 0; i < 11; i++) {
      const k = j * 11 + i,
        q = new T.Vector3()
          .fromBufferAttribute(v, k)
          .sub(center)
          .multiplyScalar(0.02 + Math.pow(1 - j / 12, 0.64))
          .add(center)
      v.setXYZ(k, q.x, q.y, q.z)
    }
  }
  g.computeVertexNormals()
  mesh(p, 'Mèche effilée', c, g, 0, 0, 0)
}
const dark = 0x30222a,
  cream = 0xffedcc
export function loaded(p: O, x: number, z: number, yaw: number) {
  const o = mount(p, true, x, z, yaw),
    cargo = part(o, 'Paquetage')
  o.scale.setScalar(1.09)
  for (const m of [...cargo.children])
    if (['Couverture roulée', 'Lien'].includes(m.name)) cargo.remove(m)
  for (let j = 0; j < 2; j++) {
    const y = 0.8 + j * 0.42
    egg(cargo, 'Ballot de toile', j ? 0xe8c897 : 0xb78660, 0, y, -0.12, 0.64, 0.267, 0.53)
    for (const s of [-1, 1]) {
      const belt = mesh(
        cargo,
        'Lien de chanvre',
        wood,
        new T.TorusGeometry(1, 0.044, 8, 36),
        s * 0.26,
        y,
        -0.12,
      )
      belt.rotation.y = Math.PI / 2
      belt.scale.set(0.49, 0.26, 0.45)
    }
  }
  for (const s of [-1, 1]) {
    line(
      cargo,
      'Sangle de bât',
      0x56372b,
      0.036,
      [s * 0.7, -0.14, -0.12],
      [s * 0.65, 0.61, -0.12],
      [s * 0.55, 1.33, -0.12],
      [0, 1.493, -0.12],
    )
    box(cargo, 'Boucle de la sangle', brass, s * 0.69, 0.42, -0.12, 0.05, 0.13, 0.115)
  }
  return o
}
export function traveller(p: O, i: number, x: number, z: number, yaw: number) {
  const o = actor(p, i, x, z, yaw)
  return dressTraveller(o, i)
}
export function dressTraveller(o: O, i: number) {
  const t = part(o, 'torso')
  if (i) {
    for (const s of [-1, 1])
      line(
        t,
        'Bretelle du porte-documents',
        0xbd8e5a,
        0.022,
        [s * 0.14, 0.339, -0.1],
        [s * 0.14, 0.37, 0.025],
        [s * 0.127, 0.286, 0.148],
        [s * 0.12, 0.028, 0.204],
      )
    box(t, 'Pochette de Pairo', wood, 0, 0.033, 0.212, 0.352, 0.244, 0.092)
    box(t, 'Rabat en cuir', 0xcb9764, 0, 0.08, 0.269, 0.363, 0.141, 0.04)
    for (const s of [-1, 1]) box(t, 'Attache', brass, s * 0.112, 0.013, 0.294, 0.034, 0.064, 0.014)
  } else {
    for (let k = -2; k <= 2; k++)
      line(
        t,
        'Bandoulière de toile',
        cream,
        0.014,
        [0.143 + k * 0.018, 0.31, -0.118],
        [0.146 + k * 0.018, 0.36, 0.025],
        [0.12 + k * 0.018, 0.266, 0.17],
        [-0.045 + k * 0.018, 0.024, 0.213],
        [-0.225 + k * 0.018, -0.22, 0.13],
      )
    egg(t, 'Besace de voyage', 0xe8cc97, -0.244, -0.269, 0.066, 0.148, 0.213, 0.208).rotation.z =
      -0.42
  }
  return o
}
export function gang(p: O, spacing: number, z: number) {
  return [7, 6, 8].map((id, j) => {
    const o = actor(p, id, (j - 1) * spacing, z + (j === 1 ? 0 : 0.15), (1 - j) * 0.22),
      h = part(o, 'manga-head:tome0-' + o.userData.role)
    for (const s of [-1, 1]) {
      const side = s < 0 ? 'left' : 'right'
      part(o, 'hip-' + side).rotation.z = s * [0.27, 0.2, 0.11][j]
      part(o, 'shoulder-' + side).rotation.z = s * [0.8, 0.33, 0.41][j]
      part(o, 'elbow-' + side).rotation.set(-0.35, 0, -s * [1.65, 0.69, 0.97][j])
      if (id === 6) {
        part(o, 'shoulder-' + side).rotation.z = s * 0.39
        part(o, 'elbow-' + side).rotation.z = -s * 0.85
        egg(h, 'Favoris', 0xba955e, s * 0.154, -0.031, 0.083, 0.045, 0.089, 0.057)
        lock(
          h,
          0xc09968,
          [0, -0.076, 0.22],
          [0.078 * s, -0.072, 0.218],
          [0.156 * s, -0.048, 0.126],
          0.016,
        )
        for (let k = 0; k < 8; k++)
          mesh(
            part(o, 'knee-' + side),
            'Rayure',
            0x9c7967,
            new T.CylinderGeometry(0.098 - k * 0.002, 0.099 - k * 0.002, 0.013, 16),
            0,
            -k * 0.046,
            0,
          )
      } else if (id === 7) {
        for (let k = 0; k < 6; k++)
          egg(
            h,
            'Tache de rousseur',
            0x9e5738,
            s * (0.064 + 0.014 * k),
            -0.034 + 0.009 * Math.sin(k * 5),
            0.179 - 0.009 * k,
            0.0045,
            0.004,
            0.004,
          )
        for (let k = 0; k < 4; k++)
          lock(
            h,
            0x743c28,
            [s * 0.152, 0.13, 0.045 + k * 0.013],
            [s * 0.231, -0.053, 0.052 + k * 0.022],
            [s * (0.122 + 0.019 * k), -0.268, 0.08],
            0.043,
          )
      } else {
        part(o, 'shoulder-' + side).rotation.z = s * 0.19
        part(o, 'elbow-' + side).rotation.z = -s * 0.49
        for (let k = 0; k < 4; k++)
          lock(
            h,
            0xdfc693,
            [0.05 * s, 0.14, 0.025],
            [0.24 * s, 0.23, 0.06 - k * 0.035],
            [s * (0.27 + 0.045 * k), 0.36 - 0.106 * k, 0.03],
            0.06,
          )
        const trouser = mesh(
          part(o, 'knee-' + side),
          'Pantalon évasé',
          0x79614b,
          new T.CylinderGeometry(0.099, 0.156, 0.43, 20),
          0,
          -0.195,
          0,
        )
        for (let k = 0; k < 9; k++) {
          const a = (k * Math.PI * 2) / 9
          line(
            trouser,
            'Côte verticale',
            0x463c36,
            0.006,
            [0.101 * Math.sin(a), 0.21, 0.101 * Math.cos(a)],
            [0.157 * Math.sin(a), -0.21, 0.157 * Math.cos(a)],
          )
        }
      }
    }
    return o
  })
}
export function elder(p: O, x: number, z: number, yaw = 0) {
  const o = actor(p, 3, x, z, yaw),
    h = part(o, 'manga-head:lukso-elder')
  for (const n of [
    'signature-beard',
    'manga-layered-hair',
    'face-relief',
    'face-brow-left',
    'face-brow-right',
  ])
    part(h, n)?.removeFromParent()
  h.scale.multiplyScalar(1.21)
  for (const side of ['left', 'right']) {
    const eye = part(h, 'face-eye-' + side)
    eye.scale.y *= 0.68
  }
  for (let k = -6; k <= 6; k++) {
    const u = k * 0.022
    lock(
      h,
      0xcec4af,
      [u, 0.167 - 0.002 * k * k, 0.042],
      [u * 1.52, 0.185 - 0.002 * k * k, 0.001],
      [u * 1.46, 0.06, -0.154],
      0.041,
    )
  }
  const ash = 0xc9c0af,
    snow = 0xf2e5ce,
    skin = 0xe6b18c
  egg(h, 'Cheveux en arrière', ash, 0, 0.018, -0.092, 0.218, 0.221, 0.191)
  egg(h, 'Queue basse', ash, 0, -0.079, -0.26, 0.162, 0.109, 0.126)
  egg(h, 'Barbe pleine', ash, 0, -0.153, 0.069, 0.302, 0.173, 0.206)
  for (const s of [-1, 1]) {
    egg(h, 'Oreille', skin, s * 0.194, -0.012, 0.003, 0.038, 0.071, 0.036)
    egg(h, 'Arcade', snow, s * 0.088, 0.052, 0.175, 0.1, 0.026, 0.037).rotation.z = s * 0.12
    lock(
      h,
      snow,
      [s * 0.105, 0.056, 0.177],
      [s * 0.16, 0.059, 0.15],
      [s * 0.183, 0.121, 0.113],
      0.035,
    )
    for (let k = 0; k < 8; k++) {
      const u = k / 7
      lock(
        h,
        k % 3 ? ash : snow,
        [s * (0.145 - 0.12 * u), -0.101, 0.115 + 0.083 * u],
        [s * (0.28 - 0.16 * u), -0.16 - 0.077 * u, 0.2],
        [s * (0.335 - 0.26 * u), -0.17 - 0.197 * u, 0.114 + 0.074 * u],
        0.069,
      )
    }
    for (let k = 0; k < 5; k++)
      lock(
        h,
        k % 2 ? snow : 0xe6d6bc,
        [s * 0.023, -0.079, 0.226],
        [s * 0.135, -0.058 - 0.022 * k, 0.253],
        [s * (0.29 - 0.021 * k), -0.114 - 0.035 * k, 0.156 + 0.019 * k],
        0.039,
      )
    for (let j = 0; j < 2; j++)
      line(
        h,
        'Ride',
        0x985e4b,
        0.0031,
        [s * 0.035, -0.013 - j * 0.012, 0.202],
        [s * 0.079, -0.027 - j * 0.012, 0.198],
        [s * 0.128, -0.009 - j * 0.012, 0.163],
      )
  }
  for (let k = 0; k < 11; k++) {
    const u = (k - 5) * 0.032
    lock(
      h,
      k % 2 ? ash : snow,
      [u, -0.178, 0.238 - Math.abs(u) * 0.31],
      [u * 1.12, -0.257, 0.254 - Math.abs(u) * 0.32],
      [u * 1.24, -0.365 + 0.49 * Math.abs(u) + 0.014 * Math.cos(k * 4), 0.183],
      0.037,
    )
  }
  for (const s of [-1, 1])
    line(
      h,
      'Marque du front',
      0xb47d59,
      0.0027,
      [0.027 + s * 0.014, 0.145, 0.158],
      [0.027, 0.125, 0.176],
      [0.027 + s * 0.017, 0.11, 0.182],
    )
  egg(h, 'Nez du doyen', skin, 0, -0.027, 0.211, 0.061, 0.074, 0.069)
  for (let k = 0; k < 3; k++)
    line(
      h,
      'Ride du front',
      0xb98062,
      0.002,
      [-0.096, 0.092 + k * 0.018, 0.164 - k * 0.01],
      [0, 0.087 + k * 0.018, 0.187 - k * 0.009],
      [0.096, 0.092 + k * 0.018, 0.164 - k * 0.01],
    )
  return o
}
// Orient two articulated segments so the hand rests on the other figure.
export function reach(o: O, side: string, target: T.Vector3, bend: V) {
  const a = part(o, 'shoulder-' + side),
    b = part(o, 'elbow-' + side),
    c = part(o, 'hand-' + side)
  const base = pos(a),
    l = base.distanceTo(pos(b)),
    r = pos(b).distanceTo(pos(c)),
    dir = target.clone().sub(base),
    d = Math.min(l + r - 0.001, dir.length())
  dir.normalize()
  const along = (l * l + d * d - r * r) / (2 * d),
    v = new T.Vector3(...bend)
  const joint = base
    .clone()
    .addScaledVector(dir, along)
    .addScaledVector(
      v.addScaledVector(dir, -v.dot(dir)).normalize(),
      Math.sqrt(Math.max(0, l * l - along * along)),
    )
  function aim(parent: O, child: O, to: T.Vector3) {
    const local = (v: T.Vector3) => parent.parent!.worldToLocal(v.clone())
    const origin = local(pos(parent))
    parent.quaternion.premultiply(
      new T.Quaternion().setFromUnitVectors(
        local(pos(child)).sub(origin).normalize(),
        local(to).sub(origin).normalize(),
      ),
    )
  }
  aim(a, b, joint)
  aim(b, c, target)
}
export function women(p: O, x: number, z: number, angry = false) {
  castGroup(p, 1, [
    [0, x, z, 0],
    [1, x + 0.42, z - 0.31, -0.31],
  ])
  const [o, w] = p.children.slice(-2)
  part(w, 'Cabas').parent!.removeFromParent()
  const h = part(o, 'manga-head:tome0-temoin'),
    t = part(o, 'torso')
  h.rotation.set(-0.065, 0, 0)
  h.traverse((m) => {
    if (
      ['signature-glasses-rectangular', 'manga-layered-hair', 'face-relief', 'face-mouth'].includes(
        m.name,
      )
    )
      m.visible = false
  })
  egg(h, 'Béret', 0xb77867, 0, 0.177, 0, 0.232, 0.088, 0.224)
  egg(h, 'Bord du béret', 0x7d4741, 0, 0.129, 0, 0.207, 0.04, 0.203)
  egg(h, 'Chevelure', 0xc6bdb0, 0, -0.029, -0.094, 0.208, 0.22, 0.134)
  for (const s of [-1, 1]) {
    const u = s * 0.083
    for (let j = 0; j < 4; j++)
      lock(
        h,
        j % 2 ? 0xc2b7a3 : 0xe6d5bd,
        [s * 0.158, 0.113, 0.1 - j * 0.047],
        [s * 0.21, -0.062, 0.129 - j * 0.04],
        [s * (0.219 + 0.013 * j), -0.237, 0.139 - j * 0.055],
        0.047,
      )
    const pts: V[] = [
      [-0.071, 0.041],
      [-0.065, 0.058],
      [0.066, 0.058],
      [0.078, 0.04],
      [0.066, -0.052],
      [0.051, -0.063],
      [-0.051, -0.063],
      [-0.066, -0.05],
      [-0.071, 0.041],
    ].map(([a, b]) => [u + a, 0.015 + b, 0.221 - 0.13 * Math.abs(u + a)])
    line(h, 'Monture épaisse', 0x221f29, 0.008, ...pts)
    line(
      h,
      'Branche',
      dark,
      0.006,
      [s * 0.159, 0.043, 0.202],
      [s * 0.176, 0.03, 0.096],
      [s * 0.18, 0.014, 0.003],
    )
    for (let k = 0; k < 3; k++)
      line(
        h,
        'Ride de la joue',
        0x986047,
        0.002,
        [s * 0.041, -0.028 - k * 0.009, 0.187],
        [s * 0.081, -0.04 - k * 0.01, 0.171],
        [s * 0.121, -0.015 - k * 0.011, 0.146],
      )
    line(
      h,
      'Patte de visage',
      0xab7456,
      0.0023,
      [s * 0.109, 0.014, 0.154],
      [s * 0.125, 0.024, 0.141],
      [s * 0.147, 0.021, 0.12],
    )
    const eye = part(h, 'face-eye-' + (s < 0 ? 'left' : 'right'))
    eye.scale.y *= angry ? 1.54 : 0.6
    part(eye, 'eye-pupil').scale.multiplyScalar(angry ? 0.61 : 0.91)
    line(
      h,
      'Sourcil',
      0x56392d,
      0.005,
      [s * 0.024, 0.037, 0.201],
      [s * 0.074, 0.054, 0.185],
      [s * 0.123, 0.061, 0.152],
    )
  }
  line(h, 'Pont', dark, 0.009, [-0.02, 0.022, 0.219], [0, 0.03, 0.226], [0.02, 0.022, 0.219])
  egg(h, 'Nez saillant', 0xe5ac85, 0, -0.034, 0.201, 0.029, 0.057, 0.044)
  egg(h, 'Bouche', 0x542730, 0, -0.112, 0.153, 0.049, angry ? 0.038 : 0.014, 0.018)
  if (angry)
    for (let k = -2; k <= 2; k++)
      box(h, 'Dent', cream, k * 0.017, -0.095, 0.172, 0.015, 0.016, 0.009)
  line(t, 'Chaîne', wood, 0.007, [-0.094, 0.25, 0.185], [0.012, 0.133, 0.216], [0.117, 0.25, 0.183])
  box(t, 'Croix', dark, 0.012, 0.084, 0.219, 0.031, 0.138, 0.024)
  box(t, 'Croix', dark, 0.012, 0.102, 0.219, 0.106, 0.034, 0.024)
  for (const s of [-1, 1]) {
    const lapel = box(t, 'Parement', 0xd39b84, s * 0.15, 0.034, 0.157, 0.083, 0.45, 0.046)
    lapel.rotation.z = s * 0.078
    for (let j = 0; j < 4; j++)
      line(
        h,
        'Ride du menton',
        0x965945,
        0.0017,
        [s * 0.058, -0.079 - j * 0.012, 0.155],
        [s * 0.078, -0.099 - j * 0.012, 0.134],
        [s * 0.07, -0.12 - j * 0.012, 0.12],
      )
  }
  const wh = part(w, 'manga-head:tome0-accompagnatrice')
  wh.rotation.x = 0.24
  wh.rotation.y = -0.19
  for (let i = -5; i <= 5; i++)
    lock(
      wh,
      0x503731,
      [i * 0.026, 0.167, 0.093],
      [i * 0.032, 0.12, 0.199],
      [i * 0.029, 0.053, 0.182],
      0.031,
    )
  for (let j = 0; j < 3; j++)
    egg(
      part(w, 'torso'),
      'Châle',
      j === 1 ? 0x6a9694 : 0x568583,
      0,
      0.331 - j * 0.035,
      0.015,
      0.27 + j * 0.012,
      0.065,
      0.201 + j * 0.01,
    )
  reach(w, 'left', pos(part(o, 'shoulder-right')).add(new T.Vector3(0, 0.01, 0.04)), [1, -1, 0])
  reach(o, 'right', pos(t).add(new T.Vector3(0.05, 0.13, 0.18)), [1, -1, 0])
  part(o, 'shoulder-left').rotation.set(angry ? -2.41 : -1.77, 0, -0.37)
  part(o, 'elbow-left').rotation.x = angry ? -0.58 : -0.26
  return o
}
export function revisedCast(p: O) {
  const stage = new T.Group()
  stage.name = 'Estrade'
  p.add(stage)
  box(stage, 'Socle', 0x444844, 0, -0.093, 0, 12.42, 0.18, 2.4)
  loaded(p, -4.88, 0, 0.61).userData.height = 3.92
  traveller(p, 0, -3.24, 0, 0.16)
  traveller(p, 1, -2.39, 0, 0.07)
  elder(p, -1.47, 0, 0.08).userData.height = 2.04
  women(p, -0.47, 0)
  const w = p.children[p.children.length - 1]
  w.position.set(0.42, w.position.y, 0)
  w.rotation.y = 0
  part(w, 'shoulder-left').rotation.set(0, 0, -0.18)
  part(w, 'elbow-left').rotation.set(-0.21, 0, 0)
  gang(p, 1.42, 0).forEach((o, j) => {
    o.position.x += 3.14
    o.userData.height = [1.83, 2.49, 2.23][j]
  })
}
