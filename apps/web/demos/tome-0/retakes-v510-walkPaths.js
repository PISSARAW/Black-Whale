export function walkPaths({
  move,
  K,
  t,
  P,
  beat,
  s,
  hold,
  face,
  blink,
  reach,
  chest,
  v,
  L,
  B,
  R,
  limb,
  joint,
  pin,
  shift,
  sole,
  pos,
  head,
}) {
  move(
    K,
    [
      [0, -0.26, 1.98, 0],
      [1.6, -0.32, 2.38, 0.05],
      [2.5, -0.32, 2.38, 1.2],
      [4.6, -0.39, 1.94, 3.04],
      [60, -0.39, 1.94, 3.04],
    ],
    t,
    0.86,
    0.108,
  )
  move(
    P,
    [
      [0, 0.52, 2.38, 0.04],
      [1.1, 0.69, 2.63, -0.2],
      [3.6, 0.95, 2.23, -2.94],
      [30.88, 0.95, 2.23, -2.94],
      [34.97, 0.45, -0.91, -2.86],
      [47.85, 0.45, -0.91, -2.86],
      [48.96, 0.51, -0.71, -0.08],
      [50.42, 0.73, 0.65, 0.16],
      [52.21, 0.95, 2.23, 0.23],
      [53.84, 0.95, 2.23, 3.34],
      [60, 0.95, 2.23, 3.34],
    ],
    t,
    0.64,
    0.102,
  )
  const accuse = beat(22.84, 24.27, 28.28),
    surprise = beat(6.48, 7.99, 10.48),
    shame = beat(27.5, 29.89, 32.1),
    _after = s(52.125, 58.5)
  K.h.rotation.y +=
    0.57 * beat(0.58, 1.7, 3.55) -
    0.49 * accuse -
    0.52 * beat(30.58, 31.86, 35.9) -
    0.65 * beat(49.88, 51.57, 54.3)
  P.h.rotation.y -=
    0.53 * beat(0.07, 1.18, 2.81) - 0.67 * beat(24, 25.9, 29) - 0.51 * beat(48.5, 50, 51.69)
  K.h.rotation.x +=
    0.18 * (1 - s(3, 5)) +
    0.17 * hold(4, 5, 11, 14) -
    0.16 * surprise -
    0.1 * accuse +
    0.22 * s(51, 53)
  P.h.rotation.x +=
    0.13 * surprise +
    0.28 * beat(24.6, 28, 30.7) +
    0.42 * beat(30.68, 31.46, 33.92) -
    0.37 * hold(34, 35.1, 46.6, 47.43)
  K.b.rotation.x += 0.114 * accuse - 0.064 * surprise
  face(K, {
    shut: blink(1.7, 5.1, 9.3, 13.4, 19, 23.1, 29, 33, 40, 47, 51.5, 55),
    lid: 1 + 0.16 * surprise - 0.16 * accuse,
    slant: 0.26 * accuse,
    up: 0.8 * surprise,
    iris: 1 - 0.23 * surprise,
    x: -0.64 * accuse,
  })
  face(P, {
    shut: blink(1, 4, 9, 15, 20, 25, 30, 35, 39.86, 46, 49, 53),
    lid: 1 - 0.18 * shame,
    slant: 0.21 * hold(32, 34, 41, 43),
    y: 0.72 * hold(34, 35, 46, 47),
  })
  reach(K, 'left', chest(K).add(v(0.23, 0.095, -0.31)), 0.92 * accuse)
  for (const [i, a] of [L, B, R].entries()) {
    const x = [0, -1.98, 2.28][i],
      z = [-1.71, -1.8, -1.22][i],
      y = [0, 1.52, -1.49][i],
      side = i === 1 ? -1 : 1
    const start = [9, 14.4, 20.5][i],
      sit = i ? s(start, start + 2.7) : 1,
      tuck = s(start + 2, start + 4.1),
      up = s(start + 4.2, start + 6.34)
    const yaw = y * (1 - s(start + 6.5, start + 8.9))
    const path = [
      [0, x, z, yaw],
      [55.125 + i * 0.4, x, z, yaw],
      [58.125 + i * 0.5, x + side * (i ? 0.7 : 1.04), z - 0.1, -0.27 * side],
      [60, x + side * (i ? 0.7 : 1.04), z - 0.1, -0.27 * side],
    ]
    move(a, path, t, 1.2, 0.15)
    if (up < 1) {
      const tilt = -1.43 * (1 - sit) + 0.39 * beat(start + 2.3, start + 4.51, start + 6.34)
      a.o.rotation.set(tilt, yaw, 0, 'YXZ')
      for (const [k, d] of [
        ['left', -1],
        ['right', 1],
      ]) {
        const fold = s(start + 2.1 + d * 0.23, start + 4.1 + d * 0.1)
        const hip = (-1.5 - 0.44 * sit - 0.62 * fold) * (1 - up) - 0.29 * up,
          knee = (0.27 + 0.44 * sit + 1.53 * fold) * (1 - up) + 0.58 * up
        limb(a, 'hip-' + k, hip - tilt, d * (0.08 + 0.18 * (1 - up)))
        joint(a, 'hip-' + k).rotation.y = (i ? 0 : 0.83) * (1 - tuck)
        limb(a, 'knee-' + k, knee)
        limb(a, 'foot-' + k, -(hip + knee) * tuck - 0.29 * (1 - tuck))
        limb(
          a,
          'shoulder-' + k,
          0.09 +
            0.48 * beat(start, start + 2.5, start + 4) -
            0.68 * beat(start + 3.5, start + 4.8, start + 6.3),
          d * 0.2,
        )
      }
      pin(a, x, z)
      const target = 0.26 + 0.2 * sit - 0.11 * tuck
      shift(
        a,
        v(
          0,
          Math.max(
            0.012 - sole(a.feet),
            (target - pos(a.b).y) * (1 - up) + (0.012 - sole(a.feet)) * up,
          ),
          0,
        ),
      )
    }
    const bow = beat(52.725 + i * 0.28, 54.025 + i * 0.28, 55.575 + i * 0.28)
    a.h.rotation.x +=
      0.42 * bow +
      0.26 * beat(start, start + 2.8, start + 6.6) +
      0.14 * beat(start + 6, start + 7.7, start + 10)
    a.b.rotation.x += 0.28 * bow + 0.12 * beat(start + 6, start + 7, start + 12)
    if (i) {
      a.h.rotation.y -= side * 0.42 * hold(start + 7, start + 8, 45, 50)
      reach(
        a,
        i === 1 ? 'right' : 'left',
        chest(a).add(v(0, -0.02, 0.18)),
        hold(start + 6.3, start + 8, 45, 53),
      )
    }
    face(a, {
      shut: blink(start + 2, 18 + i, 24 + i, 31 + i, 38 + i, 49 + i, 54 + i * 0.28),
      lid: 0.71 + 0.24 * up - 0.26 * bow,
      slant: -0.18 * (1 - up),
      up: 0.7 * surprise,
    })
  }
  const pleading = hold(1.7, 3.5, 7.22, 9.4)
  reach(L, 'left', head(L).add(v(-0.28, 0.03, 0.35)), pleading)
  L.h.rotation.x +=
    -0.22 * pleading +
    0.23 * shame +
    0.21 * beat(20.3, 21.1, 22.26) +
    0.27 * beat(38, 39.7, 42) +
    0.14 * beat(43, 44.3, 46)
  L.h.rotation.y += -0.36 * shame + 0.33 * beat(32, 35.38, 39.8)
  reach(L, 'left', chest(L).add(v(-0.13, 0.14, 0.21)), shame)
}
