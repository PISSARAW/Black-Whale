import { farewell } from './depart-v511-farewell.js'
import { departureGrove } from '../../src/lib/scenery/kurta/terrain.ts'
import { mount } from './mounts.ts'
import { travel } from './duel-v51.js'
import { elder } from './returnCast.ts'
const cache = new WeakMap()
const { sin, cos, PI } = Math
export function depart({
  T,
  world,
  record,
  u,
  K,
  P,
  role,
  save,
  v,
  pos,
  aim,
  limb: _limb,
  shift,
  pin: _pin,
  sole: _sole,
  smooth,
  t,
  s,
  beat,
  joint,
  hold,
  blink,
  face,
  reach,
  move,
  head,
  hand,
  chest,
  shot: _shot,
}) {
  const F = role('pere'),
    M = role('mere'),
    path = (...[a, k, c = 0.89, w = 0.11]) => move(a, k, t, c, w)
  if (!cache.has(record)) {
    const group = new T.Group()
    world.add(group)
    group.userData.panel = true
    world.traverse((o) => {
      if (o.userData.role === 'bat') o.visible = false
    })
    departureGrove(group)
    const bird = mount(group, false, -1.24, 1.58, 0)
    const saddle = bird.getObjectByName('Harnachement')
    const roll = new T.Group()
    saddle.add(roll)
    roll.position.set(0, 0.27, -0.46)
    for (const [x, r, col, h] of [
      [0, 0.158, 0xd1ad7c, 0.89],
      [-0.28, 0.165, 0x76462c, 0.052],
      [0.28, 0.165, 0x76462c, 0.052],
    ]) {
      const o = new T.Mesh(
        new T.CylinderGeometry(r, r, h, 18),
        new T.MeshLambertMaterial({ color: col }),
      )
      o.rotation.z = PI / 2
      o.position.x = x
      roll.add(o)
    }
    for (const i of [-1, 1]) {
      const bag = new T.Mesh(
        new T.BoxGeometry(0.23, 0.36, 0.4),
        new T.MeshLambertMaterial({ color: 0x985830 }),
      )
      bag.position.set(i * 0.51, -0.14, -0.38)
      saddle.add(bag)
      for (const [y, h, c] of [
        [0.11, 0.12, 0xb97e46],
        [0.035, 0.056, 0xe5b249],
      ]) {
        const flap = new T.Mesh(
          new T.BoxGeometry(0.018, h, y > 0.08 ? 0.395 : 0.065),
          new T.MeshLambertMaterial({ color: c }),
        )
        flap.position.set(i * 0.121, y, 0)
        bag.add(flap)
      }
    }
    const D = elder(group, 0.37, -3.18, 0.05)
    const clan = [
      D,
      ...world.children.filter(
        (o) =>
          o.userData.role && o.getObjectByName('manga-face') && ![F.o, M.o, K.o, P.o].includes(o),
      ),
    ]
    const crowd = clan.map((o) => ({
      o,
      h: o.getObjectByName('manga-face').parent,
      b: o.getObjectByName('torso'),
      feet: ['left', 'right'].map((k) => o.getObjectByName('foot-' + k)),
      x: pos(o).x,
      z: pos(o).z,
      y: o.rotation.y,
    }))
    const leaves = []
    for (let i = 0; i < 24; i++) {
      const m = new T.Mesh(
        new T.OctahedronGeometry(1),
        new T.MeshLambertMaterial({ color: [0x738642, 0x91a956, 0xb8b45a][i % 3] }),
      )
      m.scale.set(0.029, 0.006, 0.064)
      group.add(m)
      leaves.push(m)
    }
    const reinsPair = [-1, 1].map((_d) => {
      const strip = new T.Mesh(
        new T.CylinderGeometry(0.013, 0.013, 1, 7),
        new T.MeshLambertMaterial({ color: 0x62371e }),
      )
      group.add(strip)
      return strip
    })
    const rig = [K, P, F, M].map((a) => {
      const b = a.b,
        q = b.quaternion.clone().invert(),
        len = joint(a, 'Cou Kurta') ? 0.211 : 0.155
      return {
        a,
        len,
        waist: b.position.clone().add(v(0, -len, 0).applyQuaternion(b.quaternion)),
        arms: ['left', 'right'].map((k) => {
          const j = joint(a, 'shoulder-' + k)
          return [j, j.position.clone().sub(b.position).applyQuaternion(q)]
        }),
      }
    })
    cache.set(record, { bird, crowd, rig, leaves, reinsPair })
  }
  const { bird, crowd, rig, leaves, reinsPair } = cache.get(record)
  const node = (k) => bird.getObjectByName(k),
    body = node('Bassin'),
    seat = node('Assise avant')
  leaves.forEach((m, i) => {
    const y = (48 + i * 2.83 - t * 0.35) % 6
    m.position.set(
      -2.2 + 4.4 * sin(i * 7.18 + t * 0.27),
      y,
      1.6 + 2.7 * cos(i * 12.7) + 0.62 * sin(t * 0.4 + i),
    )
    m.rotation.set(i + t * 1.7, t * 0.9 + i, sin(t + i))
  })
  const bow = hold(90.5, 93.65, 98.45, 101.4),
    rise = s(94.45, 96.24),
    swing = s(95.66, 97.65),
    ride = s(94.1, 97.76)
  const route = [
    [0, -1.24, 1.58, 0],
    [101, -1.24, 1.58, 0],
    [104, -1.07, 3.3, 0.19],
    [108, -0.32, 7.45, 0.19],
    [111, 0.18, 12.12, 0.08],
    [115, 0.5, 20.2, 0.03],
    [118, 0.54, 26, 0.02],
    [121, 0.55, 32, 0],
    [126, 0.56, 42, 0],
  ]
  const [bx, bz, yaw] = travel(route, t)
  const ground = (x, z) =>
    smooth(Math.hypot(x, z), 8, 17) *
    (0.85 + 0.65 * sin(x * 0.52 + z * 0.28) + 0.28 * sin(z * 1.17))
  bird.position.set(bx, ground(bx, bz), bz)
  bird.rotation.y = yaw
  const phase = ((bz - 1.58) * PI) / 0.54,
    pace = hold(101, 102.4, 116, 118)
  body.position.y =
    1.328 - 0.62 * bow + 0.012 * sin(2 * t) - 0.059 * pace - 0.031 * cos(2 * phase) * pace
  node('Cou').rotation.x =
    0.06 * sin(1.4 * t) + 0.25 * beat(8, 10, 12) + 0.19 * bow + 0.075 * pace * sin(phase)
  node('Tête').rotation.y = 0.38 * sin(t * 0.79) + 0.5 * beat(12, 14, 16)
  for (const [side, d] of [
    ['G', -1],
    ['D', 1],
  ]) {
    const ph = phase + (d < 0 ? PI : 0),
      lift = Math.max(0, sin(ph))
    const z = -0.247 * cos(ph) * pace - 0.006,
      y = body.position.y - 0.22 - 0.081 - 0.114 * lift * pace
    const l = 0.56936,
      r = 0.49873,
      dist = Math.min(l + r - 0.001, Math.hypot(z, y))
    const flex = Math.acos(Math.min(1, (dist * dist - l * l - r * r) / (2 * l * r)))
    const thigh = Math.atan2(-z, y) + Math.atan2(r * sin(flex), l + r * cos(flex))
    node('Cuisse ' + side).rotation.x = thigh - 0.209
    node('Jarret ' + side).rotation.x = 0.435 - flex
    node('Pied ' + side).rotation.x = flex - thigh - 0.226
    node('Aile ' + side).rotation.z =
      d * (0.105 * pace * sin(ph) + 0.28 * beat(9, 10, 11.6) + 0.14 * bow)
  }
  const { bye, turn } = farewell({ path, K, P, F, M, beat, hold, pace, face, blink })

  // Pelvis transfers from foot support to saddle support. The bird kneels first.
  if (t > 93) {
    const _step = hold(93, 94.08, 95.3, 96.65)
    const hips = pos(joint(K, 'hip-left')).lerp(pos(joint(K, 'hip-right')), 0.5)
    const target = pos(seat).add(v(0, 0.079, 0))
    const dest = hips.clone().lerp(target, ride)
    dest.y = hips.y + (target.y - hips.y) * rise + 0.098 * beat(95.2, 96.1, 97.72)
    shift(K, dest.sub(hips))
    K.o.rotation.y += yaw * ride
    for (const [side, d] of [
      ['left', -1],
      ['right', 1],
    ]) {
      const f = d < 0 ? s(93.1, 94.42) : s(95, 96.36)
      const arc = d > 0 ? beat(95.15, 96.3, 97.7) : 0
      for (const [k, x, z] of [
        ['hip', -1.41 + 0.84 * arc, d * (1.07 + 0.8 * arc)],
        ['knee', 1.33, -d * 0.7],
        ['foot', 0.08, 0],
      ]) {
        const j = joint(K, k + '-' + side)
        j.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(x, 0, z)), f)
      }
    }
  }
  // Rebuild the Tour sockets after acting, before any hand constraints.
  for (const { a, len, waist, arms } of rig) {
    const q = a.b.quaternion,
      neck = joint(a, 'Cou Kurta'),
      _origin = a.b.position.clone()
    a.b.position.copy(waist).add(v(0, len, 0).applyQuaternion(q))
    for (const [arm, m] of arms) {
      save(arm)
      arm.position.copy(m).applyQuaternion(q).add(a.b.position)
    }
    if (neck) {
      const collar = a.b.position.clone().add(v(0, 0.404, 0).applyQuaternion(q))
      a.h.position.copy(collar).add(v(0, 0.148, 0).applyQuaternion(a.h.quaternion))
      const lo = v(0, 0.334, 0),
        hi = a.b.worldToLocal(a.h.localToWorld(v(0, -0.103, -0.015)))
      save(neck)
      neck.position.lerpVectors(lo, hi, 0.5)
      neck.scale.y = lo.distanceTo(hi) + 0.02
      neck.quaternion.setFromUnitVectors(v(0, 1, 0), hi.sub(lo).normalize())
      if (Math.abs(a.h.position.distanceTo(collar) - 0.148) > 1e-5) throw Error('Cou Tour')
    } else
      a.h.position.add(
        v(0, 0.36 + len, 0)
          .applyQuaternion(q)
          .sub(v(0, 0.36 + len, 0)),
      )
  }
  const at = (a, k) => pos(joint(a, k))
  reach(
    F,
    'left',
    body.localToWorld(v(0.62, 0.42 - 0.2 * beat(4, 6.6, 8.2), -0.49)),
    hold(0, 2.1, 10.4, 13.7),
  )
  reach(F, 'right', body.localToWorld(v(0.48, 0.44, -0.45)), hold(2.4, 4, 7.3, 9.3))
  reach(
    K,
    'left',
    body.localToWorld(v(0.64, 0.02 + 0.12 * beat(6, 7, 9), 0.03)),
    hold(1, 3, 11, 13),
  )
  reach(
    F,
    'right',
    at(K, 'shoulder-right').add(v(0, 0.044, -0.035)),
    hold(16, 18, 19.5, 21.5) + hold(28.7, 30, 31, 32.8),
  )
  reach(
    M,
    'left',
    chest(K).add(v(0.082, 0.285 + 0.056 * beat(23.4, 24.36, 25.86), -0.124)),
    hold(21.3, 23.5, 26.8, 28.9),
  )
  reach(M, 'right', at(K, 'shoulder-left').add(v(0, 0.04, -0.04)), hold(22, 24, 29.24, 31.47))
  reach(K, 'right', chest(K).add(v(-0.14, 0.135, -0.19)), beat(19, 20.5, 22) + beat(28.3, 30, 31.6))
  reach(K, 'left', chest(K).add(v(0.13, 0.25, 0.36)), hold(43, 44.72, 45.68, 47.8))
  reach(
    P,
    'right',
    chest(P).add(v(-0.26, 0.14, 0.12)),
    hold(49.8, 51.9, 53.42, 55) + hold(61.6, 63.4, 64.4, 65.6),
  )
  reach(P, 'left', chest(P).add(v(-0.19, 0.12, -0.09)), hold(68, 70, 75, 78))
  reach(
    P,
    'right',
    at(K, 'shoulder-left').add(v(0.059, 0.025, 0.02)),
    hold(83.34, 84.86, 85.73, 87.11),
  )
  const reins = (d) => body.localToWorld(v(0.22 * d, 0.765, 0.293))
  reach(K, 'left', body.localToWorld(v(0.47, 0.58, -0.06)).lerp(reins(-1), swing), s(91.4, 93.44))
  reach(
    K,
    'right',
    body.localToWorld(v(0.53, 0.56, 0.27)).lerp(reins(1), swing),
    s(92, 94.59) * (1 - bye),
  )
  const wave = (a, h, phase) => {
    if (h <= 0) return
    const arm = joint(a, 'shoulder-right'),
      el = joint(a, 'elbow-right')
    arm.rotation.z += (2.43 + 0.21 * sin(phase) - arm.rotation.z) * h
    arm.rotation.x += (-0.31 - arm.rotation.x) * h
    el.rotation.z = (0.47 + 0.4 * sin(phase + 0.73)) * h
    el.rotation.x -= 0.23 * h
  }
  reach(
    K,
    'right',
    head(K).add(
      v(0.085 + 0.064 * sin(t * 5), 0.109 + 0.058 * sin(5 * t), -0.485 + 0.035 * sin(t * 4.4)),
    ),
    bye,
  )
  wave(P, hold(102.7, 104.53, 113.8, 117.83), t * 4.8 + 0.41 * sin(2 * t))
  for (const [i, r] of reinsPair.entries()) {
    const d = i ? 1 : -1,
      start = body.localToWorld(v(0.25 * d, 0.721, 0.138))
    const end = hand(K, i ? 'right' : 'left').lerp(start, 1 - s(96.5, 97.72) * (i ? 1 - bye : 1))
    r.visible = start.distanceTo(end) > 0.004
    if (r.visible) {
      r.position.lerpVectors(start, end, 0.5)
      r.scale.y = start.distanceTo(end)
      r.quaternion.setFromUnitVectors(v(0, 1, 0), end.sub(start).normalize())
    }
  }
  wave(M, hold(101, 103, 109, 113), t * 3.4)
  wave(F, hold(103, 104.9, 107.8, 110), t * 2.6)
  for (const [i, a] of crowd.entries()) {
    const { x, z, y } = a,
      delay = 0.46 * i,
      side = x < 0 ? -1 : 1
    path(
      a,
      [
        [0, x, z, y],
        [94 + delay, x, z, y],
        [99 + delay, x * 0.91, z + 0.43, y * 0.59],
        [114 + delay, x * 0.91, z + 0.43, y * 0.59],
        [117 + delay, x * 0.91, z + 0.43, y + side * 2.8],
        [126, x * 0.86, z - 3.1, y + side * 2.8],
      ],
      1.08,
      0.12,
    )
    a.h.rotation.y += 0.19 * sin(t * 0.71 + i) + 0.33 * side * beat(4 + i, 8 + i, 11 + i)
    a.h.rotation.x += 0.09 * sin(t * 0.98 + i) - 0.19 * turn
    if (i)
      wave(a, hold(101 + delay, 103 + delay, 108 + delay, 112 + delay), t * (2.9 + i * 0.33) + i)
    reach(
      a,
      'left',
      chest(a).add(v(-0.07, 0.05, 0.22)),
      0.86 * beat(5 + i, 9 + i, 14 + i) + 0.81 * beat(32 + i, 35 + i, 40 + i),
    )
  }
  const atHead = (...[a, x, y, z, f, dy = -0.065]) => {
    const h = head(a).add(v(0, dy, 0))
    aim(h.clone().add(v(x, y, z)), h, f)
  }
  const pair = (...[a, b, k = 0.5, y = -0.16]) =>
    head(a)
      .lerp(head(b), k)
      .add(v(0, y, 0))
  const cam = (...[x, y, z, at, f]) => aim(v(x, y, z), at, f)
  const e = smooth(u)
  if (t < 5)
    cam(2.55 - 0.82 * e, 3.98 - 1.84 * e, 5.64 - 0.79 * e, v(-0.33, 2.76 - 1.38 * e, 0.48), 45)
  else if (t < 9) cam(0.28, 2.06, 1.63 + 0.14 * u, body.localToWorld(v(0.57, 0.39, -0.45)), 36)
  else if (t < 13)
    cam(1.86 - 0.24 * u, 1.72, 3.32, pair(K, F, 0.18, -0.07).lerp(pos(node('Tête')), 0.47), 46)
  else if (t < 17) cam(1.1 + 0.71 * u, 2.4, 5.47, pair(F, M, 0.55, -0.42), 41)
  else if (t < 21) cam(0.71, 1.52, 1.82, pair(F, K, 0.23, -0.096), 36)
  else if (t < 24) cam(1.12, 1.48, 0.28, head(K).add(v(0, -0.09, 0)), 36)
  else if (t < 29) cam(1.42 - 0.16 * e, 1.41, 1.58, pair(M, K, 0.54, -0.14), 36)
  else if (t < 33) cam(1.83, 1.68, -0.08, pair(K, F, 0.35, -0.19), 37)
  else if (t < 38) cam(1.24, 1.62, 3.59, pair(K, P, 0.23 + 0.24 * e), 39)
  else if (t < 43) cam(0.86 + u, 1.24, 4.85, pair(K, P, 0.5, -0.4), 42)
  else if (t < 48) cam(1.06, 1.34, 2.96 - 0.19 * u, head(K).add(v(0, -0.16, 0)), 34)
  else if (t < 50.5) cam(0.31, 1.36, 3.51, pair(K, P, 0.54, -0.135), 34)
  else if (t < 54.5) atHead(P, -1.05 + 0.14 * e, 0.03, 0.69, 33)
  else if (t < 59) atHead(K, 0.82, 0.04, 1.14 + 0.09 * u, 30)
  else if (t < 62) cam(0.57, 1.51, 3.44, pair(K, P, 0.5, -0.16), 34)
  else if (t < 66.5) atHead(P, -0.95, 0.01, 0.58, 31)
  else if (t < 69) atHead(K, 0.72, 0.08, 1.03, 29)
  else if (t < 73.5) cam(0.34, 1.39, 3.23 - 0.31 * e, pair(K, P, 0.55, -0.103), 34)
  else if (t < 76) atHead(P, -0.78, 0.023, 0.55, 32)
  else if (t < 84) atHead(K, 0.94 - 0.11 * s(76, 82), 0.057, 0.51 - 0.09 * s(76, 82), 29, -0.025)
  else if (t < 89) cam(0.98 + 0.66 * u, 1.49, 3.38 + 0.94 * e, pair(K, P, 0.5, -0.26), 39)
  else if (t < 93) cam(2.67, 1.53, 3.21, v(-0.55, 1.25, 1.36), 40)
  else if (t < 96) cam(1.66, 1.16 + 0.43 * e, 2.82, head(K).add(v(0, -0.43, 0)), 45)
  else if (t < 98) atHead(P, -1.06, 0.24, 0.87, 34)
  else if (t < 101) cam(2.17, 1.65 + 0.74 * e, 3.92, pos(body).add(v(0, 0.45, 0)), 42)
  else if (t < 104) cam(2.15, 1.13, 5.7 + 0.66 * u, v(-0.4, 1.4, 1.6 + 0.64 * u), 43)
  else if (t < 108) cam(bx + 1.94, 2.66, bz - 1.94, head(K).add(v(0, -0.25, 0)), 32)
  else if (t < 111) cam(-0.95, 2.65, 5.65 + 2.45 * u, v(0.13, 1.13, 0.14), 34)
  else if (t < 114) cam(bx + 2.08, head(K).y + 0.18, bz + 0.62, head(K).add(v(0, -0.17, 0)), 32)
  else if (t < 117) cam(1.24 + 2.42 * e, 2.07, 5.21, v(0.43, 2.15, 18.3), 27)
  else if (t < 120) atHead(P, -0.46, 0.06, 1.53 + 0.31 * e, 33, -0.12)
  else if (t < 123) cam(-0.46, 1.64, 4.71, v(0.22, 1.04, -0.58), 40)
  else cam(0.47 - 0.055 * e, 1.27, 2.57 - 0.17 * e, v(0.29, 1.3, 11), 41)
}
