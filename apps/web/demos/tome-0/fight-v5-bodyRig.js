export function bodyRig({
  t,
  fast,
  travel,
  smooth,
  K,
  B,
  R,
  L,
  record,
  blocking,
  cast,
  P,
  p,
  momentum,
  sin,
  weight,
  s,
  aftermath,
  phrase,
  pi,
  v,
  save,
  limb,
  joint,
  pin,
  shift,
  sole,
  pos,
  plant,
  T,
}) {
  function path(keys, time = t) {
    if (fast) return travel(keys, time)
    let j = 1
    while (j < keys.length - 1 && time > keys[j][0]) j++
    const [a, ...x] = keys[j - 1],
      [b, ...y] = keys[j],
      q = smooth(time, a, b)
    return x.map((n, i) => n + (y[i] - n) * q)
  }
  // x, z, heading. Body reactions layer on top of planted contact positions.
  function body(...[a, keys, lean = 0, bend = 0, guard = 0, fall = 0, roll = 0, lift = 0]) {
    if (fast) {
      const insert = (...marks) => {
        keys.push(...marks)
        keys.sort((a, b) => a[0] - b[0])
      }
      if (a === K)
        insert(
          [4.7, -0.19, 1.52, 4.52],
          [7.93, -0.16, 1.39, 4.87],
          [11.63, 0.24, 0.63, 4.66],
          [25.36, -1.89, 2.29, 1.75],
          [28.58, -1.93, 2.02, 1.42],
          [30.47, -0.88, 1.66, 1.65],
          [31.37, -0.69, 1.22, 1.13],
          [40.44, -0.06, 0.87, 2.95],
          [51.46, -1.21, 0.04, 1.91],
          [56.76, -0.25, -0.11, 2.59],
          [60.63, -0.11, -0.39, 2.92],
          [61.57, -0.03, -0.57, 2.73],
        )
      if (a === B)
        insert([4.68, -0.75, 1.43, 1.46], [7.93, -0.72, 1.51, 1.71], [11.63, -0.4, 0.62, 1.58])
      if (a === R)
        insert(
          [21, -0.04, 0.24, -0.87],
          [25.36, -1.26, 2.14, -1.38],
          [28.58, -1.25, 2.11, -1.62],
          [30.47, -0.31, 1.73, -1.61],
          [31.37, -0.12, 1.51, -1.91],
        )
      if (a === L)
        insert(
          [51.46, -0.57, -0.31, -0.86],
          [56.76, 0.18, -0.71, -0.68],
          [60.63, 0.12, -0.91, -0.43],
        )
      if (record.choreo) {
        if (a === R)
          insert([12.7, 2.1, 0.14, -1.23], [15.66, 0.84, 0.64, -1.84], [16.36, 1.14, 1.14, -2.14])
        if (a === K) {
          keys.find((k) => k[0] === 12.4)[1] = 0.36
          keys.find((k) => k[0] === 32.2)[1] = -0.66
        }
        if (a === K)
          insert(
            [15.65, 0.13, 0.42, 2.11],
            [28.01, -2.34, 2.14, 1.44],
            [48.52, -0.65, 1.48, 2.68],
            [49.62, -0.91, 0.54, 1.85],
          )
      }
      if (a === R)
        keys.splice(
          keys.findIndex((k) => k[0] === 21),
          1,
        )
    }
    if (record.staging) {
      blocking(a, { ...cast, P }, keys)
      if (a === R) {
        keys.splice(
          keys.findIndex((k) => k[0] === 69),
          4,
          [86.8, 1.97, 0.23, -1.5],
          [88.65, 2.1, -0.06, -1.48],
          [91, 2.1, -0.06, -1.48],
          [92.4, 2.22, -0.44, -1.48],
          [95.2, 2.22, -0.44, -1.48],
          [98.1, 2.26, -0.98, -1.49],
          [101, 2.26, -0.98, -1.49],
          [103, 2.28, -1.22, -1.49],
          [141, 2.28, -1.22, -1.49],
        )
      }
      if (a === B) {
        bend += 0.48 * p(74.29, 76.52, 77.86)
        roll -= 0.39 * p(73.55, 75.03, 76.82)
      }
    }
    const exit = record.departure && (a === P || a === K) && t >= 125
    if (exit) {
      // A pause, a look down the road, two pivot steps, then forward travel.
      const route =
        a === P
          ? [
              [129, 0.27, -0.49, 4.14],
              [131.7, 0.27, -0.49, 4.14],
              [132.65, 0.32, -0.44, 5.08],
              [133.6, 0.41, -0.36, 6.27],
              [134.3, 0.41, -0.36, 6.32],
              [139.7, 0.52, 2.38, 6.32],
              [141, 0.52, 2.38, 6.32],
            ]
          : [
              [129, -0.27, -0.93, 2.09],
              [133, -0.27, -0.93, 2.09],
              [134, -0.24, -0.84, 1.08],
              [135, -0.25, -0.73, 0.02],
              [135.45, -0.25, -0.73, 0.02],
              [140.55, -0.26, 1.98, 0],
              [141, -0.26, 1.98, 0],
            ]
      keys.splice(
        keys.findIndex((k) => k[0] >= 129),
        keys.length,
        ...route,
      )
    }
    let [x, z, y] = path(keys)
    const prev = path(keys, t - 0.05),
      next = path(keys, t + 0.05)
    const m = fast ? momentum(a, cast, t, p) : null
    if (m) {
      x += m.forward * sin(y) + m.side * Math.cos(y)
      z += m.forward * Math.cos(y) - m.side * sin(y)
      lean += m.lean
      roll += m.tilt
      bend = Math.min(0.94, bend + m.flex)
      guard = Math.min(1.02, guard + m.guard)
    }
    const w = record.weight
      ? weight(a === K ? 'K' : a === B ? 'B' : a === R ? 'R' : a === L ? 'L' : 'P', t, s, p)
      : null
    if (record.staging && a === P) {
      w.active = 0.93 * s(0, 1.3) * (1 - s(63.75, 66))
      w.dip += 0.31 * p(42.4, 44.82, 46.63) + 0.25 * p(62.5, 63.4, 64.7)
      w.back += 0.22 * p(42.6, 44.8, 46.7) - 0.16 * p(62.54, 63.41, 64.58)
    }
    if (record.staging) aftermath(a, { ...cast, P }, w, t, s, p)
    if (w) {
      if (record.choreo) {
        phrase(a, cast, w, p)
        if (a === K) roll -= 0.32 * p(42.85, 43.72, 45.68)
      }
      y += w.hips
      lean += w.back
      bend = Math.min(0.94, bend + w.dip)
      x -= w.retreat * sin(y)
      z -= w.retreat * Math.cos(y)
    }
    // Stagger the legs, shoulders and head on the two different landings.
    const floorBeat = a === B ? 12.4 : 32.2
    const tumble =
      record.weight && (a === B || a === R) ? p(floorBeat, floorBeat + 0.67, floorBeat + 2.35) : 0
    if (tumble) {
      roll += (a === B ? -0.23 : 0.28) * tumble
      lean += 0.25 * tumble
      bend += 0.23 * p(floorBeat, floorBeat + 0.38, floorBeat + 0.97)
    }
    if (record.limbs) {
      if (a === R) w.active = Math.max(w.active, 1 - s(11, 14))
      if (a === L) w.active = Math.max(w.active, 1 - s(33, 36))
      if (a === K || a === P) w.active = 1
      w.cycle = a === P ? 0.81 : a === K ? 0.91 : 0.79
      w.walk = true
    }
    const gettingUp = record.departure && a === B && t >= 71 && t < 77
    if (gettingUp) {
      // Roll onto the elbow, sit, pull both heels in, then push over the feet.
      const sit = s(72.5, 74.9),
        push = s(75.16, 76.94)
      x = -2 + 0.4 * push
      z = 0.11 - 0.1 * push
      y = 1.25 + 0.55 * s(74.5, 77)
      fall = 1 - sit
      roll = -0.2 * p(71.8, 73.6, 75.2)
      lean = 0.89 * p(74.15, 75.58, 77)
      bend = 0
      guard = 0.06 * s(76, 77)
      w.active = s(76.62, 77)
    }
    const speed = Math.min(1, Math.hypot(next[0] - prev[0], next[1] - prev[1]) * 5)
    let distance = 0
    for (let i = 1; i < keys.length; i++) {
      const [f, m, n] = keys[i - 1],
        [e, g, h] = keys[i]
      distance += Math.hypot(m - g, n - h) * s(f, e)
    }
    if (fast)
      distance = keys
        .slice(1)
        .reduce(
          (d, k, i) =>
            d +
            Math.hypot(k[1] - keys[i][1], k[2] - keys[i][2]) *
              Math.max(0, Math.min(1, (t - keys[i][0]) / (k[0] - keys[i][0]))),
          0,
        )
    if (record.limbs && t > 65) w.cycle = a === P ? 0.51 : a === B ? 0.57 : 0.72
    if (exit) {
      const lead = a === P,
        start = lead ? 134.3 : 135.45,
        stop = lead ? 139.7 : 140.55
      const walk = s(start - 0.4, start + 0.55) * (1 - s(stop - 0.6, stop + 0.1))
      const phase = (2 * pi * (t - start)) / (lead ? 1.12 : 1.04)
      w.cycle = lead ? 1.12 : 1.04
      w.mark = (time, sign) => {
        const [cx, cz, angle] = travel(keys, time)
        return v(cx + sign * 0.109 * Math.cos(angle), 0, cz - sign * 0.109 * sin(angle))
      }
      const sway = 0.026 * walk * sin(phase)
      x += sway * Math.cos(y)
      z -= sway * sin(y)
      w.spine += 0.073 * walk * Math.cos(phase)
      w.bank += 0.033 * walk * sin(phase)
    }
    const cycle = record.limbs ? (2 * pi * t) / w.cycle : distance * 5.4,
      q = sin(t * 3 + x) * 0.018
    save(a.o)
    save(a.b)
    save(a.h)
    a.o.rotation.set(-1.43 * fall, y, roll, 'YXZ')
    a.b.rotation.set(lean + q, m?.turn || 0, 0)
    a.h.rotation.set(-0.42 * lean + 0.035 * sin(2 * t + x), 0.066 * sin(1.7 * t + x), 0)
    if (m) a.h.rotation.y -= 0.68 * m.turn
    for (const side of ['left', 'right']) {
      const sign = side === 'left' ? -1 : 1,
        step = sign * speed * Math.cos(cycle)
      const fwd = fast ? Math.cos(y) * (next[1] - prev[1]) + sin(y) * (next[0] - prev[0]) : 1
      const cross = fast ? Math.cos(y) * (next[0] - prev[0]) - sin(y) * (next[1] - prev[1]) : 0
      const scale = Math.max(0.035, Math.hypot(fwd, cross))
      limb(
        a,
        'hip-' + side,
        (step * 0.59 * fwd) / scale - 1.13 * bend - 0.14 * speed - 0.28 * fall,
        sign * (0.09 + 0.13 * bend) + (step * 0.29 * cross) / scale,
      )
      limb(
        a,
        'knee-' + side,
        0.07 + 1.94 * bend + 0.68 * speed * Math.max(0, sign * sin(cycle)) + 0.33 * fall,
      )
      limb(a, 'foot-' + side, -0.72 * bend - 0.34 * step)
      limb(
        a,
        'shoulder-' + side,
        -0.14 -
          (record.limbs
            ? 0.42 * (1 - 0.66 * guard) * Math.sign(fwd) * Math.min(1, Math.abs(fwd) / 0.025)
            : 0.51) *
            step -
          0.61 * guard +
          q +
          (m?.pull[sign > 0 ? 1 : 0] || 0) * 0.64,
        sign * (0.16 + 0.23 * guard + 0.42 * fall),
      )
      limb(a, 'elbow-' + side, -0.22 - 1.24 * guard - 0.39 * speed)
    }
    if (record.continuity && a === P) {
      const free = (1 - s(22.5, 24.5) + s(28, 30)) * (1 - s(110, 115) + s(123, 128))
      for (const [sign, side] of [
        [-1, 'left'],
        [1, 'right'],
      ]) {
        joint(P, 'elbow-' + side).rotation.x += free * (0.18 - 0.08 * speed)
        joint(P, 'shoulder-' + side).rotation.x += free * (0.07 - 0.065 * sign * sin(t * 2.7))
      }
    }
    if (exit) {
      const blend = s(128, 130),
        lead = a === P,
        start = lead ? 134.3 : 135.45
      const pace = s(start - 0.38, start + 0.7) * (1 - s(lead ? 139 : 140, lead ? 139.9 : 140.8))
      const swing = pace * sin((2 * pi * (t - start)) / w.cycle - 0.13)
      for (const [sign, side] of [
        [-1, 'left'],
        [1, 'right'],
      ]) {
        const sh = joint(a, 'shoulder-' + side),
          el = joint(a, 'elbow-' + side)
        sh.rotation.x += (0.13 - sign * 0.3 * swing - sh.rotation.x) * blend
        sh.rotation.z += (sign * 0.14 - sh.rotation.z) * blend
        el.rotation.x += (-0.025 - 0.14 * pace - el.rotation.x) * blend
      }
    }
    if (tumble) {
      const catching = a === B ? 'left' : 'right',
        other = a === B ? 'right' : 'left'
      joint(a, 'knee-' + catching).rotation.x += 0.66 * tumble
      joint(a, 'hip-' + catching).rotation.x -= 0.37 * tumble
      joint(a, 'shoulder-' + other).rotation.x -= 0.88 * tumble
      joint(a, 'elbow-' + other).rotation.x -= 0.46 * tumble
      joint(a, 'shoulder-' + catching).rotation.z += (a === B ? -0.51 : 0.51) * tumble
      a.h.rotation.x += 0.33 * p(floorBeat + 0.36, floorBeat + 1, floorBeat + 2.35)
    }
    if (w && w.active > 0) {
      const pivot = v(0, a === K ? 0.211 : 0.155, 0)
      a.b.rotation.set(lean + q, m.turn + w.spine, w.bank, 'YXZ')
      const offset = pivot.clone().applyQuaternion(a.b.quaternion).sub(pivot)
      a.b.position.add(offset)
      a.h.rotation.x -= 0.33 * lean
      a.h.rotation.y += w.look - 0.76 * (w.hips + w.spine)
      a.h.rotation.z -= 0.64 * w.bank
      for (const [i, side] of ['left', 'right'].entries()) {
        const sign = i ? 1 : -1,
          sh = joint(a, 'shoulder-' + side),
          el = joint(a, 'elbow-' + side)
        sh.rotation.x += w.active * (sign * w.lead * 0.21 - 0.28 * w.cover[i] + 0.37 * w.draw[i])
        sh.rotation.z += sign * w.active * (0.22 * w.draw[i] + 0.12 * w.cover[i])
        el.rotation.x -=
          w.active * (0.32 + 0.25 * w.cover[i] + 0.19 * w.draw[i] + sign * 0.13 * w.lead)
      }
      for (const b of [a.h, joint(a, 'shoulder-left'), joint(a, 'shoulder-right')]) {
        if (b.parent === a.b.parent) {
          save(b)
          b.position.add(offset)
        }
      }
    }
    for (const socket of [a.h, joint(a, 'shoulder-left'), joint(a, 'shoulder-right')]) {
      if (socket.parent !== a.b.parent) continue
      save(socket)
      socket.position.sub(a.b.position).applyQuaternion(a.b.quaternion).add(a.b.position)
      socket.quaternion.premultiply(a.b.quaternion)
    }
    if (gettingUp) {
      const blend = s(71.5, 72.5) * (1 - s(76.56, 77))
      a.h.rotation.x += 0.38 * p(71.6, 73.4, 75.4)
      for (const [sign, side] of [
        [-1, 'left'],
        [1, 'right'],
      ]) {
        const tuck = s(72.55 + sign * 0.28, 75.1 + sign * 0.18)
        const rise = s(75.16, 77)
        const thigh = (-1.71 - 0.54 * tuck - 0.48 * s(72.82, 74.18)) * (1 - rise) - 0.08 * rise
        const calf = (0.4 + 1.91 * tuck) * (1 - rise) + 0.14 * rise
        const set = (name, angle) => {
          const r = joint(a, name + '-' + side).rotation
          r.x += (angle - r.x) * blend
        }
        set('hip', thigh + 1.43 * fall)
        set('knee', calf)
        set('foot', -(thigh + calf) * tuck)
        set('shoulder', -0.19 - 0.58 * p(74.25, 75.48, 76.9))
        set('elbow', -0.29 - 0.54 * p(72.5, 74, 75.53))
      }
    }
    pin(a, x, z)
    shift(a, v(0, (0.014 - sole(a.feet)) * (1 - fall) + (0.26 - pos(a.b).y) * fall + lift, 0))
    if (record.staging && !record.limbs && t > 65) w.cycle = a === P ? 0.51 : a === B ? 0.57 : 0.72
    if (w) plant({ a, T, v, t, w, keys, sole, pos, joint, shift, smooth, bend, lift, fall })
    const low = sole(a.feet)
    if (low < 0) shift(a, v(0, 0.01 - low, 0))
  }
  return { body }
}
