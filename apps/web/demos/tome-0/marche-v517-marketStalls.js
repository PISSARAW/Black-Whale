export function marketStalls({
  cache,
  record,
  K,
  P,
  inside,
  role,
  joint,
  v,
  world,
  T,
  still,
  sin,
  t,
  s,
  move,
  sole,
  shift,
  hold,
  limb,
  cos,
  PI,
  beat,
  u,
  parkedAtNancha,
  kPath,
  pPath,
  face,
  blink,
  save,
  reach,
  hand,
  pos,
  head,
  aim,
  chest,
}) {
  const e = cache.get(record),
    n = Number(record.ref.slice(-2))
  const { indoor } = e
  if (!e.rig) {
    const all = [K, P, ...(indoor ? inside.map(([name]) => role(name)) : [])]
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
    const mesh = (g, c, parent = world) => {
      const o = new T.Mesh(g, new T.MeshStandardMaterial({ color: c }))
      parent.add(o)
      return o
    }
    e.list = mesh(new T.BoxGeometry(0.145, 0.213, 0.004), 0xfff0ce)
    for (let i = 0; i < 6; i++)
      mesh(new T.BoxGeometry(0.105 - 0.012 * (i % 3), 0.005, 0.006), 0x6a4e38, e.list).position.set(
        -0.008,
        0.065 - 0.023 * i,
        0,
      )
    e.bag = new T.Group()
    world.add(e.bag)
    for (const [w, h, d, y, col] of [
      [0.33, 0.27, 0.15, 0, 0x95623c],
      [0.36, 0.1, 0.18, 0.091, 0xc3894b],
      [0.046, 0.072, 0.022, 0.03, 0xffc951],
    ])
      mesh(new T.BoxGeometry(w, h, d), col, e.bag).position.set(0, y, d < 0.05 ? 0.098 : 0)
  }
  const rig = e.rig
  if (indoor)
    for (const [i, [name, x, z, y]] of inside.entries()) {
      const a = role(name)
      still(a, x, z, y)
      a.h.rotation.y = 0.18 * sin(i + t * 1.41) * (1 - s(148, 150))
    }
  for (const [_i, f] of e.extras.entries()) {
    const a = role(f.name),
      q = f.Z * 0.71 + f.x + t * 1.53
    if (f.keys) move(a, f.keys, t, f.kind === 'child' ? 0.61 : 0.91, 0.117)
    else {
      if (!f.floor) f.floor = 0.012 - sole(a.feet)
      shift(a, v(0, f.floor, 0))
    }
    a.h.rotation.y = 0.25 * sin(q) + 0.34 * sin(0.33 * q)
    a.h.rotation.x = 0.1 + 0.095 * sin(q * 0.8)
    if (f.kind === 'sell' || f.kind === 'guide') {
      const point = f.kind === 'guide' ? hold(81.5, 83, 86, 87) : 0
      limb(a, 'shoulder-right', -0.58 - 0.32 * cos(q) - point * 0.79, 0.12 + 0.99 * point)
      limb(a, 'elbow-right', -0.5 + 0.26 * sin(q) + 0.21 * point)
      if (f.kind === 'guide') a.h.rotation.y = 0.07 * sin(q) + point * 0.31
    }
    if (f.kind === 'carry' || f.kind === 'cart')
      for (const [k, d] of [
        ['left', -1],
        ['right', 1],
      ]) {
        limb(a, 'shoulder-' + k, f.kind === 'cart' ? 0.32 : -0.47, -d * 0.074)
        limb(a, 'elbow-' + k, f.kind === 'cart' ? -0.17 : -0.98)
      }
    if (f.kind === 'cart') {
      e.wagon.position.copy(a.o.position)
      e.wagon.position.y = 0
      e.wagon.rotation.y = -PI / 2
    }
  }
  if (e.neck)
    e.neck.rotation.set(0.31 * beat(48.2, 50, 52.8), -0.41 * beat(48, 50.7, 53), 0.09 * sin(PI * u))
  if (e.truck) e.truck.position.set((t - 15.15) * 2.12, 0, 12.84)
  if (e.birds.length) parkedAtNancha(T, e.birds, t, v)
  e.doors.forEach(
    (o, j) =>
      (o.rotation.y = j ? 1.54 * hold(135, 137.4, 144, 146) : 1.53 * hold(130, 132, 144, 146)),
  )
  const fright = beat(57.7, 59, 63),
    high = hold(111, 116, 128, 131),
    scan = hold(15, 18, 53, 56),
    read = hold(99, 101, 104, 106)
  for (const [a, keys, d] of [
    [K, kPath, 1],
    [P, pPath, -1],
  ]) {
    const path = indoor
      ? keys.map(([t, x, z, y]) => [t, -x, 65.5 - z, y + (a === K ? PI : -PI)])
      : keys
    move(a, path, t, a === K ? 0.84 : 0.88, 0.104)
    const glance =
      scan * (0.44 * sin(t * 0.71 + d) + 0.22 * cos(t * 1.14)) -
      0.65 * d * hold(61, 62, 66, 67) +
      0.47 * beat(77, 81, 84) +
      0.62 * beat(83, 85, 87) -
      d * 0.54 * hold(136, 137, 139, 140)
    a.h.rotation.y += glance + 0.07 * sin(2.44 * t + d)
    a.h.rotation.x +=
      0.32 * hold(2, 3, 7, 9) +
      0.34 * read -
      0.57 * high -
      0.17 * scan +
      0.18 * fright +
      0.22 * beat(88, 88.8, 89.7)
    a.b.rotation.y += 0.23 * glance
    a.b.rotation.x += 0.13 * read - 0.11 * high - 0.145 * fright + 0.19 * beat(88, 88.8, 89.7)
    face(a, {
      shut: blink(
        3 + d,
        8,
        13 + d,
        21 + d,
        31,
        37 + d,
        44,
        51 + d,
        59.3,
        65,
        72,
        78 + d,
        88.8,
        95,
        101,
        107,
        116 + d,
        123,
        128,
        135 + d,
        143,
        148,
      ),
      lid: 1 + 0.16 * scan + 0.19 * high + 0.21 * fright - 0.14 * read,
      up: 0.75 * fright + 0.62 * high + 0.5 * scan,
      iris: 1 - 0.14 * fright,
      x: glance * 0.65,
      y: high * 0.67 - read * 0.46,
      asym: 0.22 * sin(t + d),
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
  const pass = v(-1.12, 0.99, 1.48)
  if (t < 8) {
    reach(K, 'right', pass, hold(1.64, 3.8, 5, 6.2))
    reach(P, 'left', pass.clone().lerp(body(P, -0.13, 0.09, 0.26), s(5, 6.15)), hold(3, 4.55, 7, 8))
  }
  for (const [m, i, p, scale] of e.boxes) {
    const k = i ? Number(t >= 6) : s(6.2, 8.48)
    m.visible = k > 0
    m.scale.copy(scale)
    m.position.copy(p)
    if (m.name.includes('Bretelle') || m.name.includes('Bandoulière')) m.scale.y *= k
    else m.position.y -= (1 - k) * 0.15
  }
  e.bag.visible = t < 6
  e.bag.position
    .copy(hand(K, 'right'))
    .add(v(0, -0.14, 0))
    .lerp(body(P, 0, 0.033, 0.212), s(4.7, 6))
  e.bag.rotation.y = K.o.rotation.y + (P.o.rotation.y - K.o.rotation.y) * s(4.7, 6)
  if (t > 6 && t < 9) reach(K, 'right', body(K, 0.13, 0.27, 0.15), hold(6, 7, 8, 9))
  if (t > 35 && t < 43) reach(K, 'right', v(3.21, 1.16, 18.3), hold(35.9, 37.4, 40, 42))
  const grip = hold(58, 59.15, 61.42, 62.4)
  if (grip) reach(P, 'right', pos(joint(K, 'elbow-left')), grip)
  if (t >= 97 && t < 107) reach(P, 'right', body(P, 0.09, 0.09, 0.34), hold(98.8, 100.34, 104, 106))
  if (t > 133.7 && t < 144) {
    const grip = e.doors[1].localToWorld(v(-1.08, 1.12, -0.11))
    reach(K, 'right', grip, hold(133.8, 135.02, 142, 143.5))
  }
  if (indoor) reach(K, 'right', v(-1.11, 1.04, 1.15), s(148.25, 149.83))
  e.list.visible = t > 99.25
  e.list.position.copy(hand(P, 'right')).add(v(0, 0.067, 0))
  e.list.rotation.set(-0.49, P.o.rotation.y, 0)
  const mid = head(K).lerp(head(P), 0.5),
    pair = mid.clone().add(v(0, -0.27, 0))
  const follow = (...[p, x, y, z, f = 43]) => aim(p.clone().add(v(x, y, z)), p, f)
  const close = (a, d = 1) =>
    follow(head(a).add(v(0, -0.096, 0)), 0.72 * d, 0.047, 1.46 - 0.18 * u, 34)
  const both = () => follow(pair, 0.33, 0.23, 2.52 - 0.26 * u, 42)
  const rear = () => follow(pair, -0.36, 0.41, -3.16, 46)
  switch (n) {
    case 0:
      follow(pair, -1.23, 0.84, 3.46 - 0.49 * u, 47)
      break
    case 1:
      follow(e.bag.position, -0.16, 0.27, 1.36, 42)
      break
    case 2:
      follow(head(P).add(v(0, -0.11, 0)), 0.59, 0.07, 0.63, 38)
      break
    case 3:
      rear()
      break
    case 4:
      aim(v(-0.83, 1.64, 5.75 + 1.2 * u), v(0.12, 1.46, 18), 53)
      break
    case 5:
      aim(v(-0.47, 1.38 + 0.53 * u, 11.02 + 2.64 * u), v(-0.02, 1.55, 24), 65)
      break
    case 6:
      close(K)
      break
    case 7:
      follow(pair, 1.36, 0.61, 3.78, 46)
      break
    case 8:
      rear()
      break
    case 9:
      aim(v(0.69, 1.44, 16.91 + 0.6 * u), v(3.84, 1.29, 18.3), 39)
      break
    case 10:
      close(P, -1)
      break
    case 11:
      follow(pair, 0.15, 0.69, 4.69, 49)
      break
    case 12:
      aim(v(1.58, 1.48, 28.14 + 1.63 * u), v(6.44, 1.91 + 0.26 * u, 29.8), 49)
      break
    case 13:
      follow(pair, 0.15, 0.07, 2.29, 44)
      break
    case 14:
      close(P, -1)
      break
    case 15:
      follow(pair, -0.14, 0.26, 1.18, 54)
      break
    case 16:
      aim(v(-2.12, 2.02, 28.41), v(0.74 - u, 1.17, 32.42), 54)
      break
    case 17:
      both()
      break
    case 18:
      rear()
      break
    case 19:
      follow(pair, -2.81, 0.41, -1.25, 49)
      break
    case 20:
      follow(head(P), 1.26, 0.17, -0.37, 40)
      break
    case 21:
      aim(v(1.05, 1.39, 38.9), v(4.65, 1.67, 38.5), 34)
      break
    case 22:
      follow(pair, 1.05, 0.08, 1.96, 47)
      break
    case 23:
      follow(pair, -0.74, 1.13, 3.55, 49)
      break
    case 24:
      close(K, 1)
      break
    case 25:
      follow(chest(P).lerp(chest(K), 0.31), 1.31, 0.41, 1.09, 43)
      break
    case 26:
      both()
      break
    case 27:
      rear()
      break
    case 28:
      aim(v(-2.15, 1.06, 46.6 + u), v(0.1, 0.42 + 6.84 * s(111.6, 115.9), 55), 56)
      break
    case 29:
      follow(pair, 0.58, -0.35, 2.58, 40)
      break
    case 30:
      aim(v(-0.6, 0.93, 51.58), v(0.06, 3.5 + 5.9 * u, 59), 64)
      break
    case 31:
      close(K)
      break
    case 32:
      aim(v(-1.6, 2.04, 48.31 + 1.91 * u), v(0.15, 2.11, 56.6), 54)
      break
    case 33:
      follow(pair, -0.51, 0.24, -3.14, 49)
      break
    case 34:
      follow(pair, -0.28, 0.21, 2.53, 48)
      break
    case 35:
      aim(v(-0.14, 1.51, 56.7 + 1.43 * u), v(0.28, 1.22, 61.7), 54)
      break
    case 36:
      aim(v(-0.14, 1.58, 6.16 - 0.37 * u), v(-0.21, 1.23, 1.3), 55)
      break
    case 37:
      aim(v(0.33, 2.08 + 0.44 * u, 5.9 - 0.39 * u), mid.add(v(0, -0.17, 0)), 43)
      break
  }
}
