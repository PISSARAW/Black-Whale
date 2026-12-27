export function animateFamily({
  all,
  sin,
  t,
  K,
  think,
  E,
  beat,
  D,
  face,
  blink,
  hold,
  record,
  M,
  read,
  rig,
  joint,
  v,
  save,
}) {
  for (const [i, a] of all.entries()) {
    const phase = i * 1.72
    a.h.rotation.x += 0.019 * sin(t * 2.35 + phase)
    a.h.rotation.y += 0.026 * sin(t * 1.58 + phase)
    const f = a === K ? think : 0,
      shock =
        a === E
          ? beat(148, 148.75, 152)
          : a === D
            ? beat(197, 199, 202)
            : a === K
              ? beat(232, 235, 239)
              : 0
    face(a, {
      shut: Math.max(
        blink(...Array.from({ length: 44 }, (_, j) => j * 5.67 + 0.51 + (phase % 4))),
        a === K
          ? Math.max(
              hold(84.32, 84.68, 85.22, 85.56),
              blink(38, 51, 115, 146.8, 184.6, 191.2, 218, 234.53),
            )
          : 0,
      ),
      lid: (a === D ? 0.78 : 1) - 0.23 * f + 0.19 * shock,
      up: 0.9 * shock + 0.42 * beat(38, 39, 41),
      slant: 0.18 * f + (a === D ? 0.16 : 0),
      asym: f * 0.68,
      x:
        record.restore === 'famille'
          ? a === K
            ? -0.71 * hold(23, 24, 28, 30)
            : a === M
              ? -0.43 * hold(24, 25, 30, 32)
              : 0.39 * hold(22, 23, 26, 29)
          : a === K
            ? 0.62 * read * sin(t * 2.8)
            : 0.19 * sin(t + phase),
      y: a === K ? -0.41 * read : 0,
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
