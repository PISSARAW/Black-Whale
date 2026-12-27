export function exileCamera({
  aim,
  v,
  head,
  K,
  P,
  n,
  shot,
  u,
  hand,
  W,
  H,
  pos,
  joint,
  C,
  D,
  s,
  B,
  chest,
  M,
  F,
  grip,
}) {
  const at = (...[p, x, y, z, fov = 39]) => aim(p.clone().add(v(x, y, z)), p, fov)
  const close = (...[a, x, z, fov = 34]) => at(head(a).add(v(0, -0.071, 0)), x, 0.041, z, fov)
  const pair = head(K)
    .lerp(head(P), 0.5)
    .add(v(0, -0.28, 0))
  const group = (a, b) =>
    head(a)
      .lerp(head(b), 0.47)
      .add(v(0, -0.12, 0))
  switch (n) {
    case 0:
      shot([-4.63, 5.2 - 0.84 * u, 7.28 - 0.56 * u], v(1.31, 1, 1.14), 55)
      break
    case 1:
      at(hand(K, 'right'), 0.33, 0.12, -0.64, 31)
      break
    case 2:
      close(P, -0.84, -1.47 + 0.28 * u)
      break
    case 3:
      at(group(W, H), -0.35, 0.08, 2.05 - 0.19 * u)
      break
    case 4:
      close(K, 0.28, -1.43 + 0.32 * u)
      break
    case 5:
      at(head(W).add(v(0, 0.012, 0)), -0.154, 0.032, 0.87 - 0.23 * u, 29)
      break
    case 6:
      at(
        pos(joint(K, 'face-eye-left')).lerp(pos(joint(K, 'face-eye-right')), 0.5),
        0.03,
        0.024,
        -0.71 + 0.12 * u,
        24,
      )
      break
    case 7:
      at(group(W, H), -0.19, 0.18, 2.28)
      break
    case 8:
      at(group(C, D), 0.82, 0.15, 2.35 - 0.35 * u, 37)
      break
    case 9:
      shot(
        [2.35, 0.86, -4.18],
        v(2.14 - 0.44 * u, 0.66 - 0.57 * s(31.28, 32.45), -6.28 + 0.92 * u),
        41,
      )
      break
    case 10:
      at(head(B).add(v(0.02, -0.18, 0)), 1.08 - 0.23 * u, 0.03, 1.43, 36)
      break
    case 11:
      close(K, 0.12, -1.49 + 0.42 * u, 34)
      break
    case 12:
      shot([0.28, 1.88, -3.38], v(0, 1.16, -6.17), 58)
      break
    case 13:
      at(head(W).add(v(0, -0.16, 0)), 0.21, 0.06, 1.83 - 0.32 * u, 38)
      break
    case 14:
      at(chest(M).add(v(0.12, 0.18, 0)), -0.62 + 0.42 * u, 0.28, 2.51, 40)
      break
    case 15:
      at(pair, -0.14, 0.42, -2.61, 42)
      break
    case 16:
      close(W, 0.11, 1.32 - 0.47 * u, 33)
      break
    case 17:
      close(K, 0.13, -1.06, 32)
      break
    case 18:
      shot([1.47, 2.36, 5.63], v(0.12, 1, -1.34), 43)
      break
    case 19:
      close(K, 0.24, -1.37, 36)
      break
    case 20:
      close(F, -0.25, 1.52, 36)
      break
    case 21:
      close(H, 0.36, 1.51 - 0.22 * u, 37)
      break
    case 22:
      close(K, 0.19, -1.24 + 0.32 * u, 34)
      break
    case 23:
      at(pair, 1.46, 0.44, -2.66, 42)
      break
    case 24:
      at(pair, -0.26, 0.22, -1.9, 39)
      break
    case 25:
      at(grip, -0.14, 0.186, 0.84, 36)
      break
    case 26:
      close(P, -0.58, 1.01, 32)
      break
    case 27:
      at(pair, -1.34, 0.32, -2.76, 41)
      break
    case 28:
      at(pair.add(v(0.83, 0, -0.7)), 0.34, 4.64, 6.48, 53)
      break
    case 29:
      at(head(C).add(v(-0.04, 0.1, 0)), 0.81, 0.08, 1.48, 37)
      break
    case 30:
      at(pair.add(v(0, 0.15, -2.6)), -3.31 - 2.22 * u, 5.64 + 0.31 * u, 5.23, 55)
      break
  }
}
