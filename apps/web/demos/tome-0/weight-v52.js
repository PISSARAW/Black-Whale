import { beats, travel } from './duel-v51.js'

// The pelvis initiates the change of side. The rib cage follows, the eyes stay on target.
export function weight(...[id, t, s, p]) {
  const active =
    id === 'K'
      ? s(0, 2) * (1 - s(63, 66))
      : id === 'B'
        ? 1 - s(12.38, 13.13)
        : id === 'R'
          ? s(7, 15) * (1 - s(32.16, 33.18))
          : id === 'L'
            ? s(31, 35) * (1 - s(62.45, 63.4))
            : 0
  const lead = id === 'R' ? -1 : 1
  let hips = 0,
    spine = 0,
    dip = 0,
    bank = 0,
    look = 0,
    retreat = 0,
    back = 0
  const draw = [0, 0],
    cover = [0, 0]
  for (const [at, who, side, , kind] of beats) {
    if (Math.abs(t - at) > 1.65) continue
    const hard = kind === 'break' || kind === 'drive'
    if (id === who) {
      const wind = p(at - 1.11, at - 0.48, at - 0.15),
        drive = p(at - 0.47, at - 0.06, at + 0.55)
      const follow = p(at - 0.32, at + 0.13, at + (hard ? 1.06 : 0.83))
      hips += side * (0.21 * wind - 0.32 * drive)
      spine += side * (0.22 * wind - 0.25 * follow + 0.12 * drive)
      bank += side * (0.09 * wind - 0.14 * follow)
      dip += 0.18 * wind + 0.12 * p(at + 0.14, at + 0.45, at + 0.92)
      draw[side > 0 ? 1 : 0] += wind
      cover[side > 0 ? 0 : 1] += drive - 0.72 * follow
      back += 0.13 * follow - 0.045 * wind
    } else if (id === (who === 'K' ? (at < 15 ? 'B' : at < 35 ? 'R' : 'L') : 'K')) {
      const miss = kind === 'slip' || kind === 'duck',
        block = kind === 'block'
      const load = miss ? p(at - 0.79, at - 0.12, at + 0.66) : p(at - 0.04, at + 0.26, at + 1)
      const spill = p(at + 0.09, at + 0.51, at + 1.31)
      hips += side * (0.18 * load - 0.09 * spill)
      spine += side * (0.27 * load - 0.18 * spill)
      look += side * 0.13 * p(at - 0.04, at + 0.16, at + 0.52)
      bank += side * (0.13 * load - 0.12 * spill)
      dip += (miss ? 0.24 : 0.12) * load + 0.14 * spill
      back += (miss ? 0.23 : block ? 0.09 : -0.19) * load + 0.19 * spill
      retreat += 0.074 * spill
      cover[side > 0 ? 0 : 1] += 0.8 * load
    }
  }
  const shift = Math.sin(3.9 * t + lead) * (id === 'B' ? 0.075 : 0.04)
  return {
    active,
    lead,
    hips: active * (hips + lead * 0.16 + shift),
    spine: active * (spine - lead * 0.22 - shift),
    bank: bank * active,
    look: look * active,
    back: back * active,
    dip: active * (dip + 0.15 + shift),
    retreat: retreat * active,
    draw,
    cover,
  }
}

