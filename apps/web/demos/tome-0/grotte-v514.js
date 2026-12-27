import { buildCave } from './grotte-v514-buildCave.js'
import { caveActing } from './grotte-v514-caveActing.js'
import { printPage } from './gravures-v524.js'
import { dinoHunter } from './memories.ts'
const cache = new WeakMap(),
  { PI, sin, cos } = Math
function props(...[T, world, inside, chapter]) {
  const phase2Result = buildCave({ world, T, printPage, chapter, dinoHunter, inside })
  if (phase2Result) return phase2Result.value
}
export function grotte({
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
  chest: _chest,
  still,
  shot: _shot,
}) {
  const S = role('sheila'),
    all = [S, K, P].filter(Boolean),
    inside = t >= 120 && t < 411 && (t < 145 || t >= 155)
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
    cache.set(record, {
      rig,
      ...props(T, world, inside, t < 225 ? 0 : t < 295 ? 2 : t < 370 ? 4 : 6),
    })
  }
  const { rig, lamp, light, fruit, cup, novel, spread, note, dict, band } = cache.get(record)
  const walk = (a, k, c = 0.9) => move(a, k, t, c, a === S ? 0.12 : 0.103)
  const hip = (a) => pos(joint(a, 'hip-left')).lerp(pos(joint(a, 'hip-right')), 0.5)
  function lower(...[a, k, x, z, lean = 0]) {
    if (k <= 0) return
    const before = hip(a)
    for (const [i, d] of ['left', 'right'].entries()) {
      const leg = (name, to, roll = 0) => {
        const j = joint(a, name + '-' + d)
        limb(a, name + '-' + d, j.rotation.x * (1 - k) + k * to, (i ? 1 : -1) * roll * k)
      }
      leg('hip', a === S ? -1.49 : -1.85, 0.13)
      leg('knee', a === S ? (i ? 0.37 : 0.79) : 1.31)
      leg('foot', -0.18)
    }
    a.o.rotation.order = 'YXZ'
    a.o.rotation.z = lean
    shift(a, before.lerp(v(x, 0.19, z), k).sub(hip(a)))
    // Solve the leg angle at the seated hip, keeping each sole above the mat.
    for (const side of ['left', 'right']) {
      const leg = joint(a, 'hip-' + side),
        foot = joint(a, 'foot-' + side),
        floor = 0.012 + (inside ? 0.014 : 0) * k
      if (sole([foot]) >= floor) continue
      let lo = leg.rotation.x - 1.22,
        hi = leg.rotation.x
      for (let j = 0; j < 12; j++) {
        leg.rotation.x = (lo + hi) * 0.5
        if (sole([foot]) < floor) hi = leg.rotation.x
        else lo = leg.rotation.x
      }
      leg.rotation.x = lo
    }
    shift(a, v(0, Math.max(0, 0.01 - sole(a.feet)), 0))
  }
  const empty = t >= 370,
    visit = t < 225 ? 155 : t < 249 ? 225 : t < 370 ? 249 : 370
  caveActing({
    beat,
    t,
    walk,
    S,
    record,
    lower,
    s,
    hold,
    sin,
    K,
    P,
    inside,
    still,
    empty,
    visit,
    all,
    cos,
    face,
    blink,
    rig,
    joint,
    v,
    save,
  })

  const put = (o, p, show) => {
    o.position.copy(p)
    o.visible = !!show
  }
  const grab = (...[a, side, p, w = 1]) => {
    if (a && w > 0) reach(a, side, p, Math.min(w, 1))
  }
  const local = (...[a, x, y, z]) => a.b.localToWorld(v(x, y, z))
  lamp.visible = !empty
  light.intensity = (1.1 + 0.055 * sin(11 * t)) * (1 + 1.35 * hold(249, 257, 365, 370))
  const drink = hold(88, 89.8, 91.4, 94)
  put(cup, v(-4.18, 0.63, -3.04), t >= 84 && t < 120)
  if (cup.visible) {
    cup.position
      .copy(local(P, -0.18, 0.1, 0.28))
      .lerp(v(-4.39, 0.68, -3.31), s(86, 88))
      .lerp(S.h.localToWorld(v(0.018, -0.133, 0.246)), drink)
      .lerp(v(-4.18, 0.08, -3.02), s(93, 96))
    cup.rotation.x = -0.96 * drink
    grab(P, 'left', cup.position, hold(84, 84.6, 88, 89))
    grab(S, 'right', cup.position.clone().add(v(0.061, -0.018, 0.012)), hold(86, 88, 96, 97))
  }
  put(
    fruit,
    K ? local(K, 0.19, 0.09, 0.26) : v(),
    K && ((t >= 73 && t < 77) || (t >= 145 && t < 165) || (t >= 225 && t < 231)),
  )
  if (fruit.visible)
    grab(
      K,
      'right',
      fruit.position,
      hold(73, 73.64, 76.4, 77) + hold(144, 145, 164, 165) + hold(224, 225, 230, 231),
    )
  if (S && t < 120) {
    grab(S, 'left', local(S, -0.28, -0.29, 0.21), hold(-2, 0, 9, 10))
    grab(S, 'left', v(-5.08, 0.09, -3.32), hold(11, 13, 56, 62))
    grab(
      S,
      'right',
      S.h.localToWorld(v(0.04, -0.14, 0.21)),
      hold(66, 69, 72, 74) + hold(76, 77, 79, 80),
    )
    grab(S, 'right', local(S, 0.06, 0.24, 0.18), hold(96, 98, 100, 101))
    grab(K, 'right', head(S).add(v(0.12, -0.12, 0.13)), hold(45, 47, 50, 52))
    grab(K, 'left', K && t >= 15 ? head(P) : v(), hold(106, 108, 109, 111))
    if (K) grab(K, 'right', local(K, 0.14, 0.23, 0.315), hold(113, 115, 116, 118))
  }
  put(band, S ? pos(joint(S, 'knee-right')).add(v(0, -0.035, 0.04)) : v(), inside && S)
  if (inside && S) {
    grab(
      P,
      'right',
      band.position.clone().add(v(0.055, 0.078, 0.02)),
      hold(123, 128, 134, 137) + hold(235, 237, 241, 245),
    )
    grab(K, 'left', band.position.clone().add(v(-0.12, 0.071, 0)), hold(125, 130, 137, 139))
    grab(
      S,
      'right',
      band.position.clone().add(v(0, 0.08, -0.06)),
      hold(120, 122, 126, 129) + hold(233, 236, 242, 246),
    )
  }
  const open =
    (t >= 194 && t < 225) || (t >= 257 && t < 281.9) || (t >= 321.75 && t < 370) || t >= 403
  const center = v(0, 0.51, -1.66)
  put(
    novel,
    v(-0.53, 0.022, -2.16)
      .lerp(v(-0.14, 0.59, -1.86), s(169, 175))
      .lerp(v(-0.48, 0.5, -1.51), s(177, 183))
      .lerp(center, s(188, 194)),
    inside && !open,
  )
  if (t >= 281)
    novel.position.copy(
      empty ? v(-0.24, 0.023, -1.98).lerp(v(0, 0.54, -1.36), s(401, 403)) : center,
    )
  if (t >= 225 && t < 257) novel.position.set(-0.49, 0.023, -1.75)
  if (t >= 257 && t < 260) spread.position.copy(v(-0.49, 0.04, -1.75).lerp(center, s(257, 260)))
  novel.rotation.x = 0.64 * hold(171, 174, 181, 185)
  put(
    spread,
    empty
      ? v(0, 0.54, -1.36)
      : t >= 225 && t < 260
        ? v(-0.49, 0.04, -1.75).lerp(center, s(257, 260))
        : center,
    open,
  )
  spread.rotation.x = empty ? -0.31 : 0.23 + 0.05 * sin(2 * t)
  spread.rotation.y = empty ? 0 : PI
  put(dict, v(0.36, 0.035, -1.98), inside && t >= 194 && t < 249)
  put(
    note,
    v(0.12, 0.001, -1.85)
      .lerp(v(0.11, 0.68, -1.74), s(386, 390))
      .lerp(v(0.58, 0.005, -1.14), s(400, 403)),
    empty && inside,
  )
  note.rotation.x = 0.87 * hold(386, 390, 400, 403)
  if (inside) {
    const b = open ? spread : novel
    for (const [a, d] of [
      [K, -1],
      [P, 1],
    ]) {
      const point = b.position.clone().add(v(d * (open ? 0.242 : 0.09), open ? -0.018 : 0.043, 0))
      grab(
        a,
        d < 0 ? 'left' : 'right',
        point,
        hold(d < 0 ? 179 : 192, d < 0 ? 183 : 195, 224, 225) +
          hold(257, 260, 293, 295) +
          hold(322, 324, 369, 370) +
          s(401, 404),
      )
      grab(
        a,
        d < 0 ? 'right' : 'left',
        local(a, -0.42 * d, 0.45 + 0.12 * cos(5 * t), 0.31),
        d < 0 ? hold(325, 326, 328, 329) + hold(335, 337, 339, 341) : hold(342, 344, 345, 347),
      )
    }
    if (S) {
      grab(
        S,
        'left',
        b.position
          .clone()
          .add(v(open ? -0.215 : -0.106, open ? -0.045 : 0.02, open ? -0.128 : -0.09)),
        hold(166, 169, 187, 190) + hold(257, 261, 283, 284) + hold(350, 352, 368, 370),
      )
      grab(
        S,
        'right',
        b.position.clone().add(v(0.12, 0.038, -0.06)),
        hold(171, 174, 181, 183) + hold(206, 208, 211, 213) + hold(279, 281, 283, 284),
      )
      grab(
        S,
        'right',
        local(S, 0.38, 0.53 + 0.11 * sin(t * 4), 0.28),
        hold(261, 263, 269, 270) + hold(331, 333, 341, 344),
      )
    }
    grab(P, 'right', note.position.clone().add(v(0.154, -0.035, 0)), hold(385, 387, 402, 403))
    if (note.visible)
      note.position.lerp(
        hand(P, 'right').add(v(-0.149, 0.035, 0)),
        hold(386.5, 387.2, 401.3, 402.8),
      )
  }
  const n = Number(record.ref.split('-')[1])
  const cam = (...[x, y, z, at, f = 39]) => aim(v(x, y, z), at, f)
  const close = (a, w = 1.32, dy = -0.09) => {
    const at = head(a).add(v(0, dy, 0)),
      yaw = a.o.rotation.y + 0.29 * cos(n * 2)
    aim(at.clone().add(v(sin(yaw), 0.08, cos(yaw)).multiplyScalar(w * (1 - 0.09 * u))), at, 35)
  }
  const detail = (p, h = 0.94, z = 0.24) => aim(p.clone().add(v(0.01, h, z)), p, 34)
  const pair = () =>
    head(K)
      .lerp(head(P), 0.5)
      .add(v(0, -0.12, 0))
  if (t < 15) {
    if (n === 0) cam(-3.9 - 0.45 * u, 1.3, -0.93, v(-4.85, 1, -5), 37)
    if (n === 1) close(S, 1.55)
    if (n === 2) cam(-3.25, 0.25, -2.53, hip(S).add(v(0, -0.36, 0)), 34)
    if (n === 3) cam(-4.96, 0.79, -0.56, hip(S).add(v(-0.28, 0.19, 0)), 45)
  } else if (t < 120) {
    if (n === 4) cam(-1.84, 1.29, 3.01, pair(), 41)
    else if (n === 11) cam(-6.37, 1.22, -3.9, head(S).add(v(0, -0.045, 0)), 36)
    else if (n === 21) cam(-2.16, 1.19, -1.34, v(-3.68, 1, -2.91), 44)
    else if (n === 13) cam(-5.41, 1.19, -3.79, head(K).add(v(0, -0.07, 0)), 35)
    else if (n === 27 || n === 29) cam(-5.28, 1.24, -4.02, head(K).add(v(0, -0.1, 0)), 36)
    else if (n === 6) cam(-2.51 - 0.25 * u, 1.34, 0.08 - 0.3 * u, head(P).add(v(0, -0.08, 0)), 36)
    else if ([4, 14, 21, 28].includes(n)) close(P)
    else if ([5, 12, 13, 18, 19, 25, 27, 29].includes(n)) close(K)
    else if (n === 23) aim(head(S).add(v(0.91, 0.34, 1.29)), head(S).add(v(0.08, -0.14, 0.08)), 36)
    else if ([11, 16, 17, 24, 26, 30].includes(n)) close(S, 1.43)
    else if (n === 7 || n === 8)
      aim(pair().add(v(n === 7 ? 1.12 : -0.61, 0.3, n === 7 ? 2.45 : -2.09)), pair(), 43)
    else if (n === 9 || n === 10) cam(-6.43, 2.4, -5.51, v(-4.52, 0.68, -2.65), 52)
    else if (n === 22)
      aim(
        cup.position.clone().add(v(0.54, 0.42, 1.17)),
        cup.position.clone().add(v(0, 0.02, 0)),
        36,
      )
    else cam(-4.6 + 0.34 * u, 1.76, -0.68, v(-4.69, 0.67, -3.37), 43)
  } else if (!inside) {
    aim(pair().add(v(0.3, 1, t >= 411 ? 4.8 : 3.1)), pair().add(v(0, -0.25, 0)), 45)
  } else if ([39, 55, 61, 89].includes(n)) {
    cam(0.03, 1.32, -1.81, pair().add(v(0, -0.17, 0)), 37)
  } else if ([49, 67, 84, 97].includes(n)) {
    const at = spread.localToWorld(v(0, 0.026, 0))
    const eye = spread.localToWorld(v(0, 0.543 - 0.025 * u, empty ? 0.292 : 0.237))
    aim(eye, at, 34)
  } else if (n === 65 || n === 66)
    aim(head(S).add(v(n === 65 ? 0.42 : -0.42, 0.09, 1.31)), head(S).add(v(0, -0.076, 0)), 34)
  else if ([31, 43, 46, 50, 54, 64, 69, 71, 73, 76, 79, 81, 83, 87, 88].includes(n))
    close(S, n === 73 ? 1.03 : 1.55)
  else if ([70, 72, 85].includes(n))
    aim(head(K).add(v(0.41, 0.084, -0.81)), head(K).add(v(0, -0.045, 0)), 34)
  else if ([65, 68, 86].includes(n))
    aim(head(P).add(v(-0.45, 0.09, -0.78)), head(P).add(v(0, -0.043, 0)), 35)
  else if ([77, 80].includes(n))
    aim(head(K).add(v(0.68, 0.16, -0.87)), head(K).add(v(0.13, -0.045, 0)), 37)
  else if ([36, 45, 48, 52, 91].includes(n)) close(K)
  else if (n === 98) close(K, 1.13)
  else if ([33, 40, 49, 53, 59, 65, 78, 82, 86].includes(n)) close(P, 1.02)
  else if (n === 32 || n === 34)
    aim(
      band.position.clone().add(v(n === 32 ? 0.18 : -0.14, 0.91, 0.23)),
      band.position.clone().add(v(-0.05, 0.03, 0)),
      39,
    )
  else if (n === 58) cam(0.03, 1.19, -1.19, head(S).add(v(0, -0.09, 0)), 38)
  else if (n === 92) cam(-0.61, 1.26, -2.85, head(P).add(v(0, -0.1, 0)), 36)
  else if (n === 93) cam(-0.68, 1.09, -1.26, head(P).add(v(0, -0.17, 0)), 41)
  else if (n === 42 || n === 44) detail(novel.position, 0.95, 0.49)
  else if (n === 47) detail(dict.position, 0.61 - 0.025 * u, 0.085)
  else if (n === 94 || n === 95) detail(note.position, 0.58, 0.7)
  else if (n === 97) detail(spread.position, 1.02, 0.16)
  else if (n === 67) cam(0.38 + u * 0.32, 0.43, 3.55 + 1.17 * u, v(0, 0.29, 7), 43)
  else if (n === 90) cam(0, 1.48, 0.58, v(0, 0.46, -2.31), 46)
  else if (n === 96) cam(0.84, 0.72, 0.74, v(0, 0.41, -2.31), 38)
  else
    cam(
      [56, 62, 63].includes(n) ? 0.07 : n % 2 ? 1.19 - 0.53 * u : -1.22 + 0.56 * u,
      1.54 + 0.15 * sin(u * PI),
      1.27,
      v(0, n === 56 || n === 57 ? 0.98 : 0.64, -1.68),
      43,
    )
}
