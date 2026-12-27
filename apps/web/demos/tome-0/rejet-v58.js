import { nuance } from './jeu-v59.js'
import { plant } from './weight-v52.js'
import { gesture, survey } from './limbs-v55.js'
import { travel } from './duel-v51.js'
import { dubTour } from './dub-tour.js'
const setups = new WeakMap()
export function rejet(
  { T, world, record, u, K, P, L, role, save, v, pos, aim, limb, shift, pin, sole, smooth },
  extras,
) {
  const t = (record.start + u * (record.n - 1)) / 24
  const s = (a, b) => smooth(t, a, b),
    beat = (a, b, c) => s(a, b) * (1 - s(b, c)),
    joint = (a, n) => a.o.getObjectByName(n)
  const B = role('bretelles'),
    R = role('fourrure')
  if (!setups.has(record)) {
    const set = extras(T, world)
    set.watcher.visible = false
    for (const a of [...set.crates, ...set.dust]) a.visible = false
    set.crowd.position.set(0.1, 0, -6.17)
    const people = set.crowd.children.map((o) => ({
      o,
      h: o.getObjectByName('manga-face').parent,
      b: o.getObjectByName('torso'),
      feet: ['left', 'right'].map((k) => o.getObjectByName('foot-' + k)),
      origin: pos(o.getObjectByName('torso')),
      yaw: o.rotation.y,
    }))
    setups.set(record, { ...set, people, voice: dubTour(set.crowd, record) })
  }
  const { people, crowd, birds, voice, watcher } = setups.get(record)
  const [W, H] = people
  const reach = (...[a, side, target, alpha]) =>
    gesture({ a, side, target, alpha, T, pos, v, joint, save })
  // Same street axis as the fight. The children look back down the road (-Z).
  const alarm = s(9.2, 9.85),
    shock = beat(9.35, 9.85, 13.2),
    cry = beat(25.6, 26.24, 30.5)
  const routes = [
    [
      [0, -0.39, 1.94, 3.04],
      [45.7, -0.39, 1.94, 3.04],
      [48, -0.39, 1.94, 2.4],
      [50, -0.39, 1.94, 2.4],
      [52.1, -0.38, 2.11, 0.12],
      [53.2, -0.38, 2.23, 0.04],
      [57.92, -0.42, 5.55, 0],
      [59, -0.42, 6.32, 0],
    ],
    [
      [0, 0.95, 2.23, 3.34],
      [43.72, 0.95, 2.23, 3.34],
      [44.27, 0.85, 2.21, 4.52],
      [45.61, 0.24, 2.07, 4.57],
      [49.9, 0.24, 2.07, 4.57],
      [51.7, 0.34, 2.33, 6.24],
      [52.6, 0.36, 2.56, 6.31],
      [57.92, 0.52, 5.86, 6.31],
      [59, 0.53, 6.6, 6.3],
    ],
  ]
  function move(...[a, keys, time, cycle, width]) {
    const [x, z, y] = travel(keys, time)
    const pre = travel(keys, time - 0.2),
      post = travel(keys, time + 0.2)
    const speed = Math.min(1, Math.hypot(post[0] - pre[0], post[1] - pre[1]) * 4)
    save(a.o)
    a.o.rotation.set(0, y, 0)
    const swing = Math.sin((2 * Math.PI * time) / cycle) * speed
    pin(a, x + 0.023 * swing * Math.cos(y), z - 0.023 * swing * Math.sin(y))
    for (const [sign, k] of [
      [-1, 'left'],
      [1, 'right'],
    ]) {
      limb(a, 'hip-' + k, -0.29, sign * 0.08)
      limb(a, 'knee-' + k, 0.58)
      limb(a, 'foot-' + k, -0.29)
      limb(a, 'shoulder-' + k, 0.09 - sign * 0.31 * swing, sign * 0.14)
      limb(a, 'elbow-' + k, -0.24 - 0.16 * speed)
    }
    shift(a, v(0, 0.012 - sole(a.feet), 0))
    const w = {
      active: 1,
      cycle,
      walk: true,
      planted: true,
      mark: (q, side) => {
        const [x, z, y] = travel(keys, q)
        return v(x + side * width * Math.cos(y), 0, z - side * width * Math.sin(y))
      },
    }
    plant({ a, T, v, t: time, w, keys, sole, pos, joint, shift, smooth, bend: 0, lift: 0, fall: 0 })
    save(a.h)
    save(a.b)
    a.b.rotation.set(0.022 * Math.sin(t * 3 + x) + 0.036 * speed, 0.064 * swing, 0.018 * swing)
    a.h.rotation.set(0.02 * Math.sin(t * 2 + x), 0, 0)
  }
  move(K, routes[0], t, 0.86, 0.108)
  move(P, routes[1], t, 0.83, 0.102)
  K.h.rotation.x +=
    0.22 * (1 - s(6.76, 8.9)) - 0.075 * shock + 0.39 * s(38, 42.7) - 0.27 * s(46.1, 49)
  K.h.rotation.y +=
    0.23 * beat(5.1, 6.35, 8.6) - 0.48 * beat(44.9, 46.6, 49.5) - 0.28 * beat(49.7, 50.4, 52.2)
  P.h.rotation.y +=
    0.78 * beat(10, 12, 16) +
    0.68 * beat(28.3, 30, 35) +
    0.57 * beat(42.4, 43.75, 44.6) +
    0.5 * beat(49.75, 50.8, 51.9)
  for (const [k, d] of [
    ['left', -1],
    ['right', 1],
  ]) {
    if ((t > 8.5 && t < 9.6) || (t > 27.76 && t < 29.22)) joint(K, 'face-eye-' + k).scale.y = 1.09
    const brow = joint(K, 'face-brow-' + k)
    if (brow) {
      save(brow)
      brow.rotation.z = d * (0.14 - 0.44 * s(27.5, 31))
    }
  }
  const hand = s(45.03, 46.1) * (1 - s(49.95, 50.7))
  if (hand) {
    const goal = pos(joint(K, 'shoulder-left'))
      .lerp(pos(joint(P, 'shoulder-right')), 0.5)
      .add(v(0, -0.33, -0.105))
    reach(K, 'left', goal, hand)
    reach(P, 'right', goal.clone().add(v(0.034, 0.009, 0)), hand)
  }
  for (const [i, a] of [L, B, R].entries()) {
    const x = [0, -1.98, 2.28][i],
      z = [-1.71, -1.8, -1.22][i],
      side = i === 1 ? -1 : 1
    const path = [
      [0, x, z, 0],
      [3 + i * 0.4, x, z, 0],
      [6 + i * 0.5, x + side * (i ? 0.7 : 1.04), z - 0.1, -0.27 * side],
      [60, x + side * (i ? 0.7 : 1.04), z - 0.1, -0.27 * side],
    ]
    move(a, path, t, 1.2, 0.15)
    const bow = beat(0.6 + i * 0.28, 1.9 + i * 0.28, 3.45 + i * 0.28)
    a.h.rotation.x += 0.42 * bow + 0.15 * shock
    a.b.rotation.x += 0.28 * bow
    a.h.rotation.y += side * 0.96 * beat(11 + i, 13 + i, 19 + i)
  }
  for (const [i, a] of people.entries()) {
    const { x, z } = a.origin,
      delay = [0, 0.24, 0.63, 0.36, 0.95, 0.82, 0.39, 0.13][i]
    const recoil = beat(9.42 + delay, 10.06 + delay, 13.8 + delay),
      fear = s(9.44 + delay, 10.53 + delay)
    const away = i === 0 ? 0.34 : i === 7 ? 0.68 : 0.39 + 0.09 * (i % 3)
    const step = i === 0 ? 0 : (x > 0 ? 1 : -1) * 0.15
    const keys = [
      [0, x, z, a.yaw],
      [9.46 + delay, x, z, a.yaw],
      [10.61 + delay, x + step, z - away, a.yaw],
      [28 + delay, x + step, z - away, a.yaw],
      [29.24 + delay, x + step, z - away - 0.19, a.yaw],
      [60, x + step, z - away - 0.19, a.yaw],
    ]
    move(a, keys, t, 1.04, 0.119)
    a.h.rotation.x += 0.05 - 0.24 * recoil + 0.04 * fear * Math.sin(t * 4.3 + i)
    a.h.rotation.y += 0.31 * beat(12 + i * 0.26, 13.5 + i * 0.26, 16 + i * 0.26) * (i % 2 ? -1 : 1)
    a.b.rotation.x -= 0.15 * recoil + 0.063 * cry
    if (i >= 2) {
      const f = 0.23 * fear + 0.74 * recoil + 0.38 * beat(26 + delay, 28 + delay, 31 + delay)
      const side = i % 2 ? 'left' : 'right'
      joint(a, 'shoulder-' + side).rotation.x -= f
      joint(a, 'elbow-' + side).rotation.x -= f * 1.48
      if (i === 7) reach(a, 'right', pos(a.h).add(v(0.06, -0.07, 0.2)), fear)
    }
  }
  reach(people[6], 'right', pos(joint(people[7], 'shoulder-left')), s(9.75, 11.45))
  reach(H, 'left', pos(joint(W, 'shoulder-right')).add(v(0.025, 0.025, 0.02)), 0.97)
  reach(W, 'right', pos(W.b).add(v(0.03, 0.13, 0.23)), 0.96)
  const point = s(18.47, 20.23) * (1 - s(29.33, 32.53))
  limb(W, 'shoulder-left', -0.27 - 0.84 * shock - 1.39 * point - 0.57 * cry, -0.24 - 0.21 * point)
  limb(W, 'elbow-left', -0.53 - 1.21 * shock + 0.28 * point - 0.18 * cry)
  W.h.rotation.x += 0.115 * cry - 0.13 * beat(19, 20.5, 23)
  for (const k of ['left', 'right']) {
    const eye = joint(W, 'face-eye-' + k),
      pupil = eye.getObjectByName('eye-pupil')
    eye.scale.y = 0.64 + alarm * 0.61 + shock * 0.22 + 0.18 * cry
    pupil.scale.setScalar(0.91 - 0.33 * alarm - 0.15 * shock)
  }
  if (record.jeu) nuance({ t, s, beat, K, P, people, joint, reach, pos, v, save })
  voice(u)
  for (const [i, b] of birds.entries()) {
    const q = t - i * 0.28
    const path = i
      ? [
          [0, 5.44, 4.88, -2.71],
          [37.1, 5.44, 4.88, -2.71],
          [43, 4.21, 0.06, -2.36],
          [46.3, 4.21, 0.06, -2.36],
          [49.3, 1.64, -0.42, -1.34],
          [51.12, 1.36, -0.23, -0.09],
          [52, 1.36, -0.23, 0],
          [59, 1.31, 4.53, 0],
        ]
      : [
          [0, 3.39, 4.23, -2.47],
          [37.1, 3.39, 4.23, -2.47],
          [43, 2.24, 0.07, -2.42],
          [46.3, 2.24, 0.07, -2.42],
          [49.35, -1.13, -0.41, -1.22],
          [51, -1.42, -0.19, -0.06],
          [52, -1.42, -0.19, 0],
          [59, -1.31, 4.27, 0],
        ]
    const [x, z, y] = travel(path, q)
    b.rotation.y = y
    b.position.x = x
    b.position.z = z
    const step = Math.PI * 1.72 * t + i * 1.3,
      pace = Math.min(
        1,
        Math.hypot(
          ...travel(path, q + 0.15)
            .slice(0, 2)
            .map((a, j) => a - travel(path, q - 0.15)[j]),
        ) * 6,
      )
    b.traverse((m) => {
      if (!/^(Cuisse|Jarret|Pied)/.test(m.name)) return
      save(m)
      const phase = step + (m.name.endsWith(' G') ? Math.PI : 0),
        lift = Math.max(0, Math.sin(phase))
      m.rotation.x +=
        pace *
        (m.name.startsWith('Cuisse')
          ? -0.37 * Math.cos(phase) + 0.26 * lift
          : m.name.startsWith('Jarret')
            ? -0.62 * lift
            : 0.37 * Math.cos(phase) + 0.36 * lift)
    })
    b.getObjectByName('Cou').rotation.x = 0.06 * Math.sin(t * 2 + i) - 0.19 * shock
    b.getObjectByName('Tête').rotation.y = 0.16 * Math.sin(t + i)
  }
  const face = (a, offset, fov) => {
    const c = pos(a.h)
    aim(c.clone().add(v(...offset)), c, fov)
  }
  const eyes = (a, dist, angle) => {
    const c = pos(joint(a, 'face-eye-left')).lerp(pos(joint(a, 'face-eye-right')), 0.5)
    aim(c.clone().add(v(0.025, 0.008, dist)), c, angle)
  }
  if (record.jeu) {
    if (t >= 14.1 && t < 17.875) {
      const at = pos(people[7].h).lerp(pos(people[6].h), 0.39)
      aim(at.clone().add(v(0.79, 0.12, 2.1 - 0.27 * s(14.1, 17.87))), at, 36)
    } else if (t >= 22.35 && t < 24.5) face(P, [-0.6, 0.02, -1.13], 30)
    else if (t >= 29.17 && t < 31.875) face(W, [0.13, 0.002, 0.96 + 0.23 * s(29.2, 31.8)], 30)
    else if (t >= 31.875 && t < 34.3)
      aim(
        v(2.4, 1.53, -4.41),
        pos(people[3].h)
          .lerp(pos(people[5].h), 0.48)
          .add(v(0, -0.14, 0)),
        34,
      )
    else if (t >= 37.125 && t < 43.625)
      face(K, [0.22 - 0.14 * s(37.125, 43.6), 0.028, -1.18 + 0.28 * s(37.125, 42.43)], 31)
    else if (t >= 46.292 && t < 47.22) aim(v(-0.14, 0.92, 1.23), pos(joint(P, 'hand-right')), 29)
    else if (t >= 47.22 && t < 49.99) face(P, [-0.68, 0.012, -0.82], 32)
    else if (t >= 49.99 && t < 51.2) face(K, [0.47, 0.05, -0.97], 35)
    else return standard()
    if (window.measure) survey({ K, P, B, R, L, crowd, watcher, t, pos, sole })
    return
  }
  standard()
  function standard() {
    if (t < 6.375) aim(v(1.65, 2.78, 6.12 - 0.56 * u), v(0.06, 0.91, -1.16), 42)
    else if (t < 8.58) face(K, [0.49, 0.045, -1.21], 31)
    else if (t < 9.54) eyes(K, -0.63 + 0.135 * s(8.58, 9.54), 21)
    else if (t < 11.33) eyes(W, 0.63 - 0.13 * s(9.54, 11.33), 19)
    else if (t < 14.1) aim(v(1.35, 2.29, 4.73), v(-0.12, 1.15, -3.36), 39)
    else if (t < 17.875) aim(v(-1.41, 1.22, -3.61), pos(people[7].h).add(v(0.12, 0.17, 0)), 34)
    else if (t < 24.5) aim(v(0.3, 1.37, -3.86 - 0.43 * u), pos(W.h).add(v(0.14, -0.24, 0)), 36)
    else if (t < 27.88) face(W, [0.065, 0.001, 1.06 - 0.18 * u], 30)
    else if (t < 29.16) eyes(K, -0.48 + 0.045 * s(27.88, 29.16), 19)
    else if (t < 31.875) face(W, [0.07, 0.025, 1.04], 31)
    else if (t < 34.3) aim(v(2.42, 1.58, -3.54), v(1.21, 1.31, -6.3), 35)
    else if (t < 37.125) aim(v(1.4, 2.22, 5), v(0.2, 1, -2), 41)
    else if (t < 43.625) face(K, [0.21, 0.035, -1.27 + 0.25 * u], 32)
    else if (t < 46.292) aim(v(-0.53, 1.21, -0.55), v(0.16, 0.76, 2), 39)
    else if (t < 51.2) aim(v(-0.46, 1.29, 0.29), v(-0.09, 1.06, 2.02), 33)
    else aim(v(0.14, 1.58, 5.86 + 4.96 * s(51.2, 58.4)), v(0, 0.89, 2 + 3.46 * s(51.2, 58.4)), 39)
    if (window.measure) survey({ K, P, B, R, L, crowd, watcher, t, pos, sole })
  }
}
