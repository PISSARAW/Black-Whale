export function roadDialogue({
  path,
  t,
  k,
  move,
  a,
  end,
  still,
  hip,
  ride,
  r,
  joint,
  limb,
  v,
  sin,
  PI,
  setHip,
  phase,
  hold,
  run,
  duck,
  look,
  sleep,
}) {
  const x = path(t, 0)[0],
    z = path(t, 0)[1]
  const X = k ? x - 1.31 : x - 1.26,
    Z = k ? z + 0.28 : z - 0.49
  if (t >= 320) {
    move(
      a,
      k
        ? [
            [320, X, Z, 1.57],
            [325, X, Z, 1.57],
            [329, -2.46, end + 1.24, 0.12],
            [334, -1.19, end + 2.55, 1.39],
            [338, 0.13, end + 2.69, 1.12],
            [344, -0.87, end + 3.26, -1.46],
            [348, -0.87, end + 3.26, 0],
            [355, -0.71, end + 9, 0],
          ]
        : [
            [320, X, Z, 1.57],
            [331, X, Z, 1.57],
            [339, -2.18, end + 2.72, 0.24],
            [347, -1.98, end + 3.25, 0.84],
            [355, -1.84, end + 8.87, 0],
          ],
      t,
      0.84,
      0.105,
    )
  } else still(a, x - 1.94, z - 0.58, 1.54)
  const base = hip(a)
  a.o.rotation.y += (ride.yaw - a.o.rotation.y) * r
  for (const [i, key] of ['left', 'right'].entries()) {
    const side = i ? 1 : -1
    for (const [name, rx, rz] of [
      ['hip', -0.54, side * 1.34],
      ['knee', 0.96, -side * 0.68],
      ['foot', -0.32, -side * 0.21],
    ]) {
      const m = joint(a, name + '-' + key)
      limb(a, name + '-' + key, m.rotation.x * (1 - r) + rx * r, m.rotation.z * (1 - r) + rz * r)
    }
  }
  const point = ride.body.localToWorld(v(0, 0.746, k ? 0.094 : -0.44))
  base.lerp(point, r)
  base.y += 0.49 * sin(PI * r)
  setHip(a, base)
  const sway = ride.gait * (k ? 0.046 : 0.061) * sin(phase - (k ? 0 : 0.76))
  const talk =
    hold(9, 11, 15, 16) +
    hold(93, 95, 98, 101) +
    hold(112, 114, 119, 120) +
    hold(182, 185, 188, 192) +
    hold(238, 242, 248, 250) +
    hold(257, 258, 264, 267)
  a.b.rotation.set(
    (0.049 + 0.153 * run + sway + 0.47 * duck + (k ? 0.15 * look : 0.26 * sleep)) * r,
    -0.15 * talk * r,
    0.034 * sin(phase) * ride.gait * r,
  )
  return { talk }
}
