export function fightCamera({
  fast,
  K,
  t,
  B,
  R,
  L,
  pos,
  sole,
  beats,
  record,
  cast,
  joint,
  v,
  smooth,
  u,
  shock,
  aim,
  s,
  P,
  crowd,
}) {
  if (fast && window.measure && !window.building) {
    const marks = (K.stat.marks ??= [])
    K.stat.steps ??= []
    K.stat.steps.push([
      t,
      ...[K, B, R, L].map((a) => a.feet.map((f) => [...pos(f).toArray(), sole([f])])),
    ])
    const other = t < 15 ? B : t < 35 ? R : L
    const gap = pos(K.b).distanceTo(pos(other.b))
    if (gap < (K.stat.gap ?? 10)) {
      K.stat.gap = gap
      K.stat.when = t
    }
    for (const [at, who, sg, h, kind] of beats) {
      if (Math.abs(t - at) > (0.5 * record.span) / (24 * record.n) + 0.0001) continue
      const a = cast[who],
        b = who === 'K' ? other : K,
        side = sg === 1 ? 'right' : 'left'
      const kick = record.choreo && (at === 12.4 || at === 32.2)
      const hand = pos(joint(a, (kick ? 'foot-' : 'hand-') + side)),
        target = kick
          ? at === 12.4
            ? pos(joint(B, 'knee-left'))
            : pos(R.b)
          : pos(b.b).lerp(pos(b.h), h)
      marks.push([
        at,
        kind,
        +gap.toFixed(2),
        +hand.distanceTo(target).toFixed(3),
        +hand.distanceTo(pos(joint(b, sg === 1 ? 'hand-left' : 'hand-right'))).toFixed(3),
      ])
    }
  }
  const idx = Number(record.ref.split('-')[1])
  function shot(at, offset, fov = 39) {
    const eye = at
      .clone()
      .add(
        v(...offset).multiplyScalar(
          record.finale || (record.departure && idx >= 42 && t >= 131) ? 1 : 1 - 0.081 * smooth(u),
        ),
      )
    if (fast && t < 66) {
      const sweep = record.finale ? 0 : (smooth(u) - 0.5) * (idx % 2 ? 1 : -1) * 0.16
      const ray = eye.clone().sub(at)
      eye.x += ray.z * sweep
      eye.z -= ray.x * sweep
      eye.lerp(at, 0.038 * shock)
      fov -= 1.4 * shock
    }
    eye.y += shock * 0.032
    aim(eye, at, fov, idx === 10 && (!fast || t < 28.25) ? 1.63 : idx === 16 ? 0.75 : 0.04)
  }
  function single(...[a, delta = 0, dist = 1.48, fov = 34]) {
    const angle = a.o.rotation.y + delta
    shot(pos(a.h).add(v(0, -0.08, 0)), [dist * Math.sin(angle), 0.07, dist * Math.cos(angle)], fov)
  }
  const duo = (...[a, b, off, fov = 40]) =>
    shot(
      pos(a.b)
        .lerp(pos(b.b), 0.5)
        .add(v(0, 0.15, 0)),
      off,
      fov,
    )
  if (record.finale) {
    if (t >= 2.95 && t < 10.95) {
      duo(K, B, [0.57 - 0.37 * s(3, 11), 0.28, 3.54], 42)
      return { value: undefined }
    }
    if (t >= 10.95 && t < 13.64) {
      duo(K, B, [0.32, 0.11, 3.83], 43)
      return { value: undefined }
    }
    if (t >= 21 && t < 27) {
      duo(K, R, [0.62 + 0.77 * s(21, 27), 0.37, 4.03], 44)
      return { value: undefined }
    }
    if (t >= 30 && t < 33.45) {
      duo(K, R, [0.43, 0.34, 4.16], 44)
      return { value: undefined }
    }
    if (t >= 38.28 && t < 45) {
      duo(K, L, [3.98, 0.39, 1.09 - 0.76 * s(38, 45)], 44)
      return { value: undefined }
    }
    if (t >= 57 && t < 63.57) {
      duo(
        K,
        L,
        [3.48 - 1.72 * s(57, 61.2), 0.67 + 0.55 * s(57, 61.2), 1.35 + 1.94 * s(57, 61.2)],
        43,
      )
      return { value: undefined }
    }
    if (t >= 114.3 && t < 121) {
      duo(P, K, [-3.56 + 0.83 * s(115, 121), 0.4, 0.39], 44)
      return { value: undefined }
    }
  }
  if (record.staging) {
    if (idx === 0) {
      if (t < 1.78) shot(v(0.04, 1.24, -1.34), [0.05, 0.94, 2.77], 51)
      else shot(v(-0.05, 0.93, 0.21), [3.74, 1.92, 1.24], 45)
      return { value: undefined }
    }
    if (idx === 5) {
      if (t < 14.24) shot(v(0.78, 1.37, -1.51), [0.84, 0.48, 2.29], 44)
      else shot(v(0.53, 0.87, 0.02), [-0.43, 0.93, 4.37], 43)
      return { value: undefined }
    }
    if (idx === 10 && t < 28.25) {
      shot(v(2.94, 1.31, 3.61), [-2.47, 0.16, -1.72], 47)
      return { value: undefined }
    }
    if (idx === 12 && t < (record.finale ? 33.98 : 33.89)) {
      shot(v(1.34, 1.09, -9.41), [-0.51, 0.13, 3.51], 39)
      return { value: undefined }
    }
    if (idx === 12) {
      if (t < 33.98) shot(v(0.27, 0.91, 0.11), [0.32, 2.13, 5.4], 44)
      else shot(v(0.24, 1.24, -1.67), [0.13, 0.14, 2.63], 41)
      return { value: undefined }
    }
    if (idx === 13) {
      shot(pos(L.b).add(v(0, 0.25, 0)), [1.23, 0.11, 2.68 + 1.62 * s(35, 39)], 41)
      return { value: undefined }
    }
    if (idx === 16) {
      shot(v(-0.17, 0.82, 2.71 - 0.78 * s(46, 48)), [0.26, 0.69, 3.41], 42)
      return { value: undefined }
    }
    if (record.departure && idx >= 42 && t >= 131) {
      const back = s(record.finale ? 131 : 132, 141)
      shot(v(0.05, 0.81, -0.65 + back * 2.35), [1.46, 1.02 + back * 1.65, 3.54 + back * 1.35], 41)
      return { value: undefined }
    }
    if (idx === 42 && t < 131) {
      shot(
        pos(joint(K, 'hand-right')).add(v(0, 0.01, 0)),
        record.finale ? [-0.086, 0.16, -0.51] : [-0.83, 0.07, 0.29],
        record.finale ? 33 : 35,
      )
      return { value: undefined }
    }
    if (idx === 38) {
      shot(v(-0.03, 0.96, 0.53 - 0.84 * s(115, 116.7)), [-3.63, 0.43, 0.27], 44)
      return { value: undefined }
    }
    if (idx === 22 && t > 63.57 && t < 65.04) {
      shot(v(-0.37, 1.04, -10.65), [0.52, 0.12, 3.62], 40)
      return { value: undefined }
    }
  }
  switch (idx) {
    case 0:
      shot(v(0.16, 1, 0.43), [4.9, 1.43, 1.9], 46)
      break
    case 1:
      if (record.choreo) {
        duo(B, K, [0.56, 0.16, 2.77], 39)
        break
      }
      single(B, -0.91, 1.69)
      break
    case 2:
      duo(K, B, [0.49, 0.18, 3.3], 39)
      break
    case 3:
      duo(K, B, [0.38, 0.49, 3.4], 41)
      break
    case 4:
      if (record.choreo) {
        shot(v(-0.14, 0.72, 0.48), [0.55, -0.24, 3.21], 42)
        break
      }
      duo(K, B, [0.33, -0.1, 3.56])
      break
    case 5:
      if (record.choreo) {
        shot(v(-0.53 + 1.39 * s(13.16, 14.95), 0.83, 0.38), [-1.28, 1.05, 3.98], 43)
        break
      }
      shot(v(-0.53, 0.81, 0.38), [1.76, 0.49, 3.26])
      break
    case 6:
      if (record.choreo) {
        duo(K, R, [0.39, 0.14, 3.91], 43)
        break
      }
      single(R, 0.64, 2)
      break
    case 7:
      duo(K, R, [0.38, 0.68, 3.71], 43)
      break
    case 8:
      duo(K, R, [-0.69, 0.55, 3.64], 46)
      break
    case 9:
      shot(v(-2.01, 1, 2.4), [2.1, 0.35, 3.86], 42)
      break
    case 10:
      if (fast && t >= 28.25) duo(K, R, [0.44, 0.34, 3.85], 40)
      else shot(v(3, 1.48, 3.59), [-2.65, 0.23, -2.61], 47)
      break
    case 11:
      if (record.choreo) {
        shot(v(-0.29, 0.87, 1.55), [-0.91, -0.26, 3.81], 43)
        break
      }
      duo(K, R, [-0.16, -0.17, 4.16], 40)
      break
    case 12:
      shot(v(0.2, 0.87, 0.51), [0.36, 3.16, 4.52], 44)
      break
    case 13:
      single(L, 0.45, 2.24, 39)
      break
    case 14:
      duo(K, L, [3.55, 0.19, 1.05], 43)
      break
    case 15:
      duo(K, L, [4.3, 0.51, -0.47], 43)
      break
    case 16:
      if (record.choreo) {
        shot(v(-0.85 + 0.22 * s(46, 48), 0.82, 2.57 - 0.87 * s(46, 48)), [2.57, 0.24, -1.54], 41)
        break
      }
      single(K, -0.87, 1.56)
      break
    case 17:
      if (record.choreo) {
        duo(K, L, [2.24, 2.13, 2.83], 42)
        break
      }
      duo(K, L, [3.41, 0.63, 2.13], 41)
      break
    case 18:
      if (record.choreo) {
        duo(K, L, [2.65, 2.25, 2.74], 40)
        break
      }
      duo(K, L, [3.92, 0.52, 1.47], 43)
      break
    case 19:
      duo(K, L, [3.59, -0.14, 1.85], 43)
      break
    case 20:
      duo(K, L, [2.88, 0.18, 1.11], 41)
      break
    case 21:
      if (record.choreo) {
        duo(K, L, [3.64, -0.39, 1.36], 44)
        break
      }
      duo(K, L, [3.41, -0.24, 0.72], 45)
      break
    case 22:
      shot(v(0, 0.95, -0.75), [4.2, 1.56, 1.96], 45)
      break
    case 23:
      single(P, 0.14 + 0.33 * u, 1.77 - 0.35 * u)
      break
    case 24:
      duo(K, L, [3.27, 0.31, 0.83], 44)
      break
    case 25:
      duo(K, L, record.departure ? [2.67, 0.51, 0.85] : [2.24, 0.42, 0.71], 39)
      break
    case 26:
      single(B, -0.47, 2.37, 42)
      break
    case 27:
      duo(K, B, [0.37, 0.39, 3.92], 40)
      break
    case 28:
      single(L, 0.64, 1.73)
      break
    case 29:
      duo(K, L, [2.84, 0.32, 0.16], 44)
      break
    case 30:
      if (t < 91.5) shot(v(-5, 4.21, 0.4), [2.62, -0.51, -0.42], 35)
      else shot(v(-2.93, 1.15, crowd.position.z + 0.46), [0.52, 0.1, 2.62], 39)
      break
    case 31:
      shot(v(0, 1, -1.2), [-2.15, 1.23, -3.39], 39)
      break
    case 32:
      shot(pos(R.b).add(v(0.38, 0, 0)), [-0.24, 1.12, 2.32], 42)
      break
    case 33:
      single(K, 0.44, 1.18, 32)
      break
    case 34:
      shot(
        pos(crowd.children[0].getObjectByName('manga-face')).add(v(0.21, -0.06, 0)),
        [0.02, 0.08, 1.83],
        35,
      )
      break
    case 35:
      shot(pos(L.h).add(v(0.1, -0.04, 0)), [1.1, 0.24, 1.15], 33)
      break
    case 36:
      L.o.visible = false
      shot(pos(K.h).add(v(-0.04, -0.04, 0)), [-0.36, -0.21, -1.13], 41)
      break
    case 37:
      single(P, 0.41, 1.76)
      break
    case 38:
      duo(P, K, [-3.39, 0.37, 0.45], 43)
      break
    case 39:
      duo(P, K, [-2.43, 0.38, -0.31], 42)
      break
    case 40:
      duo(P, K, [1.82, 0.47, -0.74], 35)
      break
    case 41:
      single(P, 0.65, 1.38)
      break
    case 42:
      if (t < 131) shot(pos(joint(K, 'hand-right')).add(v(0, -0.045, 0)), [-0.59, 0.18, -0.21], 30)
      else duo(K, P, [0.51, 0.59, 2.32], 39)
      break
    case 43:
      duo(K, P, [0.1, 0.65, 3.8], 43)
      break
    default:
      shot(v(0, 0.68, -0.29), [0.04, 3.97, 5.06], 42)
  }
}
