import { exileCamera } from './exil-v519-exileCamera.js'
import { reaction } from './exil-v519-reaction.js'
import { footPath, plantBird } from './appuis-v523.js'
import { travel } from './duel-v51.js'
import { dubTour } from './dub-tour.js'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
const cache = new WeakMap(),
  { sin, cos, PI } = Math,
  tau = 2 * PI
const ramp = (t, a, b) => {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
}
// The saddle clears the children first. Both loaded birds turn inside the road.
const paths = [
  [
    [0, 3.39, 4.23, -2.47],
    [79, 3.39, 4.23, -2.47],
    [83, 2.39, 1.42, -2.69],
    [86, 1.96, 0.68, -2.11],
    [91, 1.96, 0.68, -2.11],
    [94, 1.11, 0.45, -1.47],
    [97, -0.66, 1.18, -0.78],
    [100, -1.22, 2.93, 0],
    [105, -1.03, 6.35, 0],
    [109, -1.03, 10.43, 0],
  ],
  [
    [0, 5.44, 4.88, -2.71],
    [81, 5.44, 4.88, -2.71],
    [86, 4.46, 2.01, -2.43],
    [90, 4.46, 2.01, -2.43],
    [94, 3.87, 1.51, -1.87],
    [97, 2.48, 1.76, -0.85],
    [100, 1.47, 3.79, -0.12],
    [105, 1.14, 8.48, 0],
    [109, 1.14, 12.6, 0],
  ],
  [
    [0, 2.48, 6.42, -2.96],
    [81, 2.48, 6.42, -2.96],
    [86, 1.98, 4.63, -2.62],
    [92, 1.98, 4.63, -2.62],
    [95, 1.88, 4.05, -1.34],
    [97, 1.78, 4.1, -0.18],
    [99, 0.84, 4.98, -0.91],
    [102, -0.53, 7.39, -0.11],
    [105, -0.82, 10.62, 0],
    [109, -0.82, 14.61, 0],
  ],
]
const lanes = [0, 1, 2].map((j) => footPath((t) => travel(paths[j], t), 110))
function bird(...[T, o, t, j, _v]) {
  const path = paths[j],
    node = (k) => o.getObjectByName(k)
  const [x, z, yaw] = travel(path, t),
    cycle = 1.26
  const speed = (q) => {
    const a = travel(path, q - 0.13),
      b = travel(path, q + 0.13)
    return Math.hypot(a[0] - b[0], a[1] - b[1]) / 0.26
  }
  const road = (q) => -q / cycle - j * 0.32
  const _stride = 1,
    f = -road(t),
    run = 0
  o.position.set(x, 0, z)
  o.rotation.y = yaw
  const gait = ramp(speed(t), 0, 0.9),
    body = node('Bassin'),
    neck = node('Cou')
  body.position.y =
    1.186 + 0.009 * sin(t * 3 + j) + gait * (0.022 + 0.018 * run) * cos(2 * tau * (f - 0.06))
  neck.rotation.x =
    0.055 + 0.052 * gait * sin(tau * f) + 0.14 * run + 0.085 * sin(t * 1.72 + j) * (1 - gait)
  neck.rotation.y = 0.095 * sin(t * 0.81 + j * 2.6) + 0.22 * (1 - gait) * cos(t * 0.83 + j)
  node('Tête').rotation.x = -0.64 * neck.rotation.x + 0.043 * cos(3 * t + j)
  if (j !== 2) node('Paquetage').rotation.z = 0.04 * sin(tau * f - 0.37) * gait
  plantBird(T, o, lanes[j], t, j, run, gait)
  return { body, neck, f, run, gait, yaw }
}
export function exile(
  {
    T,
    world,
    record,
    u,
    K,
    P,
    L,
    role,
    save,
    v,
    pos,
    aim,
    limb,
    shift: _shift,
    sole: _sole,
    smooth: _smooth,
    t,
    s,
    beat,
    joint,
    hold,
    blink,
    face,
    reach,
    move,
    head,
    hand,
    chest,
    still: _still,
    shot,
  },
  extras,
) {
  const n = Number(record.ref.slice(-2)),
    B = role('bretelles'),
    R = role('fourrure')
  if (!cache.has(record)) {
    const e = extras(T, world)
    e.crowd.position.set(0.1, 0, -6.17)
    e.shutter.rotation.y = -1.52
    e.watcher.visible = false
    e.dust.forEach((o) => (o.visible = false))
    e.crates.forEach((q, i) => {
      q.position.set([-3.17, -3.96, -3.67][i], 0.27, i === 2 ? 3.63 : 2.6)
      q.rotation.set(i === 2 ? PI : 0, 0.14 * i, 0)
    })
    e.people = e.crowd.children.map((o) => ({
      o,
      h: o.getObjectByName('manga-face').parent,
      b: o.getObjectByName('torso'),
      feet: ['left', 'right'].map((k) => o.getObjectByName('foot-' + k)),
      origin: pos(o.getObjectByName('torso')),
      yaw: o.rotation.y,
    }))
    e.voice = dubTour(e.crowd, record)
    const collar = new T.Mesh(
      new T.SphereGeometry(1, 28, 16),
      new T.MeshLambertMaterial({ color: 0x9e593b }),
    )
    collar.scale.set(0.18, 0.084, 0.162)
    collar.position.set(0, 0.301, 0.02)
    e.people[0].b.add(collar)
    const fruit = joint(e.people[5], 'Fruit')
    e.apple = fruit.clone()
    world.add(e.apple)
    fruit.visible = false
    e.staff = new T.Mesh(
      new T.CylinderGeometry(0.026, 0.039, 1.51, 10),
      new T.MeshStandardMaterial({ color: 0x705038 }),
    )
    world.add(e.staff)
    e.iris = []
    K.h.traverse((m) => {
      if (m.isMesh && ['Iris', 'eye-pupil', 'clash-iris-fibres'].includes(m.name)) {
        m.material = m.material.clone()
        e.iris.push(m)
      }
    })
    const all = [K, P, L, B, R]
    e.rig = all.map((a) => {
      const b = a.b,
        q = b.quaternion.clone().invert(),
        len = joint(a, 'Cou Kurta') ? 0.211 : 0.155
      return {
        a,
        len,
        waist: b.position.clone().add(v(0, -len, 0).applyQuaternion(b.quaternion)),
        arms: ['left', 'right'].map((k) => {
          const j = joint(a, 'shoulder-' + k)
          return [j, j.position.clone().sub(b.position).applyQuaternion(q)]
        }),
      }
    })
    cache.set(record, e)
  }
  const e = cache.get(record),
    { people, rig, apple, staff } = e,
    [W, H, _V, F, M, A, D, C] = people
  const recoil = beat(39.8, 40.44, 42.4),
    stun = beat(56.7, 57.16, 60),
    hurt = hold(69, 75, 82, 88),
    nod = beat(90, 91.7, 93)
  reaction({ hold, move, K, t, P, s, stun, hurt, nod, beat, face, blink })

  for (const m of e.iris) m.material.color.setHex(0xcf0d28).lerp(new T.Color(0x5c3626), s(83, 94))
  for (const [i, a] of [L, B, R].entries()) {
    const x = [0, -1.98, 2.28][i],
      z = [-1.71, -1.8, -1.22][i],
      side = i === 1 ? -1 : 1
    const path = [
      [0, x, z, 0],
      [3 + i * 0.4, x, z, 0],
      [6 + i * 0.5, x + side * (i ? 0.7 : 1.04), z - 0.1, -0.27 * side],
      [105, x + side * (i ? 0.7 : 1.04), z - 0.1, -0.27 * side],
    ]
    move(a, path, t, 1.2, 0.15)
    const bow = beat(0.6 + i * 0.28, 1.9 + i * 0.28, 3.45 + i * 0.28),
      ache = hold(3 + i, 5 + i, 31 + i, 38 + i)
    a.h.rotation.x += 0.42 * bow + 0.14 * ache + 0.23 * beat(55, 59, 66)
    a.b.rotation.x += 0.28 * bow + 0.105 * ache - 0.087 * recoil
    a.h.rotation.y +=
      side * 0.96 * beat(22 + i, 26 + i, 31 + i) -
      0.54 * beat(33, 34.8, 36.4) +
      side * 0.65 * beat(46, 49, 54)
    face(a, {
      shut: blink(1.6 + i, 8 + i, 20 + i, 34 + i, 39 + i, 61 + i, 78 + i, 92 + i),
      lid: 0.92 + 0.17 * recoil,
      slant: -0.17 * ache,
    })
  }
  for (const { a, len, waist, arms } of rig) {
    const q = a.b.quaternion,
      neck = joint(a, 'Cou Kurta'),
      _origin = a.b.position.clone()
    a.b.position.copy(waist).add(v(0, len, 0).applyQuaternion(q))
    for (const [arm, m] of arms) {
      save(arm)
      arm.position.copy(m).applyQuaternion(q).add(a.b.position)
    }
    if (neck) {
      const collar = a.b.position.clone().add(v(0, 0.404, 0).applyQuaternion(q))
      a.h.position.copy(collar).add(v(0, 0.148, 0).applyQuaternion(a.h.quaternion))
      const lo = v(0, 0.334, 0),
        hi = a.b.worldToLocal(a.h.localToWorld(v(0, -0.103, -0.015)))
      save(neck)
      neck.position.lerpVectors(lo, hi, 0.5)
      neck.scale.y = lo.distanceTo(hi) + 0.02
      neck.quaternion.setFromUnitVectors(v(0, 1, 0), hi.sub(lo).normalize())
      if (Math.abs(a.h.position.distanceTo(collar) - 0.148) > 1e-5) throw Error('Cou Tour')
    } else
      a.h.position.add(
        v(0, 0.36 + len, 0)
          .applyQuaternion(q)
          .sub(v(0, 0.36 + len, 0)),
      )
  }
  const body = (...[a, x, y, z]) => a.b.localToWorld(v(x, y, z))
  reach(B, 'right', body(B, -0.02, 0.04, 0.218), hold(2, 4, 36, 39))
  reach(R, 'left', body(R, 0.05, 0.09, 0.21), hold(4, 6, 13, 17))
  reach(L, 'left', body(L, -0.07, 0.15, 0.22), beat(56, 60, 66))
  const clasp = hold(83.76, 85.8, 91.4, 92.9)
  const grip = pos(joint(K, 'shoulder-left'))
    .lerp(pos(joint(P, 'shoulder-right')), 0.5)
    .add(v(0, -0.257, -0.025))
  reach(P, 'right', grip, clasp)
  reach(K, 'left', grip.clone().add(v(0.019, -0.009, 0.012)), hold(85.1, 86.51, 91.4, 92.9))
  humanHandRig(joint(K, 'hand-right'))?.pose('fist', 0.63 * (1 - s(5, 7.63)) + 0.36 * hurt)
  humanHandRig(joint(P, 'hand-right'))?.pose('fist', 0.43 * hold(86, 86.8, 91.3, 92.8))
  humanHandRig(joint(K, 'hand-left'))?.pose('fist', 0.31 * hold(86.7, 87.6, 91.4, 92.8))
  for (const [i, a] of people.entries()) {
    const { x, z } = a.origin,
      delay = [0, 0.51, 1.4, 1.02, 2.17, 1.88, 0.8, 0.42][i]
    const at = [20.85, 23.33, 30.2, 26.8, 35, 31.12, 27.3, 28.2][i]
    const retreat = beat(at, at + 0.55, at + 2.6),
      f = hold(at, at + 0.54, 93, 103)
    const step = i === 7 ? 0.34 : i === 6 ? 0.16 : (x > 0 ? 1 : -1) * 0.12,
      away = i === 7 ? 1.16 : i === 6 ? 0.15 : 0.37
    const push = [0.48, 0.51, 0.22, 0.35, 1.12, 0.15, 0, 0][i],
      start = 58 + delay * 2
    move(
      a,
      [
        [0, x, z, a.yaw],
        [at, x, z, a.yaw],
        [at + 1.29, x + step, z - away, a.yaw],
        [39.94 + delay * 0.35, x + step, z - away, a.yaw],
        [41.18 + delay * 0.35, x + step, z - away - 0.29, a.yaw],
        [start, x + step, z - away - 0.29, a.yaw],
        [start + 2.7, x + step, z - away - 0.29 + push, a.yaw],
        [92, x + step, z - away - 0.29 + push, a.yaw],
        [96, x + step, z - away - 0.29 + push * 1.72, a.yaw],
        [105, x + step, z - away - 0.29 + push * 1.72, a.yaw],
      ],
      t,
      1.01,
      i === 7 ? 0.077 : 0.117,
    )
    a.h.rotation.x += 0.05 - 0.22 * retreat - 0.19 * recoil + 0.042 * f * sin(t * 3 + i)
    a.b.rotation.x += 0.07 * beat(8 + i, 12 + i, 18 + i) - 0.16 * retreat - 0.14 * recoil
    a.h.rotation.y += 0.4 * beat(at + 1, at + 2.5, at + 4) * (i % 2 ? 1 : -1)
    face(a, {
      shut: blink(3 + i, 12 + i, at - 0.87, at + 3.1, 45 + i, 59 + i, 74 + i, 91 + i),
      lid: (i === 0 ? 1.49 : 1) * (0.94 + 0.18 * f + 0.16 * retreat),
      up: 0.64 * f,
      iris: 1 - 0.24 * f,
      slant: -0.26 * f + 0.55 * hold(44, 55, 72, 92) * (i === 0 || i === 4),
      asym: 0.46 * f,
    })
    if (i === 2 || i === 3)
      reach(a, 'right', head(a).add(v(0.09, -0.125, 0.17)), 0.86 * hold(at, at + 1.01, 43, 47))
  }
  const hide = hold(27, 28.5, 93, 96) + s(98.44, 99.56)
  const peek = hold(95, 97.3, 98.27, 99.7)
  C.h.rotation.z += 0.21 * peek
  C.h.rotation.y += 0.31 * peek
  D.b.rotation.y += 0.23 * beat(27.5, 28.72, 31.25)
  H.h.rotation.y += 0.61 * beat(71, 73, 75.2)
  H.h.rotation.x += 0.23 * beat(71, 72.7, 74.9)
  M.h.rotation.y -= 0.53 * beat(49, 50.12, 52.4)
  M.b.rotation.y -= 0.26 * beat(49, 50.12, 52.4)
  M.b.rotation.x += 0.14 * beat(49, 50.32, 52.23)
  B.h.rotation.y += 0.93 * beat(34.15, 35.18, 36.98)
  B.h.rotation.x += 0.22 * beat(35.08, 36.28, 37.14)
  reach(B, 'left', chest(B).add(v(0.12, 0.22, 0.21)), beat(34, 35.48, 37.23))
  C.h.rotation.y -= 0.73 * hide
  C.h.rotation.x -= 0.33 * hide
  D.h.rotation.x += 0.44 * beat(27, 28.7, 32)
  reach(D, 'right', pos(joint(C, 'shoulder-left')), hold(26.9, 27.69, 94, 97))
  reach(C, 'left', chest(D).add(v(0.12, 0, -0.209)), hide)
  F.h.rotation.y += 0.84 * s(69.23, 70.49)
  F.h.rotation.x += 0.32 * s(69.31, 70.84)
  reach(H, 'left', pos(joint(W, 'shoulder-right')).add(v(0.022, 0.02, 0.02)), 0.97)
  H.h.rotation.x += 0.27 * beat(21, 22.58, 24.49)
  H.h.rotation.y -= 0.54 * beat(21.3, 22.7, 25)
  reach(W, 'right', chest(W).add(v(0.052, 0.15, 0.21)), 0.97)
  const point = hold(44, 46.21, 59, 62.36),
    help = hold(13, 15.51, 20.57, 21.32)
  limb(
    W,
    'shoulder-left',
    -0.13 - 1.34 * point - 0.96 * help - 0.21 * beat(21, 21.3, 22),
    -0.19 - 0.21 * point,
  )
  limb(W, 'elbow-left', -0.32 + 0.2 * point - 0.38 * help)
  W.h.rotation.x += 0.14 * beat(44, 45, 46.7) - 0.14 * beat(55, 56.2, 58.8)
  const raise = hold(49, 50.8, 84, 98)
  reach(M, 'right', body(M, 0.28, 0.036, 0.3), raise)
  staff.position.copy(hand(M, 'right')).add(v(0, -0.09, 0.015))
  staff.rotation.z = 0.36 - 0.65 * raise
  staff.rotation.x = 0.18 * raise
  const f = joint(A, 'Fruit'),
    q = Math.max(0, t - 31.34)
  apple.position.copy(pos(f))
  if (!q) e.release = apple.position.clone()
  if (q > 0) {
    const start = e.release ?? v(2.17, 0.73, -6.23),
      fall = Math.sqrt(Math.max(0.01, (2 * (start.y - 0.058)) / 9.81))
    const roll = s(31.34, 34.68)
    apple.position.copy(start).lerp(v(1.66, 0.058, -5.27), roll)
    apple.position.y =
      Math.max(0.058, start.y - 4.905 * q * q) +
      0.126 * beat(31.34 + fall, 31.49 + fall, 31.64 + fall) +
      0.04 * beat(31.64 + fall, 31.74 + fall, 31.84 + fall)
    apple.rotation.x = apple.position.z * 16
  }
  e.voice(u)
  e.birds.forEach((o, j) => bird(T, o, t, j, v))
  exileCamera({
    aim,
    v,
    head,
    K,
    P,
    n,
    shot,
    u,
    hand,
    W,
    H,
    pos,
    joint,
    C,
    D,
    s,
    B,
    chest,
    M,
    F,
    grip,
  })
}
