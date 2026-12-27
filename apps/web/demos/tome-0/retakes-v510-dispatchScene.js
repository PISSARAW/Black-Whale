export function dispatchScene({
  record,
  ride,
  t,
  s,
  beat,
  joint,
  hold,
  blink,
  face,
  reach,
  move,
  head,
  hand,
  chest,
  still,
  shot,
  aube,
  grotte,
  examen,
  magasin,
  depart,
  role,
  setups,
  T,
  world,
  K,
  P,
  v,
  save,
  u,
}) {
  if (record.retour === 'route')
    return {
      value: ride({
        ...arguments[0],
        t,
        s,
        beat,
        joint,
        hold,
        blink,
        face,
        reach,
        move,
        head,
        hand,
        chest,
        still,
        shot,
      }),
    }
  if (record.retour === 'aube')
    return {
      value: aube({
        ...arguments[0],
        t,
        s,
        beat,
        joint,
        hold,
        blink,
        face,
        reach,
        move,
        head,
        hand,
        chest,
        still,
        shot,
      }),
    }
  if (record.retour === 'grotte')
    return {
      value: grotte({
        ...arguments[0],
        t,
        s,
        beat,
        joint,
        hold,
        blink,
        face,
        reach,
        move,
        head,
        hand,
        chest,
        still,
        shot,
      }),
    }
  if (record.retour === 'examen')
    return {
      value: examen({
        ...arguments[0],
        t,
        s,
        beat,
        joint,
        hold,
        blink,
        face,
        reach,
        move,
        head,
        hand,
        chest,
        still,
        shot,
      }),
    }
  if (record.retour === 'magasin')
    return {
      value: magasin({
        ...arguments[0],
        t,
        s,
        beat,
        joint,
        hold,
        blink,
        face,
        reach,
        move,
        head,
        hand,
        chest,
        still,
        shot,
      }),
    }
  if (record.retour === 'depart')
    return {
      value: depart({
        ...arguments[0],
        t,
        s,
        beat,
        joint,
        hold,
        blink,
        face,
        reach,
        move,
        head,
        hand,
        chest,
        still,
        shot,
      }),
    }
  const D = role('lukso-elder')
  if (record.retour === 'elder') {
    if (!setups.has(record)) {
      const letter = new T.Group()
      world.add(letter)
      function paper(...[c, x, y, z, w, h, d, r = 0]) {
        const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color: c }))
        m.position.set(x, y, z)
        m.rotation.y = r
        letter.add(m)
      }
      paper(0xb89564, 0, 0, 0, 0.378, 0.029, 0.227)
      paper(0xffecc4, 0, 0.004, 0, 0.375, 0.029, 0.224)
      for (const i of [-1, 1])
        paper(0x926749, 0.09 * i, 0.02, -0.033, 0.228, 0.003, 0.004, -i * 0.63)
      const wax = new T.Mesh(
        new T.CylinderGeometry(0.032, 0.035, 0.01, 18),
        new T.MeshLambertMaterial({ color: 0xab3025 }),
      )
      wax.position.set(0, 0.026, 0.032)
      letter.add(wax)
      const family = world.children.filter(
        (o) => o.userData.role && ![D.o, K.o, P.o].includes(o) && o.getObjectByName('manga-face'),
      )
      setups.set(record, { letter, family })
    }
    const { letter, family } = setups.get(record)
    const yes = beat(14.1, 14.62, 15.46) + beat(19.2, 19.94, 21.36),
      turn = hold(21.3, 22.9, 25.9, 27.7)
    const offer = s(31, 35.9),
      take = s(38.45, 41.72),
      fold = s(48.4, 51.25),
      bow = beat(65.48, 67.1, 69.5)
    const nod = beat(23.13, 23.72, 24.52) + beat(61.2, 62.24, 64.14)
    const check = beat(49.8, 51.8, 54.56),
      look = beat(34.15, 38.72, 45.68)
    // The final bow is applied after Tour's usual stabilization pass.
    const sockets =
      record.ref === 'P57.07'
        ? ['left', 'right'].map((side) => {
            const arm = joint(K, 'shoulder-' + side)
            return [
              arm,
              arm.position
                .clone()
                .sub(K.b.position)
                .applyQuaternion(K.b.quaternion.clone().invert()),
            ]
          })
        : null
    const waist = K.b.position.clone().add(v(0, -0.211, 0).applyQuaternion(K.b.quaternion))
    move(
      K,
      [
        [0, 0.5, 1.1, 3.32],
        [3, 0.5, 1.1, 3.32],
        [6.84, 0.12, 0.19, 3.27],
        [20, 0.12, 0.19, 3.27],
        [22.87, 0.12, 0.19, 4.81],
        [25.7, 0.12, 0.19, 4.81],
        [28.38, 0.12, 0.19, 3.28],
        [32, 0.12, 0.19, 3.28],
        [34.8, 0.045, 0.04, 3.19],
        [49, 0.045, 0.04, 3.19],
        [51.8, 0.045, 0.04, 4.61],
        [54.8, 0.045, 0.04, 3.19],
        [69.73, 0.045, 0.04, 3.19],
        [72, 0.045, 0.04, 5.48],
        [75.95, -0.31, 0.91, 6.12],
      ],
      t,
      0.9,
      0.103,
    )
    move(
      P,
      [
        [0, -0.5, 1.1, 2.95],
        [2, -0.5, 1.1, 2.95],
        [4.5, -0.87, 1.02, 2.57],
        [69, -0.87, 1.02, 2.57],
        [72.8, -1.03, 1.18, 1.96],
        [76, -1.03, 1.18, 1.58],
      ],
      t,
      1,
      0.102,
    )
    still(D, 0, -0.8, 0.08)
    const soften = s(15.8, 19.7),
      doubt = beat(41.8, 45.41, 49.12)
    K.h.rotation.x +=
      -0.18 +
      0.32 * beat(1, 2, 5) +
      0.19 * turn +
      0.64 * look +
      0.13 * check +
      0.35 * bow +
      0.24 * nod +
      0.25 * s(70, 73)
    K.h.rotation.y +=
      0.46 * beat(20.37, 21.64, 23.1) +
      0.52 * turn +
      0.67 * check +
      0.25 * beat(69.7, 70.8, 72.3) -
      0.68 * s(73, 75.8)
    K.b.rotation.x += 0.105 * look + 0.38 * bow + 0.06 * beat(44, 46.6, 48)
    if (sockets) {
      // Resolve the waist, collar and skull before solving the two folder grips.
      const q = K.b.quaternion,
        neck = joint(K, 'Cou Kurta')
      K.b.position.copy(waist).add(v(0, 0.211, 0).applyQuaternion(q))
      for (const [arm, mount] of sockets) {
        save(arm)
        arm.position.copy(mount).applyQuaternion(q).add(K.b.position)
      }
      K.h.rotation.x += 0.34 * bow
      const collar = K.b.position.clone().add(v(0, 0.404, 0).applyQuaternion(q))
      K.h.position.copy(collar).add(v(0, 0.148, 0).applyQuaternion(K.h.quaternion))
      save(neck)
      const start = v(0, 0.334, 0),
        end = K.b.worldToLocal(K.h.localToWorld(v(0, -0.103, -0.015)))
      neck.position.lerpVectors(start, end, 0.5)
      neck.scale.y = start.distanceTo(end) + 0.02
      neck.quaternion.setFromUnitVectors(v(0, 1, 0), end.sub(start).normalize())
      if (window.measure) {
        const error = Math.max(
          Math.abs(K.h.position.distanceTo(collar) - 0.148),
          K.b.position
            .clone()
            .add(v(0, -0.211, 0).applyQuaternion(q))
            .distanceTo(waist),
          ...sockets.map(([arm, mount]) =>
            arm.position
              .clone()
              .sub(K.b.position)
              .applyQuaternion(q.clone().invert())
              .distanceTo(mount),
          ),
        )
        const report = (K.stat.bow ??= { frames: 0, maxError: 0 })
        report.frames++
        report.maxError = Math.max(report.maxError, error)
        if (error > 1e-5) throw Error('Tour: articulation P57.07')
      }
    }
    P.h.rotation.x += 0.26 * nod + 0.2 * beat(36, 39, 45) - 0.104 * beat(18, 20, 23)
    P.h.rotation.y -= 0.53 * turn + 0.28 * check + 0.38 * beat(4, 6, 9)
    P.b.rotation.x += 0.09 * nod + 0.1 * beat(69, 72, 76)
    D.h.rotation.x +=
      0.13 +
      0.16 * yes +
      0.31 * beat(28.1, 31.25, 36) +
      0.18 * beat(39, 40, 43) +
      0.13 * beat(56.5, 58.4, 59.8)
    D.h.rotation.y += 0.48 * beat(28, 30.5, 34) - 0.53 * beat(47.7, 51.1, 55.8) - 0.25 * s(71, 75)
    D.b.rotation.x += 0.12 * beat(31, 37.4, 41.8) + 0.065 * yes
    face(K, {
      shut:
        blink(2, 7.7, 15.3, 21.42, 26.8, 32.2, 40.5, 45.12, 53.35, 61, 72.3) +
        0.97 * hold(65.6, 66, 68, 69),
      x: 0.74 * turn + 0.81 * check,
      y: 0.57 - 0.98 * look,
      lid: 0.88 + 0.21 * soften + 0.17 * doubt - 0.25 * bow,
      up: 0.8 * doubt - 0.36 * look,
      slant: 0.18 - 0.34 * doubt,
      asym: doubt,
    })
    face(P, {
      shut: blink(4, 12, 23.64, 31, 37.44, 47, 51.8, 62.2, 71.9),
      x: -0.64 * turn,
      lid: 0.93 + 0.16 * soften - 0.25 * nod,
      up: 0.5 * nod,
      slant: -0.16 * turn,
    })
    face(D, {
      shut: blink(5.4, 11.24, 16, 24, 31.7, 41.8, 49, 59.2, 68.1),
      lid: 0.7 + 0.19 * soften - 0.12 * yes,
      slant: 0.26 - 0.21 * soften,
      up: 0.58 * yes,
      y: -0.54,
    })
    for (const [i, o] of family.entries()) {
      const h = o.getObjectByName('manga-face').parent,
        b = o.getObjectByName('torso')
      save(h)
      save(b)
      h.rotation.y +=
        0.16 * Math.sin(0.67 * t + i) +
        0.24 * (i % 2 ? 1 : -1) * beat(20 + i * 0.23, 23 + i * 0.23, 28 + i * 0.23)
      h.rotation.x +=
        0.12 * beat(36 + i * 0.13, 39 + i * 0.18, 44 + i * 0.24) +
        0.17 * beat(66 + i * 0.12, 68 + i * 0.1, 71 + i * 0.12)
      b.rotation.x += 0.03 * Math.sin(t * 1.6 + i)
    }
    reach(
      D,
      'left',
      chest(D).add(v(-0.28, 0.13, 0.43)),
      hold(11.9, 14, 19.4, 22) + hold(54, 56, 59, 61.2),
    )
    reach(
      P,
      'right',
      chest(P).add(v(-0.02, 0.08, -0.19)),
      hold(16, 19, 24.6, 27.5) + hold(39, 42, 52, 55),
    )
    // The folder follows the donor's grip, then Kurapika's two hands.
    const forward = v(0, 0, 1).applyQuaternion(K.o.quaternion)
    const dest = chest(K)
      .addScaledVector(forward, 0.315 - 0.115 * fold + 0.078 * bow)
      .add(v(0, 0.02 + 0.11 * fold - 0.08 * bow, 0))
    const center = v(0.398, 0.87, -0.595)
      .lerp(v(0.046, 1.054, -0.365), offer)
      .lerp(dest, take)
    letter.position.copy(center)
    letter.rotation.set(
      0.91 * (1 - offer) + 0.12 * offer - 0.96 * fold,
      -0.72 * (1 - offer) + (K.o.rotation.y - Math.PI) * take,
      0,
      'YXZ',
    )
    const grip = (x, z) => letter.localToWorld(v(x, -0.018, z))
    reach(D, 'right', grip(0.148, -0.064), 1 - s(38.68, 40.14))
    for (const [side, sign] of [
      ['left', 1],
      ['right', -1],
    ]) {
      reach(K, side, grip(0.148 * sign, 0.072), s(35.85 + sign * 0.4, 38.32 + sign * 0.27))
    }
    const joy = hold(21.3, 22.26, 23.71, 25.5)
    if (joy) {
      for (const [a, side, d] of [
        [K, 'left', 1],
        [P, 'right', -1],
      ]) {
        const lift = a === K ? joy : hold(21.57, 22.58, 23.96, 25.48)
        reach(a, side, head(a).add(v(d * 0.29, 0.16 + 0.08 * lift, 0.055)), lift)
      }
    }
    const focus = (a, b, k) => head(a).lerp(head(b), k)
    if (t < 7) shot([1.45 - 0.9 * u, 3.9 - 2 * u, 5.16 - 2.8 * u], v(0, 1, 0.14), 43)
    else if (t < 11) shot([-1.42, 1.51, -1.46], focus(K, P, 0.28), 32 - 4 * u)
    else if (t < 16) shot([0.68, 1.4, 0.48], head(D).add(v(0, -0.104, 0)), 36 - 6 * u)
    else if (t < 21) shot([1.82 - 0.21 * u, 1.31, -0.27], focus(D, K, 0.51).add(v(0, -0.16, 0)), 35)
    else if (t < 26) shot([-1.37, 1.48, -1.23], focus(P, K, 0.5), 41 - 3 * u)
    else if (t < 30) shot([-1.21, 1.39, -0.32], head(K).add(v(0, -0.055, 0)), 27)
    else if (t < 36)
      shot([1.32 - 0.28 * s(29.65, 35.5), 1.46, 0.48], head(D).lerp(center, 0.62 * s(30, 34)), 33)
    else if (t < 39) shot([1.8, 1.27, -0.18], focus(D, K, 0.47).add(v(0, -0.21, 0)), 34)
    else if (t < 42) shot([0.71, 1.58, -0.26], center, 30)
    else if (t < 49)
      shot([0.86 - 0.26 * s(42, 48), 1.25, -0.8], head(K).add(v(0, -0.092, 0)), 34 - 6 * s(42, 48))
    else if (t < 55) shot([-0.69, 1.36, -0.98], focus(K, P, 0.33 + 0.42 * s(50.6, 52.4)), 34)
    else if (t < 61) shot([0.69, 1.37, 0.37], head(D).add(v(0, -0.092, 0)), 37 - 5 * u)
    else if (t < 65) shot([0.47, 1.38, -0.91], head(K).lerp(center, 0.39 - 0.23 * u), 32)
    else if (t < 71) shot([1.84 + 0.37 * u, 1.4, -0.08], focus(D, K, 0.5).add(v(0, -0.23, 0)), 37)
    else shot([1.15 + u, 1.58 + u, 2.45 + 1.6 * u], v(-0.35, 1, 0.1 + 0.38 * u), 39)
    return { value: undefined }
  }
}
