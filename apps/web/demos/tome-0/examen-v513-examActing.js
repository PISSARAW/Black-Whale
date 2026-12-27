export function examActing({
  grip,
  v,
  items,
  hand,
  humanHandRig,
  joint,
  K,
  home,
  hold,
  room,
  PI,
  record,
  t,
  M,
  beat,
  F,
  sin,
  s,
  head,
  aim,
  u,
  cos,
  q,
  out,
  P,
  E,
  write,
  role,
  D,
  pos,
}) {
  const right = (a, p, w) => grip(a, 'right', p, w),
    left = (a, p, w) => grip(a, 'left', p, w)
  const local = (...[a, x, y, z]) => a.b.localToWorld(v(x, y, z))
  const cupAt = (a, k) => items.cup.position.copy(hand(a, k)).add(v(-0.05, 0.031, 0.013))
  const pencil = (point, w, rest) => {
    const pen = items.pen
    const fingers = humanHandRig(joint(K, 'hand-right'))
    fingers?.pose('fist', 0.97 * w)
    if (fingers && w > 0.001) {
      const index = fingers.fingers[0]
      index.proximal.rotation.x += 0.22 * w
    }
    const dir = v(home ? 0.34 : -0.33, 0.75, home ? -0.52 : 0.55).normalize()
    const pick = point.clone().addScaledVector(dir, 0.066)
    right(
      K,
      rest
        .clone()
        .add(v(-0.067, 0, 0))
        .lerp(pick, w),
      Math.max(
        w,
        home
          ? hold(59.45, 60, 66, 66.65) + hold(81.35, 81.65, 84.85, 85.14)
          : hold(129.6, 130.4, 146.82, 147.44) + hold(175.35, 176, 190, 190.51),
      ),
    )
    pen.position.copy(rest).lerp(point, w)
    if (room) pen.position.y += 0.043 * Math.sin(PI * w)
    const axis = hand(K, 'right').sub(pen.position).normalize().lerp(dir, 0.65).normalize()
    pen.scale.y = 1 - 0.21 * w
    pen.quaternion.setFromUnitVectors(
      v(0, 1, 0),
      (home ? v(-1, 0, 0.1) : v(0.045, 0, -1)).normalize().lerp(axis, w).normalize(),
    )
  }
  if (record.restore === 'famille') {
    const { a, b, cup: _cup, flame, glow } = items
    flame.visible = false
    glow.intensity = 0
    b.m.position.set(0.079, 0.926, -0.391)
    a.m.rotation.y = PI
    a.m.rotation.x = -PI / 2
    left(K, v(-0.24, 0.947, -0.54), 1)
    const pause = hold(23, 24, 29, 30) + hold(54, 55, 61, 62)
    const ink = (Math.min(23, t) + Math.max(0, Math.min(24, t - 30)) + Math.max(0, t - 62)) / 49
    pencil(b.pen(ink).add(v(0, 0.084 * pause, 0)), 1, v(0.52, 0.855, -0.52))
    left(M, local(M, -0.19, 0.07, 0.29), 1)
    cupAt(M, 'left')
    right(
      M,
      local(M, 0.17, 0.19, 0.4),
      beat(5, 7, 10) + beat(18, 20, 23) + beat(32, 34, 38) + beat(44, 46, 49),
    )
    right(F, v(-1.38, 1.24, -0.36 + 0.044 * sin(t * 4)), 1 - s(19, 22))
    left(F, v(-1.18, 1.27, -0.55), 1 - s(9, 12))
    right(F, local(F, 0.2, 0.13, 0.33), beat(38, 40, 43) + beat(49, 51, 54))
    const center = head(K).add(v(0, 0.02, 0))
    const tight = (a, d) =>
      aim(head(a).add(v(d * (1.12 - 0.13 * u), -0.03, 0.81)), head(a).add(v(0, -0.08, 0)), 33)
    const n = +record.ref.slice(-2)
    if ([0, 5, 9].includes(n)) aim(v(0.36 - 0.55 * u, 1.66, 3.54 - 0.37 * u), center, 39)
    else if ([1, 4, 8].includes(n))
      aim(center.clone().add(v(0.37, 0.32, 1.32 - 0.19 * u)), center.add(v(0, -0.11, 0)), 36)
    else if (n === 2 || n === 6) tight(F, 1)
    else tight(M, -1)
    return { value: undefined }
  } else if (home) {
    const { a, b, cup, flame, candle, glow } = items
    const dark = hold(56, 65, 84, 86),
      turn = beat(56.3, 57.56, 59.15) + beat(78.1, 79.7, 81.4)
    flame.visible = dark > 0.01
    glow.intensity = dark * (2.5 + 0.14 * sin(t * 24))
    candle.scale.y = 1 - 0.52 * s(59, 85)
    candle.position.y = 0.845 + 0.095 * candle.scale.y
    flame.position.y = 0.868 + 0.19 * candle.scale.y
    flame.scale.y = 1.41 + 0.19 * sin(17 * t)
    a.m.rotation.y = PI
    a.m.rotation.x = -PI / 2
    b.m.rotation.z = turn * 1.41
    b.m.position.set(-0.079 + 0.159 * cos(turn * 1.41), 0.926 + 0.159 * sin(turn * 1.41), -0.391)
    const trace = v(-0.31 + 0.142 * s(1, 8), 0.94, -0.55 + 0.128 * s(2, 7))
    left(K, trace, 1 - s(9, 12))
    right(K, v(0.086, 0.95, -0.556), hold(1, 3, 10, 12))
    right(K, local(K, 0.26, 0.23, 0.27), beat(16, 18.5, 20.5) + beat(24, 25.4, 26.8))
    right(
      F,
      local(F, 0.17, 0.08, 0.54),
      hold(12.1, 13.4, 15.8, 17) + beat(21, 22.7, 24) + beat(43, 46, 49),
    )
    left(F, local(F, -0.19, 0.25, 0.3), beat(24, 26, 28))
    left(M, local(M, -0.15, 0.06 + 0.2 * q, 0.33), 0.7 + 0.3 * q)
    cupAt(M, 'left')
    if (t >= 78) {
      cup.position.set(0.56, 0.91, -0.41)
      left(M, local(M, -0.22, -0.38, 0.13), 1)
    }
    right(M, local(M, 0.13, 0.19, 0.34), beat(34, 35.6, 37))
    right(K, local(K, 0.11, 0.08, 0.17), beat(37, 39, 41))
    left(
      K,
      v(-0.19, 0.94, -0.54),
      hold(44, 45, 48, 50) + hold(55, 56, 65, 66) + hold(78, 79, 84, 86),
    )
    right(
      K,
      v(-0.08 + 0.29 * cos(turn * 1.41), 0.95 + 0.29 * sin(turn * 1.41), -0.52),
      hold(55, 56, 59, 60) + hold(78, 78.5, 81, 82),
    )
    pencil(
      b.pen(0.48 * s(60.94, 64.91) + 0.52 * s(82.54, 84)),
      hold(60, 61, 65, 66) + hold(81.65, 82.54, 84, 84.85),
      v(0.52, 0.855, -0.52),
    )
    right(K, head(K).add(v(0.105, -0.035, 0.203)), beat(84, 84.9, 86))
    right(M, local(K, 0.125, 0.23, 0.137), hold(90.6, 92.1, 93.72, 95.3))
    left(K, local(K, -0.14, 0.18, 0.16), beat(95.2, 96.3, 97.8))
  } else if (out) {
    right(K, local(K, 0.25, 0.21, 0.23), beat(73.3, 74.9, 77.1) + beat(104, 105.3, 106.8))
    left(P, local(P, -0.25, 0.18, 0.22), beat(69.7, 71.2, 72.7) + beat(108, 109.5, 111))
    right(K, v(-0.31, 1.22, -1.7), s(115.35, 116.91))
  } else if (room) {
    const { a, b, cup } = items
    humanHandRig(joint(E, 'hand-left'))?.pose('book', 0.68)
    humanHandRig(joint(E, 'hand-right'))?.pose('book', 0.68)
    const lay = s(125.1, 127.6),
      pickup = s(153.2, 156.4),
      review = s(202, 204.56),
      pass = s(174, 175.8)
    const table = v(1.091, 0.841, 1.207 - 0.115 * hold(175, 177.8, 198, 200)),
      carry = local(E, 0.21, 0.13, 0.38)
    const edge = v(0.656, 0.841, 1.135)

    a.m.rotation.order = 'YXZ'
    a.m.rotation.y = -1.42 * (1 - lay) - 1.44 * pickup
    a.m.rotation.x = -PI / 2 + 1.09 * (1 - lay) + 0.96 * pickup
    a.m.position.copy(carry).lerp(table, lay).lerp(edge, s(151, 153)).lerp(carry, pickup)
    a.m.position.y += 0.083 * beat(125, 126.6, 127.6)
    b.m.position
      .copy(local(E, -0.19, -0.02, 0.32))
      .lerp(table, pass)
      .lerp(edge, s(200, 202))
      .lerp(local(E, -0.19, 0.07, 0.39), review)
    b.m.rotation.order = 'YXZ'
    b.m.rotation.y = -1.23 * (1 - pass) - 1.35 * review
    b.m.rotation.x = -PI / 2 + 1.16 * (1 - pass) + 0.92 * review
    // The examiner stacks the unissued page below the language paper.
    if (t < 124.4)
      b.m.position.lerp(a.m.position.clone().add(v(0, -0.021, -0.015)), 1 - s(122, 124.4))
    const corner = (m, x, y) => m.localToWorld(v(x, y, 0.007))
    right(E, corner(a.m, 0.138, -0.11), 1 - hold(127.6, 129, 152, 153.4))
    left(E, corner(b.m, -0.14, -0.095), 1 - hold(175.8, 177.1, 201, 202.8))
    const tip = a.pen(write),
      other = b.pen(s(183.9, 188.4))
    const writing = hold(130.4, 132, 145.5, 146.82),
      mark = hold(182.4, 183.9, 188.4, 190)
    pencil(t < 170 ? tip : other, writing + mark, v(0.883, 0.85, 1.3))
    left(K, corner(a.m, -0.135, -0.14), hold(128, 130, 152, 152.82))
    left(K, corner(b.m, -0.135, -0.14), hold(175, 177, 200.3, 201.6))
    right(K, head(K).add(v(-0.32, 0.16, -0.14)), hold(190.15, 191.78, 195, 196.6))
    right(K, v(1.045, 0.859, 1.19), hold(196.7, 197.7, 199, 200.25))
    // The other candidates keep working while the examiner checks the answer.
    cup.visible = false
    for (const [i, k] of ['candidate', 'candidat-clair', 'candidat-brun'].entries()) {
      const c = role(k),
        x = i === 1 ? 1.13 : -1.13,
        z = i === 2 ? 1.04 : -0.89
      right(c, v(x - 0.07 + 0.066 * sin(t * 3 + i), 1.04, z + 0.14 + 0.02 * cos(11 * t)), 0.87)
      left(c, v(x + 0.17, 1.03, z + 0.14), 0.91)
    }
    right(
      D,
      local(D, 0.34, 0.15, 0.37),
      beat(120, 122, 125) + beat(170, 172, 174) + beat(213, 215, 217),
    )
  } else {
    right(D, local(D, 0.32, 0.28, 0.41), s(230.4, 233.75))
    left(K, local(K, -0.14, 0.12, 0.17), beat(226, 228.5, 230))
  }
  const n = Number(record.ref.slice(-2))
  const cam = (...[x, y, z, at, f = 39]) => aim(v(x, y, z), at, f)
  const pair = (a, b) =>
    head(a)
      .lerp(head(b), 0.5)
      .add(v(0, -0.17, 0))
  const close = (...[a, x, y, z, f = 34, dy = -0.065]) => {
    const at = head(a).add(v(0, dy, 0))
    aim(at.clone().add(v(x, y, z).multiplyScalar(1 - 0.076 * u)), at, f)
  }
  const page = (...[m, h, x, z, f = 35]) => {
    const at = pos(m)
    aim(at.clone().add(v(x, h, z)), at, f)
  }
  switch (n >= 49 ? n + 1 : n) {
    case 0:
      cam(0.83 - 0.44 * u, 1.94, 2.38 - 0.6 * u, head(K).add(v(0, -0.16, 0)), 44)
      break
    case 1:
      page(items.a.m, 0.73, -0.17, -0.23, 38)
      break
    case 2:
      close(K, -0.27, 0.05, 0.79)
      break
    case 3:
      close(F, 0.94, -0.12, 0.59, 38, -0.16)
      break
    case 4:
      close(K, -0.72, 0.27, 0.54)
      break
    case 5:
      cam(0.01, 1.59, 1.19, pair(F, K), 38)
      break
    case 6:
      close(K, -0.67, 0.24, 0.52, 38)
      break
    case 7:
      cam(-0.33, 1.44, 0.45, head(M).lerp(pos(items.cup), 0.51), 36)
      break
    case 8:
      close(K, 0.66, 0.16, 0.56)
      break
    case 9:
      close(M, -0.74, -0.08, 0.44)
      break
    case 10:
      close(K, 0.54, 0.07, 0.52, 36)
      break
    case 11:
      cam(0.14, 1.63, 1.78, v(-0.24, 1.23, -1), 41)
      break
    case 12:
      cam(0.36, 1.48, 0.67, pair(F, K), 39)
      break
    case 13:
      close(K, -0.49, 0.12, 0.76, 36)
      break
    case 14:
      cam(0.57, 1.49, -0.25, v(-0.08, 1.02, -0.41), 42)
      break
    case 15:
      cam(-0.78, 1.25, -0.21, head(K).lerp(hand(K, 'right'), 0.51), 41)
      break
    case 16:
      cam(-0.43, 1.15, 0.42, v(-0.48, 1.08, -0.36), 28)
      break
    case 17:
    case 18: {
      const a = pair(K, P)
      aim(a.clone().add(v(n === 17 ? -0.39 : 0.42, 0.24, 1.74)), a, 39)
      break
    }
    case 19:
      cam(-0.49, 1.68, -0.08, v(0, 0.99, -0.42), 41)
      break
    case 20:
      close(K, 0.41, 0.13, 0.82, 35)
      break
    case 21:
      cam(0.43, 1.48, 0.53, head(K).add(v(0, -0.15, 0)), 35)
      break
    case 22:
      cam(0.54, 1.43, -0.17, pair(K, M), 44)
      break
    case 23:
      close(M, -0.71, -0.09, 0.52, 37)
      break
    case 24:
      cam(1.45, 2.28, 9.85 - u * 2.35, pair(K, P).add(v(0, -0.27, 0)), 42)
      break
    case 25:
      cam(-2.01, 2.12, -0.66 + u * 0.47, pair(K, P).add(v(0, -0.26, 0)), 36)
      break
    case 26:
      close(P, -0.84, 0.12, -0.67, 37)
      break
    case 27:
      cam(-1.9, 1.56, 0.25, head(K).add(v(0, -0.16, 0)), 38 - 5 * u)
      break
    case 28:
      cam(2.42, 2.53, 3.54 - 0.37 * u, v(0.13, 1.12, -0.32), 46)
      break
    case 29:
      close(D, -0.24, 0.06, 1.08, 38, -0.12)
      break
    case 30:
      cam(2.12, 1.66, 2.63, pair(E, K), 45)
      break
    case 31:
      close(K, -0.31, 0.16, -0.81, 37, -0.13)
      break
    case 32:
      page(items.a.m, 0.86, 0.011, 0.04, 32)
      break
    case 33:
      cam(0.47, 1.27, 0.64, head(K).lerp(hand(K, 'right'), 0.49), 38)
      break
    case 34:
      cam(-0.54, 1.92, 2.49, v(0.27, 1.18, 0.41), 49)
      break
    case 35:
      if (t < 147.88) page(items.a.m, 0.87 - 0.04 * u, 0.009, 0.04, 32)
      else close(K, -0.32, 0.11, -0.83, 37)
      break
    case 36:
      close(E, 0.83, -0.06, 0.68, 39)
      break
    case 37:
      cam(1.53, 1.41, 2.77, pair(E, K), 41)
      break
    case 38:
      close(E, 0.9, -0.08, 0.56, 36, -0.16)
      break
    case 39:
      close(E, 0.83, 0.03, 0.35, 38, -0.1)
      break
    case 40:
      close(D, 0.59, 0.02, 1.24, 36)
      break
    case 41:
      close(K, -0.33, 0.13, -0.76, 33)
      break
    case 42:
      cam(0.32, 1.45, -0.66, head(D).add(v(0, -0.14, 0)), 34)
      break
    case 43:
      cam(2.27, 1.77, 1.52, v(0.77, 1.12, 1.12), 41)
      break
    case 44:
      page(items.b.m, 0.988 - 0.12 * s(180, 184), -0.013, 0.057, 32)
      break
    case 45:
      close(K, 0.39, 0.09, -0.63, 31)
      break
    case 46: {
      const push = s(188, 190.94),
        ford = items.b.m.localToWorld(v(-0.029 * push, -0.008 * push, 0.002))
      aim(ford.clone().add(v(0.001, 0.68 - 0.33 * push, 0.047 - 0.02 * push)), ford, 32 - 4 * push)
      break
    }
    case 47:
      close(K, -0.18, 0.05, -0.61, 32)
      break
    case 48:
      close(K, -0.39, 0.15, -0.69, 39)
      break
    case 49:
      close(K, -0.52, 0.14, -0.68, 34)
      break
    case 50:
      close(D, 0.45, 0.05, 1.15, 34)
      break
    case 51:
      cam(0.57, 1.62, 0.16, v(0.7, 1.16, 1.23), 43)
      break
    case 52:
      close(E, 0.64, 0.04, -0.66, 39, -0.15)
      break
    case 53:
      cam(1.72, 1.64, 0.12, pair(E, K), 41)
      break
    case 54:
      close(E, -0.37, 0.03, -0.83, 36)
      break
    case 55:
      close(D, 0.55, 0.06, 1.23, 37)
      break
    case 56:
      close(K, -0.21, 0.08, -0.83, 36)
      break
    case 57:
      cam(-0.4, 2.33, 4.14 - 0.42 * u, v(0, 1.2, -0.54), 43)
      break
    case 58:
      close(K, -0.69, 0.13, -0.7, 37)
      break
    case 59:
      close(D, 0.39, 0.03, 1.3, 36, -0.16)
      break
    case 60:
      cam(3.14, 1.64, 0.18, pair(K, D), 44)
      break
  }
}
