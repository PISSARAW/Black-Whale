export function animateRiders({
  all,
  K,
  mem,
  move,
  t,
  s,
  hip,
  hold,
  setHip,
  offK,
  offP,
  roadDialogue,
  path,
  end,
  still,
  ride,
  joint,
  limb,
  v,
  sin,
  PI,
  phase,
  run,
  duck,
  look,
  sleep,
  cos,
  beat,
  n,
  u,
  face,
  blink,
}) {
  for (const a of all) {
    const k = a === K,
      d = k ? 1 : -1
    if (mem) {
      if (k)
        move(
          a,
          [
            [194, 0.26, -1.61, 0],
            [198, 0.25, -0.13, 0],
            [200, 0.24, 0.68, 0],
            [203, 0.21, 1.19, 0],
            [219, 0.22, 2.73, 0],
          ],
          t,
          0.74,
          0.1,
        )
      else
        move(
          a,
          [
            [194, -0.61, -2.46, 0.33],
            [198, -0.61, -1.35, 0.27],
            [201, -0.49, -0.41, 0.44],
            [205, -0.31, -0.23, 0.56],
            [209, -0.28, 0.97, 0.45],
            [219, -0.29, 2.21, 0.42],
          ],
          t,
          0.68,
          0.1,
        )
      const tip = k ? s(198, 201) : s(199, 203)
      a.o.rotation.order = 'YXZ'
      a.o.rotation.x = k ? -0.24 * tip - 0.86 * s(206, 211) : 1.21 * tip + 1.23 * s(206, 211)
      a.h.rotation.x = k ? -0.38 * tip : -0.26 * tip
      const dest = hip(a)
      dest.y = k
        ? 0.74 - 1.57 * s(198, 201) - 8.6 * s(206, 218.9)
        : 0.72 - 0.51 * tip - 9.57 * s(206, 218.9)
      dest.x += d * 0.16 * s(209, 214) + (k ? 0.16 : -0.31) * hold(197, 201, 207, 212)
      a.o.rotation.z =
        d * (0.26 * tip + 0.97 * s(208, 215)) - (k ? 0.61 : 0.18) * hold(198, 201, 207, 211)
      setHip(a, dest)
    } else {
      const down = k ? offK : offP,
        on = k ? 1 : s(3.2, 8.7),
        r = on * (1 - down)
      const { talk } = roadDialogue({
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
      })

      a.h.rotation.set(
        0.025 * cos(2 * t) +
          0.18 * duck +
          (k ? 0.29 * look + 0.15 * hold(222, 232, 248, 250) : 0.47 * sleep) +
          0.086 * beat(304, 305, 307),
        k
          ? -0.67 * talk - 0.55 * hold(17, 19, 28, 30) + 0.35 * hold(77, 79, 83, 85)
          : -0.28 * talk - 0.36 * hold(292, 295, 308, 313),
        0.036 * sin(t * 1.32) + (k ? 0 : -0.29 * sleep),
      )
      if (!k && [3, 20, 24, 31, 64, 73].includes(n))
        a.h.rotation.y -=
          (0.49 - 0.15 * talk) * (1 - cos(PI * Math.min(1, Math.min(u, 1 - u) * 5))) * 0.5
      if (t >= 324) a.h.rotation.y = 0.28 * sin(t) + d * 0.38 * hold(342, 344, 348, 350)
    }
    face(a, {
      shut: Math.max(blink(t - ((t + (k ? 1.27 : 0)) % 4.54) + 0.52), k ? 0 : sleep),
      x:
        t < 75
          ? k
            ? 0.59 * beat(43, 48, 54)
            : -0.37 * beat(26, 29, 32)
          : 0.47 * sin(1.48 * t + d),
      y: -0.53 * look,
      lid: 1 + 0.16 * run + 0.19 * hold(291, 294, 305, 307) - 0.22 * hold(218, 224, 248, 251),
      slant: 0.18 * hold(194, 197, 245, 251),
      up: 0.54 * beat(112, 115, 117) + 0.87 * hold(292, 295, 304, 307),
      asym: 0.37 * sin(t + d),
    })
  }
}
