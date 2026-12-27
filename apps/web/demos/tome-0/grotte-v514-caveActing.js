export function caveActing({
  beat,
  t,
  walk,
  S,
  record,
  lower,
  s,
  hold,
  sin,
  K,
  P,
  inside,
  still,
  empty,
  visit,
  all,
  cos,
  face,
  blink,
  rig,
  joint,
  v,
  save,
}) {
  const pain = beat(9, 12, 16) + beat(235.4, 237.4, 241)
  if (t < 120) {
    walk(
      S,
      [
        [0, -4.88, record.opening ? -5.16 : -5.78, 0.07],
        [4, -4.84, -4.93, 0.16],
        [6, -4.84, -4.93, 0.16],
        [11, -4.67, -3.76, 0.25],
        [12, -4.64, -3.64, 0.27],
      ],
      1.26,
    )
    lower(S, s(11.45, 13.43), -4.64, -3.64, 1.31 * hold(12.32, 13.64, 50, 62))
    if (t >= 11.4 && t < 15) {
      const skirt = S.o.getObjectByName('sheera-skirt')
      if (skirt) {
        const g = skirt.geometry
        const base = (g.userData.rest ??= g.attributes.position.array.slice())
        const attr = g.attributes.position
        const flex = s(11.4, 12.5)
        for (let i = 0; i < attr.count; i++) {
          const y = base[3 * i + 1],
            z = base[3 * i + 2]
          const front = Math.max(0, Math.min(1, (z + 0.04) / 0.16))
          const hem = Math.max(0, (0.185 - y) / 0.435)
          attr.setXYZ(
            i,
            base[3 * i] * (1 + 0.12 * flex * hem),
            y + 0.24 * flex * hem * front,
            z + flex * hem * (0.13 + 0.28 * front),
          )
        }
        attr.needsUpdate = true
        g.computeVertexNormals()
      }
    }
    S.b.rotation.x += 0.22 * (1 - s(11, 14)) + 0.14 * pain + 0.05 * sin(5 * t) * (1 - s(12, 14))
    if (K) {
      walk(
        K,
        [
          [15, -3.31, 0.53, 0.47],
          [16.9, -3.04, 1.06, 0.47],
          [18, -3.04, 1.06, 0.47],
          [19.8, -3.04, 1.06, 1.44],
          [24.8, -3.04, 1.06, 1.44],
          [27.6, -3.04, 1.06, 3.47],
          [34, -4.68, -1.46, 3.673],
          [40, -5.21, -2.67, 3.093],
          [44, -5.23, -2.94, 2.843],
        ],
        0.84,
      )
      walk(
        P,
        [
          [15, -2.25, 0.84, 0.48],
          [16, -2.06, 1.19, 0.48],
          [16.6, -2.06, 1.19, 0.48],
          [18, -2.06, 1.19, -1.18],
          [23, -2.06, 1.19, -1.18],
          [26.5, -2.06, 1.19, -2.72],
          [32, -3.18, -0.34, -2.67],
          [36, -3.82, -1.99, -2.66],
          [45, -4, -3.31, -1.94],
          [80, -4, -3.31, -1.94],
          [82, -4, -3.31, 0.65],
          [84, -3.45, -2.67, 0.65],
          [85, -3.45, -2.67, -2.24],
          [87, -4, -3.31, -1.94],
        ],
        0.93,
      )
      lower(K, s(43, 45), -5.23, -2.94)
      lower(P, hold(45, 47, 80, 81) + s(86.7, 87.6), -4, -3.31)
    }
  } else if (!inside) {
    for (const a of [K, P]) {
      const d = a === K ? -1 : 1
      walk(
        a,
        t < 155
          ? [
              [145, 0.48 * d, -2, 0],
              [149, 0.48 * d, -0.3, 0],
              [151, 0.48 * d, -0.3, -0.48 * d],
              [155, 0.48 * d, 1.96, 0],
            ]
          : [
              [411, 0.45 * d, -1, 0],
              [412, 0.45 * d, -0.7, 0],
              [415, d * (a === K ? 0.54 : 2.1), a === K ? 2.45 : 0.08, a === K ? 0 : 1.41],
            ],
        a === K ? 0.74 : 0.93,
      )
    }
  } else {
    if (S) {
      still(S, 0, -2.23, -0.1)
      lower(S, 1 - hold(230, 233, 236, 237.75), 0, -2.23, 0.27 * pain)
    }
    for (const a of [K, P]) {
      const d = a === K ? -1 : 1,
        arr = t >= 155 && !(t >= 321.75 && t < 370)
      const z = empty ? -1.71 : -1.14,
        x = empty ? 0.52 : 0.74
      if (arr)
        walk(
          a,
          [
            [visit, 0.53 * d, 2.72 + d * 0.24, -d * 3.1],
            [visit + 5, 0.67 * d, 0.12, -d * 2.97],
            [visit + 8, x * d, z, -d * 2.49],
            [visit + 10, x * d, z, -d * 2.37],
            [381, x * d, z, -d * 2.37],
            [385, d * (d < 0 ? 1.26 : 0.39), d < 0 ? -3.31 : -2.06, d < 0 ? -2.8 : -1.6],
            [388, d * (d < 0 ? 1.26 : 0.39), d < 0 ? -3.31 : -2.06, d < 0 ? -4.89 : -1.21],
            [392, x * d, z, d < 0 ? -5.34 : -0.97],
          ],
          a === K ? 0.85 : 0.95,
        )
      else still(a, x * d, z, -d * 2.37)
      lower(
        a,
        empty
          ? s(a === P ? 385 : 392, a === P ? 386.4 : 393.4)
          : arr
            ? s(visit + 8, visit + 9.4)
            : 1,
        x * d,
        empty && a === P ? -2.06 : z,
      )
    }
  }
  const play = hold(322, 326, 349, 352),
    read =
      hold(193, 198, 225, 226) + hold(256, 260, 281, 283) + hold(351, 355, 370, 371) + s(401, 404)
  for (const a of all) {
    const d = a === K ? -1 : a === P ? 1 : 0,
      r = a === S ? 0 : a === K ? 1 : 2
    const nod =
      beat(47 + r, 48 + r, 49 + r) +
      beat(110 + r, 111 + r, 112 + r) +
      beat(181 + r, 183 + r, 185 + r) +
      beat(240 + r, 241 + r, 242 + r) +
      beat(359 + r, 360 + r, 362 + r)
    const glance =
      hold(17, 18, 24, 26) +
      hold(60, 61, 63, 64) +
      hold(76, 77, 80, 81) +
      hold(107, 108, 110, 111) +
      hold(149, 150, 151, 152) +
      hold(212, 213, 218, 219) +
      hold(327, 329, 331, 332) +
      hold(385, 387, 390, 392)
    const bow =
      a === S
        ? 0.12 + 0.11 * read + 0.15 * pain
        : 0.34 * hold(38, 42, 59, 65) + 0.18 * read + 0.19 * hold(385, 389, 402, 404)
    a.b.rotation.x +=
      0.021 * sin(2.6 * t + r) + bow * 0.49 + 0.084 * nod - 0.12 * play * cos(t * 2 + r)
    a.b.rotation.z += 0.027 * sin(1.46 * t + r) + 0.06 * play * sin(t * 2 + r)
    a.h.rotation.x += bow - 0.095 + 0.105 * nod + 0.04 * sin(t * 2.4 + r) - 0.1 * play
    a.h.rotation.y +=
      a === S
        ? 0.32 * sin(0.68 * t) + 0.18 * hold(100, 102, 108, 110)
        : d * (0.08 + 0.46 * glance) + 0.045 * sin(t * 1.9 + r)
    if (a === S) {
      const guard = hold(264.6, 265.4, 267.9, 268.85) + hold(340, 340.8, 342.5, 343.6),
        child = hold(269, 269.52, 271.2, 272.6)
      a.h.rotation.x += 0.145 * guard - 0.13 * child
      a.h.rotation.y += 0.21 * guard - 0.27 * child
      a.b.rotation.x += 0.08 * guard - 0.05 * child
    }
    if (t >= 15 && t < 28 && a !== S)
      a.h.rotation.y =
        a === P
          ? -0.52 * hold(15.8, 16.75, 17.4, 18.3) - 0.33 * hold(22, 23, 25, 26.6)
          : 0.42 * hold(17.2, 18, 18.7, 20) + 0.36 * hold(24.4, 25.3, 26, 27.5)
    a.h.rotation.z += 0.054 * cos(t * 1.74 + r) + 0.13 * play * sin(2 * t + r)
    face(a, {
      shut: Math.max(blink(t - ((t + r * 0.9) % 4.21) + 0.53), a === S ? hold(12, 13, 46, 51) : 0),
      lid: 1 - 0.23 * read + 0.13 * play - (a === S ? 0.31 * pain : 0),
      x:
        t < 28
          ? a === P
            ? -0.63 * hold(15.5, 16.3, 17.3, 18.2)
            : 0.65 * hold(17, 17.5, 18.4, 19.5)
          : 0.24 * sin(t * 1.32 + r),
      y: -0.8 * bow,
      slant:
        0.18 * pain -
        0.12 * play +
        (a === S ? 0.38 * hold(265, 265.4, 268, 268.9) - 0.31 * hold(269, 269.5, 271.2, 272.6) : 0),
      up: 0.48 * glance + 0.46 * play,
      asym: 0.48 * sin(t + r),
    })
  }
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
}