// Alternate support and swing. Each foot stays at one world point during support.
// Two-link leg solve in hip-parent coordinates, with the ankle level at touchdown.
export function plant({ a, T, v, t, w, keys, sole, pos, joint, shift, smooth, bend, lift, fall }) {
  const blend =
    w.active *
    (1 - smooth(fall, 0, 0.32)) *
    (1 - smooth(lift, 0.01, 0.17)) *
    (1 - smooth(bend, 0.71, 1))
  if (blend < 0.001) return
  const q = new T.Quaternion(),
    up = v(0, 1, 0),
    states = []
  for (const sign of [-1, 1]) {
    const side = sign < 0 ? 'left' : 'right',
      hip = joint(a, 'hip-' + side),
      knee = joint(a, 'knee-' + side),
      ankle = joint(a, 'foot-' + side)
    const cycle = w.cycle ?? 0.91,
      phase = t / cycle + (sign > 0 ? 0.5 : 0),
      f = phase - Math.floor(phase),
      u = w.planted ? smooth(f, 0.585, 0.945) : smooth(f, 0.53, 1)
    function mark(time) {
      if (w.mark) return w.mark(time, sign)
      const [x, z, r] = travel(keys, time),
        lat = sign * (w.walk ? 0.155 : 0.187),
        front = -sign * w.lead * (w.walk ? 0.077 : 0.145)
      return v(
        x + lat * Math.cos(r) + front * Math.sin(r),
        0,
        z - lat * Math.sin(r) + front * Math.cos(r),
      )
    }
    const time = t - f * cycle + cycle * 0.265,
      from = mark(time),
      to = mark(time + cycle)
    const dist = from.distanceTo(to)
    const height =
      w.walk || w.mark
        ? Math.min(w.mark ? 0.078 : 0.135, dist * 0.62) *
          Math.sin(Math.PI * Math.max(0, (f - 0.53) / 0.47))
        : Math.min(0.14, dist * 0.24) * Math.sin(Math.PI * u)
    const goal = from.lerp(to, u),
      base = pos(hip),
      delta = goal.clone().sub(base)
    delta.y = 0
    delta.clampLength(0, w.planted ? 0.49 : 0.39)
    const l = base.distanceTo(pos(knee)),
      r = pos(knee).distanceTo(pos(ankle))
    const footPose = ankle.quaternion.clone()
    if (w.walk || w.mark)
      ankle.quaternion.copy(knee.getWorldQuaternion(q).invert()).multiply(a.o.quaternion)
    const floor = pos(ankle).y - sole([ankle])
    ankle.quaternion.copy(footPose)
    const reach = Math.sqrt(Math.max(0.01, (l + r - 0.006) ** 2 - delta.lengthSq()))
    states.push({ hip, knee, ankle, delta, height, l, r, base, floor, reach, sign })
  }
  const drop = Math.max(0, ...states.map((k) => k.base.y - k.reach - k.floor - 0.014 - k.height))
  shift(a, v(0, -Math.min(0.2, drop) * blend, 0))
  for (const { hip, knee, ankle, delta, height, l, r, floor, sign } of states) {
    const base = pos(hip),
      dir = delta.clone()
    dir.y = floor + 0.014 + height - base.y
    const d = Math.min(l + r - 0.001, Math.max(Math.abs(l - r) + 0.001, dir.length()))
    dir.normalize()
    const along = (l * l - r * r + d * d) / (2 * d)
    const pole = v(sign * 0.18, 0, 1).applyQuaternion(a.o.getWorldQuaternion(q))
    pole.addScaledVector(dir, -pole.dot(dir)).normalize()
    const jointDir = dir
      .clone()
      .multiplyScalar(along)
      .addScaledVector(pole, Math.sqrt(Math.max(0, l * l - along * along)))
    const old = [hip, knee, ankle].map((b) => b.quaternion.clone())
    function aim(b, child, vec) {
      const local = vec.clone().normalize().applyQuaternion(b.parent.getWorldQuaternion(q).invert())
      b.quaternion.setFromUnitVectors(child.position.clone().normalize(), local)
    }
    aim(hip, knee, jointDir)
    aim(knee, ankle, dir.multiplyScalar(d).sub(jointDir))
    const heading = a.o.getWorldDirection(v())
    ankle.quaternion
      .copy(knee.getWorldQuaternion(q).invert())
      .multiply(new T.Quaternion().setFromAxisAngle(up, Math.atan2(heading.x, heading.z)))
    ;[hip, knee, ankle].forEach((b, i) => b.quaternion.slerp(old[i], 1 - blend))
  }
  const low = sole(a.feet)
  shift(a, v(0, 0.012 - low, 0))
}
