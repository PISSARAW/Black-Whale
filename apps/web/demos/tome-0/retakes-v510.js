import { walkPaths } from './retakes-v510-walkPaths.js'
import { dispatchScene } from './retakes-v510-dispatchScene.js'
import { chamber } from './ajouts-v521.js'
import { forest } from './foret-v520.js'
import { exile } from './exil-v519.js'
import { home } from './retour-v518.js'
import { market } from './marche-v517.js'
import { ride } from './route-v516.js'
import { aube } from './aube-v515.js'
import { grotte } from './grotte-v514.js'
import { examen } from './examen-v513.js'
import { magasin } from './magasin-v512.js'
import { depart } from './depart-v511.js'
import { phone } from './sequences.ts'
const rest = new WeakMap()
function base(node) {
  if (!rest.has(node)) rest.set(node, { p: node.position.clone(), s: node.scale.clone() })
  return rest.get(node)
}
import { plant } from './weight-v52.js'
import { gesture } from './limbs-v55.js'
import { travel } from './duel-v51.js'
import { dubTour } from './dub-tour.js'
const setups = new WeakMap()
export function retakes(
  { T, world, record, u, K, P, L, role, save, v, pos, aim, limb, shift, pin, sole, smooth },
  extras,
) {
  const clock = (record.start + u * (record.n - 1)) / 24,
    t = record.restore === 'preuve' ? 26.25 + (clock * 1.91) / 49 : clock
  const s = (a, b) => smooth(t, a, b),
    beat = (a, b, c) => s(a, b) * (1 - s(b, c)),
    joint = (a, n) => a.o.getObjectByName(n)
  const hold = (...[a, b, c, d]) => s(a, b) * (1 - s(c, d))
  const blink = (...times) =>
    Math.max(0, ...times.map((q) => hold(q - 0.082, q, q + 0.038, q + 0.195)))
  function face(a, { x = 0, y = 0, lid = 1, iris = 1, shut = 0, slant = 0, up = 0, asym = 0 }) {
    for (const [side, d] of [
      ['left', -1],
      ['right', 1],
    ]) {
      const eye = joint(a, 'face-eye-' + side),
        brow = joint(a, 'face-brow-' + side)
      if (!eye) continue
      const ref = base(eye)
      eye.scale.y =
        (a === K ? 1.27 : a === P ? 1.22 : ref.s.y) *
        lid *
        (1 - 0.955 * shut) *
        (1 + d * asym * 0.07)
      const pupil = eye.getObjectByName('eye-pupil')
      if (pupil) {
        const r = base(pupil)
        pupil.position.copy(r.p)
        pupil.position.x += x * 0.011
        pupil.position.y += y * 0.008
        pupil.scale.copy(r.s).multiplyScalar(iris)
      }
      if (brow) {
        const r = base(brow)
        brow.position.copy(r.p)
        brow.position.y += up * 0.013 + d * asym * 0.007
        brow.rotation.z = d * slant + asym * 0.068
      }
    }
  }
  const reach = (...[a, side, target, alpha]) =>
    gesture({ a, side, target, alpha, T, pos, v, joint, save })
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

  const head = (a) => pos(a.h),
    hand = (a, k) => pos(joint(a, 'hand-' + k)),
    chest = (a) => pos(a.b)
  const still = (...[a, x, z, y]) =>
    move(
      a,
      [
        [0, x, z, y],
        [80, x, z, y],
      ],
      t,
      1,
      0.115,
    )
  const shot = (eye, at, f) => aim(v(...eye), at, f)
  if (['livre', 'memoire'].includes(record.restore))
    return chamber({
      ...arguments[0],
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
    })
  if (record.retour === 'foret')
    return forest({
      ...arguments[0],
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
    })
  if (record.retour === 'exil')
    return exile(
      {
        ...arguments[0],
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
      },
      extras,
    )
  if (record.retour === 'retour')
    return home(
      {
        ...arguments[0],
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
      },
      extras,
    )
  if (record.retour === 'marche')
    return market({
      ...arguments[0],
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
    })
  const dispatchSceneResult = dispatchScene({
    record,
    ride,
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
    aube,
    grotte,
    examen,
    magasin,
    depart,
    role,
    setups,
    T,
    world,
    K,
    P,
    v,
    save,
    u,
  })
  if (dispatchSceneResult) return dispatchSceneResult.value

  const B = role('bretelles'),
    R = role('fourrure')
  if (!setups.has(record)) {
    const set = extras(T, world)
    set.watcher.visible = false
    for (const a of set.dust) a.visible = false
    set.shutter.rotation.y = -1.52
    for (const [i, q] of set.crates.entries()) {
      q.position.set([-3.17, -3.96, -3.67][i], 0.27, i === 2 ? 3.63 : 2.6)
      q.rotation.set(i === 2 ? Math.PI : 0, 0.14 * i, 0)
    }
    set.crowd.position.set(0.1, 0, -6.17)
    const people = set.crowd.children.map((o) => ({
      o,
      h: o.getObjectByName('manga-face').parent,
      b: o.getObjectByName('torso'),
      feet: ['left', 'right'].map((k) => o.getObjectByName('foot-' + k)),
      origin: pos(o.getObjectByName('torso')),
      yaw: o.rotation.y,
    }))
    phone(P.o)
    const cell = P.o.getObjectByName('Téléphone')
    world.add(cell)
    setups.set(record, { ...set, cell, people, voice: dubTour(set.crowd, record) })
  }
  const { people, crowd: _crowd, birds, voice, watcher: _watcher, cell } = setups.get(record)
  const [W, H] = people
  walkPaths({
    move,
    K,
    t,
    P,
    beat,
    s,
    hold,
    face,
    blink,
    reach,
    chest,
    v,
    L,
    B,
    R,
    limb,
    joint,
    pin,
    shift,
    sole,
    pos,
    head,
  })

  for (const [i, a] of people.entries()) {
    const { x, z } = a.origin
    still(a, x, z, a.yaw)
    const react =
      beat(6 + i * 0.3, 8 + i * 0.38, 13 + i * 0.5) +
      beat(31 + i * 0.25, 34 + i * 0.29, 41 + i * 0.24)
    a.h.rotation.y += (i % 2 ? 1 : -1) * 0.34 * react
    a.h.rotation.x += 0.073 + 0.07 * Math.sin(1.1 * t + i) + 0.1 * react
    a.b.rotation.x += 0.07 * react
    face(a, { shut: blink(3 + i, 15 + i, 31 + i, 43 + i, 52 + i * 0.4), lid: 0.95 + 0.11 * react })
    if (i > 1) reach(a, 'right', chest(a).add(v(0.05, 0.01, 0.19)), 0.76 * react)
  }
  reach(H, 'left', pos(joint(W, 'shoulder-right')).add(v(0.025, 0.025, 0.02)), 0.97)
  reach(W, 'right', chest(W).add(v(0.03, 0.13, 0.23)), 0.96)
  voice(u)
  for (const [i, b] of birds.entries()) {
    b.getObjectByName('Cou').rotation.x = 0.06 * Math.sin(t * 2 + i)
    b.getObjectByName('Tête').rotation.y = 0.16 * Math.sin(t + i)
  }
  const extend = hold(32, 35.26, 47.43, 48.15),
    listen = hold(39.68, 41.55, 45.21, 47.08)
  const exchange = v(0.245, 1.159, -1.295)
  const pocket = chest(P).add(v(0.125, 0.03, 0.179).applyQuaternion(P.o.quaternion))
  cell.visible = t >= 31.5 && t < 48.18
  cell.position
    .copy(pocket)
    .lerp(exchange, extend)
    .lerp(joint(L, 'manga-face').parent.localToWorld(v(0.213, -0.065, 0.058)), listen)
  cell.rotation.set(-0.12 - 0.46 * listen, -2.7 + 0.9 * listen, 0.05 * (1 - listen))
  reach(
    P,
    'right',
    cell.position.clone().add(v(-0.014, -0.068, 0.048)),
    hold(30.7, 31.5, 39.78, 40.5) + hold(46.43, 47.07, 48.22, 48.91),
  )
  reach(
    L,
    'right',
    cell.position.clone().add(v(0.04, -0.026, -0.036)),
    hold(38.1, 39.64, 47.1, 47.6),
  )
  const close = (...[a, x, y, z, f]) => {
    const at = head(a).add(v(0, -0.087, 0))
    aim(at.clone().add(v(x, y, z)), at, f)
  }
  if (record.restore === 'preuve') {
    const q = clock,
      n = +record.ref.slice(-2),
      r = (a, b) => smooth(q, a, b),
      arc = (a, b, c) => r(a, b) * (1 - r(b, c))
    const step = r(6, 9) - r(42, 47)
    move(
      P,
      [
        [0, 0.95, 2.23, -2.94],
        [6, 0.95, 2.23, -2.94],
        [9, 0.64, 1.46, -2.94],
        [42, 0.64, 1.46, -2.94],
        [47, 0.95, 2.23, -2.94],
      ],
      q,
      0.85,
      0.105,
    )
    K.h.rotation.y -= 0.91 * (r(5, 6.2) - r(31, 33))
    K.h.rotation.x += 0.22 * arc(27, 30, 33) - 0.13 * arc(44, 46, 48)
    P.h.rotation.z += 0.092 * arc(13, 15, 19) - 0.056 * arc(23, 26, 29)
    P.b.rotation.x -= 0.071 * (r(18, 23) - r(33, 36))
    P.h.rotation.x += -0.25 * step + 0.14 * arc(15, 17, 19) + 0.13 * arc(25, 27, 30)
    P.h.rotation.y += 0.17 * arc(19, 22, 25) - 0.21 * arc(43, 45, 48)
    reach(P, 'right', chest(P).add(v(-0.14, -0.27, -0.25)), arc(25, 28, 31))
    reach(L, 'right', chest(L).add(v(0.34, 0.09, 0.43)), arc(0, 2, 5) + arc(39, 41, 44))
    L.h.rotation.y += 0.67 * arc(10, 12, 14) - 0.61 * arc(30, 33, 36) + 0.18 * step
    L.h.rotation.x += 0.37 * arc(30, 35, 39) + 0.22 * arc(42, 45, 48)
    B.h.rotation.y += 0.51 * arc(25, 31, 37)
    R.h.rotation.y -= 0.49 * arc(27, 32, 36)
    for (const [j, a] of [K, P, L, B, R].entries()) {
      const z = (q + j * 0.71) % 4.8
      face(a, {
        shut: smooth(z, 1, 1.09) * (1 - smooth(z, 1.14, 1.32)),
        lid: 1 - (j === 1 ? 0.17 : 0.09) * step,
        slant: j === 1 ? 0.21 * step : 0.12,
        up: 0.61 * arc(29, 31, 34),
        asym: j === 1 ? 0.59 * arc(14, 16, 19) : 0.11 * Math.sin(q + j),
        x: j === 1 ? -0.36 * arc(13, 15, 18) : j === 2 ? 0.8 * arc(30, 32, 35) : 0,
        y: j === 1 ? -0.41 * arc(14, 17, 20) : 0,
      })
      a.h.rotation.x += 0.023 * Math.sin(2 * q + j)
    }
    for (const [j, b] of birds.entries())
      b.getObjectByName('Cou').rotation.y = 0.19 * Math.sin(q + j)
    for (const [j, a] of people.entries()) a.h.rotation.y += 0.18 * Math.sin(0.84 * q + j)
    if ([0, 3, 8, 9].includes(n)) close(L, 0.63, -0.04, 1.42 - 0.24 * u, 33)
    else if (n === 1 || n === 7)
      shot(
        [3.74, 1.78, 0.41 - u * 0.52],
        head(P)
          .lerp(head(L), 0.48)
          .add(v(0, -0.29, 0)),
        49,
      )
    else if (n === 5) shot([1.37, 1.46, -0.91], head(P).lerp(head(K), 0.31), 37)
    else if (n === 10) close(K, 0.49, 0.035, -1.21, 32)
    else close(P, 0.54, 0.055, -1.13 + 0.09 * u, 31)
    return
  }
  if (t < 5.79)
    shot(
      [1.51 + 0.38 * s(0, 5.79), 3.48 - 1.1 * s(0, 5.79), 6.59 - 0.76 * s(0, 5.79)],
      v(0.05, 0.81, 1.7 - 2.85 * s(0.18, 5.24)),
      41,
    )
  else if (t < 9.46) close(L, 0.59, 0.37, 1.67 - 0.35 * u, 36)
  else if (t < 13.7) close(K, 0.49, 0.038, -1.28 + 0.18 * u, 31)
  else if (t < 17.3) shot([4.87, 2.49, 2.13], v(0.14, 0.92, 0.16), 47)
  else if (t < 20.58) close(K, 0.56, 0.05, -1.24, 29)
  else if (t < 23.08) close(L, 0.48, -0.1, 1.45, 34)
  else if (t < 26.24) shot([0.41, 1.4, 0.15], head(K).lerp(head(P), 0.34 * s(23.4, 25.5)), 35)
  else if (t < 28.16) close(P, -0.57, 0.05, -1.23, 32)
  else if (t < 30.76) close(L, 0.56, 0.01, 1.25, 32)
  else if (t < 35.99)
    shot(
      [3.44 - 0.49 * u, 1.57, 0.51 - 1.04 * u],
      head(P)
        .lerp(head(L), 0.29)
        .add(v(0, -0.39, 0)),
      46,
    )
  else if (t < 39.54) shot([1.11, 1.43, -1.94], head(P).add(v(0, -0.082, 0)), 36)
  else if (t < 41.78) shot([1.42, 1.49, -1.12], cell.position.clone().lerp(head(L), 0.21), 33)
  else if (t < 46.7) close(L, 1.04, 0.04, 1.1 - 0.16 * u, 33)
  else if (t < 48.18) shot([1.63, 1.46, -1.3], exchange, 37)
  else if (t < 52.125) shot([3.7, 2.23, -0.76], v(0.33, 0.9, -0.85 + 2.74 * u), 43)
  else shot([1.65, 2.78, 6.12 - 0.56 * u], v(0.06, 0.91, -1.16), 42)
}
