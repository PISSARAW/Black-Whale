export function forestActing({
  hold,
  role,
  office,
  still,
  sin,
  t,
  joint,
  reach,
  pos,
  v,
  K,
  s,
  P,
  limb,
  shift,
  sole,
  beat,
  face,
  blink,
  path,
  travel,
  record,
  tau,
  ride,
  all,
  road,
  end,
  move,
  hip,
  PI,
  cos,
  rig,
  save,
}) {
  const sorrow = hold(35, 42, 76, 88),
    wonder = hold(95, 99, 107, 112),
    turn = hold(82, 85, 89, 92) + hold(105, 109, 116, 119) + hold(148, 151, 161, 165)
  const laugh = hold(154, 157, 161, 165),
    offer = hold(78, 88, 109, 113),
    inspect = hold(90, 95, 105, 109)
  const D = role('lukso-elder')
  if (office) {
    still(D, 0, -1.98, 0.08)
    D.h.rotation.y = 0.18 * sin(t * 1.3)
    D.h.rotation.x = 0.14
    const cell = joint(D, 'Téléphone')
    cell.visible = t < 129
    if (t < 129) reach(D, 'right', pos(cell).add(v(0, -0.074, 0.039)), 1)
    K.o.visible = t >= 129
    still(K, 0.57, 0.97, -2.67)
    K.h.rotation.x = 0.49 * s(129, 133)
    still(P, t < 129 ? 2.54 : -0.71, t < 129 ? -0.41 : 0.56, t < 129 ? -1.42 : 0.42)
    const down = hold(130, 135, 143, 147)
    for (const side of ['left', 'right']) {
      limb(P, 'hip-' + side, -0.29 - 1.05 * down, side === 'left' ? -0.14 : 0.14)
      limb(P, 'knee-' + side, 0.58 + 2.03 * down)
      limb(P, 'foot-' + side, -0.29 - 0.98 * down)
    }
    shift(P, v(0, 0.092 - sole(P.feet), 0))
    P.b.rotation.x = 0.63 * down
    P.h.rotation.set(0.16 + 0.51 * down, -0.57 * beat(124, 126, 129) + 0.47 * s(144, 147), 0)
    face(P, {
      shut: blink(125, 132, 142, 146),
      x: -0.64 * beat(124, 126, 128),
      up: 0.54 * beat(125, 126, 128),
    })
  } else {
    const [x, z] = path(travel(record, t), 0),
      phase = tau * ride.f
    for (const a of all) {
      const k = a === K,
        d = k ? -1 : 1,
        r = k ? hold(14, 17, 185, 188) : hold(17.25, 21.5, 189, 192)
      const X = path(10, 0)[0],
        Z = road(10),
        off = path(232, 0)[0]
      const keys = [
        [0, d * 0.56, 2.9, 0],
        [5, d * 0.61, 8.52, 0],
        [9, X + d * 1.24, Z + 0.92, -d * 1.33],
        [13, X + d * 0.84, Z + (k ? 0.13 : -0.51), -d * 1.56],
        [22, X + d * 0.84, Z + (k ? 0.13 : -0.51), -d * 1.56],
        [184, off + d * 1.15, end + (k ? 0.13 : -0.51), d * 1.55],
        [k ? 188 : 192, off + d * 1.15, end + (k ? 0.13 : -0.51), d * 1.55],
        [k ? 189 : 193, off + d * 1.27, end + 0.12, 0],
        [196, d * 0.69, end + 2.01, 0],
        [199, d * 0.69, end + 2.01, 0],
        [204, d * 0.58, end + 6.78, 0],
      ]
      if (r === 1) still(a, x, z, 0)
      else move(a, keys, t, k ? 0.78 : 0.85, 0.105)
      const ground = hip(a)
      a.o.rotation.y += (ride.yaw - a.o.rotation.y) * r
      for (const [i, key] of ['left', 'right'].entries()) {
        const side = i ? 1 : -1
        for (const [name, rx, rz] of [
          ['hip', -0.54, side * 1.34],
          ['knee', 0.96, -side * 0.68],
          ['foot', -0.32, -side * 0.21],
        ]) {
          const m = joint(a, name + '-' + key)
          limb(
            a,
            name + '-' + key,
            m.rotation.x * (1 - r) + rx * r,
            m.rotation.z * (1 - r) + rz * r,
          )
        }
      }
      const point = ride.body.localToWorld(v(0, 0.746, k ? 0.094 : -0.44))

      const lift = !k && t < 22 ? hold(17, 18.05, 19.5, 21.5) : 0
      ground.lerp(point, r)
      ground.y += 0.185 * sin(PI * r) + 0.082 * lift - 0.063 * (!k ? beat(16.6, 17.26, 17.97) : 0)
      shift(a, ground.sub(hip(a)))
      const tired = beat(4, 7, 12),
        lean = sin(phase - (k ? 0 : 0.67)) * (k ? 0.039 : 0.053) * ride.gait
      a.b.rotation.x +=
        0.16 * lift +
        0.4 * sin(PI * r) +
        0.18 * (k ? beat(13, 14, 15) : beat(16, 17.3, 18.6)) +
        r * (0.06 + lean + (k ? 0.126 * sorrow : 0.075 * offer) + 0.054 * laugh * sin(10 * t)) +
        (k ? 0 : 0.19 * tired)
      a.b.rotation.y += r * (k ? 0.29 * turn : 0.13 * offer)
      a.h.rotation.set(
        0.033 * sin(2 * t) +
          (k ? 0.27 * sorrow + 0.2 * inspect - 0.16 * wonder : 0.23 * tired + 0.14 * offer) +
          0.072 * laugh * sin(10 * t - 0.48),
        d * -0.62 * hold(8, 10, 12, 14) + (k ? 0.86 * turn : 0.26 * offer) + 0.062 * sin(1.13 * t),
        0.04 * cos(t) + 0.09 * laugh,
      )
      if (record.restore === 'force') {
        const back = hold(72, 73, 75, 77) + hold(108, 112, 120, 124)
        a.b.rotation.y = k ? 0.19 * back : 0.08
        a.h.rotation.set(
          (k ? 0.21 + 0.32 * beat(77, 83, 90) - 0.22 * back : 0.13 + 0.12 * beat(102, 106, 109)) +
            0.044 * sin(t * 2.7),
          k ? 0.64 * back : 0.23 + 0.11 * sin(t * 0.71),
          0.06 * sin(t),
        )
        face(a, {
          shut: Math.max(
            blink(t - ((t + (k ? 1.31 : 0)) % 4.73) + 0.49),
            k ? 0.82 * beat(99, 100, 101) : 0,
          ),
          lid: k ? 0.84 + 0.23 * back - 0.18 * beat(119, 121, 125) : 0.94,
          up: 0.35 * back + 0.38 * beat(109, 111, 114),
          slant: k ? -0.18 : -0.14,
          x: k ? 0.63 * back : -0.18,
          y: k ? -0.57 : 0,
        })
        continue
      }
      face(a, {
        shut: Math.max(blink(t - ((t + (k ? 1.45 : 0)) % 4.36) + 0.56, 97.3, 103.5), 0.79 * laugh),
        x: k ? 0.82 * turn : -0.39 * turn,
        y: k ? -0.6 * sorrow : 0,
        lid: 1 + (k ? 0.22 * wonder - 0.26 * sorrow : -0.21 * tired),
        up: 0.76 * wonder,
        slant: k ? -0.22 * sorrow : -0.16 * offer,
        asym: 0.34 * sin(t),
      })
    }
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
      a.o.traverse((m) => {
        if (m.name === 'manga-neck') m.visible = false
      })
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
  return { D }
}
