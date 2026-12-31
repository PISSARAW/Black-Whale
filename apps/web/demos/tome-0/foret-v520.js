import { buildForestSet } from './foret-v520-buildForestSet.js'
import { forestActing } from './foret-v520-forestActing.js'
import { woodland } from './foret-v520-woodland.js'
import { footPath, plantBird } from './appuis-v523.js'
import { convoy } from './convoi-v522.js'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { SetBuilder } from '../../src/lib/scenery/kurta/scenery.ts'
import { mount } from './mounts.ts'
import { actor } from './cast.ts'
import { elder } from './returnCast.ts'
import { home } from './places.ts'
import { loaded } from './returnCast.ts'
import { study } from './places.ts'
import { drops, phone } from './sequences.ts'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { castGroup } from './crowd.ts'
import { car as _car, bazaar as _bazaar } from './district.ts'
import { addTree, grassTuft } from '../../src/lib/scenery/meteor-city/searchForest'
const { sin, cos, PI } = Math,
  cache = (globalThis.__forest520 ??= new WeakMap()),
  tau = 2 * PI
function ramp(q, a, b) {
  const x = Math.max(0, Math.min(1, (q - a) / (b - a)))
  return x * x * (3 - 2 * x)
}
// Le souvenir remplace douze secondes par soixante. Les gestes restent sur le temps du dialogue.
const travel = (r, t) => (r.restore !== 'force' && r.start >= 77 * 24 ? t + 48 : t)
const speed = (t) =>
  (1.36 * (1 - ramp(t, 5, 9)) +
    ramp(t, 23, 29) * (1.43 + 0.15 * sin(t * 0.17) + 1.08 * (ramp(t, 26, 30) - ramp(t, 33, 38)))) *
  (1 - ramp(t, 225, 231))
const distance = new Float64Array(360 * 120)
for (let i = 1; i < distance.length; i++)
  distance[i] = distance[i - 1] + speed((i - 0.5) / 120) / 120
