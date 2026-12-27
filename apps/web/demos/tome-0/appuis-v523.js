// Coordinates stay in the set's reference frame until the final two-bone solve.
export function footPath(sample, seconds) {
  const rate = 48,
    n = Math.ceil(seconds * rate),
    samples = [],
    arc = new Float64Array(n + 1)
  for (let i = 0; i <= n; i++) {
    const p = sample(i / rate)
    samples.push(p)
    if (i) {
      const q = samples[i - 1]
      arc[i] = arc[i - 1] + Math.hypot(p[0] - q[0], p[1] - q[1], 0.38 * (p[2] - q[2]))
    }
  }
  const at = (d) => {
    let a = 0,
      b = n
    if (d <= 0) return samples[0]
    if (d >= arc[n]) return samples[n]
    while (b - a > 1) {
      const m = (a + b) >> 1
      if (arc[m] < d) a = m
      else b = m
    }
    const u = (d - arc[a]) / (arc[b] - arc[a])
    return samples[a].map((x, i) => x + (samples[b][i] - x) * u)
  }
  // Quantize each uninterrupted walk to half cycles. At a stop both feet land.
  const stops = [0]
  for (let i = 1; i < n; i++)
    if (arc[i] === arc[i - 1] && arc[i + 1] > arc[i] && arc[i] > stops.at(-1)) stops.push(arc[i])
  stops.push(arc[n])
  return {
    at,
    stops,
    position(t) {
      const f = Math.max(0, Math.min(n, t * rate)),
        i = Math.min(n - 1, Math.floor(f))
      return arc[i] + (arc[i + 1] - arc[i]) * (f - i)
    },
    end: arc[n],
  }
}
const clamp = (x) => Math.min(1, Math.max(0, x)),
  smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
export function plantBird(...[T, o, track, t, j, run, gait]) {
  const v = (...p) => new T.Vector3(...p),
    body = o.getObjectByName('Bassin'),
    up = v(0, 1, 0),
    side = v(1, 0, 0)
  const scale = o.scale.x,
    s = track.position(t),
    index = track.stops.findIndex((q, i) => i > 0 && q >= s)
  const lo = track.stops[index - 1],
    hi = track.stops[index],
    length = hi - lo
  const stride = length / Math.max(1, Math.round((2 * length) / (1.18 * scale)) * 0.5) || 1
  for (const [d, tag] of [
    [-1, 'G'],
    [1, 'D'],
  ]) {
    const thigh = o.getObjectByName('Cuisse ' + tag),
      hock = o.getObjectByName('Jarret ' + tag),
      toe = o.getObjectByName('Pied ' + tag)
    const offset = (j % 2 === 0) === (d === 1) ? 0.5 : 0,
      phase = (s - lo) / stride + offset
    const p = phase - Math.floor(phase),
      start = lo + (Math.floor(phase) - offset) * stride
    const swing = clamp((p - (0.51 - 0.11 * run)) / (0.49 + 0.11 * run)),
      u = smooth((swing - 0.065) / 0.87)
    function mark(q) {
      const [x, z, h] = track.at(q <= lo + 0.251 * stride ? lo : q >= hi - 0.251 * stride ? hi : q)
      return [
        v(d * 0.29 * scale, 0.076 * scale, d * 0.112 * scale)
          .applyAxisAngle(up, h)
          .add(v(x, 0, z)),
        h,
      ]
    }
    const [a, ha] = mark(start + 0.25 * stride),
      [b, hb] = mark(start + 1.25 * stride)
    const travel = Math.min(1, a.distanceTo(b) / (0.78 * stride)),
      lift = Math.sin(Math.PI * swing)
    const pt = a.lerp(b, u)
    pt.y += (0.151 + 0.102 * run) * lift * travel
    const dir = body.worldToLocal(pt).sub(thigh.position)
    const A = hock.position.length(),
      B = toe.position.length(),
      dist = Math.min(A + B - 0.0001, dir.length())
    const unit = dir.normalize(),
      pole = v(0, 0, -1).addScaledVector(unit, unit.z).normalize()
    const along = (A * A + dist * dist - B * B) / (2 * dist)
    const first = unit
      .clone()
      .multiplyScalar(along)
      .addScaledVector(pole, Math.sqrt(Math.max(0, A * A - along ** 2)))
    thigh.quaternion.setFromUnitVectors(
      hock.position.clone().normalize(),
      first.clone().normalize(),
    )
    hock.quaternion.setFromUnitVectors(
      toe.position.clone().normalize(),
      unit
        .multiplyScalar(dist)
        .sub(first)
        .applyQuaternion(thigh.quaternion.clone().invert())
        .normalize(),
    )
    toe.quaternion
      .copy(hock.getWorldQuaternion(new T.Quaternion()).invert())
      .multiply(new T.Quaternion().setFromAxisAngle(up, ha + (hb - ha) * u))
      .multiply(
        new T.Quaternion().setFromAxisAngle(side, 0.13 * Math.sin(2 * Math.PI * u) * travel),
      )
    o.getObjectByName('Aile ' + tag).rotation.z =
      d * (0.024 + 0.044 * gait * Math.sin(2 * Math.PI * phase) + 0.14 * run)
  }
}
