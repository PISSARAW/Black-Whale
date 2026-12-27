export function moveCrowd({
  crowd,
  s,
  p,
  sin,
  t,
  save,
  record,
  pi,
  reach,
  B,
  v,
  pos,
  joint,
  R,
  limb,
}) {
  crowd.position.z = -11 + 5.25 * s(67, 94) - 0.42 * s(101, 103)
  for (const [i, o] of crowd.children.entries()) {
    const flinch = p(100 + i * 0.2, 101.7 + i * 0.2, 105 + i * 0.2)
    o.rotation.x = -0.11 * flinch
    const head = o.getObjectByName('manga-face')?.parent
    if (head) head.rotation.y = 0.09 * sin(t + i) + 0.28 * flinch
    for (const [j, side] of ['left', 'right'].entries()) {
      const sh = o.getObjectByName('shoulder-' + side)
      if (sh && i >= 2) {
        save(sh)
        sh.rotation.x -= 0.29 * flinch + 0.21 * s(88 + i, 93 + i)
      }
      const hip = o.getObjectByName('hip-' + side)
      if (record.staging && t >= 66 && hip) {
        const phase = s(67, 94) * 16 * pi - s(101, 103) * 2 * pi
        const gait = (j ? 1 : -1) * Math.sin(phase)
        save(hip)
        hip.rotation.x = (i === 7 ? 0.31 : 0.23) * gait
        const knee = o.getObjectByName('knee-' + side)
        if (knee) {
          save(knee)
          knee.rotation.x +=
            0.24 * Math.max(0, (j ? 1 : -1) * sin(phase - 0.65)) * Math.min(1, Math.abs(gait) * 3)
        }
      } else if (hip && i >= 2)
        hip.rotation.x = (j ? 1 : -1) * 0.21 * sin(5 * t + i) * (s(68, 73) - s(89, 94))
    }
  }
  // Link the witness's hands to the pendant, and the fallen men to the ground.
  const woman = crowd.children[0]
  const forearm = woman.getObjectByName('elbow-left'),
    arm = woman.getObjectByName('shoulder-left')
  arm.rotation.set(-0.42 - 0.26 * s(94, 103), 0, -0.17)
  forearm.rotation.set(-1.69, 0, 0.62)
  if (record.departure && t > 71 && t < 77) {
    reach(B, 'left', v(-2.13, 0.052, 0.42), s(71.9, 73.35) * (1 - s(74.98, 75.95)))
    reach(B, 'right', pos(joint(B, 'knee-right')).add(v(0.01, 0.085, 0.02)), p(73.55, 75.32, 76.96))
  } else if (t > 73 && t < 77) reach(B, 'left', v(-1.83, 0.07, 0.37), p(73, 74.9, 77))
  if (t > 87 && t < 104) {
    const effort = p(87, 92, 95) + p(95, 98, 104)
    if (record.continuity) {
      const rise = s(87, 88.18) * (1 - s(102.72, 104))
      const thigh = joint(R, 'hip-left'),
        calf = joint(R, 'knee-left')
      thigh.rotation.x += (-0.26 - 0.63 * effort - thigh.rotation.x) * rise
      thigh.rotation.z += (0.18 - thigh.rotation.z) * rise
      calf.rotation.x += (0.42 + 0.86 * effort - calf.rotation.x) * rise
    } else {
      limb(R, 'knee-left', 0.42 + 0.86 * effort)
      limb(R, 'hip-left', -0.26 - 0.63 * effort, 0.18)
    }
    R.b.rotation.x += 0.23 * effort
    R.h.rotation.x += 0.41 * effort
    if (record.departure) {
      // Keep the near arm clear of the dirt as he tries to prop himself up.
      const brace = s(92.1, 94.6) * (1 - s(100.2, 103.6))
      for (const [sign, side] of [
        [-1, 'left'],
        [1, 'right'],
      ]) {
        const sh = joint(R, 'shoulder-' + side),
          el = joint(R, 'elbow-' + side)
        sh.rotation.x += (-0.19 - 0.065 * effort - sh.rotation.x) * brace
        sh.rotation.z += (sign * (0.32 + 0.045 * effort) - sh.rotation.z) * brace
        const fold = sign > 0 ? s(94, 97.8) : 0
        el.rotation.x += (-0.12 - 0.33 * fold - el.rotation.x) * brace
        el.rotation.z += (-sign * 1.72 * fold - el.rotation.z) * brace
      }
    }
    const reachWeight = record.departure ? effort * (1 - s(92, 94.6) + s(100.2, 103.6)) : effort
    reach(R, 'left', pos(R.b).add(v(0.23, -0.25, 0.34)), reachWeight)
    reach(R, 'right', pos(R.b).add(v(-0.21, -0.24, -0.31)), reachWeight)
  }
}
