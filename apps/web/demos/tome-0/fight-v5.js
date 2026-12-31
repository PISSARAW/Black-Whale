import { moveCrowd } from './fight-v5-moveCrowd.js'
import { fightTiming } from './fight-v5-fightTiming.js'
import { fightCamera } from './fight-v5-fightCamera.js'
import { bodyRig } from './fight-v5-bodyRig.js'
import { mount } from './mounts.ts'
import { retakes } from './retakes-v510.js'
import { rejet } from './rejet-v58.js'
import { continuityPass } from '/continuity-v56.js'
import { survey, gesture, walkCrowd } from '/limbs-v55.js'
import { blocking, signals, audience, aftermath } from '/staging-v54.js'
import { phrase, exchange } from '/choreo-v53.js'
import { weight, plant } from '/weight-v52.js'
import { travel, momentum, beats } from '/duel-v51.js'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { reach as grip } from '/returnCast.ts'
import { loaded, women } from '/returnCast.ts'
import { castGroup } from '/crowd.ts'
// The entire scene is evaluated from absolute time, including the off-camera cast.
function extras(T, world) {
  const g = new T.Group()
  world.add(g)
  g.userData.panel = true
  const birds = [
    loaded(g, 3.39, 4.23, -2.47),
    loaded(g, 5.44, 4.88, -2.71),
    mount(g, false, 2.48, 6.42, -2.96),
  ]
  const crowd = new T.Group()
  g.add(crowd)
  women(crowd, 0, 0)
  castGroup(crowd, 1, [
    [2, -1.3, 0, 0.25],
    [4, 1.4, -0.33, -0.38],
    [5, -2.35, -0.2, 0.3],
    [7, 2.35, -0.3, -0.4],
  ])
  castGroup(crowd, 2, [
    [6, -3.15, -0.14, 0.42],
    [5, -2.89, 0.57, 0.07],
  ])
  crowd.position.set(0.1, 0, -5.7)
  const crates = []
  const shutter = new T.Group()
  g.add(shutter)
  shutter.position.set(-4.72, 4.23, 1.04)
  block(g, 0x211d20, -5.15, 4.23, 0.4, 0.06, 1.05, 1.34)
  for (let j = 0; j < 7; j++) block(shutter, 0x8c6441, 0, j * 0.14 - 0.42, -0.64, 0.09, 0.13, 1.28)
  const watcher = new T.Group()
  g.add(watcher)
  castGroup(watcher, 1, [[3, 0, 0, 1.55]])
  watcher.position.set(-5.04, 2.67, 0.4)
  block(g, 0xc69e76, -4.96, 3.04, 0.4, 0.16, 1.41, 1.63)
  block(g, 0x785034, -4.91, 3.74, 0.4, 0.23, 0.09, 1.63)
  function block(...[p, c, x, y, z, w, h, d]) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color: c }))
    m.position.set(x, y, z)
    m.castShadow = true
    m.receiveShadow = true
    p.add(m)
    return m
  }
  for (let i = 0; i < 3; i++) {
    const q = new T.Group()
    g.add(q)
    crates.push(q)
    block(q, 0x714124, 0, 0, 0, 0.69, 0.5, 0.56)
    for (const z of [-0.29, 0.29])
      for (let j = -1; j < 2; j++) block(q, 0xb87d43, 0, 0.165 * j, z, 0.71, 0.15, 0.035)
    for (const x of [-0.32, 0.32]) block(q, 0xd19c5d, x, 0, 0, 0.072, 0.54, 0.64)
  }
  const dust = Array.from({ length: 36 }, (_, i) => {
    const q = new T.Mesh(
      new T.IcosahedronGeometry(0.012 + (i % 5) * 0.006),
      new T.MeshBasicMaterial({ color: 0xb99770 }),
    )
    g.add(q)
    return q
  })
  return { g, birds, crowd, crates, dust, shutter, watcher }
}
const cache = new WeakMap()
export function fightV5({
  T,
  world,
  record,
  u,
  K,
  P,
  L,
  role,
  save,
  v,
  pos,
  aim,
  limb,
  touch,
  shift,
  pin,
  sole,
  smooth,
}) {
  if (record.retour) return retakes(arguments[0], extras)
  if (record.rejet) return rejet(arguments[0], extras)
  if (!cache.has(record)) cache.set(record, extras(T, world))
  const { birds, crowd, crates, dust, shutter, watcher } = cache.get(record)
  const B = role('bretelles'),
    R = role('fourrure'),
    fast = record.duel,
    t =
      record.finale?.[Math.round(u * (record.n - 1))] ??
      (record.clock + u * (record.n - 1) * (fast ? record.span / record.n : 1)) / 24
  const s = (a, b) => smooth(t, a, b),
    p = (a, b, c) => s(a, b) * (1 - s(b, c)),
    sin = Math.sin,
    pi = Math.PI
  const hit = (x, w = 0.18) => Math.exp(-(((t - x) / w) ** 2))
  const joint = (a, key) => a.o.getObjectByName(key)
  const kicks = [6, 9, 12.4, 19, 23, 26, 32.2, 39, 42, 49, 54, 59, 62.5, 76.4, 82.2, 88]
  const cast = { K, B, R, L }
  const shock = (fast ? beats.map((b) => b[0]) : kicks).reduce((n, x) => n + hit(x, 0.11), 0)
  const { body } = bodyRig({
    t,
    fast,
    travel,
    smooth,
    K,
    B,
    R,
    L,
    record,
    blocking,
    cast,
    P,
    p,
    momentum,
    sin,
    weight,
    s,
    aftermath,
    phrase,
    pi,
    v,
    save,
    limb,
    joint,
    pin,
    shift,
    sole,
    pos,
    plant,
    T,
  })
  const { wind } = fightTiming({
    s,
    p,
    body,
    B,
    hit,
    R,
    L,
    limb,
    record,
    joint,
    shift,
    v,
    pos,
    sole,
    K,
    P,
  })

  function reach(...[a, side, target, alpha]) {
    if (record.limbs && alpha > 0)
      return gesture({ a, side, target, alpha, T, pos, v, joint, save })
    if (alpha > 0) touch(a, side, pos(joint(a, 'hand-' + side)).lerp(target, alpha))
  }
  function contact(...[a, side, b, at, height = 0.58, width = 1]) {
    const k = p(at - 0.47 * width, at, at + 0.39 * width)
    if (k > 0) reach(a, side, pos(b.b).lerp(pos(b.h), height).lerp(pos(a.b), 0.19), k)
  }
  if (fast) {
    for (const [at, who, sg, h, kind] of beats) {
      if (record.choreo && (at === 12.4 || at === 32.2)) continue
      if (Math.abs(t - at) > 0.77) continue
      const a = cast[who],
        b = who === 'K' ? (at < 15 ? B : at < 35 ? R : L) : K,
        side = sg === 1 ? 'right' : 'left'
      const goal = pos(b.b).lerp(pos(b.h), h)
      if (kind === 'duck' || kind === 'slip') goal.y += 0.36
      else {
        // Stop at the costume surface. Use the incident angle from the fist side.
        const normal = pos(joint(a, 'shoulder-' + side)).sub(goal)
        normal.y *= 0.25
        goal.addScaledVector(normal.normalize(), b === L ? 0.213 : b === K ? 0.158 : 0.18)
      }
      if (record.weight) {
        const arc = p(at - 0.41, at - 0.18, at) * 0.095 + p(at, at + 0.22, at + 0.6) * 0.116
        goal.add(v(sg * arc, 0.05 * arc, 0).applyQuaternion(a.o.quaternion))
      }
      reach(
        a,
        side,
        goal,
        record.weight ? p(at - 0.37, at, at + 0.61) : p(at - 0.34, at, at + 0.49),
      )
      if (kind === 'block')
        reach(
          b,
          sg === 1 ? 'left' : 'right',
          pos(joint(a, 'hand-' + side)),
          p(at - 0.37, at + 0.025, at + 0.46),
        )
    }
    if (record.staging && t > 79) {
      reach(B, 'right', pos(K.h).add(v(0.05, 0.07, 0.07)), p(81.13, 81.89, 82.47))
      reach(K, 'left', pos(joint(B, 'elbow-right')), p(81.5, 81.96, 82.59))
      contact(K, 'right', B, 82.2, 0.23, 1.36)
    }
  } else
    for (const [a, side, b, at, h] of [
      [B, 'right', K, 6, 0.86],
      [B, 'left', K, 9],
      [K, 'right', B, 12.4, 0.23],
      [R, 'left', K, 19],
      [R, 'right', K, 21, 0.85],
      [R, 'left', K, 23],
      [K, 'left', R, 32.2, 0.35],
      [K, 'right', L, 39, 0.2],
      [L, 'right', K, 42],
      [L, 'left', K, 49],
      [K, 'left', L, 54, 0.22],
      [K, 'right', L, 59, 0.25],
      [K, 'right', L, 62.5, 0.46],
      [K, 'right', B, 82.2],
      [K, 'right', L, 88, 0.78],
    ])
      contact(a, side, b, at, h)
  for (const side of ['left', 'right']) {
    if (!record.staging)
      reach(
        P,
        side,
        pos(birds[0].getObjectByName('Cou')).add(v(0, -0.26, -0.39)),
        p(23, 26.8, 29.3),
      )
    reach(
      L,
      side,
      pos(joint(K, 'shoulder-' + side)),
      (fast ? p(39.16, 39.59, 40.16) : p(38.85, 39.4, 40.5)) + p(41.55, 42, 42.38),
    )
  }
  if (record.choreo) exchange({ K, B, R, L, T, t, v, p, s, pos, joint, reach, shift, sole })
  reach(
    K,
    'left',
    pos(L.b)
      .lerp(pos(L.h), 0.52)
      .add(v(-0.1, 0, 0.13)),
    s(72.8, 74) * (1 - s(76.4, 77.1)) + s(85, 86.8) * (1 - s(89, 90)),
  )
  if (record.staging && wind) {
    const upper = joint(K, 'shoulder-right'),
      lower = joint(K, 'elbow-right')
    upper.rotation.x += (-2.03 - upper.rotation.x) * wind
    upper.rotation.z += (0.78 - upper.rotation.z) * wind
    lower.rotation.x += (-1.24 - lower.rotation.x) * wind
  } else if (wind) {
    limb(K, 'shoulder-right', -0.14 - 1.89 * wind, 0.16 + 0.62 * wind)
    limb(K, 'elbow-right', -0.22 - 1.02 * wind)
  }
  if (record.staging) contact(K, 'right', L, 88, 0.78, 1.21)
  const hold = s(116, 116.65) * (1 - s(120, 123))
  reach(P, 'right', pos(joint(K, 'elbow-right')), hold)
  reach(P, 'left', pos(joint(K, 'shoulder-left')), hold)
  for (const [i, o] of birds.entries()) {
    const startle = p(22 + i, 24 + i, 28 + i) + p(86 + i, 88 + i, 92 + i)
    o.getObjectByName('Cou').rotation.set(
      0.08 * sin(2 * t + i) - 0.41 * startle,
      0.24 * sin(t + i) + 0.35 * startle,
      0,
    )
    o.getObjectByName('Tête').rotation.x = 0.12 * sin(t * 3 + i) + 0.37 * startle
  }
  for (const [i, q] of crates.entries()) {
    const tumble = s(26, 27)
    q.position.set(
      -3.17 - (i === 1 ? 0.79 : 0) - 0.5 * tumble * (i === 2),
      0.27 + (i === 2 ? 0.55 * (1 - tumble) : 0),
      2.6 + (i === 2 ? 1.03 * tumble : 0),
    )
    q.rotation.set(i === 2 ? pi * tumble : 0, 0.14 * i, 0)
  }
  for (const [i, d] of dust.entries()) {
    const last = kicks.filter((k) => k <= t).at(-1) ?? -10,
      h = t - last
    d.visible = h < 0.68
    if (d.visible) {
      d.position.copy(pos(K.b))
      d.position.y = 0.02 + h * (0.68 + (i % 3) * 0.25) * (1 - h / 0.68)
      d.position.x += Math.cos(i * 2.4) * (0.22 + h * ((i % 4) + 0.4) * 0.43)
      d.position.z += sin(i * 2.4) * (0.23 + 0.91 * h)
      d.scale.setScalar(1 - h / 0.68)
    }
  }
  moveCrowd({ crowd, s, p, sin, t, save, record, pi, reach, B, v, pos, joint, R, limb })

  P.h.rotation.y += 0.36 * p(65, 67.1, 69.8)
  P.h.rotation.x += 0.17 * p(65, 66.6, 69)
  reach(P, 'right', pos(P.b).add(v(-0.16, 0.22, -0.2)), p(65.5, 68, 71))
  if (record.departure) {
    P.h.rotation.y += 0.49 * p(130.8, 131.97, 133.7) - 0.45 * p(138.65, 139.9, 141.9)
    K.h.rotation.y -= 0.5 * p(132.45, 133.68, 135.2)
    K.h.rotation.x -= 0.33 * s(132, 135.5)
  }
  if (t >= 63) {
    const panic = s(64, 72)
    L.h.rotation.y += 0.32 * p(69, 72, 74) - 0.34 * p(83, 85, 87) + 0.27 * p(104, 106, 108)
    L.h.rotation.x -= 0.19 * panic
    for (const side of ['left', 'right']) {
      const eye = joint(L, 'face-eye-' + side)
      if (eye) eye.scale.y = 1 + 0.22 * panic
      const goal = pos(L.h).add(v(side === 'left' ? -0.23 : 0.23, -0.15, 0.33))
      reach(L, side, goal, panic * (0.56 + 0.26 * sin(t * 3.4)) * (1 - s(115, 120)))
    }
  }
  shutter.rotation.y = -1.52 * s(90, 91.23)
  watcher.visible = t > 90.26
  watcher.position.y = 2.67 - 0.18 * (1 - s(90.36, 91.38))
  const adult = crowd.children[6],
    child = crowd.children[7]
  child.position.set(-2.78 - 0.41 * s(91, 93), 0, 0.76 - 0.45 * s(91, 93))
  adult.rotation.y = 0.42 - 0.27 * s(91, 93)
  grip(adult, 'right', pos(child.getObjectByName('shoulder-right')), [1, -1, 0])
  for (const [sign, side] of [
    [-1, 'left'],
    [1, 'right'],
  ]) {
    const fist = humanHandRig(joint(K, 'hand-' + side))
    fist?.pose('fist', (0.85 + 0.15 * wind) * (1 - s(129, 131)))
    for (const a of [K, L, P]) {
      const brow = joint(a, 'face-brow-' + side)
      if (brow) {
        save(brow)
        brow.rotation.z =
          sign *
          (a === K
            ? 0.45 - 0.69 * s(118, 127)
            : a === L
              ? 0.24 - 0.54 * s(59, 67)
              : -0.17 - 0.15 * s(66, 72))
      }
    }
  }
  if (t >= 108 && t < 119) {
    const elbow = joint(K, 'elbow-right')
    if (!elbow.getObjectByName('Doublure de toile')) {
      const cloth = elbow.getObjectByName('Manche froncée')
      const fold = new T.Mesh(
        new T.SphereGeometry(0.077, 20, 16),
        cloth?.material || new T.MeshLambertMaterial({ color: 0xfaf5eb }),
      )
      fold.name = 'Doublure de toile'
      fold.position.y = -0.004
      fold.scale.y = 1.28
      elbow.add(fold)
    }
  }
  if (record.staging && t < 66) {
    signals({ K, P, L, B, R, t, p, s, v, pos, joint, reach, birds })
    audience({ crowd, t, s, p, save })
  }
  if (record.staging) {
    if (window.measure)
      (K.stat.witness ??= []).push([
        t,
        ...[K, B, R, L, P].map((a) => pos(a.b).toArray()),
        sole(P.feet),
      ])
  }
  if (record.limbs) walkCrowd({ crowd, t, T, v, pos, sole, shift, save, smooth, plant, joint })
  if (record.finale) {
    // The sleeve, eyes and breath carry the previous impact into the next exchange.
    B.h.rotation.y += 0.49 * p(0.65, 1.48, 2.52) - 0.28 * p(9.15, 9.82, 10.72)
    R.h.rotation.x += 0.18 * p(13, 13.8, 15.2) + 0.13 * p(31.5, 32.22, 33.18)
    L.h.rotation.y += 0.3 * p(32.4, 33.4, 34.9) - 0.23 * p(43, 44.1, 46)
    K.h.rotation.x += 0.12 * p(23, 23.5, 24.5) + 0.19 * p(42.4, 44, 47) + 0.14 * p(119, 123, 128)
    P.h.rotation.y += 0.25 * p(24, 25.1, 26.8) - 0.22 * p(63, 64.7, 66.1)
    for (const [a, at, w] of [
      [K, 9, 0.036],
      [B, 13, 0.045],
      [R, 32.4, 0.046],
      [L, 62.8, 0.058],
      [P, 89, 0.03],
    ]) {
      const f =
        s(at, at + 0.55) * (1 - s(at + 7, at + 10)) +
        s(87, 88) * (1 - s(103, 104)) * (at < 87 ? 1 : 0)
      a.h.rotation.x += w * f * sin((t - at) * 3.7)
    }
    const pain = p(43.1, 44.58, 47.51)
    if (pain)
      reach(
        K,
        'left',
        pos(K.b).add(v(0.1, -0.07, 0.19).applyQuaternion(K.o.quaternion)),
        0.86 * pain,
      )
  }
  if (record.continuity)
    continuityPass({ T, K, P, B, R, L, crowd, watcher, t, pos, sole, shift, v, save, record, u })
  if (record.staging && window.measure && !window.building)
    survey({ K, P, B, R, L, crowd, watcher, t, pos, sole })
  const bodyMotionResult = fightCamera({
    fast,
    K,
    t,
    B,
    R,
    L,
    pos,
    sole,
    beats,
    record,
    cast,
    joint,
    v,
    smooth,
    u,
    shock,
    aim,
    s,
    P,
    crowd,
  })
  if (bodyMotionResult) return bodyMotionResult.value
}
