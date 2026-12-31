import { animateRiders } from './route-v516-animateRiders.js'
import { roadDialogue } from './route-v516-roadDialogue.js'
import { buildFittings } from './route-v516-buildFittings.js'
import { roadside } from './route-v516-roadside.js'
import { roadCamera } from './route-v516-roadCamera.js'
import { footPath, plantBird } from './appuis-v523.js'
import { convoy } from './convoi-v522.js'
import { SetBuilder } from '../../src/lib/scenery/kurta/scenery.ts'
import { mount } from './mounts.ts'
import { actor } from './cast.ts'
import { elder } from './returnCast.ts'
import { home } from './places.ts'
function cliff(w) {
  const b = new SetBuilder()
  b.block(0x596745, 0, -11, 0, 85, 0.3, 85)
  b.block(0x736148, 0, -5.51, -8.17, 40, 10.94, 16)
  b.block(0x80934d, 0, -0.075, -8, 40, 0.15, 16)
  for (let i = -16; i <= 16; i++) {
    for (let j = 0; j < 9; j++)
      b.stone(
        [0x736454, 0x897562, 0x655645][(j + Math.abs(i)) % 3],
        i,
        -0.79 - j * 1.24,
        -0.35 + 0.1 * sin(i + j),
        0.93,
        0.78,
        0.39,
        1,
      )
    if (i % 3 === 0)
      addTree(b, { x: i, z: -5 - b.rand() * 4, height: 10, radius: 0.4, seed: 55 + i }, () => 0)
    for (let j = 0; j < 10; j++) grassTuft(b, [i + b.rand(), 0, -0.1 - b.rand() * 3], i * 13 + j)
  }
  b.mount(w, 'Lukso · escarpement')
}
import { castGroup } from './crowd.ts'
import { car, bazaar } from './district.ts'
import { addTree, grassTuft } from '../../src/lib/scenery/meteor-city/searchForest'
const { sin, cos, PI } = Math,
  cache = (globalThis.__route516 ??= new WeakMap()),
  tau = 2 * PI
