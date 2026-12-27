// Story-clock movements. Keep support and striking legs independent.
export function phrase(...[a, { K, B, R, L }, w, p]) {
  if (a === K) {
    const cut = p(10.55, 11.67, 12.58),
      low = p(11.62, 12.4, 13.43),
      high = p(31.48, 32.2, 33.23)
    const evade = p(14.86, 15.67, 16.9),
      slip = p(27.74, 28.59, 29.52),
      land = p(42.85, 43.72, 45.68)
    const weave = p(48.35, 49.25, 50.43) - p(50.7, 51.48, 52.46) + p(59.94, 60.64, 61.47)
    w.dip += 0.39 * cut + 0.46 * evade + 0.44 * slip + 0.28 * land + 0.36 * Math.abs(weave)
    w.spine += 0.39 * cut - 0.42 * low + 0.48 * high - 0.4 * evade + 0.32 * weave - 0.43 * land
    w.bank += 0.24 * low - 0.33 * high + 0.25 * slip - 0.49 * land + 0.24 * weave
    w.back +=
      0.22 * evade + 0.57 * land + 0.21 * slip - 0.37 * low - 0.52 * high + 0.18 * Math.abs(weave)
    w.look -= 0.52 * p(12.8, 14.55, 15.75)
  } else if (a === B) {
    w.spine += 0.48 * p(10.8, 11.92, 12.88)
    w.bank -= 0.31 * p(11.4, 12.43, 13.05)
  } else if (a === R) {
    w.spine += 0.48 * p(14, 15.18, 15.7) - 0.56 * p(15.27, 15.89, 16.84)
    w.back += 0.37 * p(14.7, 15.73, 16.81) + 0.21 * p(23.4, 25.39, 26.2)
  } else if (a === L) {
    w.dip += 0.32 * p(39.2, 40.86, 42.1) + 0.26 * p(47.8, 48.55, 49.47)
    w.spine += 0.39 * p(47.6, 48.4, 49) - 0.52 * p(48.48, 49.3, 50.2)
    w.bank += 0.22 * p(53.99, 54.46, 55.78) - 0.29 * p(58.95, 59.42, 60.6)
  }
}
export function exchange({ K, B, R, L, T, t: _t, v, p, s, pos, joint, reach, shift, sole }) {
  const at = (a, k) => pos(joint(a, k))
  function kick(...[side, other, clock, low]) {
    const active = p(clock - 0.93, clock - 0.13, clock + 1.12)
    if (!active) return
    const hip = joint(K, 'hip-' + side),
      knee = joint(K, 'knee-' + side),
      foot = joint(K, 'foot-' + side)
    const support = joint(K, 'foot-' + (low ? 'left' : 'right'))
    const l = pos(hip).distanceTo(pos(knee)),
      r = pos(knee).distanceTo(pos(foot))
    const base = pos(hip),
      goal = low ? at(other, 'knee-left') : pos(other.b)
    const face = pos(other.b).sub(base)
    face.y = 0
    face.normalize()
    const across = v(face.z, 0, -face.x)
    const extend = s(clock - 0.38, clock) * (1 - s(clock + 0.05, clock + 0.49))
    const dir = face
      .clone()
      .multiplyScalar(0.22)
      .addScaledVector(across, low ? 0.16 : -0.12)
    dir.y = low ? -0.23 : 0.04
    goal.addScaledVector(face, low ? -0.135 : -0.145)
    goal.addScaledVector(across, (s(clock - 0.46, clock + 0.46) - 0.5) * (low ? -0.62 : 0.19))
    dir.lerp(goal.sub(base), extend)
    const d = Math.min(l + r - 0.002, Math.max(Math.abs(l - r) + 0.002, dir.length()))
    dir.normalize()
    const pole = face
      .clone()
      .add(v(0, 1.8, 0))
      .addScaledVector(across, low ? 0.42 : -0.45)
    pole.addScaledVector(dir, -pole.dot(dir)).normalize()
    const x = (l * l - r * r + d * d) / (2 * d)
    const thigh = dir
      .clone()
      .multiplyScalar(x)
      .addScaledVector(pole, Math.sqrt(Math.max(0, l * l - x * x)))
    const old = [hip, knee, foot].map((b) => b.quaternion.clone()),
      q = new T.Quaternion()
    function aim(b, c, u) {
      b.quaternion.setFromUnitVectors(
        c.position.clone().normalize(),
        u.normalize().applyQuaternion(b.parent.getWorldQuaternion(q).invert()),
      )
    }
    aim(hip, knee, thigh.clone())
    aim(knee, foot, dir.multiplyScalar(d).sub(thigh))
    foot.quaternion
      .copy(knee.getWorldQuaternion(q).invert())
      .multiply(
        new T.Quaternion().setFromEuler(new T.Euler(-0.33, Math.atan2(face.x, face.z), 0, 'YXZ')),
      )
    ;[hip, knee, foot].forEach((b, i) => b.quaternion.slerp(old[i], 1 - active))
    shift(K, v(0, (0.012 - sole([support])) * active, 0))
    shift(K, v(0, Math.max(0, 0.006 - sole(K.feet)), 0))
    reach(
      K,
      side,
      pos(K.b)
        .addScaledVector(face, -0.39)
        .addScaledVector(across, low ? 0.38 : -0.38),
      active,
    )
  }
  kick('right', B, 12.4, true)
  kick('left', R, 32.2, false)
  reach(K, 'left', at(B, 'hand-right'), p(11.21, 11.66, 12.51))
  reach(R, 'right', pos(K.h).add(v(0, 0.28, 0.48 - 0.91 * s(15.23, 16.11))), p(15.02, 15.68, 16.45))
  reach(R, 'left', at(K, 'shoulder-right'), p(24.67, 25.34, 25.92))
  for (const side of ['left', 'right']) {
    reach(L, side, at(K, 'elbow-' + side), p(40.44, 40.96, 41.78))
    reach(K, side, at(L, 'elbow-' + side), p(40.61, 41.34, 42.19))
  }
  const palm = pos(K.b).add(v(0.32, 0, -0.24))
  palm.y = 0.075
  reach(K, 'right', palm, p(42.97, 43.66, 45.62))
  reach(K, 'left', at(L, 'elbow-left'), p(48.73, 49.3, 50.08))
  const spring = p(62.1, 62.52, 62.94)
  joint(K, 'hip-left').rotation.x -= 0.87 * spring
  joint(K, 'knee-left').rotation.x += 1.03 * spring
  joint(K, 'knee-right').rotation.x += 0.68 * spring
}