const road = (t) => distance[Math.min(distance.length - 1, Math.max(0, Math.round(t * 120)))]
const bend = (z) => 0.62 * sin(0.156 * z) + 0.27 * sin(0.31 * z)
const end = road(322)
function path(t, j) {
  const z = road(t) - (j === 2 ? 5.32 : j ? 2.54 + 0.43 * sin(0.72 + road(t) * 0.149) : 0)
  const x = bend(z) + (j === 2 ? -0.48 : j ? 1.26 + 0.17 * sin(0.47 * z) : -0.83)
  return [
    x,
    z,
    Math.atan(
      0.09672 * cos(0.156 * z) +
        0.0837 * cos(0.31 * z) +
        (j === 2 ? 0 : j ? 0.0799 * cos(0.47 * z) : 0),
    ),
  ]
}
function decor(...[_T, w, time, arrival]) {
  woodland({ SetBuilder, road, time, bend, cos, grassTuft, end, addTree, w })

  if (arrival)
    for (const d of [-1, 1]) home(w, d * 5.9, end + 6, 1, -d * 0.94, d === 1 ? 0x407471 : 0x924637)
}
export function buildForest(...[T, w, scene, sun, r]) {
  buildForestSet({
    r,
    sun,
    scene,
    cache,
    study,
    w,
    elder,
    phone,
    drops,
    T,
    decor,
    travel,
    mount,
    loaded,
    actor,
    end,
    PI,
    castGroup,
    cos,
    sin,
    road,
    Reflector,
  })
}
function light(T, e, t) {
  const { scene, sun, stars, moon: _moon, mem, city } = e
  const night = mem ? 0 : e.office ? 0 : ramp(t, 6, 40) - ramp(t, 173, 180)
  const amber = mem ? 0 : ramp(t, 0, 8) - ramp(t, 13, 35) + ramp(t, 168, 178) - ramp(t, 184, 199)
  const sky = new T.Color(0xc7deda)
    .lerp(new T.Color(0xffbb79), amber)
    .lerp(new T.Color(0x121e3a), night)
  scene.background = sky
  scene.fog.color.copy(sky)
  scene.fog.near = city ? 20 : 11
  scene.fog.far = city ? 80 : 47
  sun.color.setHex(0xffeed1).lerp(new T.Color(0xffac55), amber).lerp(new T.Color(0x759bea), night)
  sun.intensity = 1.52 - 0.91 * night
  for (const l of scene.children)
    if (l.isHemisphereLight || l.isAmbientLight) {
      l.intensity = 1.54 - 0.68 * night
      l.color.setHex(0xfff2db).lerp(new T.Color(0x8097cb), night)
    }
  if (stars) {
    stars.visible = night > 0.59
  }
}
const lanes = [0, 1, 2].map((j) => footPath((t) => path(t, j), 253))
function birdAt(...[T, o, t, j, _v]) {
  const [x, z, yaw] = path(t, j),
    node = (k) => o.getObjectByName(k)
  o.position.set(x, 0, z)
  o.rotation.y = yaw
  const stride = j ? 1.36 : 1.48,
    f = road(t) / stride + j * 0.32,
    run = ramp(speed(t), 1.4, 3.4)
  const gait = ramp(speed(t), 0, 0.9),
    body = node('Bassin'),
    neck = node('Cou')
  const crouch = j ? 0 : ramp(t, 10, 13) - ramp(t, 21, 23) + ramp(t, 231, 233) - ramp(t, 240, 242)
  body.position.y =
    1.186 -
    0.49 * crouch +
    0.009 * sin(t * 3 + j) +
    gait * (0.022 + 0.018 * run) * cos(2 * tau * (f - 0.06))
  neck.rotation.x =
    0.055 +
    0.32 * crouch +
    0.052 * gait * sin(tau * f) +
    0.14 * run +
    0.085 * sin(t * 1.72 + j) * (1 - gait)
  neck.rotation.y = 0.095 * sin(t * 0.81 + j * 2.6) + 0.22 * (1 - gait) * cos(t * 0.83 + j)
  node('Tête').rotation.x = -0.64 * neck.rotation.x + 0.043 * cos(3 * t + j)
  if (j) node('Paquetage').rotation.z = 0.04 * sin(tau * f - 0.37) * gait
  plantBird(T, o, lanes[j], t, j, run, gait)
  return { body, neck, f, run, gait, yaw }
}

