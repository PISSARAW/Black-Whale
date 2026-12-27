import { enterShop } from './magasin-v512-enterShop.js'
import { shopActing } from './magasin-v512-shopActing.js'
const cache = new WeakMap()
const { sin, cos, PI: _PI } = Math
export function magasin({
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
  shift,
  pin: _pin,
  sole,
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
  chest: _chest,
  still,
  shot: _shot,
}) {
  const B = role('bretelles'),
    R = role('fourrure'),
    W = role('temoin'),
    H = role('accompagnatrice'),
    A = role('aide-lunettes'),
    C = role('aide-moustache'),
    G = role('aide-tablier'),
    D = role('aide-chale')
  const all = [K, P, L, B, R, W, H, A, C, G, D]
  if (!cache.has(record)) {
    const group = new T.Group()
    world.add(group)
    const mesh = (geo, color, parent = group) => {
      const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color }))
      parent.add(m)
      m.castShadow = true
      return m
    }
    const jar = world.getObjectByName('Bocal de pièces'),
      cart = world.getObjectByName('Grand magasin · chariot et vitrines')
    const coins = Array.from({ length: 24 }, (_, i) =>
      mesh(new T.CylinderGeometry(0.026, 0.026, 0.004, 20), i % 2 ? 0xd4a03e : 0xf9cd66),
    )
    const list = mesh(new T.BoxGeometry(0.145, 0.213, 0.004), 0xfff0ce)
    for (let i = 0; i < 6; i++)
      mesh(new T.BoxGeometry(0.105 - 0.012 * (i % 3), 0.005, 0.006), 0x6a4e38, list).position.set(
        -0.008,
        0.065 - 0.023 * i,
        0,
      )
    const stain = mesh(new T.SphereGeometry(1, 12, 8), 0xf3bd93, L.b)
    stain.position.set(-0.095, 0.055, 0.145)
    const cone = mesh(new T.CylinderGeometry(0.045, 0.009, 0.134, 12), 0xc48143)
    mesh(new T.SphereGeometry(0.059, 16, 10), 0xffc7a6, cone).position.y = 0.078
    const rig = all.map((a) => {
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
    cache.set(record, { rig, jar, cart, coins, list, stain, cone })
  }
  const { rig, jar, cart, coins, list, stain, cone } = cache.get(record)
  const walk = (a, k, c = 0.9) => move(a, k, t, c, a === K || a === P ? 0.103 : 0.125)
  const pull = s(148.2, 150.5)
  cart.position.z = 1.42 * pull
  enterShop({ walk, K, P })

  walk(L, [
    [0, 0.16, -2.95, 0],
    [22, 0.16, -2.95, 0],
    [25, 0.39, -2, 0.33],
    [27, 0.39, -2, 0.33],
    [29, 0.24, -2, 0.19],
    [29.9, 0.24, -2, 0.19],
    [31.45, 0.9, -2, 0.04],
    [32.3, 0.9, -2, 0.04],
    [34, 0.42, -1.76, 0.04],
    [36, 0.42, -1.94, 0.04],
    [40, 0.29, -1.66, 0],
    [72, 0.29, -1.66, 0],
    [84, 0.29, -1.66, 0],
    [85.3, 0.29, -1.33, 0.16],
    [87, 0.29, -1.33, 0.16],
    [89, 0.29, -1.56, -0.44],
    [96, 0.29, -1.56, -0.44],
    [97, 0.29, -1.34, 0.12],
    [99, 0.29, -1.34, 0.12],
    [102, 0.29, -1.51, 0.1],
    [137, 0.29, -1.51, 0.1],
    [140, 0.29, -1.51, -0.65],
    [141, 0.24, -1.66, -3.1],
    [145, 0.23, -5.4, -3.18],
    [146, 0.72, -5.84, -4.28],
    [151, 6, -5.84, -4.71],
  ])
  walk(B, [
    [0, -0.86, -2.68, 0.7],
    [20, -0.86, -2.68, 0.7],
    [22, -0.54, -2.75, 1.34],
    [25, -0.82, -2.27, 0.53],
    [36, -0.82, -2.27, 0.53],
    [38, -0.58, -1.86, 0.52],
    [51, -0.58, -1.86, 0.52],
    [53, -0.43, -1.34, 0.99],
    [56, -0.43, -1.34, 0.99],
    [59, -0.76, -1.97, 0.41],
    [87, -0.76, -1.97, 0.41],
    [91, -0.45, -1.86, 0.9],
    [98, -0.45, -1.86, 0.9],
    [103, -0.8, -1.82, 0.36],
    [140, -0.8, -1.82, 0.36],
    [141.6, -0.8, -1.82, 3.14],
    [146, -0.86, -5.3, 3.15],
    [147, -0.37, -5.6, 1.8],
    [153, 5.6, -5.6, 1.57],
  ])
  walk(R, [
    [0, 1.31, -3.1, -0.54],
    [21, 1.31, -3.1, -0.54],
    [24, 1.3, -2.32, -0.32],
    [26, 1.1, -1.94, -0.15],
    [28, 1.32, -2.23, -0.52],
    [38, 1.32, -2.23, -0.52],
    [46, 1.28, -1.81, -0.65],
    [89, 1.28, -1.81, -0.65],
    [93, 1.02, -1.96, -0.95],
    [100, 1.02, -1.96, -0.95],
    [104, 1.26, -1.89, -0.52],
    [139, 1.26, -1.89, -0.52],
    [140, 1.26, -1.89, -3.1],
    [144, 1.28, -5.42, -3.2],
    [145, 1.87, -5.7, -4.65],
    [149, 6, -5.7, -4.71],
  ])
  walk(W, [
    [0, 1.62, 1.19, 1.54],
    [35, 1.62, 1.19, 1.54],
    [38, 1.59, 1.04, 3.67],
    [47, 1.59, 1.04, 3.67],
    [50, 1.45, -0.18, 3.87],
    [54, 1.45, -0.18, 3.87],
    [56, 1.54, 0.32, 3.79],
    [146, 1.54, 0.32, 3.79],
    [150, 1.29, -0.47, 4.71],
    [170, 1.29, -0.47, 4.71],
  ])
  walk(H, [
    [0, 1.44, 2, 2.9],
    [36, 1.44, 2, 2.9],
    [41, 1.42, 1.61, 3.7],
    [51, 1.42, 1.61, 3.7],
    [54, 1.53, 0.61, 3.28],
    [56, 1.48, 1.02, 3.33],
    [147, 1.48, 1.02, 3.33],
    [153, 1.18, 0.39, 3.77],
    [165, 1.18, 0.39, 3.77],
  ])
  walk(A, [
    [0, -1.61, -1.22, -1.57],
    [35, -1.61, -1.22, -1.57],
    [38, -1.61, -1.22, 0.66],
    [55, -1.61, -1.22, 0.66],
    [57, -1.61, -1.22, -1.42],
    [102, -1.61, -1.22, -1.42],
    [105, -1.61, -1.22, 0.99],
    [150, -1.61, -1.22, 0.99],
    [155, -1.61, -0.94, -1.48],
    [158, -1.61, -0.94, -1.48],
    [161, -1.13, -0.87, 1.12],
  ])
  walk(C, [
    [0, -1.58, 2.47, -1.48],
    [37, -1.58, 2.47, -1.48],
    [42, -1.58, 2.47, -3.74],
    [133, -1.58, 2.47, -3.74],
    [135, -0.1, 1.99, -4.06],
    [137, 0.14, 0.56, -3.16],
    [142, 0.14, 0.56, -3.16],
    [145, -0.93, 1.58, -3.13],
    [148.2, -0.93, 1.58, -3.13],
    [150.5, -0.93, 3, -3.13],
  ])
  walk(G, [
    [0, 0.77, 3.31, 3.12],
    [136, 0.77, 3.31, 3.12],
    [140, 0.7, 1.33, 3.18],
    [146, 0.7, 1.33, 3.18],
    [151, 0.24, 0.71, 3.35],
  ])
  still(D, -1.64, -3.83, -1.34 + 2.03 * hold(35, 38, 139, 141))
  const fall = hold(35.1, 36.16, 42.5, 45.45),
    bow = hold(126.9, 128.6, 144.5, 147),
    reluctant = hold(131.5, 133.7, 145.5, 148)
  const rage = hold(105, 113, 117.4, 123),
    shock = beat(34.6, 35.35, 37.8),
    grab = hold(115.8, 116.7, 121.8, 123.5),
    study = hold(16, 17.7, 22.3, 23.7)
  const stoop = hold(156.02, 156.55, 157.16, 158.03)
  const down = [
    hold(38.6, 40, 44, 46) + hold(148, 149.5, 158.7, 160.8),
    fall + hold(106.5, 108.9, 113.5, 115.9) + hold(146.7, 149, 159, 161),
    0,
    0,
    0,
    hold(149.8, 151.5, 155.4, 158),
    hold(149, 150.9, 152.4, 154.6),
    hold(153, 154.6, 158.1, 159.4),
    0,
    hold(151, 153, 158, 160),
    0,
  ]
  for (const [i, a] of all.entries()) {
    const d = down[i],
      fold = a === P ? bow : a === K ? reluctant : 0,
      phase = i * 2.7
    if (d > 0) {
      for (const k of ['left', 'right']) {
        limb(a, 'hip-' + k, -0.29 - 1.04 * d, k === 'left' ? -0.14 : 0.14)
        limb(a, 'knee-' + k, 0.58 + 1.94 * d)
        limb(a, 'foot-' + k, -0.29 - 0.9 * d)
      }
      shift(a, v(0, 0.01 - sole(a.feet), 0))
    }
    const laugh = hold(91 + i * 0.3, 92 + i * 0.3, 95.3 + i * 0.3, 96.5 + i * 0.3)
    a.b.rotation.x +=
      (a === A ? 1.12 * stoop : 0) + 0.51 * d + 0.99 * fold + 0.014 * sin(3 * t + phase)
    a.h.rotation.x +=
      (a === A ? 0.77 * stoop : 0) + 0.19 * d + 0.93 * fold + 0.033 * sin(t * 1.72 + phase)
    a.h.rotation.y += 0.052 * sin(t * 1.37 + phase)
    if (i >= 2 && i <= 4) {
      a.b.rotation.x +=
        (a === L ? 0.31 * beat(33.9, 34.69, 35.56) : 0) +
        0.12 * hold(31, 35, 135, 140) +
        laugh * (0.22 + 0.062 * sin(17 * t + i)) +
        0.23 * beat(84, 85.4, 86.5)
      a.h.rotation.x += 0.25 * hold(26, 33, 136, 140) - 0.34 * laugh + 0.13 * beat(22, 23, 24)
      a.h.rotation.y +=
        (i === 2 ? -0.46 : 0.36) * hold(19, 21, 23, 25) +
        (i === 2 ? -0.48 : i === 3 ? 0.24 : -0.3) * hold(88, 90, 95, 97)
      face(a, {
        lid: 0.91 - 0.44 * laugh,
        slant: 0.18,
        asym: 0.47,
        shut: blink(21 + i, 34 + i, 58 + i, 85 + i, 96 + i, 136 + i),
      })
    } else if (i > 4) {
      a.h.rotation.x +=
        0.34 * hold(35 + i * 0.2, 37 + i * 0.2, 45, 47) +
        0.32 * hold(103, 106, 114, 117) +
        0.17 * hold(128, 130, 145, 148)
      a.h.rotation.y += (i % 2 ? 0.31 : -0.29) * hold(52, 54, 57, 59) + 0.38 * beat(136, 139, 142)
      face(a, {
        lid: 1 + 0.16 * beat(34, 36.4, 41),
        slant: -0.16,
        shut: blink(36 + i * 0.3, 55 + i * 0.21, 80 + i, 102 + i * 0.23, 142 + i, 158 + i),
      })
    }
  }
  P.b.rotation.x +=
    study * 0.35 - 0.76 * fall - 0.22 * shock + 0.24 * beat(96, 98, 99) + 0.18 * grab
  P.h.rotation.x +=
    0.26 * study -
    0.14 * fall -
    0.21 * hold(24, 26, 34, 35) +
    0.25 * hold(56, 60, 64, 68) +
    0.34 * hold(71, 73, 76, 78) +
    0.37 * hold(101, 103, 114, 116)
  P.h.rotation.y += 0.41 * beat(27, 28, 30) - 0.36 * beat(30, 31, 32) + 0.28 * beat(86, 87, 89)
  K.b.rotation.x += 0.17 * rage + 0.19 * beat(35, 37, 39)
  K.h.rotation.y +=
    -0.44 * beat(35, 35.6, 37) + 0.46 * hold(49, 50, 53, 55) - 0.45 * beat(115, 116.5, 119)
  K.h.rotation.x +=
    0.37 * hold(38, 39, 44, 46) +
    0.34 * hold(101, 104, 111, 113) -
    0.17 * rage +
    0.22 * beat(121, 123, 125)
  face(K, {
    lid: 1 + 0.2 * beat(34, 36, 39) - 0.24 * rage,
    slant: 0.32 * rage + 0.15 * hold(51, 55, 121, 125),
    iris: 1 - 0.23 * rage,
    y: -0.54 * hold(102, 104, 111, 113),
    shut: blink(5, 12, 24, 35.5, 44, 50, 68, 85, 103, 120.8, 123, 132, 147, 161),
  })
  face(P, {
    lid: 1 - 0.47 * study - 0.35 * bow + 0.26 * shock,
    iris: 1 - 0.18 * shock,
    slant: -0.21 * hold(35, 37, 114, 116) + 0.2 * grab,
    up: shock + 0.46 * beat(96, 97, 99),
    x: 0.67 * beat(27, 28, 30) - 0.7 * beat(30, 31, 32),
    shut: Math.max(
      blink(8, 15, 19, 24, 29, 34.9, 41, 46, 57, 62, 77, 85, 99, 104, 111, 121, 147, 156, 165),
      0.93 * bow,
    ),
  })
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
  shopActing({
    reach,
    v,
    K,
    s,
    hold,
    C,
    pull,
    P,
    beat,
    study,
    list,
    hand,
    H,
    B,
    L,
    R,
    cone,
    stain,
    W,
    pos,
    joint,
    head,
    sin,
    t,
    jar,
    cache,
    record,
    world,
    grab,
    G,
    A,
    coins,
    cos,
    aim,
    u,
    fall,
  })
}
