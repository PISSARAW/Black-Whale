// Monotone cubic interpolation preserves velocity through passing marks.
export function travel(keys, t) {
  let j = 1
  while (j < keys.length - 1 && t > keys[j][0]) j++
  const a = keys[j - 1],
    b = keys[j],
    d = b[0] - a[0],
    u = Math.min(1, Math.max(0, (t - a[0]) / d))
  return [1, 2, 3].map((k) => {
    const slope = (i) => (keys[i + 1][k] - keys[i][k]) / (keys[i + 1][0] - keys[i][0])
    function tangent(i) {
      if (i <= 0 || i >= keys.length - 1) return 0
      const x = slope(i - 1),
        y = slope(i)
      return x * y <= 0 ? 0 : (2 * x * y) / (x + y)
    }
    return (
      a[k] +
      (b[k] - a[k]) * u * u * (3 - 2 * u) +
      d * u * (1 - u) * ((1 - u) * tangent(j - 1) - u * tangent(j))
    )
  })
}
// Clock, attacker, hand, target height, contact type.
export const beats = [
  [4.68, 'B', -1, 0.72, 'check'],
  [6, 'B', 1, 0.84, 'duck'],
  [7.93, 'B', 1, 0.49, 'block'],
  [9, 'B', -1, 0.51, 'hit'],
  [11.63, 'B', 1, 0.72, 'slip'],
  [12.4, 'K', 1, 0.26, 'break'],
  [18.97, 'R', -1, 0.61, 'hit'],
  [21, 'R', 1, 0.89, 'duck'],
  [23, 'R', -1, 0.51, 'hit'],
  [25.36, 'R', 1, 0.52, 'drive'],
  [28.58, 'R', -1, 0.82, 'slip'],
  [30.47, 'K', 1, 0.37, 'check'],
  [31.37, 'R', 1, 0.82, 'duck'],
  [32.2, 'K', -1, 0.41, 'break'],
  [39.05, 'K', 1, 0.21, 'block'],
  [40.44, 'K', -1, 0.34, 'block'],
  [42, 'L', 1, 0.55, 'drive'],
  [49, 'L', -1, 0.85, 'duck'],
  [51.46, 'L', 1, 0.47, 'slip'],
  [54, 'K', -1, 0.17, 'hit'],
  [56.76, 'L', -1, 0.74, 'slip'],
  [58.96, 'K', 1, 0.19, 'hit'],
  [60.63, 'L', 1, 0.84, 'duck'],
  [61.57, 'K', -1, 0.24, 'hit'],
  [62.5, 'K', 1, 0.53, 'break'],
]
export function momentum(...[a, cast, t, p]) {
  const id = Object.keys(cast).find((k) => cast[k] === a)
  const m = { turn: 0, tilt: 0, lean: 0, flex: 0, forward: 0, side: 0, guard: 0, pull: [0, 0] }
  if (!id) return m
  for (const [at, who, sign, , kind] of beats) {
    if (Math.abs(t - at) > 1.16) continue
    const charge = p(at - 0.98, at - 0.39, at - 0.04),
      swing = p(at - 0.43, at + 0.07, at + 0.66)
    const heavy = kind === 'break' || kind === 'drive'
    if (id === who) {
      m.turn += sign * (0.27 * charge - 0.39 * swing)
      m.lean += -0.085 * charge + 0.16 * swing
      const lunge =
        at === 12.4 || at === 62.5
          ? 0.046
          : at === 54 || at === 58.96
            ? 0.189
            : heavy
              ? 0.17
              : 0.104
      m.forward += lunge * swing - 0.083 * charge
      m.flex += 0.16 * charge + 0.06 * swing
      m.pull[sign > 0 ? 1 : 0] = charge
      m.guard += 0.24 * charge
    } else if (id === (who === 'K' ? (at < 15 ? 'B' : at < 35 ? 'R' : 'L') : 'K')) {
      const slip = kind === 'slip' || kind === 'duck',
        react = slip ? p(at - 0.53, at + 0.02, at + 0.64) : p(at - 0.035, at + 0.23, at + 0.85)
      m.turn += sign * react * (slip ? 0.29 : 0.18)
      m.tilt += sign * react * (slip ? 0.21 : 0.082)
      m.side -= sign * react * (slip ? 0.21 : 0.045)
      m.lean += react * (slip ? 0.12 : -0.17)
      m.flex += react * (slip ? 0.29 : 0.13)
      m.guard += kind === 'block' ? 0.45 * p(at - 0.61, at - 0.04, at + 0.4) : 0
    }
  }
  return m
}
