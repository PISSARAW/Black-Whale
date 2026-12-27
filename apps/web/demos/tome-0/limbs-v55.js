const history = new WeakMap()
export function survey({ K, P, B, R, L, crowd, watcher, t, pos, sole }) {
  const report = (K.stat.limbs ??= {})
  for (const [id, o] of Object.entries({
    K: K.o,
    P: P.o,
    B: B.o,
    R: R.o,
    L: L.o,
    ...crowd.children,
    W: watcher.children[0],
  })) {
    if (id === 'W' && !watcher.visible) continue
    const row = (report[id] ??= { frames: 0, slide: 0, peak: 0, elbow: 0, ground: 0, fold: 0 })
    row.frames++
    const prev = history.get(o) || {},
      next = {}
    for (const side of ['left', 'right']) {
      const nodes = ['shoulder', 'elbow', 'hand', 'foot'].map((k) =>
        o.getObjectByName(k + '-' + side),
      )
      if (nodes.some((x) => !x)) {
        row.missing = true
        continue
      }
      const [sh, el, h, f] = nodes.map(pos),
        y = sole([nodes[3]])
      const last = prev[side]
      if (y < -0.01) row.ground++
      if (sh.clone().sub(el).angleTo(h.clone().sub(el)) < 0.32) row.fold++
      if (last) {
        const d = h.distanceTo(last.h),
          e = el.distanceTo(last.el)
        if (d > row.peak) {
          row.peak = d
          row.hit = t
        }
        if (e > row.elbow) {
          row.elbow = e
          row.when = t
        }
        if (y < 0.028 && last.y < 0.028 && Math.hypot(f.x - last.f.x, f.z - last.f.z) > 0.012)
          row.slide++
      }
      next[side] = { el, h, f, y }
    }
    history.set(o, next)
  }
}

// Transport the elbow plane along the wrist arc in the actor frame.
// At zero influence the shoulder and elbow exactly match the incoming pose.
export function gesture({ a, side, target, alpha, T, pos, v, joint, save }) {
  const arm = joint(a, 'shoulder-' + side),
    el = joint(a, 'elbow-' + side),
    hand = joint(a, 'hand-' + side)
  const base = pos(arm),
    l = base.distanceTo(pos(el)),
    r = pos(el).distanceTo(pos(hand))
  const rest = pos(hand).sub(base),
    dir = rest.clone().lerp(target.clone().sub(base), alpha)
  const q = new T.Quaternion(),
    out = v(side === 'left' ? -1 : 1, 0, -0.17).applyQuaternion(a.o.getWorldQuaternion(q))
  dir.addScaledVector(out, 0.24 * alpha * (1 - alpha))
  const d = Math.min(l + r - 0.002, Math.max(dir.length(), Math.abs(l - r) + 0.055))
  if (dir.length() < 0.001) return
  dir.normalize()
  rest.normalize()
  const along = (l * l + d * d - r * r) / (2 * d)
  const pole = pos(el).sub(base)
  pole.addScaledVector(rest, -pole.dot(rest)).normalize()
  pole.applyQuaternion(q.setFromUnitVectors(rest, dir))
  const hint = out.add(v(0, -0.67, 0))
  hint.addScaledVector(dir, -hint.dot(dir))
  pole.addScaledVector(hint, 0.45 * alpha).normalize()
  const first = dir
    .clone()
    .multiplyScalar(along)
    .addScaledVector(pole, Math.sqrt(Math.max(0, l * l - along * along)))

  save(arm)
  save(el)
  function align(b, c, x) {
    const local = x.normalize().applyQuaternion(b.parent.getWorldQuaternion(q).invert())
    const rest = c.position.clone().normalize().applyQuaternion(b.quaternion)
    b.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(rest, local))
  }
  align(arm, el, first.clone())
  align(el, hand, dir.multiplyScalar(d).sub(first))
}

// Sample the same path used by the extras, on either side of a planted step.
export function walkCrowd({ crowd, t, T, v, pos, sole, shift, save, smooth, plant, joint }) {
  for (const [i, o] of crowd.children.entries()) {
    const a = { o, feet: ['left', 'right'].map((k) => o.getObjectByName('foot-' + k)) }
    const delay = [0.45, 0.45, 1.1, 0.1, 1.63, 0.83, 0.26, 0.26][i]
    const at = (time) => {
      const s = (a, b) => smooth(time, a + delay, b + delay)
      const z =
        s(3, 10) -
        0.4 * s(12.4, 13.7) +
        s(17, 24) -
        0.52 * s(32.2, 33.77) +
        0.71 * s(39, 44) -
        1.12 * s(56, 61) -
        0.67 * s(62.5, 65.1)
      return [
        i >= 2 && i <= 5 ? (i % 2 ? 1 : -1) * 0.21 * z : 0,
        z * (i < 2 ? 0.83 : i < 6 ? 1.32 : 0.98) +
          5.25 * smooth(time, 67, 94) -
          0.42 * smooth(time, 101, 103),
      ]
    }
    const [x, z] = at(t),
      origin = pos(o)
    const w = {
      active: 1,
      lead: 0,
      cycle: i === 7 ? 0.65 : 0.94,
      mark: (time, sign) => {
        const [dx, dz] = at(time)
        return v(origin.x + dx - x + sign * (i === 7 ? 0.089 : 0.14), 0, origin.z + dz - z)
      },
    }
    for (const name of ['left', 'right']) {
      for (const k of ['hip', 'knee', 'foot']) save(joint(a, k + '-' + name))
      const speed = (at(t + 0.075)[1] - at(t - 0.075)[1]) / 0.15
      const arm = joint(a, 'shoulder-' + name)
      if (i >= 2 && i !== 6) {
        save(arm)
        arm.rotation.x -=
          (name === 'left' ? -1 : 1) *
          Math.min(0.27, Math.abs(speed) * 0.66) *
          Math.sin((2 * Math.PI * t) / w.cycle)
      }
    }
    plant({ a, T, v, t, w, sole, pos, joint, shift, smooth, bend: 0, lift: 0, fall: 0 })
    shift(a, v(0, 0.009 - sole(a.feet), 0))
  }
}
