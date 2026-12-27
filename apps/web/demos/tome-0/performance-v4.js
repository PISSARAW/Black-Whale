// Additive acting in Tour's local sockets. Each pose is restored before the next solve.
const codes = {
  kurapika: 'K',
  pairo: 'P',
  sheila: 'S',
  'lukso-elder': 'D',
  mere: 'M',
  pere: 'F',
  meneur: 'L',
  fourrure: 'R',
  bretelles: 'T',
  temoin: 'W',
}
const ease = (t, a, b) => {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return x * x * (3 - 2 * x)
}
const pulse = (...[t, a, b, c, d]) => ease(t, a, b) * (1 - ease(t, c, d))
export function perform(...[T, list, record, save, _sole, pos]) {
  const k = record.ref,
    n = record.n,
    tracks = record.dialogue || {}
  const cues = Object.entries(tracks).flatMap(([code, s]) => {
    const live = s.map((a) => (a?.[0] || 0) > 0.09)
    return live.includes(true)
      ? [{ code, on: live.indexOf(true), off: live.lastIndexOf(true) }]
      : []
  })
  const bank = 'bet pick tease listen win rest question answer'.split(' ').includes(k)
  const mounted = /^P(26|27|28|54)\.|^P55.11/.test(k)
  const walk =
    'race woods approach P11.04 P06.06 P05.01 P31.01 P31.06 P37.01 P38.03-A P53.05 P53.06 bank'
      .split(' ')
      .includes(k)
  const actors = list.map((a, i) => ({
    ...a,
    i,
    code: codes[a.stat.role],
    get: (key) => a.o.getObjectByName(key),
    prev: null,
    d: 0,
  }))
  return (u) => {
    const f = u * (n - 1),
      t = f / 24,
      gate = pulse(f, 0, 9, n - 11, n - 1)
    if (record.trip != null || record.fight != null || /^P63/.test(k)) return
    for (const a of actors) {
      const { o, h, b, get, code: c, i } = a
      if (!o.visible || o.parent?.name === 'Appui au sol' || pos(b).y < 0.49) continue
      const K = c === 'K',
        P = c === 'P',
        D = c === 'D',
        side = K ? 1 : P ? -1 : i % 2 ? 1 : -1
      const phase = i * 2.39 + k.charCodeAt(k.length - 1) * 0.34
      const delay = P ? 5 : D ? 9 : c === 'T' ? 1 : 3
      const beat = (...[x, y, z, w]) => pulse(u, x, y, z, w)
      let look = 0,
        tilt = 0,
        lean = 0,
        twist = 0,
        roll = 0
      const joint = (...[key, x, y = 0, z = 0]) => {
        const j = get(key)
        if (!j) return
        save(j)
        j.rotation.x += x * gate
        j.rotation.y += y * gate
        j.rotation.z += z * gate
      }
      for (const cue of cues) {
        const talk = c === cue.code,
          at = talk ? cue.on - 5 : cue.off - 5 + delay + (i % 4)
        const focus = pulse(f, at - 4, at + 5, at + 13, at + 27)
        const respond = pulse(f, at + 3, at + 10, at + 14, at + 23)
        tilt += (talk ? -0.045 : 0.084) * focus - 0.054 * respond
        look += side * (talk ? 0.045 : 0.112) * focus
        twist += side * 0.045 * respond
        lean += (talk ? 0.053 : 0.024) * respond
      }
      if (bank && (K || P)) {
        const chase = beat(0.04, 0.31, 0.52, 0.78),
          check = beat(0.49, 0.62, 0.75, 0.98)
        const leanIn = ['bet', 'tease', 'win'].includes(k)
        lean += (K ? 0.145 : 0.065) * chase
        tilt += 0.12 * chase - 0.11 * check
        look += side * (leanIn ? 0.42 : 0.18) * check
        twist += side * 0.14 * beat(0.56, 0.71, 0.79, 0.99)
        roll += side * 0.052 * chase
        if (K && leanIn) {
          joint('shoulder-left', -0.62 * chase, 0, -0.17 * chase)
          joint('elbow-left', -0.44 * check)
        }
        if (P && k === 'win') {
          joint('elbow-right', -0.86 * chase)
          tilt -= 0.135 * chase
          roll -= 0.08 * check
        }
      }
      if (c === 'S' && /^P(09|10|11)/.test(k)) {
        tilt += 0.16 * beat(0.16, 0.33, 0.53, 0.78)
        look -= 0.21 * beat(0.51, 0.68, 0.78, 0.96)
        roll += 0.065 * beat(0.24, 0.45, 0.69, 0.97)
      }
      if (D) {
        tilt += 0.14 * beat(0.02, 0.15, 0.37, 0.54) - 0.065 * beat(0.51, 0.63, 0.79, 0.98)
        twist -= 0.08 * beat(0.44, 0.67, 0.81, 1)
      }
      if (c === 'M' || c === 'F') {
        look += 0.16 * side * beat(0.31, 0.43, 0.69, 0.96)
        tilt += 0.084 * beat(0.59, 0.71, 0.88, 1)
      }
      if (P && /^P24/.test(k)) {
        look += 0.21 * beat(0.04, 0.12, 0.19, 0.32)
        tilt += 0.11 * beat(0.19, 0.28, 0.42, 0.55)
      }
      if (mounted && (K || P) && pos(b).y > 1.8) {
        const p = t * 8.15 + i * 1.14
        const gain = record.v41 ? 0.36 : 1
        lean += gain * 0.055 * Math.sin(p)
        tilt -= gain * 0.042 * Math.sin(p - 0.56)
        roll += gain * 0.035 * Math.sin(0.5 * p)
        if (k === 'P27.03' || k === 'P27.07') {
          look += side * 0.32 * beat(0.13, 0.25, 0.53, 0.79)
          tilt += (P ? 0.17 : 0.09) * beat(0.22, 0.42, 0.66, 0.9)
        }
      }
      if (k === 'P35.03' || k === 'P35.05') {
        tilt += (P ? 0.33 : K ? 0.17 : 0.08) * beat(0.03, 0.24, 0.68, 0.97)
        lean += (P ? 0.14 : 0.05) * beat(0.17, 0.39, 0.7, 1)
        if (P && k === 'P35.03') {
          const reach = beat(0.01, 0.12, 0.21, 0.53)
          joint('shoulder-right', -0.89 * reach)
          joint('elbow-right', -0.37 * reach)
        }
      }
      if (/^P(3[29]|4[01]|5[01])\./.test(k)) {
        const taunt = beat(0.08, 0.31, 0.55, 0.89)
        if (c === 'L') {
          lean += 0.095 * taunt
          tilt -= 0.09 * taunt
          twist += 0.09 * taunt
        }
        if (c === 'T') {
          look += 0.36 * beat(0.12, 0.22, 0.33, 0.51)
          roll -= 0.085 * taunt
          joint('elbow-left', -0.52 * taunt)
        }
        if (c === 'R') {
          tilt -= 0.13 * taunt
          roll += 0.09 * taunt
          twist -= 0.12 * taunt
        }
      }
      if (k === 'P42.06' && (K || P)) {
        look += side * 0.55 * beat(0.46, 0.51, 0.59, 0.7)
        tilt += (K ? 0.17 : 0.24) * beat(0.44, 0.55, 0.68, 0.84)
        twist += side * 0.2 * beat(0.51, 0.6, 0.67, 0.79)
        if (K) {
          const grip = beat(0.51, 0.6, 0.75, 0.92)
          joint('shoulder-right', -0.49 * grip, 0, 0.24 * grip)
          joint('elbow-right', -1.11 * grip)
        }
      }
      if (/^P5[123]\./.test(k)) {
        const flinch = beat(0.08 + 0.024 * (i % 6), 0.26 + 0.029 * (i % 6), 0.57, 0.96)
        if (K) {
          tilt += 0.17 * beat(0.44, 0.69, 0.82, 1) - 0.11 * beat(0.03, 0.18, 0.27, 0.39)
          lean -= 0.063 * flinch
        } else if (!P) {
          look += 0.22 * side * flinch
          lean -= 0.072 * flinch
          roll += 0.048 * side * flinch
        }
      }
      if (K && /^P55/.test(k)) {
        tilt += 0.115 * beat(0.04, 0.16, 0.29, 0.51) - 0.15 * beat(0.53, 0.69, 0.76, 0.98)
        look += 0.17 * beat(0.42, 0.56, 0.71, 0.96)
      }
      if ((P || K) && /^P(59|60|61|62)/.test(k)) {
        tilt +=
          (P ? 0.125 : 0.09) * beat(0.17, 0.34, 0.45, 0.64) - 0.093 * beat(0.61, 0.77, 0.89, 1)
        roll += side * 0.05 * beat(0.33, 0.51, 0.74, 0.96)
      }
      if (!c) {
        look += 0.17 * Math.sin(phase + t * 0.98)
        tilt += 0.058 * Math.sin(t * 1.6 + phase)
        roll += 0.036 * Math.sin(t + phase)
      }
      if (walk && (K || P) && a.feet.length === 2) {
        const here = pos(o)
        here.y = 0
        const dist = a.prev ? here.distanceTo(a.prev) : 0
        a.prev = here
        a.d += dist
        const p = (a.d * Math.PI) / 0.49 + i * Math.PI,
          weight = Math.min(1, dist * 50)
        twist += 0.095 * weight * Math.sin(p)
        roll += 0.046 * weight * Math.cos(p)
        lean += 0.07 * weight
        tilt -= 0.039 * weight * Math.cos(p * 2)
      }
      if (k === 'P43.02' || (record.v41 && k === 'P51.04' && ['T', 'L', 'R'].includes(c))) continue
      save(h)
      save(b)
      h.rotation.x += gate * (tilt + 0.011 * Math.sin(2.07 * t + phase))
      h.rotation.y += gate * look
      h.rotation.z += gate * roll * 0.52
      // Carry the sockets about the waist, including the neck. Preserve planted feet.
      const locked =
        /map|write|reins|phone|glasses|clasp|grip|ears|vial|drink|drops|restrain|basket|self|chin|eyes|rest/.test(
          a.stat.g,
        ) || /^P(23|24|34|35|41)\./.test(k)
      const strength = gate * (locked ? 0.12 : 1)
      const q = new T.Quaternion().setFromEuler(
        new T.Euler(
          strength * (lean + 0.012 * Math.sin(phase + 2.35 * t)),
          strength * twist,
          strength * roll,
        ),
      )
      const pivot = b.position.clone()
      pivot.y -= 0.185
      for (const part of [b, h, get('shoulder-left'), get('shoulder-right'), get('manga-neck')]) {
        if (!part || part.parent !== b.parent) continue
        if (part !== b && part !== h) save(part)
        part.position.sub(pivot).applyQuaternion(q).add(pivot)
        if (part !== h) part.quaternion.premultiply(q)
      }
    }
  }
}
