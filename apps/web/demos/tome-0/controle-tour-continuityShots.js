export function continuityShots({
  is,
  world,
  id,
  record,
  list,
  K,
  P,
  pos,
  turn,
  save,
  u,
  pin,
  role,
  smooth,
  limb,
  aim,
  v,
  T,
  t,
  L,
  sole,
  ground,
  touch,
  clasp,
  shift,
  current,
  cam,
  D,
  undo,
}) {
  if (is('P18.02 P18.03 P18.04 P18.06 P18.07')) {
    const paper = world.getObjectByName('Copie corrigée')
    if (paper) paper.visible = false
  }

  if (id === 'P23.06') {
    if (record.v34)
      for (const a of list) {
        if (a === K || a === P) continue
        const c = pos(a.b)
        turn(a, Math.atan2(-c.x, 0.7 - c.z))
        save(a.h)
        a.h.rotation.y = 0.12 * Math.sin(u * 3 + c.x)
      }
    pin(role('pere'), -2.13, 1.38)
    pin(role('mere'), -1.53, 1.87)
  }
  if (id === 'P23.01' && K) {
    for (const side of ['left', 'right']) {
      const d = Math.sin(Math.PI * smooth(u, 0.12, 0.87))
      limb(K, 'shoulder-' + side, -0.13 - 0.49 * d, (side === 'left' ? -1 : 1) * (0.13 + 0.67 * d))
      limb(K, 'elbow-' + side, -0.32 - 0.72 * d)
    }
  }
  if (id === 'P24.05-A' && K) {
    const center = pos(K.h)
    aim(center.clone().add(v(-0.53, 0.29, -1.01)), center.add(v(0, -0.08, 0)), 32, 0.62)
  }
  if (window.dubbed && id === 'P09.01' && K) {
    const sheila = role('sheila')
    if (u >= 1 / 3 && u < 2 / 3) {
      aim(v(-4.55, 1.19, -3.18), pos(K.h).add(v(0, -0.045, 0)), 36, 0.24)
    } else if (sheila) {
      aim(v(-3.92, 1.42, -2.62), pos(sheila.h).add(v(0, -0.06, 0)), 41)
    }
  }
  if (id === 'P33.02' && K) {
    const center = pos(K.h).add(v(0, -0.08, 0))
    const front = new T.Vector3(0, 0, 1).transformDirection(K.o.matrixWorld)
    aim(
      center
        .clone()
        .addScaledVector(front, 1.04 - 0.12 * t)
        .add(v(0.14, -0.13, 0.1)),
      center,
      38,
    )
    for (const side of ['left', 'right']) {
      limb(K, 'shoulder-' + side, -0.26 - 0.26 * t, side === 'left' ? -0.14 : 0.14)
      limb(K, 'elbow-' + side, -0.32)
    }
  }
  if (id === 'P35.03' && P && L) {
    aim(v(0.2, 1.31, 1.49 - 0.23 * t), v(0.01, 1.25 - 0.36 * t, -1.2), 57)
  }
  if (id === 'P37.07') {
    const witness = role('accompagnatrice')
    if (witness) aim(v(0.36, 1.58, -1.16 - 0.16 * t), pos(witness.h).add(v(0.16, -0.12, 0)), 36)
  }
  if (id === 'P33.03' && P) {
    const pivot = P.o.parent
    if (pivot.name === 'Appui au sol') {
      save(pivot)
      pivot.rotation.set(
        -1.52 * (1 - smooth(u, 0.06, 0.65)),
        record.v34 ? 3.04 + 0.42 * smooth(u, 0.62, 0.97) : 0.29,
        0,
        'YXZ',
      )
      const rise = smooth(u, 0.54, 1)
      for (const side of ['left', 'right']) {
        const bend = smooth(u, 0.04, 0.55) * (1 - rise)
        limb(P, 'hip-' + side, -1.32 * bend)
        limb(P, 'knee-' + side, 1.9 * bend)
        limb(P, 'foot-' + side, -0.58 * bend)
        limb(P, 'shoulder-' + side, -0.14 - 0.75 * bend, side === 'left' ? -0.31 : 0.31)
      }
      pivot.position.y = 0.248 + 0.32 * smooth(u, 0.05, 0.54) + 0.28 * rise
      const low = sole(P.feet)
      if (low < 0.008 || u > 0.55) ground(P, 0.009)
    }
  }
  if (id === 'P36.04' && K && P) {
    for (const [j, a] of [K, P].entries()) {
      pin(a, j ? 0.43 : -0.36, 0.62)
      turn(a, Math.PI)
      save(a.h)
      a.h.rotation.x += 0.39 * Math.sin(Math.PI * smooth(u, 0.13, 0.86))
    }
    for (const [j, a] of [role('bretelles'), L, role('fourrure')].entries())
      if (a) {
        pin(a, (j - 1) * 1.06, -1.98 - 0.93 * t)
        turn(a, Math.PI * smooth(u, 0.34, 0.78))
      }
    aim(v(0.43, 1.71, 3.43), v(0, 1.13, -0.39), 38)
  }
  if (id === 'P22.03' && P && K) {
    touch(K, 'right', pos(P.o.getObjectByName('shoulder-left')).add(v(-0.026, -0.036, 0)))
    save(P.h)
    P.h.rotation.y -= 0.53 * smooth(u, 0.32, 0.71)
  }
  if (is('P23.03 P23.05') && P && K) {
    const close = id === 'P23.05'
    turn(K, -1.46)
    turn(P, 1.45)
    pin(K, 0.071, 0.63)
    pin(P, -0.67, 0.49)
    const grip = v(-0.31, 1.02 + 0.063 * Math.sin(u * Math.PI), 0.56)
    for (const [a, side, d] of [
      [K, 'right', grip],
      [P, 'left', grip.clone().add(v(-0.038, -0.015, 0.009))],
    ]) {
      limb(a, 'shoulder-' + side, -0.12, a === K ? 0.16 : -0.16)
      limb(a, 'elbow-' + side, -0.22)
      touch(a, side, pos(a.o.getObjectByName('hand-' + side)).lerp(d, clasp(u)))
    }
    limb(K, 'shoulder-left', -0.13, -0.13)
    limb(K, 'elbow-left', -0.24)
    if (close) {
      const r = 1 - clasp(u)
      aim(
        v(-0.34, 1.34 + 0.16 * r, -0.52 - r),
        v(-0.29, 1.08 + 0.21 * r, 0.58),
        26 + 9 * r,
        0.69 + 0.63 * r,
      )
    } else aim(v(-0.23, 1.42, -1.42 + 0.21 * t), v(-0.3, 1.27, 0.56), 34, 1.18)
  }
  if (is('P23.03 P23.05 P23.06') && K && P) {
    for (const [a, side, roll] of [
      [K, 'right', 1.14],
      [P, 'left', -1.08],
    ]) {
      const wrist = a.o.getObjectByName('hand-' + side)
      save(wrist)
      wrist.rotateY(roll * clasp(u))
      for (let j = 0; j < 4; j++) {
        const joint = wrist.getObjectByName('hand-' + side + '-finger-' + j + '-middle')
        if (joint) {
          save(joint)
          joint.rotation.x -= (0.33 + 0.13 * j) * clasp(u)
        }
      }
    }
  }
  if (id === 'P34.04' && P && K) {
    limb(P, 'shoulder-right', -0.57 - 0.42 * Math.sin(Math.PI * u), 0.24)
    limb(P, 'elbow-right', -0.92)

    aim(v(0.2, 1.38, 2.81), v(0.27, 1.17, 1.05), 34)
  }
  if (id === 'P35.04' && K) {
    const at = pos(K.h)
    aim(at.clone().add(v(-0.86, 0.13, -0.98)), at.add(v(0, -0.028, 0)), 23)
  }
  if (id === 'P34.02' && K && L) {
    pin(K, 0.41, -0.19)
    pin(L, -0.37, -0.14)
    turn(K, -1.23)
    turn(L, 1.09)
    aim(v(0.32, 1.51, 2.04 - 0.25 * t), v(0.03, 1.55, -0.15), 37)
  }
  if (is('P37.03 P37.04 P37.05')) {
    const a = id === 'P37.03' ? 1.65 : id === 'P37.04' ? -0.6 : 0
    aim(
      v(0.05, 1.62, a + 2.86 - 0.19 * t),
      v(0.04, id === 'P37.05' ? 0.77 : 1.04, a),
      id === 'P37.05' ? 29 : 44,
    )
  }
  if (id === 'P41.01' && P && L) {
    aim(v(2.38 - 0.12 * t, 1.55, 0.93), v(0.17, 1.49, -0.31), 36)
  }
  if (id === 'P42.01' && L && P) {
    const ankle = pos(L.feet[0])
    ground(L, 0.009)
    const delta = ankle.sub(pos(L.feet[0]))
    delta.y = 0
    shift(L, delta)
    const planted = L.feet[1],
      diff = sole([planted])
    if (diff < 0) ground(L, 0.009)
    aim(v(1.37, 0.46, 2.83), v(0.69, 0.24, 1.74), 35)
  }
  if (id === 'P44.01' && K && P && L) {
    const rush = smooth(u, 0, 0.98),
      jump = smooth(u, 0.53, 1)
    turn(K, Math.PI - 1.6 * smooth(u, 0.3, 0.92))
    pin(K, -0.16 - 0.25 * rush, 1.53 - 2.46 * rush)
    pin(P, 0.58, 1.68)
    turn(P, -2.61)
    pin(L, 0.41, -0.99)
    turn(L, -0.94)
    for (const side of ['left', 'right']) {
      const phase = u * 11 + (side === 'left' ? Math.PI : 0)
      limb(K, 'hip-' + side, -0.44 * Math.cos(phase) - 0.74 * jump)
      limb(K, 'knee-' + side, 0.72 * Math.max(0, Math.sin(phase)) + 0.97 * jump)
    }
    shift(K, v(0, 0.92 + 0.71 * jump + 0.045 * Math.abs(Math.sin(u * 11)) - pos(K.b).y, 0))
    if (sole(K.feet) < 0.012) ground(K, 0.012)
    for (const a of [P, L, role('bretelles'), role('fourrure')]) if (a) ground(a, 0.01)
    aim(v(-2.51, 1.21, 3.54 - 1.46 * rush), v(0.04, 1.05 + 0.49 * jump, 0.52 - 1.32 * rush), 37)
  }
  if (id === 'P45.01' && K) {
    const drop = smooth(u, 0.34, 1)
    shift(K, v(0, -0.69 * drop, 0))
    current.at.y -= 0.35 * drop
    cam.position.y -= 0.35 * drop
    cam.lookAt(current.at)
  }
  if (id === 'P46.01') {
    if (L) ground(L, 0.013)
    for (const a of [role('bretelles'), role('fourrure')])
      if (a) {
        for (const side of ['left', 'right']) {
          limb(a, 'hip-' + side, -0.92 - 0.46 * t, side === 'left' ? -0.13 : 0.13)
          limb(a, 'knee-' + side, 1.68 + 0.46 * t)
          limb(a, 'foot-' + side, -0.76)
        }
        ground(a, 0.012)
      }
  }
  if (id === 'P51.02' && L && P) {
    ground(L, 0.01)
    ground(P, 0.01)
    const tel = world.getObjectByName('Téléphone')
    if (tel) {
      const at = pos(tel)
      touch(L, 'right', at.clone().add(v(-0.055 - 0.35 * smooth(u, 0.55, 0.95), 0.038, 0.02)))
      touch(P, 'right', at.clone().add(v(0.05 + 0.27 * (1 - smooth(u, 0.06, 0.43)), -0.04, 0.02)))
    }
  }
  if (is('P48.01 P35.05') && P && K) {
    const shoulder = K.o.getObjectByName('shoulder-right')
    const at = pos(shoulder)
    touch(P, 'left', at.add(v(0, -0.055, 0)))
  }
  if (id === 'P50.01') aim(v(-1.85 - 0.24 * t, 3.13, 3.59 - 0.53 * t), v(0, 0.58, -0.21), 42)
  if (id === 'P37.02') aim(v(0.24 + u * 0.36, 3.8, 2.18), v(0.22, 0.38, 0.54), 45)
  if (id === 'P33.03') aim(v(0.29, 3.44, 2.63 - t * 0.36), v(0.22, 0.48, -0.17), 56)
  if (id === 'P50.03' && K && P) {
    pin(K, -0.47, 0.76)
    pin(P, 0.37, 0.87 - 0.53 * t)
    turn(K, 2.9)
    turn(P, -2.98)
    for (const side of ['left', 'right']) limb(K, 'hip-' + side, 0)
    for (const side of ['left', 'right']) {
      limb(K, 'knee-' + side, 0.07)
      limb(K, 'foot-' + side, -0.07)
    }
    ground(K, 0.011)
    aim(v(0.68, 1.32, -1.89 + 0.34 * t), v(0.02, 1.11, 0.69), 33)
  }
  if (id === 'P53.04' && K && P) {
    pin(K, -0.38, 0.02)
    pin(P, 0.58 - 0.26 * t, 0.07)
    turn(K, 0.63)
    turn(P, -0.83)
    aim(v(1.63, 1.95, 2.64 - 0.24 * t), v(0.08, 0.99, 0.04), 37)
    touch(P, 'left', pos(K.o.getObjectByName('shoulder-right')))
  }
  if (is('P58.02 P58.03') && K) {
    pin(role('pere'), -1.03, -1.93)
    pin(role('mere'), -0.14, -2.04)
    pin(P, 0.76, -0.88)
    pin(K, -0.39, 0.21)
    turn(K, id === 'P58.03' ? 2.31 : 3.26)
    turn(P, -0.81)
    aim(v(1.71 - 0.28 * t, 1.65, 1.84), v(-0.46, 1.29, -1.41), 30)
  }
  if (id === 'P59.03-A' && K && P) {
    pin(K, -0.32, 0.19)
    pin(P, 0.33, 0.13)
    turn(K, 1.04)
    turn(P, -1.04)
    aim(v(-0.17, 1.25, 1.93), v(0, 1.14, 0.17), 33)
  }
  if (is('P58.02 P58.03') && K && P) {
    const focus = id === 'P58.02' ? K : P
    save(focus.h)
    focus.h.rotation.y += 0.32 * smooth(u, 0.17, 0.48) - 0.25 * smooth(u, 0.68, 0.94)
    const lift = Math.sin(Math.PI * smooth(u, 0.16, 0.9))
    limb(focus, 'shoulder-right', -0.19 - 0.72 * lift, 0.1 + 0.17 * lift)
    limb(focus, 'elbow-right', -0.19 - 0.6 * lift)
    if (id === 'P58.03') aim(v(0.21, 1.41, 1.89), v(0.22, 1.19, -0.38), 32)
  }
  if (
    is(
      'P55.06 P55.07 P59.05 P59.06 P59.07 P60.01 P60.02 P53.03 P51.07 P49.03 P35.04 P06.03 P06.07 P14.02',
    )
  ) {
    const focus = is('P55.06 P55.07 P59.06 P59.07 P60.01 P06.03 P06.07') ? P : K || D
    if (focus) {
      const { h } = focus
      save(h)
      const pause = smooth(u, 0.16, 0.41) - smooth(u, 0.61, 0.91)
      h.rotation.x += pause * (is('P53.03 P59.05 P60.02 P06.07') ? 0.105 : -0.053)
      h.rotation.z += 0.046 * pause
      for (const side of ['left', 'right']) {
        const eye = h.getObjectByName('face-eye-' + side)
        if (eye && !is('P49.03 P51.07 P35.04')) {
          const old = eye.scale.y
          undo.push(() => (eye.scale.y = old))
          eye.scale.y *= 1 - 0.94 * Math.exp(-(((u - 0.58) / 0.016) ** 2))
        }
      }
    }
  }
  if (is('P58.02 P58.03') && K && P) {
    save(K.h)
    save(P.h)
    K.h.rotation.y = id === 'P58.03' ? -0.05 : 0.12
    P.h.rotation.y = 0.05
    save(K.o)
    K.o.rotation.set(0, id === 'P58.03' ? 2.36 : 3.18, 0)
    K.h.rotation.set(-0.085, id === 'P58.03' ? -0.05 : 0.12, 0)
    turn(P, -0.79)
    if (id === 'P58.02') {
      aim(v(0.32, 1.62, 2.38), v(-0.26, 1.37, -1.05), 31)
      limb(P, 'shoulder-right', -0.08, 0.12)
    }
  }
  if (id === 'P58.01') aim(v(3.3, 3.4, 6.45 - 2.1 * t), v(0, 1, -1), 48)
  if (id === 'P42.03' && K && P) {
    save(P.o)
    P.o.rotation.set(1.44 - 0.98 * smooth(u, 0.08, 0.91), -2.62, 0, 'YXZ')
    pin(P, 0.6, 0.91 + 0.24 * t)
    shift(P, v(0, 0.248 + 0.31 * t - pos(P.b).y, 0))
    for (const s of ['left', 'right']) {
      limb(P, 'hip-' + s, -0.26 * t)
      limb(P, 'knee-' + s, 1.48 * t)
      touch(P, s, v(s === 'left' ? 0.84 : 0.37, 0.095, 0.47 + 0.41 * t))
    }
    if (sole(P.feet) < 0.008) ground(P, 0.008)
    pin(K, -0.58 + 0.59 * smooth(u, 0, 0.67), 1.04)
    turn(K, 1.71)
    touch(K, 'left', pos(P.o.getObjectByName('shoulder-right')))
    aim(v(1.92, 1.17, 3.42 - 0.41 * t), v(0.2, 0.52 + 0.15 * t, 1.01), 37)
  }
  if (id === 'P42.06' && K && P && L) {
    pin(L, 0, -1.62)
    turn(L, 0.03)
    pin(K, -0.16, 1.12 + 0.41 * smooth(u, 0.03, 0.35))
    pin(P, 0.58, 1.09 + 0.59 * smooth(u, 0.03, 0.35))
    turn(K, 0.01 + 3.12 * smooth(u, 0.72, 0.99))
    turn(P, 0.18 - 2.79 * smooth(u, 0.79, 1))
    save(K.h)
    save(P.h)
    K.h.rotation.y = 0.45 * Math.sin(Math.PI * smooth(u, 0.62, 0.97))
    P.h.rotation.y = -0.28 * Math.sin(Math.PI * smooth(u, 0.72, 0.99))
    aim(v(2.09, 1.42, 5.1 - 0.41 * t), v(0.03, 1.09, 0.77), 35)
  }
  if (id === 'P42.05' && K && P) {
    pin(P, 0.55, 1.07)
    pin(K, -0.06, 1.05)
    const release = record.v34 ? smooth(u, 0.57, 0.99) : 0
    turn(K, 1.55 * (1 - release))
    turn(P, -1.46 + 1.64 * release)
    save(K.h)
    save(P.h)
    K.h.rotation.y = 0.13 * Math.sin(u * 3)
    P.h.rotation.y = -0.16 * Math.sin(u * 3)
    for (const a of [K, P]) {
      for (const s of ['left', 'right']) {
        limb(a, 'hip-' + s, -1.4 * (1 - t))
        limb(a, 'knee-' + s, 2.14 * (1 - t))
        limb(a, 'foot-' + s, -0.74 * (1 - t))
      }
      ground(a, 0.012)
    }
    touch(K, 'left', pos(P.o.getObjectByName('shoulder-right')))
    aim(v(0.71, 1.16 + 0.38 * t, 2.77), v(0.26, 0.86 + 0.36 * t, 1.05), 34)
  }
}
