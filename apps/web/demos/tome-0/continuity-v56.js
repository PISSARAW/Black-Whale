import { travel } from './duel-v51.js'
// One continuous timeline, including the frames on both sides of each cut.
const tracks = new Map()
const sides = ['left', 'right']
const flight = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
function solve() {
  for (const [_id, frames] of tracks) {
    for (const side of sides) {
      const f = frames.map((x) => x[side])
      for (let i = 0; i < f.length; i++) {
        const a = f[i]
        if (!a) continue
        for (const k of ['shoulder', 'elbow']) {
          const rot = a[k].clone()
          let count = 0
          for (const [n, weight] of [
            [0, 20],
            [-1, 15],
            [1, 15],
            [-2, 6],
            [2, 6],
            [-3, 1],
            [3, 1],
          ]) {
            const other = f[i + n]?.[k]
            if (other) {
              count += weight
              rot.slerp(other, weight / count)
            }
          }
          const contact = [
            4.68, 6, 7.93, 9, 11.63, 12.4, 18.97, 21, 23, 25.36, 28.58, 30.47, 31.37, 32.2, 39.05,
            40.44, 42, 49, 51.46, 54, 56.76, 58.96, 60.63, 61.57, 62.5, 82.2, 88,
          ]
          const keep = contact.reduce(
            (m, t) => Math.max(m, Math.exp(-(((a.t - t) / 0.11) ** 2))),
            0,
          )
          a[k + 'Goal'] = rot.slerp(a[k], keep)
        }
      }
      // Break up a moving ground contact into successive plants. Use the
      // nearby airborne frames for take-off and landing, even across a cut.
      let start = 0
      while (start < f.length) {
        if (!f[start] || f[start].floor > 0.066) {
          start++
          continue
        }
        let end = start
        while (end + 1 < f.length && f[end + 1]?.floor <= 0.066) end++
        let bad = false
        for (let i = start + 1; i <= end; i++) {
          if (
            Math.max(f[i].floor, f[i - 1].floor) < 0.032 &&
            flight(f[i].foot, f[i - 1].foot) > 0.009
          )
            bad = true
        }
        if (bad) {
          const marks = [start]
          for (let i = start + 1; i <= end; i++) {
            const last = marks.at(-1)
            if (i - last >= 7 && flight(f[i].foot, f[last].foot) > 0.175)
              marks.push(Math.min(end, i + 2))
          }
          if (end - marks.at(-1) > 3 && flight(f[end].foot, f[marks.at(-1)].foot) > 0.085)
            marks.push(end)
          const anchors = marks.map((m, _i) => {
            const h = Math.min(m + 2, end)
            return f[h].foot.clone()
          })
          for (let i = start; i <= end; i++) f[i].goal = anchors[0]
          for (let k = 1; k < marks.length; k++) {
            const stop = marks[k],
              begin = Math.max(marks[k - 1], stop - 9),
              a = anchors[k - 1],
              b = anchors[k]
            for (let j = begin + 1; j < stop; j++) {
              const r = (j - begin) / (stop - begin)
              f[j].goal = a.clone().lerp(b, r * r * (3 - 2 * r))
              f[j].lift = Math.max(0, 0.012 + 0.118 * Math.sin(Math.PI * r) - f[j].floor)
            }
            for (let j = stop; j <= end; j++) f[j].goal = b
          }
          for (const [edge, d] of [
            [start, -1],
            [end, 1],
          ]) {
            const off = f[edge].goal.clone().sub(f[edge].foot)
            for (let k = 1; k < 5; k++) {
              const a = f[edge + k * d]
              if (!a || a.floor <= 0.066) break
              a.goal = a.foot.clone().addScaledVector(off, (1 - k / 5) ** 2)
            }
          }
        }
        start = end + 1
      }
    }
  }
}
function leg(...[ctx, a, b, c, goal]) {
  const { T, pos, save } = ctx
  const q = new T.Quaternion(),
    root = pos(a),
    mid = pos(b),
    end = pos(c)
  const l = mid.distanceTo(root),
    r = mid.distanceTo(end)
  const dir = goal.clone().sub(root),
    d = Math.min(l + r - 0.0001, Math.max(Math.abs(l - r) + 0.001, dir.length()))
  dir.normalize()
  const along = (l * l + d * d - r * r) / (2 * d)
  const axis = end.sub(root).normalize(),
    pole = mid.sub(root)
  pole
    .addScaledVector(axis, -pole.dot(axis))
    .normalize()
    .applyQuaternion(q.setFromUnitVectors(axis, dir))
  if (
    ctx.record.ref === 'P45.V5-11' &&
    c.name === 'foot-left' &&
    ctx.K.o.getObjectByName('foot-left') === c
  ) {
    const hint = ctx.v(0.82, 1.32, -0.05)
    hint.addScaledVector(dir, -hint.dot(dir)).normalize()
    const w = Math.max(0, Math.min(1, (ctx.t - 31.29) / 0.16, (32.94 - ctx.t) / 0.18))
    pole.lerp(hint, w).normalize()
  }
  const upper = dir
    .clone()
    .multiplyScalar(along)
    .addScaledVector(pole, Math.sqrt(Math.max(0, l * l - along * along)))
  const heading = c.getWorldQuaternion(new T.Quaternion())
  function align(bone, child, vec) {
    save(bone)
    const local = vec.normalize().applyQuaternion(bone.parent.getWorldQuaternion(q).invert())
    bone.quaternion.premultiply(
      q.setFromUnitVectors(
        child.position.clone().normalize().applyQuaternion(bone.quaternion),
        local,
      ),
    )
  }
  align(a, b, upper.clone())
  align(b, c, dir.multiplyScalar(d).sub(upper))
  save(c)
  c.quaternion.copy(b.getWorldQuaternion(q).invert()).multiply(heading)
}
export function continuityPass(ctx) {
  const { K, P, B, R, L, crowd, watcher, pos, sole, shift, v, save, record, u } = ctx
  const index = record.offset + Math.round(u * (record.n - 1))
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
    if (!tracks.has(id)) tracks.set(id, [])
    const frames = tracks.get(id),
      frame = (frames[index] ??= {})
    const legs = []
    for (const side of sides) {
      const joint = (k) => o.getObjectByName(k + '-' + side)
      const foot = joint('foot'),
        shoulder = joint('shoulder'),
        elbow = joint('elbow')
      if (window.building) {
        frame[side] = {
          t: ctx.t,
          foot: pos(foot),
          floor: sole([foot]),
          shoulder: shoulder.quaternion.clone(),
          elbow: elbow.quaternion.clone(),
        }
        window.solveMotion = solve
        continue
      }
      const a = frame[side]
      for (const [bone, key] of [
        [shoulder, 'shoulderGoal'],
        [elbow, 'elbowGoal'],
      ]) {
        save(bone)
        bone.quaternion.copy(a[key])
      }
      const goal = (a.goal || a.foot).clone()
      goal.y = a.foot.y + (a.lift || 0)
      if (id === 'K' && side === 'left' && ctx.t > 31.29 && ctx.t < 32.94) {
        const flightPath = travel(
          [
            [31.29, -0.8, 0.17, 1.27],
            [31.49, -0.82, 0.21, 1.24],
            [31.77, -0.7, 0.57, 1.34],
            [32.02, -0.35, 0.96, 1.45],
            [32.2, -0.2, 1.13, 1.45],
            [32.4, -0.08, 0.96, 1.49],
            [32.64, -0.16, 0.52, 1.42],
            [32.84, -0.04, 0.21, 1.52],
            [32.94, -0.02, 0.14, 1.53],
          ],
          ctx.t,
        )
        const w = Math.min(1, (ctx.t - 31.29) / 0.14, (32.94 - ctx.t) / 0.12)
        goal.lerp(v(...flightPath), w)
        a.goal = goal
        const ankle = joint('foot'),
          base = ankle.getWorldQuaternion(new ctx.T.Quaternion())
        const heading = new ctx.T.Quaternion().setFromEuler(new ctx.T.Euler(-0.33, 1.14, 0, 'YXZ'))
        save(ankle)
        ankle.quaternion
          .copy(ankle.parent.getWorldQuaternion(new ctx.T.Quaternion()).invert())
          .multiply(base.slerp(heading, w))
      }
      legs.push({ side, hip: joint('hip'), knee: joint('knee'), foot, goal, active: !!a.goal })
    }
    if (window.building) continue
    let drop = 0
    for (const { hip, knee, foot, goal } of legs) {
      const base = pos(hip),
        length = base.distanceTo(pos(knee)) + pos(knee).distanceTo(pos(foot))
      drop = Math.max(
        drop,
        base.y - goal.y - Math.sqrt(Math.max(0, length ** 2 - flight(base, goal) ** 2)),
      )
    }
    drop = Math.min(0.095, drop)
    if (drop) shift({ o }, v(0, -drop, 0))
    for (const { hip, knee, foot, goal, active } of legs)
      if (active || drop) leg(ctx, hip, knee, foot, goal)
    for (const k of legs) {
      if (!k.active && !drop) continue
      const target = k.goal.clone()
      for (let j = 0; j < 4; j++) {
        const error = k.goal.clone().sub(pos(k.foot))
        if (error.length() < 0.0006) break
        target.add(error.clampLength(0, 0.035))
        leg(ctx, k.hip, k.knee, k.foot, target)
      }
    }
    const low = sole(legs.map((l) => l.foot))
    if (low < 0.004) shift({ o }, v(0, 0.006 - low, 0))
    for (const k of legs) {
      const prev = frames[index - 1]?.[k.side]?.support
      let foot = pos(k.foot),
        ground = sole([k.foot])
      if (prev && ground < 0.028 && flight(foot, prev) > 0.01 && flight(foot, prev) < 0.115) {
        // Secondary correction for a support that settled early because of
        // the shoe angle. Constrain the ankle, preserving knee and shoe rotation.
        const dest = prev.clone()
        dest.y = foot.y
        const base = pos(k.hip),
          length = base.distanceTo(pos(k.knee)) + pos(k.knee).distanceTo(foot)
        const sag = base.y - dest.y - Math.sqrt(Math.max(0, length ** 2 - flight(base, dest) ** 2))
        if (sag > 0.0001 && sag < 0.055) {
          const other = legs.find((l) => l !== k),
            otherEnd = pos(other.foot)
          shift({ o }, v(0, -sag, 0))
          leg(ctx, other.hip, other.knee, other.foot, otherEnd)
        }
        const target = dest.clone()
        for (let n = 0; n < 4; n++) {
          leg(ctx, k.hip, k.knee, k.foot, target)
          const error = dest.clone().sub(pos(k.foot))
          if (error.length() < 0.0006) break
          target.add(error.clampLength(0, 0.028))
        }
        foot = pos(k.foot)
        ground = sole([k.foot])
      }
      frame[k.side].support = ground < 0.028 ? foot : null
      if (prev && ground < 0.028 && flight(foot, prev) > 0.012 && window.measure) {
        ;(K.stat.residual ??= []).push([
          index,
          id,
          k.side,
          flight(prev, foot),
          ground,
          flight(prev, k.goal),
          drop,
        ])
      }
    }
    const finalFloor = sole(legs.map((l) => l.foot))
    if (finalFloor < 0.004) shift({ o }, v(0, 0.006 - finalFloor, 0))
    for (const k of legs) {
      const foot = pos(k.foot),
        prev = frames[index - 1]?.[k.side]?.support
      const ground = sole([k.foot])
      if (ground < 0.028 && prev && flight(foot, prev) > 0.01) {
        const pinned = prev.clone()
        pinned.y = foot.y
        const target = pinned.clone()
        for (let n = 0; n < 4; n++) {
          leg(ctx, k.hip, k.knee, k.foot, target)
          const error = pinned.clone().sub(pos(k.foot))
          if (error.length() < 0.001) break
          target.add(error.clampLength(0, 0.02))
        }
      }
    }
    const bottom = sole(legs.map((l) => l.foot))
    if (bottom < 0.004) shift({ o }, v(0, 0.006 - bottom, 0))
    for (const k of legs) frame[k.side].support = sole([k.foot]) < 0.028 ? pos(k.foot) : null
  }
}
