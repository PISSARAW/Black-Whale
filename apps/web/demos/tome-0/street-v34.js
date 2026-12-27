// World-space choreography, in film frames. Cuts share one clock and one stage.
export function streetFight({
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
  touch,
  shift,
  pin,
  sole,
  smooth,
}) {
  const clock = record.clock + u * (record.n - 1)
  // Rehearsal marks: windup, short contacts, stagger, recovery. Continuous across edits.
  const marks = [
    [0, 0],
    [22, 10],
    [41, 26],
    [43, 27],
    [68, 41],
    [105, 56],
    [119, 62],
    [124, 66],
    [146, 75],
    [154, 82],
    [173, 89],
    [192, 100],
    [230, 109],
    [263, 123],
    [316, 152],
    [348, 169],
  ]
  function choreography(t) {
    const j = marks.findIndex(([a]) => a > t),
      [x, y] = marks[j - 1],
      [z, w] = marks[j]
    return y + ((w - y) * (t - x)) / (z - x)
  }
  const f = record.v4 ? choreography(clock) : record.fight + u * (record.n - 1),
    B = role('bretelles'),
    R = role('fourrure')
  const s = (a, b) => smooth(f, a, b),
    pulse = (a, b, c) => s(a, b) * (1 - s(b, c))
  const hit = (at) => Math.exp(-(((f - at) / 2.3) ** 2))
  const joint = (a, key) => a.o.getObjectByName(key)
  const sides = ['left', 'right']
  function pose(...[a, x, z, yaw, lean, bend, stride, phase, lift = 0, roll = 0]) {
    save(a.o)
    a.o.rotation.set(0, yaw, roll, 'YXZ')
    save(a.b)
    a.b.rotation.set(lean, 0, 0)
    save(a.h)
    a.h.rotation.set(-lean * 0.48, 0.055 * Math.sin(0.11 * f + phase), 0)
    for (const side of sides) {
      const sign = side === 'left' ? -1 : 1,
        step = sign * stride * Math.cos(phase)
      const knee = 0.08 + 1.95 * bend + stride * Math.max(0, sign * Math.sin(phase))
      limb(a, 'hip-' + side, step - 1.11 * bend - 0.22 * stride, sign * 0.074)
      limb(a, 'knee-' + side, knee)
      limb(a, 'foot-' + side, -0.72 * bend - 0.35 * step)
      limb(a, 'shoulder-' + side, -0.17 - step * 0.68 - 0.25 * bend, sign * (0.14 + 0.24 * stride))
      limb(a, 'elbow-' + side, -0.24 - 0.7 * stride - 0.48 * bend)
    }
    pin(a, x, z)
    shift(a, v(0, 0.012 + lift - sole(a.feet), 0))
  }
  const jump = Math.max(0, 1 - ((f - 27) / 12) ** 2)
  const sprint = pulse(-4, 7, 21),
    pivot = s(40, 59),
    retreat = s(100, 144)
  const x =
    (record.v4 ? 0.158 * pulse(10, 26, 43) : 0) -
    0.16 -
    0.17 * s(0, 22) +
    0.27 * pivot -
    0.3 * retreat -
    0.19 * pulse(27, 39, 58)
  const z =
    1.53 +
    (record.v4 ? 0.46 * pulse(12, 26, 45) : 0) -
    2.58 * s(-2, 26) +
    0.24 * s(30, 46) +
    1.65 * retreat
  const yaw =
    Math.PI -
    0.99 * s(12, 26) +
    2.5 * s(39, 63) -
    3.11 * s(67, 81) -
    1.72 * s(91, 113) +
    1.09 * s(130, 152)
  pose(
    K,
    x,
    z,
    yaw,
    0.12 + 0.31 * sprint + 0.28 * pulse(32, 40, 52) + 0.13 * hit(66),
    0.42 * pulse(9, 15, 21) + 0.67 * pulse(34, 40, 54) + 0.22 * pulse(58, 69, 90),
    0.74 * sprint + 0.4 * pulse(98, 117, 143),
    f * 0.51,
    0.69 * jump,
  )
  pose(
    P,
    0.58 - 0.23 * s(108, 150),
    1.68 - 0.71 * s(111, 149),
    -2.61 + 0.82 * s(106, 148),
    0.08 + 0.13 * hit(27),
    0.09 * hit(66),
    0.24 * pulse(108, 127, 150),
    f * 0.4,
  )
  const recoil = s(27, record.v4 ? 49 : 41)
  pose(
    L,
    0.41 - 0.41 * recoil,
    -0.99 - 0.72 * recoil,
    -0.94 + 0.94 * recoil,
    -0.49 * pulse(26, 33, 49) + 0.17 * recoil,
    0.95 * s(30, 48),
    0,
    1,
  )
  if (record.v4) {
    const brace = pulse(3, 22, 44)
    limb(L, 'shoulder-left', -0.14 - 0.23 * brace, -0.2 - 0.62 * brace)
    limb(L, 'elbow-left', -0.24 - 0.39 * brace)
    limb(L, 'shoulder-right', -0.17 - 0.28 * pulse(11, 26, 39), 0.21 + 0.53 * brace)
    limb(L, 'elbow-right', -0.29 - 0.39 * pulse(10, 24, 44))
    L.h.rotation.x -= 0.33 * pulse(26, 30, 44)
    L.h.rotation.y += 0.31 * pulse(27, 35, 53)
    const threat = pulse(89, 104, 121)
    limb(K, 'shoulder-right', -0.18 - 1.08 * threat, 0.14 + 0.72 * threat)
    limb(K, 'elbow-right', -0.35 - 1.69 * threat)
    K.h.rotation.x += 0.26 * threat
    if (f > 88) {
      limb(L, 'shoulder-right', -0.21 - 1.45 * threat, 0.21 + 0.27 * threat)
      limb(L, 'elbow-right', -0.39 - 1.24 * threat)
    }
  }
  if (recoil) {
    for (const side of sides) {
      limb(L, 'hip-' + side, -1.47 * recoil, side === 'left' ? -0.26 : 0.26)
      limb(L, 'knee-' + side, 0.62 * recoil)
      limb(L, 'foot-' + side, -0.21 * recoil)
    }
    shift(L, v(0, (0.59 - pos(L.b).y) * recoil, 0))
    const dy = sole(L.feet)
    if (dy < 0) shift(L, v(0, 0.01 - dy, 0))
  }
  for (const [a, sign, at] of [
    [B, -1, 66],
    [R, 1, 82],
  ]) {
    const advance = s(at - 29, at - 2),
      fall = s(at, at + 23)
    const px = sign * (1.38 - 0.81 * advance + 1.41 * fall)
    pose(
      a,
      px,
      -1.47 + 0.66 * advance - 1.02 * fall,
      -sign * 1.52,
      0.16 * advance - 0.23 * hit(at + 4),
      0.15 * advance,
      0.32 * pulse(at - 26, at - 13, at),
      f * 0.43,
    )
    if (record.v4) {
      const guard = pulse(at - 37, at - 13, at + 10),
        flinch = pulse(at - 1, at + 5, at + 20)
      a.h.rotation.y += sign * (0.39 * pulse(16, 31, at - 4) - 0.41 * flinch)
      a.h.rotation.x += 0.29 * flinch
      limb(a, 'shoulder-left', -0.13 - 1.21 * guard - 0.39 * fall, -0.17 - 0.7 * fall)
      limb(a, 'elbow-left', -0.25 - 1.23 * guard - 0.43 * fall)
      limb(a, 'shoulder-right', -0.18 - 0.62 * guard, 0.14 + 0.74 * fall)
      limb(a, 'elbow-right', -0.35 - 0.53 * guard - 0.44 * fall)
    }
    if (fall) {
      if (record.v4) {
        const fold = pulse(at, at + 10, at + 29)
        for (const side of sides) {
          const q = side === 'left' ? 1 : -1
          limb(a, 'hip-' + side, -fold * (0.77 + 0.22 * q) - fall * (0.31 + 0.22 * q), q * 0.13)
          limb(a, 'knee-' + side, 0.08 + fold * (1.29 + 0.22 * q) + fall * (0.39 + 0.29 * q))
          limb(a, 'foot-' + side, -0.43 * fold - 0.21 * fall)
        }
        a.b.rotation.x += 0.16 * fold
      }
      a.o.rotation.set(-1.48 * fall, -sign * 1.52, record.v4 ? sign * 0.29 * fall : 0, 'YXZ')
      pin(a, px, -0.81 - 1.02 * fall)
      shift(a, v(0, (0.26 - pos(a.b).y) * fall, 0))
      if (sole(a.feet) < 0) shift(a, v(0, 0.01 - sole(a.feet), 0))
    }
    if (advance && !fall) {
      const target = pos(K.b).lerp(pos(K.h), 0.4)
      touch(a, 'right', pos(joint(a, 'hand-right')).lerp(target, pulse(at - 19, at - 4, at + 6)))
    }
  }
  for (const [side, a, at] of [
    ['right', L, 27],
    ['left', B, 66],
    ['right', R, 82],
  ]) {
    const amt = pulse(at - 8, at, at + 9)
    if (!amt) continue
    const target = pos(a.b).lerp(pos(a.h), a === L ? 0.85 : 0.25)
    if (record.v4 && a === L) target.add(v(-0.11, 0.015, 0.11))
    const hand = pos(joint(K, 'hand-' + side))
    touch(K, side, hand.lerp(target, amt))
  }
  if (f > 137)
    touch(P, 'left', pos(joint(P, 'hand-left')).lerp(pos(joint(K, 'shoulder-right')), s(137, 155)))
  const shake = 0.046 * (hit(27) + hit(66) + hit(82))
  if (record.v4) {
    if (f < 26)
      aim(
        v(4.14 - 0.75 * s(0, 26), 1.37, 2.52 - 1.23 * s(0, 26)),
        v(-0.04, 1.12 + 0.34 * jump, z - 0.69),
        48,
      )
    else if (f < 41) aim(v(2.07, 1.62 + shake, 0.36), v(0.12, 1.78 - 0.57 * recoil, -1.03), 43)
    else if (f < 62) aim(v(2.94, 1.62, 2.68), v(-0.12, 1.02, -1.03), 43)
    else if (f < 89) aim(v(-0.53, 1.48 + shake, 2.71), v(-0.39 + 0.73 * s(66, 82), 1.05, -0.89), 44)
    else if (f < 123) aim(v(3.21, 1.66, 1.03), v(0.08, 0.94, -0.98 + 0.65 * s(103, 123)), 43)
    else aim(v(2.21, 2.04 + 1.66 * s(123, 169), 4.31), v(0, 0.82, -0.21), 42)
    return
  }
  if (f < 26)
    aim(
      v(3.43 - 0.87 * s(0, 26), 1.03, 1.92 - 1.52 * s(0, 26)),
      v(-0.12, 1.07 + 0.44 * jump, z - 0.31),
      42,
    )
  else if (f < 41) aim(v(0.24, 1.58 + shake, 0.67), v(0.06, 1.78 - 0.44 * recoil, -1.1), 38)
  else if (f < 62) aim(v(2.94, 1.42, 1.99), v(-0.13, 1.08, -1.03), 38)
  else if (f < 123)
    aim(
      v(-0.28 - 0.68 * s(62, 123), 1.32 + shake, 1.36 + 0.08 * s(67, 117)),
      v(-0.35 + 0.75 * s(64, 82) - 0.39 * s(85, 112), 1.02 - 0.27 * s(81, 111), -0.74),
      52,
    )
  else aim(v(2.21, 2.04 + 1.66 * s(123, 169), 4.31), v(0, 0.82, -0.21), 42)
}
