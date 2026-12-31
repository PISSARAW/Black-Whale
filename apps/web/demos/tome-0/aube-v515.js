import { buildVillage } from './aube-v515-buildVillage.js'
import { villageMorning } from './aube-v515-villageMorning.js'
import { bend } from '../../src/lib/scenery/kurta/terrain.ts'
const cache = new WeakMap(),
  { PI, sin, cos } = Math
function props(T, world, t) {
  const phase2Result = buildVillage({ world, T, PI, t, sin, cos })
  if (phase2Result) return phase2Result.value
}
export function aube({
  T,
  world,
  record,
  u,
  K,
  P,
  role,
  save,
  v,
  pos: _pos,
  aim,
  limb,
  shift,
  pin: _pin,
  sole,
  smooth: _smooth,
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
  still,
  shot: _shot,
}) {
  const all = [K, P],
    village = t < 80,
    woods = t >= 80 && t < 115,
    _river = t >= 115,
    n = +record.ref.slice(-2)
  if (!cache.has(record)) {
    const rig = all.map((a) => {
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
    cache.set(record, { rig, ...props(T, world, t) })
  }
  const {
    rig,
    window: _window,
    shutters,
    bird,
    wings,
    rabbit,
    ears,
    leaves,
    logs,
    dust,
  } = cache.get(record)
  dust.position.set(0.56 * sin(t * 0.4), 0.15 * cos(t * 0.85), 0.41 * cos(0.29 * t))
  const walk = (a, k, c = 0.88) => move(a, k, t, c, a === K || a === P ? 0.103 : 0.116)
  const kneel = hold(131, 135, 140, 142),
    run =
      hold(40, 41, 46, 48) +
      hold(86, 88, 93, 96) +
      hold(142, 144, 148, 150) +
      hold(163, 164, 168, 170)
  if (village) {
    bird.position.set(
      -1.54 + 3 * s(7, 11),
      3.97 + 0.026 * sin(5 * t) + 2.5 * s(7, 11),
      3.53 - 3 * s(7, 11),
    )
    bird.rotation.y = 0.79 + 0.35 * sin(t * 4) + 1.4 * s(6, 7)
    wings.forEach(
      (w, i) =>
        (w.rotation.z =
          (i ? 1 : -1) * (0.94 * (1 - s(6.7, 7.3)) + 0.92 * sin(32 * t) * s(6.7, 7.3))),
    )
    const hop = s(23, 30)
    rabbit.visible = t < 35
    rabbit.position.set(
      -1.94 + 3.9 * hop,
      0.02 + 0.24 * Math.abs(sin(PI * hop * 9)),
      4.37 + 0.68 * sin(hop * PI),
    )
    rabbit.rotation.y = 1.1 + 0.68 * hop
    ears.forEach((o, j) => (o.rotation.x = -0.25 + 0.32 * sin(4 * t + j)))
    const woman = role('candidate')
    still(woman, 2.02, -2.27, -2.46)
    for (const [j, side] of ['right', 'left'].entries()) {
      const d = j ? 1 : -1,
        q = s(10.43 + j * 0.34, 12.76 + j * 0.33)
      shutters[j].rotation.y = d * 1.98 * q
      const target = shutters[j].localToWorld(v(-d * 0.33, -0.1, 0.135))
      reach(woman, side, target, hold(9.7, 10.48, 12.69, 13.71))
    }
    const elder = role('lukso-elder')
    shift(elder, v(0, 0.01 - sole(elder.feet), 0))
    const child = role('enfant-clan'),
      cadet = role('cadet-clan'),
      carrier = role('villageois-boucles')
    walk(
      child,
      [
        [0, -2.26, 1.3, 0],
        [20.2, -2.26, 1.3, 0],
        [25, -1.93, 4.52, 1.03],
        [31, 1.66, 4.56, 1.7],
        [35, 1.98, 4.15, 1.43],
        [40, 1.98, 4.15, 2.93],
        [47, 1.72, 3.97, 3.4],
      ],
      0.71,
    )
    walk(
      cadet,
      [
        [0, -2.91, 1.38, 0],
        [23, -2.91, 1.38, 0],
        [27, -1.83, 3.69, 1.02],
        [29, -0.45, 4.24, 1.53],
        [32, 1.09, 3.45, 1.33],
        [36, 1.16, 3.35, 1.33],
        [39, 1.16, 3.35, 2.88],
        [44, 1.21, 1.9, 2.41],
      ],
      0.76,
    )
    walk(carrier, [
      [0, 2.73, -0.34, 0],
      [13, 2.73, -0.34, 0],
      [21, 2.64, 3.13, 0.14],
      [58, 2.64, 3.13, -1.42],
      [64, 1.42, 3.09, -1.52],
      [69, -1.81, 3.64, -1.59],
      [74, -2.58, 3.74, -1.59],
    ])
    logs.position.copy(carrier.b.localToWorld(v(0, 0.02, 0.28)))
    logs.rotation.y = carrier.o.rotation.y
    for (const [j, k] of ['left', 'right'].entries())
      reach(carrier, k, logs.localToWorld(v(j ? 0.23 : -0.23, 0, 0)), 1)
    for (const [i, o] of world.children.filter((o) => o.userData.role).entries()) {
      const a = role(o.userData.role)
      if (a && a !== child && a !== cadet && a !== carrier && !all.includes(a))
        shift(a, v(0, Math.max(0, 0.004 - sole(a.feet)), 0))
      if (!a || a === woman || all.includes(a) || a === carrier || a === child || a === cadet)
        continue
      save(a.h)
      a.h.rotation.y +=
        0.21 * sin(t * 0.89 + i * 3) + 0.3 * beat(58 + i * 0.5, 63 + i * 0.5, 68 + i * 0.5)
      a.h.rotation.x += 0.05 * cos(t * 2 + i) + 0.12 * beat(32, 34, 36)
      const j = joint(a, 'elbow-right')
      if (j) {
        save(j)
        j.rotation.x -= 0.15 + 0.13 * cos(t * 2 + i) + 0.63 * beat(62, 65, 68)
      }
    }
    walk(
      K,
      [
        [0, -0.66, -1.45, 0.09],
        [39, -0.66, -1.45, 0.09],
        [44, -0.15, 1.61, 0.12],
        [48, 0.54, 3.19, -1.1],
        [55, 0.54, 3.19, -1.1],
        [59, 0.54, 3.19, 0.07],
        [63, 0.58, 3.9, 0.05],
        [68, 0.65, 4.97, 0],
        [73, 0.55, 6.45, 0.1],
        [80, 0.46, 9.35, 0],
      ],
      0.78,
    )
    walk(P, [
      [0, -0.6, 3.61, 0.91],
      [43, -0.6, 3.61, 0.91],
      [48, -0.6, 3.61, 1.89],
      [54, -0.6, 3.61, 1.89],
      [58, -0.6, 3.61, 0],
      [65, -0.48, 4.97, -0.48],
      [70, -0.58, 6.12, 0],
      [80, -0.48, 9.73, 0],
    ])
  } else if (woods) {
    walk(
      K,
      [
        [80, 0.51, -6, 0.05],
        [85, 0.31, -3.43, -0.25],
        [89, -0.59, -0.76, -0.07],
        [91, -0.57, 0.21, 0.03],
        [95, -0.41, 1.41, 0.63],
        [98, -0.41, 1.41, 1.04],
        [104, -0.41, 1.41, 1.04],
        [106, -0.41, 1.41, 0.21],
        [115, -0.04, 6.31, 0],
      ],
      0.77,
    )
    walk(
      P,
      [
        [80, -0.43, -5.65, 0],
        [83, -0.63, -3.38, 0.54],
        [86, 0.7, -1.12, 0.19],
        [93, 0.84, 1.4, 0.03],
        [96, 0.76, 2.41, -0.97],
        [99, 0.76, 2.41, -2.13],
        [104, 0.76, 2.41, -2.13],
        [107, 0.76, 2.41, 0],
        [115, 0.86, 6.85, 0],
      ],
      0.86,
    )
    shift(K, v(0, 0.15 * beat(89, 90.13, 91.46), 0))
  } else {
    walk(
      K,
      [
        [115, -4.01, -2.96, 1.25],
        [120, -3.37, -2.69, 1.22],
        [131, -3.37, -2.69, 1.47],
        [135, -3.11, -2.61, 1.56],
        [141, -3.11, -2.61, 1.56],
        [143, -3.41, -2.47, 0.07],
        [148, -2.89, -1.02, 0.61],
        [153, -2.58, -0.47, 1.31],
        [162, -2.58, -0.47, 1.31],
        [165, -2.42, 0.09, 0.21],
        [170, -2.05, 1.27, 1.19],
        [181, -2.05, 1.27, 1.19],
        [187, -2.05, 1.27, 2.13],
        [197, -2.05, 1.27, 0.64],
        [208, -2.05, 1.27, 0.32],
        [215, -2.95, 1.51, -2.9],
        [216, -2.95, 1.51, -2.9],
      ],
      0.78,
    )
    walk(
      P,
      [
        [115, -3.84, -1.63, 1.74],
        [120, -3.05, -1.53, 1.88],
        [131, -3.05, -1.53, 1.58],
        [135, -2.94, -1.56, 1.55],
        [141, -2.94, -1.56, 1.55],
        [144, -2.91, -0.84, 0.46],
        [149, -2.11, 0.34, 0.64],
        [154, -1.98, 0.63, 1.4],
        [162, -1.98, 0.63, 1.35],
        [170, -1.56, 2.19, 1.08],
        [182, -1.56, 2.19, 1.08],
        [188, -1.56, 2.19, 3.62],
        [195, -1.56, 2.19, 3.62],
        [199, -1.56, 2.19, 5.92],
        [210, -1.56, 2.19, 6.21],
        [215, -2.02, 1.38, 3.503],
        [216, -2.02, 1.38, 3.503],
      ],
      0.85,
    )
  }
  for (const a of all) {
    const k = a === K,
      d = k ? 1 : -1
    if (kneel) {
      for (const side of ['left', 'right'])
        for (const [part, x] of [
          ['hip', -1.42],
          ['knee', 2.45],
          ['foot', -1.03],
        ]) {
          const j = joint(a, part + '-' + side)
          limb(
            a,
            part + '-' + side,
            j.rotation.x * (1 - kneel) + x * kneel,
            d * (side === 'right' ? 1 : -1) * 0.045 * kneel,
          )
        }
      shift(a, v(0, 0.012 - sole(a.feet), 0))
    }
    const glance =
      hold(61, 62, 65, 67) +
      hold(80, 82, 84, 86) +
      hold(126, 127, 129, 130) +
      hold(151, 152, 154, 155)
    const nod = beat(51, 52, 53) + beat(103, 104, 105) + beat(137, 138, 139) + beat(170, 171, 172)
    const down = hold(35, 38, 44, 47) + hold(115, 119, 125, 127) + hold(131, 133, 173, 179)
    a.b.rotation.x += 0.16 * run + 0.66 * kneel + 0.05 * nod + 0.04 * down
    a.h.rotation.x +=
      0.32 * down +
      0.14 * nod +
      0.038 * sin(2 * t + d) -
      0.11 * run -
      0.14 * hold(183, 188, 198, 202)
    a.h.rotation.y += -0.48 * d * glance + 0.081 * sin(t + d) + 0.34 * d * hold(64, 66, 69, 71)
    a.h.rotation.z += 0.052 * cos(2 * t + d) + 0.14 * d * beat(47, 51, 54)
    face(a, {
      shut: blink(t - ((t + (k ? 0 : 1.6)) % 4.36) + 0.58),
      lid: 1 + 0.16 * run - 0.14 * down + 0.11 * beat(159, 162, 165),
      x: 0.41 * sin(1.37 * t + d) - 0.54 * d * glance,
      y: -0.54 * down,
      slant: 0.15 * run,
      asym: 0.48 * sin(0.98 * t + d),
      up: 0.66 * nod + 0.57 * run,
    })
  }
  villageMorning({
    rig,
    joint,
    v,
    save,
    reach,
    K,
    cos,
    t,
    hold,
    P,
    leaves,
    kneel,
    hand,
    s,
    sin,
    bend,
    PI,
    aim,
    head,
    u,
    n,
    chest,
    role,
    rabbit,
  })
}
