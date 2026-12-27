export function villageMorning({
  rig,
  joint,
  v,
  save,
  reach,
  K,
  cos,
  t,
  hold,
  P,
  leaves,
  kneel,
  hand,
  s,
  sin,
  bend,
  PI,
  aim,
  head,
  u,
  n,
  chest,
  role,
  rabbit,
}) {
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
    } else {
      a.h.position.add(
        v(0, 0.36 + len, 0)
          .applyQuaternion(q)
          .sub(v(0, 0.36 + len, 0)),
      )
      const shirt = joint(a, 'manga-neck')
      if (shirt && shirt.parent === a.b.parent) {
        save(shirt)
        const lo = a.b.position.clone().add(v(0, 0.282, 0).applyQuaternion(q))
        const hi = a.h.position.clone().add(v(0, -0.091, -0.012).applyQuaternion(a.h.quaternion))
        shirt.position.lerpVectors(lo, hi, 0.5)
        shirt.scale.y = (hi.distanceTo(lo) + 0.028) / 0.16
        shirt.quaternion.setFromUnitVectors(v(0, 1, 0), hi.sub(lo).normalize())
      }
    }
  }
  const gesture = (...[a, side, x, y, z, w]) => {
    if (w > 0) reach(a, side, a.b.localToWorld(v(x, y, z)), w)
  }
  gesture(
    K,
    'right',
    0.32,
    0.42 + 0.09 * cos(t * 7),
    0.26,
    hold(63, 64, 66, 67) + hold(166, 168, 170, 171),
  )
  gesture(
    P,
    'left',
    -0.32,
    0.38 + 0.1 * cos(t * 6),
    0.21,
    hold(64, 65, 66, 67) + hold(157, 158, 159, 160),
  )
  gesture(K, 'left', -0.42, 0.09, 0.24, hold(97, 99, 100, 101) + hold(153, 154, 156, 157))
  gesture(
    P,
    'right',
    0.31,
    0.1,
    0.38,
    hold(102, 103, 105, 106) + hold(149, 151, 152, 153) + hold(191, 192, 194, 195),
  )
  for (const [j, { leaf, wave }] of leaves.entries()) {
    const a = j ? P : K,
      side = j ? 'left' : 'right',
      grip = hold(j ? 34 : 39, j ? 36 : 40, 139.2, 140.6)
    gesture(
      a,
      side,
      j ? -0.21 : 0.22,
      0.03 + 0.18 * hold(120, 122, 128, 131) - 0.36 * kneel,
      0.27 + 0.21 * kneel,
      grip,
    )
    const p = hand(a, side).add(v(0.024, 0.035, 0.024)),
      turn = hold(149, 151, 160, 163)
    const z = j
      ? -1.56 + 2.01 * s(139, 160) + 0.75 * s(160, 172) + 5.7 * s(172, 212)
      : -2.61 +
        2.25 * s(139, 151) +
        0.19 * turn * sin(t * 1.72) +
        2 * s(159, 168) +
        6.24 * s(168, 209)
    const x =
      bend(z) +
      (j ? 0.26 : -0.43) +
      0.13 * sin(t * 0.76 + j) +
      (!j ? 0.21 * turn * cos(t * 1.72) : 0)
    const float = v(x - (j ? 1.67 : 0.89) * (1 - s(139.55, 144)), -0.022 + 0.004 * cos(t * 4), z)
    leaf.position.copy(p).lerp(float, s(139.16, 139.95))
    leaf.visible = t >= (j ? 34 : 39)
    leaf.rotation.set(
      0.22 * sin(2 * t) * (1 - s(139, 141)),
      0.26 * sin(t * 1.34) + j * 0.34 + (j ? 0 : PI * 4 * s(150, 162)),
      -0.42 * (1 - s(135, 138)),
    )
    const f = (t * 1.17 + j * 0.5) % 1
    wave.visible = t >= 140
    wave.position.copy(float)
    wave.position.y -= 0.005
    wave.scale.setScalar(0.12 + 0.26 * f)
    wave.material.opacity = 0.56 * (1 - f)
  }
  const cam = (...[x, y, z, at, f = 39]) => aim(v(x, y, z), at, f)
  const pair = () =>
    head(K)
      .lerp(head(P), 0.5)
      .add(v(0, -0.17, 0))
  const follow = (...[a, x, y, z, f = 38]) => aim(a.clone().add(v(x, y, z)), a, f)
  const close = (...[a, x, z, f = 36]) =>
    follow(head(a).add(v(0, -0.07, 0)), x * (1 - 0.09 * u), 0.09, z * (1 - 0.09 * u), f)
  const L = () => leaves[0].leaf.position.clone(),
    Y = () => leaves[1].leaf.position.clone()
  const together = () => L().lerp(Y(), 0.5)
  switch (n) {
    case 0:
      cam(1.7 - u * 1.7, 11.8 - u * 3, 9 - u * 1.1, v(0, 1.65, -1), 48)
      break
    case 1:
      cam(-0.71, 4.32, 4.69, v(-1.54 + u * 0.36, 4.07 + 1.23 * s(7, 10), 3.49), 33)
      break
    case 2:
      cam(3.43 - 0.12 * u, 1.97, -1.52 + 0.22 * u, v(1.54, 1.47, -2.99), 38)
      break
    case 3:
      follow(chest(role('villageois-boucles')), -0.64, 0.42, 2.05, 43)
      break
    case 4:
      cam(-0.13, 0.53, 5.61, v(-1.82 + 1.12 * u, 0.43, 3.79), 43)
      break
    case 5:
      follow(rabbit.position.clone().add(v(0, 0.41, 0)), 0.4, 0.51, 2.83, 48)
      break
    case 6:
      close(role('ancien-barbe'), 1.43, -0.42, 39)
      break
    case 7:
      follow(Y(), 0.52, 0.83, 0.44, 37)
      break
    case 8:
      close(P, 1.46, 0.69)
      break
    case 9:
      cam(0.02, 1.73, 6.33, pair(), 44)
      break
    case 10:
      close(P, 1.36, -0.12)
      break
    case 11:
      close(K, -1.17, 0.77)
      break
    case 12:
    case 14:
    case 16:
      follow(pair(), 0.49, 0.41, 3.06, 43)
      break
    case 13:
      cam(-1.42, 3.66, 6.06, v(0.21, 1, 3.86), 51)
      break
    case 15:
      follow(pair(), 1.06, 1.17, -2.91, 43)
      break
    case 17:
      follow(pair(), 0.27, 2.77, 3.28, 49)
      break
    case 18:
      follow(pair(), 2.13, 3.54, 1.56, 44)
      break
    case 19:
      cam(-2.04, 0.46, 0.91 + u * 0.53, v(-0.45, 0.31, -0.68 + u * 1.35), 41)
      break
    case 20:
      cam(2.07, 1.7, 4.27, pair(), 45)
      break
    case 21:
      close(K, 1.17, 0.76)
      break
    case 22:
      close(P, -0.85, -1.01)
      break
    case 23:
      follow(pair(), 0.24, 0.61, 2.91, 43)
      break
    case 24:
      follow(pair(), 1.27, 0.96, -3.15, 44)
      break
    case 25:
      cam(0.45, 2.32, -0.74, pair(), 42)
      break
    case 26:
      follow(together(), 1.06, 0.69, 0.38, 46)
      break
    case 27:
      close(P, 1.22, -0.46)
      break
    case 28:
      close(K, 1.19, 0.54)
      break
    case 29:
      cam(-0.97, 1.58, -2.19, pair(), 46)
      break
    case 30:
      follow(pair(), 1.73, 0.37, 0.31, 49)
      break
    case 31:
      follow(together(), 0.94, 0.76, 0.19, 49)
      break
    case 32:
      follow(together(), 0.4, 2.53, 0.47, 46)
      break
    case 33:
      follow(pair(), 2.73, 0.34, 1.21, 45)
      break
    case 34:
      cam(-0.91, 5.27, -0.12, v(-1.7, 0, -0.69), 46)
      break
    case 35:
      close(P, 1.18, -0.49)
      break
    case 36:
      follow(L(), 0.16, 0.85, 0.39, 36)
      break
    case 37:
      close(P, 1.14, -0.27)
      break
    case 38:
      follow(together(), 0.19, 1.92, 0.59, 42)
      break
    case 39:
      follow(L(), 0.27, 1.56, 0.63, 44)
      break
    case 40:
      follow(pair(), 2.83, 0.41, 0.83, 43)
      break
    case 41:
      cam(1.94 - 0.72 * u, 3.18 + 0.95 * u, 4.2, v(-0.54, 0.81, 1.83 + 0.23 * u), 53)
      break
    case 42:
      follow(pair(), 2.69, 0.13, 1.11, 38)
      break
    case 43:
      follow(L(), 0.24, 0.71, 0.86, 39)
      break
    case 44:
      close(K, 1.13, -0.37)
      break
    case 45:
      follow(pair(), 2.68, 0.22, 0.71, 38)
      break
    case 46:
      close(P, 0.12, -0.94)
      break
    case 47:
      follow(together(), 0.46, 2.32, -1.3, 45)
      break
    case 48:
      cam(-4.92 + 0.48 * u, 1.63, 2.49 - 0.55 * u, v(-1.57, 0.96, 1.92), 36)
      break
    case 49:
      follow(L(), -0.19, 1.12, -1.86, 37)
      break
    case 50:
      cam(1.13 - 0.66 * u, 3.47 - 0.43 * u, 4.6, v(-3.21, 0.74, -1.48), 49)
      break
  }
}
