export function shopActing({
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
}) {
  const right = (a, p, w) => {
      if (w > 0) reach(a, 'right', p, w)
    },
    left = (a, p, w) => {
      if (w > 0) reach(a, 'left', p, w)
    }
  const torso = (...[a, x, y, z]) => a.b.localToWorld(v(x, y, z))
  for (const [side, h] of [
    [left, -1],
    [right, 1],
  ]) {
    if (h === 1) right(K, v(-1.11, 1.04, 1.15), 1 - s(35.5, 36.3))
    else left(K, v(-0.7, 1.04, 1.15), hold(9, 11.7, 34.9, 35.6))
    side(C, v(-0.94 - 0.22 * h, 1.04, 1.15 + 1.42 * pull), hold(145.5, 147.2, 151, 152))
    side(P, torso(P, h * 0.32, -0.11, 0.34), beat(34.55, 35.6, 37.4))
  }
  left(P, torso(P, 0, 0.03, 0.24), hold(4.5, 5.9, 8.5, 10))
  right(P, torso(P, 0.08, 0.08 + 0.27 * study, 0.33), hold(11, 14, 34.7, 35.3))
  left(P, v(2.07, 1.32, -0.43), hold(17, 18.3, 21.7, 23))
  const drop = s(35, 35.92),
    collect = s(150, 151.8)
  list.position
    .copy(hand(P, 'right'))
    .add(v(0, 0.067, 0))
    .lerp(v(0.82, 0.009, 0.12), drop)
    .lerp(hand(H, 'right'), collect)
  list.rotation.set(
    -0.49 + drop * 2.06 - collect * 1.52,
    P.o.rotation.y * (1 - drop) + drop * 0.46,
    drop * 0.35 * (1 - drop),
  )
  right(H, v(0.82, 0.03, 0.12), hold(149, 151.8, 152, 154))
  if (collect > 0) list.position.lerp(hand(H, 'right'), collect)
  left(B, torso(L, -0.25, 0.04, 0), beat(20, 21.5, 22.9))
  right(R, v(0.78, 1.09, -1.62), hold(24.6, 25.9, 27.1, 28.2))
  const shove = hold(33.98, 34.56, 34.82, 35.34)

  right(L, torso(P, 0.025, 0.21, 0.23), shove)
  left(L, torso(L, -0.3, 0.12, 0.35), hold(0, 1.2, 33.2, 34.34) + hold(34.8, 35.5, 46, 48))
  cone.position.copy(hand(L, 'left')).add(v(0, 0.052, 0))
  cone.rotation.z = -0.26 - 1.09 * beat(33.3, 34.3, 35)
  // The ringleader passes the cone to his accomplice before taking the jar.
  const pass = s(47, 48.15)
  left(L, v(0.73, 1.23, -1.64), hold(46.4, 47.32, 48.2, 49.12))
  left(R, v(0.73, 1.23, -1.64), hold(46.48, 47.4, 48.37, 49.42))
  cone.position
    .copy(hand(L, 'left'))
    .lerp(hand(R, 'left'), pass)
    .add(v(0, 0.068, 0))
  stain.scale.set(0.071, 0.088, 0.023).multiplyScalar(s(34.1, 34.42))
  right(L, torso(L, -0.11, 0.06, 0.19), hold(36.8, 38, 47.9, 49))
  left(K, torso(P, -0.18, 0.08, 0.01), hold(38.9, 39.8, 44, 45.68))
  right(W, torso(L, 0, 0.12, 0.1), hold(48.6, 49.94, 52.7, 54.2))
  left(H, pos(joint(W, 'shoulder-right')), hold(53, 54.24, 56, 58))
  right(B, head(W), hold(51.5, 52.9, 55.8, 57.3))
  left(B, torso(B, 0.09, 0.08, 0.25), hold(55, 56.2, 57, 58))
  right(L, v(0.26, 1.09, -1.09), hold(63, 64.7, 71.5, 73))
  left(K, torso(P, 0.16, 0.12, 0.16), beat(75, 76.5, 78.4))
  const offer = s(81.8, 84.6),
    take = s(85.16, 85.57),
    fake = beat(96.5, 97.86, 98.61),
    shake = hold(88, 89.3, 91.3, 92),
    tip = s(101.52, 102.4) - s(105.4, 106.24)
  const pivot = torso(P, 0, 0.054, 0.21)
    .lerp(torso(P, 0, 0.239, 0.278), s(72.49, 73.64))
    .lerp(torso(P, 0, 0.1, 0.414), s(73.64, 74.9))
    .lerp(v(0.41, 1.115, -0.91), offer)
  pivot.lerp(
    torso(L, 0.13, 0.179 + 0.083 * shake * sin(22 * t), 0.41)
      .lerp(v(0.42, 1.14, -0.94), fake)
      .lerp(v(0.28, 1.18, -1.02), tip),
    take,
  )
  const release = s(106.5, 106.98)
  pivot.lerp(v(0.69, 0.111, -1.08), release * release)
  jar.visible = t >= 72.84
  jar.scale.setScalar(0.71)
  jar.rotation.set(2.56 * tip, 0, 0.19 * shake * sin(22 * t))
  jar.position.copy(pivot).sub(v(0, 0.131 * 0.71, 0).applyQuaternion(jar.quaternion))
  const lid = jar.getObjectByName('Couvercle du bocal'),
    off = s(87, 87.65)
  lid.position.set(-off * 0.35, off * 0.15, -off * 0.12)
  lid.visible = t < 87.8
  // The removed cap stays in the leader’s free hand.
  if (!cache.get(record).cap) {
    const cap = lid.clone()
    world.add(cap)
    cache.get(record).cap = cap
  }
  const cap = cache.get(record).cap
  cap.visible = t >= 87.8
  cap.scale.setScalar(0.71)
  jar.getObjectByName('Monnaie dans le bocal').scale.y = 1 - s(102, 105.15)
  right(L, pivot.clone().add(v(0.091, 0, 0)), hold(84.52, 85.16, 106.36, 107.26))
  left(L, pivot.clone().add(v(-0.04 - off * 0.25, 0.118 + off * 0.1, 0)), hold(86, 87, 87.65, 88.8))
  cap.position.copy(hand(L, 'left')).add(v(0, -0.195, 0))
  for (const [fn, h] of [
    [left, 1],
    [right, -1],
  ]) {
    fn(
      P,
      pivot
        .clone()
        .lerp(v(0.42, 1.08, -0.92), s(85.1, 85.48))
        .add(v(h * 0.091, 0, 0)),
      hold(71.3, 72.25, 86.18, 87.6),
    )
    fn(P, v(0.42 + h * 0.13, 1.08, -0.92), hold(96.98, 97.85, 98.68, 100.16))
    fn(P, v(0.31 + h * 0.093, 0.79, -0.92), hold(102.14, 102.56, 104, 105.7))
  }
  right(P, v(0.17, 0.015, -0.81), hold(107.6, 109.3, 112.3, 114.2))
  left(
    P,
    pos(joint(K, 'shoulder-left')).add(v(0.064, -0.048, 0.021)),
    grab * (1 - s(117.6, 118.72)),
  )
  right(
    P,
    pos(joint(K, 'elbow-left')).add(v(0.066, 0, -0.028)),
    grab * (1 - s(118, 119.1)) + hold(128, 129, 131, 132.5),
  )
  left(C, v(0.02, 1.49, 0.07), hold(135.56, 137.18, 139.5, 141))
  right(G, v(0.64, 1.32, 0.42), hold(139, 140.8, 143, 145))
  right(W, v(0.97, 0.03, -0.33), hold(150.23, 151.67, 151.94, 152.83))
  right(W, v(0.91, 0.67, -0.41), hold(152.2, 153.16, 154.84, 156.3))
  left(P, hand(W, 'right'), hold(152.87, 154.37, 155, 156))
  left(A, v(-1.94, 0.027, -1.16), hold(154.7, 156.45, 157.7, 159.3))
  for (const [i, m] of coins.entries()) {
    const start = 102.05 + i * 0.13,
      age = t - start,
      q = Math.min(1, Math.max(0, age / 0.46)),
      roll = s(start + 0.44, start + (i === 23 ? 3.29 : 1.04 + (i % 6) * 0.19))
    const end =
      i === 23
        ? v(-0.26, 0.006, -0.53)
        : i === 2
          ? v(-1.94, 0.006, -1.16)
          : i === 0
            ? v(0.97, 0.006, -0.33)
            : v(
                0.15 + sin(2.4 * i) * (0.37 + i * 0.056),
                0.006,
                -0.81 + cos(2.4 * i) * (0.34 + i * 0.028),
              )
    m.visible = age >= 0
    m.position
      .set(
        0.28 + 0.14 * sin(i) * q,
        1.064 * (1 - q * q) +
          0.006 +
          0.124 *
            Math.abs(sin(14 * Math.max(0, age - 0.46))) *
            Math.exp(-5 * Math.max(0, age - 0.46)),
        -0.92 + 0.19 * cos(i) * q,
      )
      .lerp(end, roll)
    m.rotation.set((1 - roll) * age * 17, age * (1 - roll) * 4, (1 - roll) * i)
    if (i === 0)
      m.position.lerp(hand(W, 'right'), s(151.6, 151.94)).lerp(hand(P, 'left'), s(154.44, 154.82))
    else if (i === 2) m.position.lerp(hand(A, 'left'), s(156.64, 156.97))
    else if (i !== 23) {
      // The close-ups elide the gathering. Move off-camera groups only at the cut.
      if (t >= 160)
        m.position.copy(jar.position).add(v(0.045 * sin(i), 0.027 + 0.003 * i, 0.045 * cos(i)))
    }
  }
  const n = Number(record.ref.slice(-2)),
    cam = (...[x, y, z, at, f = 40]) => aim(v(x, y, z), at, f)
  function close(...[a, x, y, z, f = 34, dy = -0.065]) {
    const at = head(a).add(v(0, dy, 0))
    aim(at.clone().add(v(x, y, z).multiplyScalar(1 - 0.087 * u)), at, f)
  }
  const pair = (a, b) =>
    head(a)
      .lerp(head(b), 0.5)
      .add(v(0, -0.17, 0))
  switch (n) {
    case 0:
      cam(0.33, 2.52, 5.51 - u, pair(P, K), 43)
      break
    case 1:
      close(P, -0.84, 0.12, -0.56, 36, -0.14)
      break
    case 2:
      close(K, 0.96, 0.08, -0.59)
      break
    case 3:
      cam(
        -0.62,
        1.74,
        -1.68,
        head(P)
          .lerp(head(K), 0.31)
          .add(v(0, -0.28, 0)),
        54,
      )
      break
    case 4:
      cam(2.02, 1.59, 0.66, head(P).add(v(0, -0.12, 0)), 37)
      break
    case 5:
      cam(0.01, 1.73, -0.84, pair(B, L), 43)
      break
    case 6:
      close(L, 0.34, -0.16, 1.06, 36)
      break
    case 7:
      cam(-1.3, 1.91, 0.54, v(0.77, 1.01, -1.72), 43)
      break
    case 8:
      cam(-1.39, 1.28, -0.38, pair(P, L), 46)
      break
    case 9:
      cam(-1.81, 1.76, -0.07, v(0.64, 1, -1.49), 46)
      break
    case 10:
      cam(
        -1.11,
        1.29,
        -1.36 + 0.66 * s(34.67, 36.45),
        v(0.42, 1.17 - 0.31 * fall, -1.17 + 0.91 * s(34.69, 36.41)),
        45,
      )
      break
    case 11:
      cam(-1.56, 1.52, 0.38, v(0.43, 0.88, -1.02), 49)
      break
    case 12:
      cam(1.48, 1.22, -1.11, pair(K, P), 43)
      break
    case 13:
      close(P, -0.28, 0.34, -0.81, 38)
      break
    case 14:
      close(L, 0.24, -0.21, 1.46, 38, -0.26)
      break
    case 15:
      close(W, -0.54, 0.08, -0.67, 43, -0.13)
      break
    case 16:
      cam(0.82, 1.52, -0.72, head(B).add(v(0, -0.18, 0)), 41)
      break
    case 17:
      cam(0.91, 1.62, -0.91, pair(W, H), 43)
      break
    case 18:
      close(P, -0.43, 0.22, -0.79)
      break
    case 19:
      close(L, -0.35, -0.28, 1.16, 34, -0.14)
      break
    case 20:
      close(K, 0.39, 0.22, -0.89)
      break
    case 21:
      cam(-1.08, 1.33, -0.36, head(L).add(v(0, -0.28, 0)), 39)
      break
    case 22:
      cam(
        0.07,
        1.42 - 0.26 * s(73.38, 74.65),
        -1.11,
        head(P)
          .add(v(0, 0.077, 0))
          .lerp(pivot, s(73.38, 74.65)),
        31 + 10 * s(73.38, 74.65),
      )
      break
    case 23:
      close(K, 0.48, 0.13, -0.57, 39)
      break
    case 24:
      close(P, -0.69, 0.06, -0.48)
      break
    case 25:
      cam(0.07, 1.36, -1.46, pair(K, P), 46)
      break
    case 26:
      cam(-0.78, 1.28, -1.04, v(0.38, 1.19, -0.98), 42)
      break
    case 27:
      close(P, 0.39, 0.09, -0.69, 47, -0.15)
      break
    case 28:
      cam(-0.13, 1.56, -0.39, pair(B, L), 47)
      break
    case 29:
      close(B, 0.04, 0.05, 0.79, 39, -0.09)
      break
    case 30:
      cam(0.89, 1.69, -0.61, pair(L, R), 41)
      break
    case 31:
      cam(-0.84, 1.54, -0.99, pair(P, L).add(v(0, -0.12, 0)), 48)
      break
    case 32:
      close(L, -0.48, -0.17, 1.03)
      break
    case 33:
      cam(-0.56, 1.31, -0.9, pivot.clone().add(v(0, -0.15 * u, 0)), 36)
      break
    case 34:
      cam(-0.98, 1.17, -0.76, v(0.32, 0.68 - 0.56 * u, -0.88), 49)
      break
    case 35:
      cam(-0.93, 0.19, -0.25, coins[23].position.clone().add(v(0, 0.045, 0)), 31)
      break
    case 36:
      cam(-0.31, 0.43, -1.25, hand(P, 'right').lerp(head(P), 0.4), 44)
      break
    case 37:
      cam(0.09, 1.81, 1.37, pair(K, P), 47)
      break
    case 38:
      close(K, 0.21, 0.08, -0.64, 32)
      break
    case 39:
      cam(0.14, 1.41, -1.25, pair(K, P), 47)
      break
    case 40:
      close(K, 0.47, 0.12, -0.21, 44)
      break
    case 41:
      cam(0.88, 1.32, -1.14, head(P).add(v(0, -0.11, 0)), 43)
      break
    case 42:
      cam(-1.18, 1.18, -1.08, pair(K, P), 46)
      break
    case 43:
      cam(1.92, 1.72, -0.06, pair(K, P), 39)
      break
    case 44:
      cam(-0.37, 1.64, -0.48, head(C).add(v(0, -0.21, 0)), 42)
      break
    case 45:
      cam(0.15, 2.67, 1.85, v(0.1, 1, -1.07), 39)
      break
    case 46:
      cam(0.44, 2.72, 2.28, v(0.06, 1, -1.45), 45)
      break
    case 47:
      cam(0.91, 2.41, -2.62, v(-0.32, 0.82, 0.39), 45)
      break
    case 48:
      cam(0.65, 1.12, -1.68, pair(P, W), 44)
      break
    case 49:
      cam(-1.87, 0.122, -2.14, v(-1.82, 0.121 + 0.22 * s(157.28, 159.19), -1.24), 38)
      break
    case 50:
      cam(0.08, 1.51, -1.73, pair(K, P), 44)
      break
    case 51:
      cam(
        0.53,
        1.48,
        -1.56 - 0.55 * u,
        head(H)
          .lerp(head(P), 0.34)
          .add(v(0, -0.11, 0)),
        32 + 6 * u,
      )
      break
  }
}
