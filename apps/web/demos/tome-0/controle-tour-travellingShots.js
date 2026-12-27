export function travellingShots({
  record,
  smooth,
  u,
  id,
  K,
  pos,
  v,
  aim,
  role,
  limb,
  P,
  save,
  D,
  visitors,
  L,
  sole,
  ground,
  pin,
  turn,
  touch,
  is,
  shift,
  world,
  list,
  travel,
  cam,
  current,
}) {
  if (record.v4) {
    const pan = smooth(u, 0, 1)
    if (id === 'P27.07' && K) {
      const c = pos(K.h)
      const axis = v(1.43 - 0.26 * pan, 0.13, 1.56).applyQuaternion(K.o.quaternion)
      axis.y = 0.12
      c.y -= 0.21
      aim(c.clone().add(axis), c, 36)
    }
    if (id === 'P52.04') {
      const woman = role('temoin')
      const raise = smooth(u, 0.06, 0.24) * (1 - smooth(u, 0.64, 0.94))
      limb(woman, 'shoulder-left', -1.77 - 0.64 * raise, -0.37)
      limb(woman, 'elbow-left', -0.26 - 0.32 * raise)
      aim(v(-0.14, 1.48, 0.99 - 0.088 * pan), v(0, 1.41, 0.03), 35)
    }
    if (id === 'P26.06') aim(v(0, 82, 1), v(-0.19 + 0.38 * pan, 81.97 + 0.1 * pan, 0), 37 - 5 * pan)
    if (id === 'P10.05' && K && P) {
      const c = pos(K.h).lerp(pos(P.h), 0.12 + 0.76 * smooth(u, 0.32, 0.71))
      aim(v(0.32, 1.28, -0.48), c.add(v(0, -0.18, 0)), 51)
    }
    if (id === 'P11.05' && K) {
      save(K.h)
      K.h.rotation.y += 0.31 * Math.sin(Math.PI * smooth(u, 0.25, 0.83))
      const call = Math.sin(Math.PI * smooth(u, 0.19, 0.91))
      limb(K, 'shoulder-right', -0.13 - 1.11 * call, 0.16 + 0.15 * call)
      limb(K, 'elbow-right', -0.31 - 0.46 * call)
    }
  }
  if (id === 'P18.05' && D) {
    const c = pos(D.h)
    const d = smooth(u, 0.06, 0.8)
    aim(c.clone().add(v(0.81, 0.08, 1.81 - 0.35 * d)), c.add(v(0.01, -0.11, 0)), 37)
    save(D.h)
    D.h.rotation.y = 0.04 - 0.29 * d
  }
  if (visitors) {
    const a = role('candidate'),
      b = role('candidat-clair'),
      c = role('candidat-brun')
    if (record.v41 && b && c) {
      const dir = b.o.getWorldDirection(v())
      save(c.o)
      c.o.rotation.set(0, Math.atan2(dir.x, dir.z) - 0.83, 0, 'YXZ')
    }
    if (id === 'P22.01' && a && c) {
      const focus = pos(a.h).lerp(pos(c.h), 0.12 + 0.76 * smooth(u, 0.07, 0.94))
      aim(focus.clone().add(v(-1.48, 0.06, 0.53)), focus.add(v(0, -0.08, 0)), 34)
    }
    if (id === 'P22.03-A' && b) {
      const center = pos(b.h)
      aim(center.clone().add(v(-1.81, 0.12, -0.37)), center.add(v(0, -0.16, 0)), 37)
    }
    if (id === 'P22.05' && D) {
      const center = pos(D.h)
      aim(center.clone().add(v(1.31, 0.04, 1.23)), center.add(v(0, -0.06, 0)), 34)
    }
    for (const [i, z] of [a, b, c].entries())
      if (z) {
        save(z.h)
        z.h.rotation.y = (record.v41 ? 0.05 : 0.27) * Math.sin(4 * u + 2 * i)
        z.h.rotation.x = record.v41 ? 0.04 : 0.15 * Math.sin(3 * u + i)
      }
  }
  if (record.v4 && id === 'P32.04' && K) {
    const c = pos(K.h)
    save(K.h)
    save(K.b)
    const glance = smooth(u, 0.17, 0.41)
    K.h.rotation.y = 0.23 - 0.88 * glance
    K.h.rotation.x = 0.1 - 0.17 * glance
    K.b.rotation.y = 0.08 - 0.23 * smooth(u, 0.29, 0.69)
    const eye = K.o.localToWorld(v(-0.28, 1.39, 1.53 - 0.19 * smooth(u, 0.07, 0.87)))
    aim(eye, c.add(v(0, -0.08, 0)), 36)
  }
  if (id === 'P32.05' && P && L) {
    const pivot = P.o.parent
    const reachOut = smooth(u, 0.03, 0.29),
      fall = smooth(u, 0.29, 0.69),
      withdraw = smooth(u, 0.33, 0.81)
    const step = reachOut - withdraw
    if (pivot.name === 'Appui au sol') {
      save(pivot)
      pivot.rotation.set(-1.52 * fall, 3.04, 0, 'YXZ')
      pivot.position.set(0.46, 0.248 + 0.592 * Math.cos(fall * 1.57), -0.32 - 0.39 * (1 - fall))
      for (const side of ['left', 'right']) {
        const sign = side === 'left' ? -1 : 1
        limb(P, 'hip-' + side, sign < 0 ? -0.12 * fall : -0.58 * fall, sign * 0.08)
        limb(P, 'knee-' + side, 0.07 + (sign > 0 ? 0.97 : 0.11) * fall)
        limb(
          P,
          'shoulder-' + side,
          -0.16 - 0.91 * Math.sin(Math.PI * fall),
          sign * (0.14 + 0.62 * fall),
        )
      }
      if (record.v4) {
        const fold = Math.sin(Math.PI * fall)
        pivot.rotation.z = 0.18 * fold
        save(P.h)
        P.h.rotation.x += 0.33 * fold
        for (const side of ['left', 'right']) {
          const sign = side === 'left' ? -1 : 1
          limb(P, 'hip-' + side, -(0.35 + 0.21 * sign) * fall - 0.59 * fold, sign * 0.15)
          limb(P, 'knee-' + side, 0.09 + (0.61 + 0.39 * sign) * fall + 0.91 * fold)
          limb(P, 'elbow-' + side, -0.28 - 0.9 * fold - 0.28 * fall)
          limb(
            P,
            'shoulder-' + side,
            -0.16 - (0.66 + 0.23 * sign) * fold,
            sign * (0.14 + 0.68 * fall),
          )
        }
      }
      if (sole(P.feet) < 0.008) ground(P, 0.008)
    }
    pin(L, 0.14 * step, -1.97 + 0.65 * step)
    turn(L, 0.26)
    save(L.b)
    L.b.rotation.x = 0.25 * step
    const shoulder = pos(P.o.getObjectByName('shoulder-right'))
    const hand = pos(L.o.getObjectByName('hand-right'))
    touch(L, 'right', hand.lerp(shoulder, reachOut * (1 - smooth(u, 0.33, 0.5))))
    const w = role('temoin')
    if (w) {
      limb(w, 'shoulder-right', -0.18 - 1.11 * fall, 0.13)
      limb(w, 'elbow-right', -0.38)
    }
    aim(
      v(-1.64, 1.48 + 1.04 * fall, 0.57 + 0.68 * fall),
      v(0.26, 1.04 - 0.54 * fall, -0.79 + 0.41 * fall),
      49,
    )
  }
  // Drive each stride from path length. Seats and baggage use the same path as the mount.
  const trackDist = {
    'P31.01': 2.65,
    'P31.06': 2.47,
    'P37.01': 2.84,
    'P38.01': 2.94,
    'P38.03-A': 2.81,
    'P53.05': 3.63,
    'P53.06': 4.56,
  }[id]
  if (trackDist) {
    const leaving = id === 'P37.01',
      original = leaving ? 0.52 : is('P31.01 P31.06') ? 1.7 : id === 'P38.03-A' ? 0 : 1.1
    const walkers = leaving ? [L, role('bretelles'), role('fourrure')] : [K, P]
    for (const [index, a] of walkers.entries()) {
      if (!a?.o.visible) continue
      const axis = v(0, 0, 1).applyQuaternion(a.o.quaternion)
      axis.y = 0
      axis.normalize()
      if (is('P31.01 P31.06')) {
        const sign = (a === K ? 1 : -1) * (id === 'P31.01' ? 1 : -1)
        const x = sign * (0.65 - 0.22 * u),
          z = (id === 'P31.01' ? 1.1 : -1.64) + trackDist * u + (a === K ? 0.12 : -0.12)
        pin(a, x, z)
        turn(a, -sign * 0.088)
      } else {
        shift(a, axis.multiplyScalar((trackDist - original) * (u - 0.5)))
      }
      const cycle = (trackDist * u) / (leaving ? 1.19 : 0.894) + index * 0.34
      for (const side of ['left', 'right']) {
        const sign = side === 'left' ? -1 : 1,
          phase = (cycle + (sign < 0 ? 0.5 : 0)) % 1
        const swing = phase < 0.5 ? 0.37 * (1 - 4 * phase) : -0.37 + 0.74 * smooth(phase, 0.5, 1)
        const knee = 0.055 + (phase > 0.5 ? 0.76 * Math.sin((phase - 0.5) * Math.PI * 2) : 0)
        limb(a, 'hip-' + side, -swing - 0.46 * knee, sign * 0.028)
        limb(a, 'knee-' + side, knee)
        limb(a, 'foot-' + side, swing - 0.54 * knee)
        limb(a, 'shoulder-' + side, 0.82 * swing - 0.13, sign * 0.11)
        limb(a, 'elbow-' + side, -0.26 - 0.16 * Math.abs(swing))
      }
      ground(a, 0.012)
    }
    if (is('P38.01 P38.03-A P53.05 P53.06'))
      for (const o of world.children) {
        if (!o.visible || !['bat', 'selle'].includes(o.userData.role)) continue
        save(o)
        o.position.addScaledVector(
          v(0, 0, 1).applyQuaternion(o.quaternion),
          (trackDist - original) * (u - 0.5),
        )
      }
  }
  if (id === 'P39.03' && P) {
    const close = smooth(u, 0.1, 0.61)
    for (const side of ['left', 'right']) {
      const sign = side === 'left' ? -1 : 1
      limb(P, 'shoulder-' + side, -0.15 - 0.12 * close, sign * 0.145)
      limb(P, 'elbow-' + side, -0.33 - 0.22 * close)
      limb(P, 'hand-' + side, 0.05)
    }
    limb(P, 'shoulder-left', -0.36 - 0.08 * close, -0.085)
    limb(P, 'elbow-left', -0.58 - 0.19 * close, 0.19)
  }
  if (is('P42.05 P42.06'))
    for (const a of [K, P]) {
      const relax = id === 'P42.05' ? smooth(u, 0.47, 0.86) : 1
      if (relax)
        for (const side of ['left', 'right']) {
          for (const [joint, angle, z] of [
            ['shoulder', -0.13, side === 'left' ? -0.14 : 0.14],
            ['elbow', -0.31, 0],
          ]) {
            const node = a.o.getObjectByName(joint + '-' + side)
            save(node)
            node.rotation.set(
              node.rotation.x * (1 - relax) + angle * relax,
              node.rotation.y * (1 - relax),
              node.rotation.z * (1 - relax) + z * relax,
            )
          }
        }
    }
  if (id === 'P42.06')
    for (const a of [K, P]) {
      for (const side of ['left', 'right']) {
        const step = smooth(u, 0.03, 0.35),
          stride = Math.sin(step * Math.PI)
        limb(a, 'hip-' + side, side === 'left' ? -0.34 * stride : 0.24 * stride)
        limb(a, 'knee-' + side, 0.06 + (side === 'left' ? 0.43 : 0.1) * stride)
        limb(a, 'foot-' + side, -0.06 - 0.19 * stride)
      }
      ground(a, 0.012)
    }
  if (is('P42.05 P42.06'))
    for (const [a, sign] of [
      [role('bretelles'), 1],
      [role('fourrure'), -1],
    ]) {
      if (!a) continue
      save(a.h)
      a.h.rotation.y = sign * (0.23 + 0.085 * Math.sin(5 * u))
    }
  if (record.reel && record.fight == null && record.trip == null) {
    const beat = Math.sin(Math.PI * u),
      turn = smooth(u, 0.1, 0.76)
    const codes = {
      kurapika: 'K',
      pairo: 'P',
      temoin: 'W',
      fourrure: 'R',
      bretelles: 'T',
      meneur: 'L',
      accompagnatrice: 'H',
      'aide-lunettes': 'A',
    }
    for (const [i, a] of list.entries()) {
      if (!a.o.visible || a.o.parent.name === 'Appui au sol' || pos(a.b).y < 0.49) continue
      const line = record.dialogue?.[codes[a.stat.role]]
      const frame = Math.round(u * (record.n - 1))
      let stress = 0
      for (let m = -3; m <= 3; m++) stress += (line?.[frame + m]?.[0] || 0) / 7
      const phase = i * 2.39 + record.n * 0.135,
        sec = (u * record.n) / 24
      save(a.h)
      save(a.b)
      a.h.rotation.x += beat * (0.045 * Math.sin(3.41 * sec + phase) + 0.101 * stress)
      a.h.rotation.y += beat * (line?.length ? 0.048 : 0.105) * Math.sin(2.2 * sec + phase)
      a.b.rotation.z += beat * 0.022 * Math.sin(2.75 * sec + phase)
      a.b.rotation.x += beat * (0.018 * Math.sin(3.1 * sec + phase) + 0.048 * stress)
      if (!a.stat.g && !travel && a !== K && a !== P && pos(a.b).y > 0.86) {
        const arm = a.o.getObjectByName('elbow-left')
        if (arm) {
          save(arm)
          arm.rotation.x -= beat * (0.12 + 0.11 * Math.cos(2.7 * sec + phase) + 0.28 * stress)
        }
      }
    }
    if (is('P39.01 P39.02 P40.04 P41.01 P42.05 P42.06 P51.04')) {
      const B = role('bretelles'),
        R = role('fourrure')
      if (B) {
        save(B.h)
        B.h.rotation.z = 0.12 - 0.21 * turn
        limb(B, 'shoulder-right', -0.41 - 0.84 * beat, 0.22)
        limb(B, 'elbow-right', -0.87 - 0.68 * beat)
        limb(B, 'shoulder-left', -0.13, -0.41)
        limb(B, 'elbow-left', -1.1)
      }
      if (R) {
        const jeer =
          id === 'P42.06' && !record.v41 ? Math.sin(Math.PI * smooth(u, 0.16, 0.89)) : beat * 0.54
        limb(R, 'shoulder-left', -0.18 - 1.13 * jeer, -0.17 - 0.38 * jeer)
        limb(R, 'elbow-left', -0.62 + 0.32 * jeer)
        save(R.b)
        R.b.rotation.set(0.035 + 0.082 * jeer, -0.055 * jeer, 0.024 * Math.sin(5 * u))
        save(R.h)
        R.h.rotation.set(0.06 - 0.16 * jeer, -0.19 + 0.075 * Math.sin(5 * u), 0.032 * jeer)
      }
      if (L && id !== 'P40.04') {
        limb(L, 'shoulder-right', -0.15 - 0.33 * beat, 0.21 + 0.17 * beat)
        limb(L, 'elbow-right', -0.21 - 0.68 * turn)
        save(L.h)
        L.h.rotation.y = 0.23 * Math.sin(Math.PI * 2 * u)
      }
      if (L && id === 'P40.04') {
        const c = pos(L.h)
        aim(c.clone().add(v(0.27, -0.28, 2.24 - 0.42 * turn)), c.add(v(0.03, -0.2, 0)), 39)
        save(L.h)
        L.h.rotation.y = 0.15 - 0.32 * turn
        limb(L, 'shoulder-right', -0.42 - 1.02 * beat, 0.21)
        limb(L, 'elbow-right', -0.81 + 0.61 * beat)
      }
    }
    if (is('P34.06 P34.07 P35.02 P35.03') && L) {
      limb(L, 'shoulder-left', -0.14, -0.17)
      limb(L, 'elbow-left', -0.35)
    }
    if (is('P34.06 P34.07 P35.02')) {
      const lift = id === 'P34.06' ? 0 : id === 'P34.07' ? turn : 1
      const center = v(0.12 - 0.23 * lift, 1.1 + 0.53 * lift, -1.05)
      aim(
        v(0.32, 1.42 + 0.32 * lift, id === 'P35.02' ? -0.16 : 0.64),
        center,
        id === 'P35.02' ? 37 : 41,
      )
    }
    if (record.v4 && id === 'P35.03' && u > 0.48) {
      const q = smooth(u, 0.48, 0.97)
      aim(v(0.78 - 0.24 * q, 0.32 - 0.17 * q, 0.54 - 0.38 * q), v(0.34, 0.04, -0.37), 34)
    }
    if (id === 'P37.06-A') {
      const woman = role('temoin'),
        c = pos(woman.h)
      if (record.v4) {
        const give = smooth(u, 0.08, 0.54) - 0.48 * smooth(u, 0.76, 0.98)
        limb(woman, 'shoulder-left', -0.13, -0.17)
        limb(woman, 'elbow-left', -0.45)
        touch(
          woman,
          'right',
          woman.o.localToWorld(v(0.18 - 0.18 * give, 0.87 + 0.32 * give, 0.21 + 0.37 * give)),
        )
        save(woman.h)
        woman.h.rotation.x = 0.21 - 0.26 * give
      }
      aim(c.clone().add(v(0.44, 0.02, 1.76 - 0.32 * turn)), c.add(v(0, -0.17, 0)), 36)
    }
    if (id === 'P42.06' && u > 0.18 && u < (record.v4 ? 0.49 : 0.79)) {
      const speaker = record.v41 ? L : role('fourrure'),
        c = pos(speaker.h)
      aim(c.clone().add(v(-0.74, 0.01, 1.95 - 0.32 * turn)), c.add(v(-0.19, -0.17, 0)), 37)
    }
    if (id === 'P39.02') {
      const c = pos(role('bretelles').h)
      aim(c.clone().add(v(0.96, 0.02, 2.49 - 0.56 * turn)), c.add(v(0.29, -0.16, 0)), 39)
    }
    if (is('P49.04 P50.03 P53.04-A') && P) {
      limb(P, 'shoulder-right', -0.22 - 0.37 * beat, 0.14)
      limb(P, 'elbow-right', -0.33 - 0.61 * beat)
    }
    if (is('P30.01 P31.02 P32.01 P39.01 P52.01')) {
      cam.position.x += 0.66 * (turn - 0.5)
      cam.fov *= 1.04 - 0.105 * turn
      cam.lookAt(current.at)
      cam.updateProjectionMatrix()
    }
  }
}