export function forest({
  T,
  world: _world,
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
  sole,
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
  shot,
}) {
  const e = cache.get(record),
    { birds, office, mirror } = e,
    all = [K, P]
  light(T, e, t)
  if (!e.rig) {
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

    if (office)
      for (const side of ['left', 'right']) {
        // Les deux pièces du pantalon sont ouvertes au pli du genou.
        const knee = joint(P, 'knee-' + side),
          cloth = knee.getObjectByName('Pantalon bouffant')
        const fold = new T.Mesh(new T.SphereGeometry(0.099, 24, 16), cloth.material)
        fold.name = 'Pli du pantalon'
        knee.add(fold)
      }
    e.rig = rig
  }
  if (!e.iris) {
    e.iris = []
    K.h.traverse((m) => {
      if (m.isMesh && ['Iris', 'eye-pupil', 'clash-iris-fibres'].includes(m.name)) {
        m.material = m.material.clone()
        e.iris.push(m)
      }
    })
  }
  for (const m of e.iris) m.material.color.setHex(0x5c3626)
  const { rig } = e,
    hip = (a) => pos(joint(a, 'hip-left')).lerp(pos(joint(a, 'hip-right')), 0.5)
  const ride = office ? null : birds.map((o, i) => birdAt(T, o, travel(record, t), i, v))[0]
  const { D } = forestActing({
    hold,
    role,
    office,
    still,
    sin,
    t,
    joint,
    reach,
    pos,
    v,
    K,
    s,
    P,
    limb,
    shift,
    sole,
    beat,
    face,
    blink,
    path,
    travel,
    record,
    tau,
    ride,
    all,
    road,
    end,
    move,
    hip,
    PI,
    cos,
    rig,
    save,
  })

  const follow = (...[p, x, y, z, f = 39]) => aim(p.clone().add(v(x, y, z)), p, f)
  const _cam = (...[x, y, z, p, f = 39]) => aim(v(x, y, z), p, f)
  const close = (...[a, x, z, f = 35]) =>
    follow(head(a).add(v(0, -0.071, 0)), x * (1 - 0.09 * u), 0.064, z * (1 - 0.09 * u), f)
  const mid = () => head(K).lerp(head(P), 0.5)
  if (office) {
    const [his, mine] = e.flasks,
      fall = s(129, 130),
      take = s(135, 137.5),
      swap = s(141, 144)
    const low = v(-0.48, 0.158, 0.85),
      pocket = chest(P).add(v(-0.14, -0.07, 0.15))
    // Les changements de prise se font au raccord, à taille constante.
    his.visible = t >= 129
    mine.visible = t >= 136
    his.position.copy(v(-0.46, 1.04, -0.09)).lerp(low, fall)
    his.position.y += 0.21 * sin(PI * fall)
    his.rotation.z = 1.57 * (fall - take)
    const pickup = low
      .clone()
      .lerp(chest(P).add(v(0.21, -0.19, 0.33)), take)
      .lerp(chest(P).add(v(0.26, -0.12, -0.06)), swap)
    reach(P, 'right', pickup, hold(130, 135, 144, 145))
    his.position.lerp(hand(P, 'right').add(v(0, -0.076, 0)), take)
    const palm = pocket
      .clone()
      .lerp(chest(P).add(v(-0.07, -0.19, 0.39)), s(136, 139))
      .lerp(chest(P).add(v(-0.12, 0.13, 0.32)), s(142, 146))
    reach(P, 'left', palm, s(134, 136))
    mine.position.copy(hand(P, 'left')).add(v(0, -0.071, 0))
    if (t < 125) shot([1.54, 1.68, 0.22], head(D).add(v(0, -0.08, 0)), 26 - 4 * u)
    else if (t < 129) close(P, -1.44, 0.37)
    else if (t < 132) follow(his.position, 0.65, 0.36, 0.78)
    else if (t < 136)
      follow(head(P).lerp(low, 0.54 + 0.4 * u), 0.91 - 0.36 * u, 0.38, 1.48 - 0.64 * u, 48)
    else if (t < 144)
      follow(hand(P, 'right').lerp(hand(P, 'left'), 0.22 + 0.48 * u), 0.26, 0.48, 1.01, 38)
    else follow(head(P).lerp(mine.position, 0.39), 0.72, 0.05, 1.16, 35)
    return
  }
  if (t >= 92 && t < 104) ride.neck.rotation.x += 0.43 * hold(92, 95, 101, 104)
  const lead = pos(ride.body),
    _pack = pos(birds[2].getObjectByName('Bassin'))
  if (record.restore === 'force') {
    mirror.visible = false
    const glance = hold(77, 81, 86, 90)
    for (const a of all)
      for (const [side, d] of [
        ['left', -1],
        ['right', 1],
      ]) {
        const dest = chest(a).add(
          v(d * 0.21, -0.13, a === K ? 0.29 : 0.18).applyQuaternion(a.o.quaternion),
        )
        if (a === K && d === 1) dest.lerp(head(K).add(v(0.23, -0.19, 0.25)), glance)
        if (a === P && d === -1) dest.lerp(pos(joint(K, 'shoulder-left')), hold(115, 119, 124, 126))
        reach(a, side, dest, 1)
      }
    if (t >= 77 && t < 90)
      humanHandRig(joint(K, 'hand-right'))?.pose(
        'fist',
        hold(77, 80, 81, 83) + 0.47 * beat(83, 84.6, 86.5),
      )
    const i = +record.ref.slice(-2),
      pair = mid().add(v(0, -0.16, 0))
    if (i === 0 || i === 11) convoy(aim, v, birds, i === 0 ? -4.1 : 4.1, 4.12, 1.13 - u, 60)
    else if ([5, 8].includes(i)) follow(pair, 2.1 - 0.22 * u, 0.22, 0.59, 37)
    else if ([1, 7, 10].includes(i)) close(K, 1.14, 0.42, 31)
    else if (i === 4) follow(hand(K, 'right').lerp(head(K), 0.48), -0.88, 0.22, 0.025, 39)
    else if (i === 3) follow(lead, 3.8, 0.34, 1.4, 49)
    else close(P, 1.11, 0.48, 34)
    return
  }
  const _normal = v(0, 0, 1).applyQuaternion(K.o.quaternion)
  const handoff = chest(K).add(v(0.33, 0.19, -0.17)),
    raise = s(81, 88),
    receive = s(89, 94),
    lower = s(105, 111)
  const grip = chest(P)
    .add(v(0.16, -0.02, 0.16))
    .lerp(handoff, raise)
    .lerp(head(K).add(v(0.07, -0.21, 0.43)), receive)
    .lerp(chest(K).add(v(0.16, -0.07, 0.21)), lower)
  for (const a of all) {
    const k = a === K,
      seat = k ? hold(14, 17, 185, 188) : hold(17.25, 21.5, 189, 192)
    for (const [side, d] of [
      ['left', -1],
      ['right', 1],
    ]) {
      const f = d === 1 ? (k ? hold(86, 88.6, 112, 114) : hold(78, 81, 89, 91)) : 0
      const dest = chest(a)
        .add(v(d * 0.217, -0.12, k ? 0.29 : 0.18).applyQuaternion(a.o.quaternion))
        .lerp(grip, f)
      if (k && d < 0) dest.lerp(head(K).add(v(-0.14, -0.04, 0.18)), hold(98, 100, 102, 104))
      if (!k && d < 0)
        dest.lerp(pos(joint(K, 'shoulder-left')), hold(69, 73, 78, 81) + hold(154, 157, 161, 164))
      const brace = k
        ? hold(12.88, 13.87, 14.18, 15.74) + hold(185, 186, 187.84, 188.55)
        : hold(16.42, 17.24, 17.78, 19.52) + hold(189, 190, 191.9, 192.65)
      const support = ride.body.localToWorld(
        v((k ? -1 : 1) * 0.52, 0.68, (k ? 0.13 : -0.47) + d * 0.14),
      )
      if (t < 22 && (seat || brace)) {
        const shoulder = pos(joint(a, 'shoulder-' + side))
        const ahead = v(0.037 * d, -0.245, 0.244).applyQuaternion(a.o.quaternion)
        const forward = shoulder.clone().add(ahead)
        const handTarget = dest.clone().lerp(forward, 1 - (k ? s(15.8, 17) : s(19.6, 21.5)))
        handTarget.lerp(support, brace * 0.68)
        reach(a, side, handTarget, Math.min(1, seat + brace))
      } else if (seat || brace) reach(a, side, dest.lerp(support, brace), Math.max(seat, brace))
    }
  }
  mirror.visible = t >= 79.6 && t < 112
  mirror.scale.setScalar(Math.max(0.001, hold(79.6, 81.4, 110.5, 112)))
  const center = hand(P, 'right')
    .lerp(hand(K, 'right'), s(88.6, 89))
    .add(v(0, 0.177, 0))
  mirror.position.copy(center)
  const eye = head(K).add(v(0.088, 0.032, 0.257))
  const bisector = head(K).sub(center).normalize().add(eye.clone().sub(center).normalize())
  mirror.lookAt(center.clone().add(bisector))
  mirror.rotateX(1.48 * (1 - s(80, 83)) + 0.49 * (1 - s(94, 97)))
  const F = role('pere'),
    M = role('mere')
  if (F && M)
    for (const [i, a] of [F, M].entries()) {
      const d = i ? 1 : -1
      move(
        a,
        [
          [169, 2 * d, end + 6, PI],
          [190, 2 * d, end + 6, PI],
          [196, 1.12 * d, end + 2.67, PI + d * 0.42],
          [199, 1.12 * d, end + 2.67, PI + d * 0.42],
          [204, 1.56 * d, end + 6.46, PI + d * PI],
        ],
        t,
        0.97,
        0.125,
      )
      a.h.rotation.x = 0.35 * hold(192, 195, 199, 201)
      reach(
        a,
        i ? 'right' : 'left',
        pos(joint(i ? P : K, i ? 'shoulder-right' : 'shoulder-left')),
        hold(196, 197, 198, 199),
      )
    }
  const pair = mid().add(v(0, -0.19, 0))
  if (t < 5) convoy(aim, v, birds, -5.8, 4.55, 6.42 - u, 51, 1.55)
  else if (t < 9) convoy(aim, v, birds, -6.54, 3.38, 4.14, 51, 1.85)
  else if (t < 13) {
    // Laisser la caméra du côté du chemin, hors du passage du paquetage.
    P.h.rotation.y += 0.47 + 0.39 * hold(9, 10.5, 12, 13)
    close(P, -0.24, 1.21)
  } else if (t < 17) follow(head(K).add(v(0, -0.17, 0)), -1.69, 0.34, 0.69, 36)
  else if (t < 21) follow(head(P).add(v(0, -0.19, 0)), 1.64, 0.34, 0.69, 36)
  else if (t < 26) follow(pair, 2.52, 0.37, 0.79, 39)
  else if (t < 32) convoy(aim, v, birds, 7.65, 1.93, -0.9 + u * 1.8, 41)
  else if (t < 37) follow(pair, 2.46, 0.21, 1.03)
  else if (t < 42) close(K, 0.91, 1.07)
  else if (t < 49) follow(pair, 1.67, 0.17, 0.81)
  else if (t < 54) close(K, 1.02, 0.35, 29)
  else if (t < 59) close(P, 0.91, 0.7, 32)
  else if (t < 65) close(K, 1.19, 0.32, 32)
  else if (t < 71) follow(lead, -2.81, 0.35, -5.7, 47)
  else if (t < 77) follow(pair, -1.77, 0.16, 0.55)
  else if (t < 82) follow(chest(P), 1.25, 0.25, 0.38)
  else if (t < 87) close(P, 1.18, 0.67)
  else if (t < 92) follow(center, 1.55, 0.29, 0.45, 35)
  else if (t < 96) follow(head(K).lerp(center, 0.47), 1.24, 0.19, 0.41, 34)
  else if (t < 99) {
    ride.neck.visible = false
    aim(eye, center, 58 - 6 * u)
  } else if (t < 104) close(K, -1.17, 0.54, 31)
  else if (t < 109) follow(pair, 1.71, 0.32, 0.82)
  else if (t < 113) close(K, 1.28, 0.6)
  else if (t < 118) close(P, 1.15, 0.66)
  else if (t < 121) follow(pair, 2.25, 0.12, 0.51)
  else if (t < 156) close(P, 1.16, 0.65)
  else if (t < 162) follow(pair, 1.96, 0.28, 0.7, 36)
  else if (t < 169) convoy(aim, v, birds, -7.41, 1.94 + u * 1.6, -0.93, 43)
  else if (t < 174)
    aim(
      lead.clone().add(v(0, 3.8, -8.5)),
      lead.clone().add(v(0, 1.7 + 14 * u * u * (3 - 2 * u), 4)),
      49,
    )
  else if (t < 180) convoy(aim, v, birds, 4.6, 7.5, 2.45, 51)
  else if (t < 185) convoy(aim, v, birds, 6.63, 2.12, 1.5, 48, 0.46)
  else if (t < 190) follow(lead, -3.91, 0.75, 1.46, 48)
  else if (t < 195) convoy(aim, v, birds, -6.7, 3.86, 0.86, 58, 1.92)
  else if (t < 200) follow(pair, 1.42, 0.51, -3.26, 46)
  else follow(pair, 3.71, 1.21, -3.52, 46)
}