function ramp(q, a, b) {
  const x = Math.max(0, Math.min(1, (q - a) / (b - a)))
  return x * x * (3 - 2 * x)
}
const speed = (t) =>
  ramp(t, 28, 34) *
  (1.26 +
    0.2 * sin(t * 0.24) +
    2.32 * (ramp(t, 121, 126) - ramp(t, 144, 151)) -
    0.41 * ramp(t, 155, 173) +
    0.38 * ramp(t, 255, 269)) *
  (1 - ramp(t, 314, 321))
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
function decor(T, w, time) {
  roadside({ SetBuilder, road, time, bend, cos, grassTuft, end, addTree, sin, home, w })
}
export function buildRide(...[T, w, scene, sun, r]) {
  const t = r.start / 24,
    mem = t >= 194 && t < 219,
    city = t === 297 || t === 307
  const env = { sun, scene, mem, city }
  cache.set(r, env)
  if (mem) cliff(w)
  else if (city) {
    const town = new T.Group()
    bazaar(town)
    w.add(town)
    for (const o of town.children)
      if (['kurapika', 'pairo'].includes(o.userData.role)) o.visible = false
      else if (o.userData.role) o.position.y += 0.007
    env.town = town
  } else {
    decor(T, w, t)
    env.birds = [mount(w, false, 0, 0, 0), mount(w, true, 0, 0, 0), mount(w, true, 0, 0, 0)]
    for (const bird of env.birds)
      bird.traverse((o) => {
        if (o.name === 'Rêne') o.visible = false
      })
    if (t < 56) elder(w, -2.36, 1.13, 2.5)
    if (t >= 316) castGroup(w, 1, [[3, 2.7, end + 2.7, -2.6]])
    if (t >= 266 && t < 285) {
      env.truck = new T.Group()
      car(env.truck, 0, 0, PI, 0x805847, true)
      w.add(env.truck)
    }
    const pts = []
    for (let j = 0; j < 400; j++)
      pts.push(34 * cos(j * 53), 4 + 26 * Math.abs(sin(j * 11)), road(t) + 35 * sin(j * 53))
    env.stars = new T.Points(
      new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pts, 3)),
      new T.PointsMaterial({ color: 0xfff4ce, size: 0.091, fog: false }),
    )
    w.add(env.stars)
    env.moon = new T.Mesh(
      new T.SphereGeometry(1.37, 20, 12),
      new T.MeshBasicMaterial({ color: 0xffedc5, fog: false }),
    )
    w.add(env.moon)
  }
  actor(w, 0, 0, 0)
  actor(w, 1, 1, 0)
  scene.fog = new T.Fog(0xc9d9cf, 12, 54)
}
function light(T, e, t) {
  const { scene, sun, stars, moon, mem, city } = e
  const night = mem ? 0 : ramp(t, 151, 179) - ramp(t, 251, 277)
  const amber = mem
    ? 0
    : ramp(t, 99, 143) - ramp(t, 147, 178) + ramp(t, 249, 265) - ramp(t, 267, 283)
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
      l.intensity = 1.54 - 0.98 * night
      l.color.setHex(0xfff2db).lerp(new T.Color(0x8097cb), night)
    }
  if (stars) {
    stars.visible = night > 0.59
    moon.visible = night > 0.45
    moon.position.set(1, 14, road(t) + 31)
  }
}
const lanes = [0, 1, 2].map((j) => footPath((t) => path(t, j), 355))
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
  body.position.y =
    1.186 + 0.009 * sin(t * 3 + j) + gait * (0.022 + 0.018 * run) * cos(2 * tau * (f - 0.06))
  neck.rotation.x =
    0.055 + 0.052 * gait * sin(tau * f) + 0.14 * run + 0.085 * sin(t * 1.72 + j) * (1 - gait)
  neck.rotation.y = 0.095 * sin(t * 0.81 + j * 2.6) + 0.22 * (1 - gait) * cos(t * 0.83 + j)
  node('Tête').rotation.x = -0.64 * neck.rotation.x + 0.043 * cos(3 * t + j)
  if (j) node('Paquetage').rotation.z = 0.04 * sin(tau * f - 0.37) * gait
  plantBird(T, o, lanes[j], t, j, run, gait)
  return { body, neck, f, run, gait, yaw }
}
function fittings(T, w) {
  const rideMotionResult = buildFittings({ T, w, PI })
  if (rideMotionResult) return rideMotionResult.value
}
export function ride({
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
  sole: _sole,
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
  const e = cache.get(record),
    n = Number(record.ref.slice(-2)),
    { mem, city, birds, truck } = e
  light(T, e, t)
  if (city) {
    K.o.visible = P.o.visible = false
    for (const a of [K, P])
      a.h.position.copy(a.b.position).add(v(0, 0.552, 0).applyQuaternion(a.b.quaternion))
    for (const a of e.town.children)
      if (a.userData.role && a.visible) {
        const h = a.getObjectByName('manga-face')?.parent
        if (h) h.rotation.y = 0.35 * sin(t * 1.73 + a.position.x)
      }
    if (n === 72) aim(v(12 - 6 * u, 21 - 5 * u, 32 - 8 * u), v(0, 2, -3), 46)
    else aim(v(-9 + 4 * u, 8 - 1.6 * u, 19 - 4 * u), v(1, 1, -1), 49)
    return
  }
  const D = role('lukso-elder'),
    G = role('client-bonnet'),
    all = [K, P]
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
    e.rig = rig
    Object.assign(e, fittings(T, world))
  }
  const { rig, card, rock, bars, bag, leaves } = e
  const ride = mem ? null : birdAt(T, birds[0], t, 0, v)
  if (ride) {
    birdAt(T, birds[1], t, 1, v)
    birdAt(T, birds[2], t, 2, v)
  }
  const hip = (a) => pos(joint(a, 'hip-left')).lerp(pos(joint(a, 'hip-right')), 0.5)
  const phase = ride ? ride.f * tau : 0,
    run = ride ? ride.run : 0
  const sleep = mem ? 0 : hold(167, 178, 258, 263) + 0.68 * beat(157, 160, 163)
  const duck = hold(131.6, 132.54, 133.7, 134.84),
    look = hold(82, 84, 91, 94)
  const _gear = hold(5, 7, 322, 324),
    offK = s(322, 325),
    offP = s(327, 331)
  const setHip = (a, p) => shift(a, p.clone().sub(hip(a)))
  if (D) {
    still(D, -2.36, 1.13, 2.52)
    D.h.rotation.x = -0.27 + 0.056 * sin(t * 2.2)
    D.h.rotation.y = -0.12 + 0.32 * s(28, 34)
    limb(D, 'shoulder-right', -0.06 - 1.11 * hold(18, 19, 21.5, 23), 0.24)
    limb(D, 'elbow-right', -0.25 - 0.43 * hold(18, 19, 21.5, 23))
  }
  if (G) {
    move(
      G,
      [
        [316, 2.69, end + 2.72, -2.57],
        [324, 2.69, end + 2.72, -2.57],
        [333, 2.42, end - 0.39, -2.31],
        [342, 2.52, end - 1.67, -1.7],
        [355, 2.52, end - 1.67, -1.7],
      ],
      t,
      0.99,
      0.12,
    )
    limb(G, 'shoulder-right', -0.13 - 1.14 * hold(332, 335, 342, 344), 0.21)
  }
  if (truck) truck.position.set(4.22, 0, road(274) + (274 - t) * 3.49)
  animateRiders({
    all,
    K,
    mem,
    move,
    t,
    s,
    hip,
    hold,
    setHip,
    offK,
    offP,
    roadDialogue,
    path,
    end,
    still,
    ride,
    joint,
    limb,
    v,
    sin,
    PI,
    phase,
    run,
    duck,
    look,
    sleep,
    cos,
    beat,
    n,
    u,
    face,
    blink,
  })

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
      a.o.traverse((m) => {
        if (m.name === 'manga-neck') m.visible = false
      })
      const collar = a.b.position.clone().add(v(0, 0.404, 0).applyQuaternion(q))
      a.h.position.copy(collar).add(v(0, 0.148, 0).applyQuaternion(a.h.quaternion))
      const lo = v(0, 0.334, 0),
        hi = a.b.worldToLocal(a.h.localToWorld(v(0, -0.103, -0.015)))
      save(neck)
      neck.position.lerpVectors(lo, hi, 0.5)
      neck.scale.y = lo.distanceTo(hi) + 0.02
      neck.quaternion.setFromUnitVectors(v(0, 1, 0), hi.sub(lo).normalize())
      if (Math.abs(a.h.position.distanceTo(collar) - 0.148) > 1e-5) throw Error('Cou Tour')
    } else {
      a.h.position.add(
        v(0, 0.36 + len, 0)
          .applyQuaternion(q)
          .sub(v(0, 0.36 + len, 0)),
      )
      const shirt = joint(a, 'manga-neck')
      if (shirt && shirt.parent === a.b.parent) {
        save(shirt)
        const lo = a.b.position.clone().add(v(0, 0.282, 0).applyQuaternion(q))
        const hi = a.h.position.clone().add(v(0, -0.091, -0.012).applyQuaternion(a.h.quaternion))
        shirt.position.lerpVectors(lo, hi, 0.5)
        shirt.scale.y = (hi.distanceTo(lo) + 0.028) / 0.16
        shirt.quaternion.setFromUnitVectors(v(0, 1, 0), hi.sub(lo).normalize())
      }
    }
  }
  const roadCameraResult = roadCamera({
    aim,
    v,
    head,
    u,
    K,
    P,
    reach,
    leaves,
    rock,
    mem,
    card,
    bag,
    bars,
    pos,
    joint,
    hand,
    hold,
    shift,
    s,
    t,
    n,
    ride,
    road,
    birds,
    sin,
    phase,
    offK,
    T,
    cos,
    run,
    end,
    convoy,
    chest,
    D,
    e,
  })
  if (roadCameraResult) return roadCameraResult.value
}

// Translate the last road pose into the market set, including the planted feet.
export function parkedAtNancha(...[T, birds, t, v]) {
  for (const [i, b] of birds.entries()) {
    birdAt(T, b, 355 + t, [1, 2, 0][i], v)
    b.position.z -= end + 9
    b.traverse((m) => {
      if (m.name === 'Rêne') m.visible = false
    })
  }
}
