import { adjustHands } from './controle-tour-adjustHands.js'
import { inspectCast } from './controle-tour-inspectCast.js'
import { travellingShots } from './controle-tour-travellingShots.js'
import { continuityShots } from './controle-tour-continuityShots.js'
import { fightV5 } from '/fight-v5.js'
import { sleeves } from '/sleeves-v42.js'
import { caravan } from '/caravan-v42.js'
import { drops, mirror } from '/sequences.ts'
import { perform } from '/performance-v4.js'
import { intercept } from '/trip-v34.js'
import { shopCoins } from '/coins-v34.js'
import { streetFight } from '/street-v34.js'
export function inspect(...[T, world, cam, record, fix, current]) {
  const id = record.ref,
    list = [],
    v = () => new T.Vector3(),
    box = new T.Box3()
  world.traverseVisible((o) => {
    if (!o.userData.role) return
    const get = (n) => o.getObjectByName(n),
      h = get('manga-face')?.parent,
      b = get('torso')
    if (!b || !h) return
    const feet = ['left', 'right'].map((s) => get('foot-' + s)).filter(Boolean)
    const hands = ['left', 'right'].map((s) => get('hand-' + s)).filter(Boolean)
    const stat = {
      role: o.userData.role,
      g: o.userData.acting?.gesture || '',
      min: 999,
      max: -999,
      jump: 0,
      hand: 0,
      seen: 0,
      tilt: 0,
      change: 0,
    }
    list.push({ o, h, b, feet, hands, stat, prev: null, visible: o.visible })
  })
  const pos = (o) => o.getWorldPosition(v()),
    r = (n) => Math.round(n * 1000) / 1000
  const sole = (feet) => {
    let low = 999
    for (const f of feet) {
      f.updateWorldMatrix(true, true)
      const shoe = f.getObjectByName('Bottine') || f.getObjectByName('shoe-sole-and-toecap')
      if (shoe && shoe.visible) {
        box.setFromObject(shoe)
        low = Math.min(low, box.min.y)
      } else {
        f.traverseVisible((m) => {
          if (!m.isMesh) return
          if (!m.geometry.boundingBox) m.geometry.computeBoundingBox()
          box.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld)
          low = Math.min(low, box.min.y)
        })
      }
    }
    return low
  }
  const coins = shopCoins(T, world, record, list)
  const patch = fix ? continuity(T, world, cam, current, id, list, sole, record) : null
  const pair = record.v42 && patch ? caravan(T, world, cam, record, patch.save) : null
  return {
    reset() {
      patch?.reset()
    },
    report: list.map((x) => x.stat),
    frame(u, measure) {
      patch?.run(u)
      if (record.v34 && !record.v5) patch?.separate(u, measure)
      patch?.acting?.(u)
      coins?.(u)
      if (!record.v5) patch?.finish(u)
      pair?.(u)
      if (
        measure &&
        !record.rejet &&
        record.v4 &&
        ['P52.02', 'P52.04', 'P53.01'].includes(id) &&
        (u === 0 || u === 1)
      ) {
        const w = list.find((a) => a.stat.role === 'temoin')
        w.stat['sleeve' + u] = ['shoulder-left', 'elbow-left', 'shoulder-right', 'elbow-right'].map(
          (key) => {
            const j = w.o.getObjectByName(key)
            return [j.rotation.toArray(), pos(j).toArray()]
          },
        )
      }
      adjustHands({ cam, list, sole, measure, pos, world, id, record, r })
    },
  }
}

import { reach, pos } from '/returnCast.ts'
const smooth = (u, a = 0, b = 1) => {
  const t = Math.max(0, Math.min(1, (u - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
function continuity(...[T, world, cam, current, id, list, sole, record]) {
  const v = (...p) => new T.Vector3(...p),
    role = (r) => list.find((x) => x.stat.role === r)
  const K = role('kurapika'),
    P = role('pairo'),
    D = role('lukso-elder'),
    E = role('examinateur'),
    L = role('meneur')
  const is = (keys) => keys.split(' ').includes(id)
  const office = !!world.getObjectByName('Cabinet du doyen')
  const family = !!world.getObjectByName('Lukso · intérieur familial')
  const hall = !!world.getObjectByName('Épreuve écrite · pupitres, copies et tableau')
  const camp = !!world.getObjectByName('Abri · tapis et dictionnaire')
  const shop = !!world.getObjectByName('Rayon des jouets')
  const street = world.children.some((m) => m.name.startsWith('Faubourg de Nancha'))
  if (is('P35.04 P33.02')) {
    // Reverse angle looks past the original open edge of the shop set.
    const wall = (...[color, x, y, z, w, h, d]) => {
      const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color }))
      mesh.position.set(x, y, z)
      world.add(mesh)
    }
    wall(0x916a45, 0, 2.4, 6.1, 28, 5, 0.15)
    for (let i = -6; i <= 6; i++) {
      wall(0xffecc9, i * 2, 2.61, 5.99, 1.88, 3.54, 0.08)
      wall(0x694125, i * 2, 2.61, 5.93, 0.058, 3.54, 0.08)
    }
    for (const y of [0.8, 3.4, 4.42]) wall(0x523321, 0, y, 5.9, 28, 0.125, 0.11)
  }
  const undo = []
  function save(o) {
    const p = o.position.clone(),
      q = o.rotation.clone()
    undo.push(() => {
      o.position.copy(p)
      o.rotation.copy(q)
    })
  }
  function shift(a, d) {
    const o = a.o
    save(o)
    o.position.copy(o.parent.worldToLocal(pos(o).add(d)))
  }
  function pin(a, x, z) {
    if (!a) return
    const c = pos(a.b)
    shift(a, v(x - c.x, 0, z - c.z))
  }
  function turn(a, y) {
    if (a) {
      save(a.o)
      a.o.rotation.y = y
    }
  }
  function aim(...[eye, at, fov, near = 0.04]) {
    cam.position.copy(eye)
    cam.near = near
    cam.fov = fov
    cam.lookAt(at)
    cam.updateProjectionMatrix()
  }
  function limb(...[a, name, x, z = 0]) {
    const o = a.o.getObjectByName(name)
    if (!o) return
    save(o)
    o.rotation.set(x, 0, z)
  }
  function ground(a, y) {
    const low = sole(a.feet)
    if (Number.isFinite(low) && Math.abs(low - y) < 0.65) shift(a, v(0, y - low, 0))
  }
  function seat(a) {
    for (const s of ['left', 'right']) {
      const sign = s === 'left' ? -1 : 1
      limb(a, 'hip-' + s, -1.59, sign * 0.29)
      limb(a, 'knee-' + s, 0.21, sign * 0.05)
      limb(a, 'foot-' + s, 0.69)
    }
  }
  function touch(a, side, target) {
    for (const j of ['shoulder', 'elbow']) save(a.o.getObjectByName(j + '-' + side))
    reach(
      a.o,
      side,
      target,
      record.bureau526 && a === K ? [0, -1, -1.15] : [side === 'left' ? -1 : 1, -1, 0.1],
    )
  }
  const travel = is(
    'race woods approach P11.04 P06.06 P05.01 P31.01 P31.06 P37.01 P38.03-A P53.05 P53.06',
  )
  const shots = is('P12.06 P02.01 P13.01 P02.05 P19.04 P23.01')
  const arms42 = record.v42 ? sleeves(T, list, record, world, save) : null
  const clasp = (u) =>
    !record.v41
      ? 1
      : id === 'P23.03'
        ? smooth(u, 0.66, 0.94)
        : id === 'P23.05'
          ? 1 - smooth(u, 0.36, 0.78)
          : 0
  const prop = (name, create) => {
    const existing = world.getObjectByName(name)
    if (existing) return existing
    const o = create()
    o.userData.panel = true
    return o
  }
  const bottle =
    record.v41 && is('P23.07 P24.08 P24.09') ? prop('Collyre', () => drops(world, 0, 0, 0)) : null
  const glass =
    record.v41 && is('P55.01 P55.05') ? prop('Miroir de poche', () => mirror(world)) : null
  function finish(u) {
    if (!record.v41) return
    function relax(a, side) {
      limb(a, 'shoulder-' + side, -0.11 - 0.034 * Math.sin(5 * u), side === 'left' ? -0.17 : 0.17)
      limb(a, 'elbow-' + side, -0.24)
    }
    const hand = (a, s) => pos(a.o.getObjectByName('hand-' + s))
    if (id === 'P49.08' && L) {
      const c = pos(L.h),
        front = L.h.getWorldDirection(v())
      front.y = 0
      front.normalize()
      const eye = c.clone().addScaledVector(front, 1.52 - 0.13 * smooth(u, 0.06, 0.91))
      eye.add(v(0.29 * front.z, -0.12, -0.29 * front.x))
      aim(eye, c.add(v(0, -0.085, 0)), 34)
    }
    if (id === 'P49.04' && P) for (const s of ['left', 'right']) relax(P, s)
    if (id === 'P23.06' && K && P) {
      for (const [a, sign] of [
        [K, -1],
        [P, 1],
      ]) {
        save(a.o)
        a.o.rotation.set(0, sign * (1.46 + 1.4 * smooth(u, 0.05, 0.7)), 0, 'YXZ')
        save(a.h)
        a.h.rotation.set(0.03, sign * 0.08, 0)
        for (const s of ['left', 'right']) relax(a, s)
      }
      aim(v(-0.3, 1.95, -1.92), v(-0.29, 1.18, 0.55), 39, 1.63)
    }
    if (id === 'P23.07' && P) {
      const t = smooth(u, 0.04, 0.68),
        dt = Math.max(0, 6 - (1 - u) * (record.n - 1)) / 24
      touch(P, 'right', P.o.localToWorld(v(0.23, 1.03 + 0.23 * t, 0.35)))
      bottle.visible = true
      bottle.position.copy(
        bottle.parent.worldToLocal(hand(P, 'right').add(v(0, -0.074 - 4.905 * dt * dt, dt * 0.22))),
      )
      bottle.rotation.set(0.13 + dt * 4, 0, 0.2)
      const c = pos(P.h).lerp(hand(P, 'right'), 0.42)
      aim(c.clone().add(v(-0.5, 0.04, -1.22)), c, 36, 0.57)
    }
    if (is('P24.08 P24.09') && K && P) {
      const give = id === 'P24.08',
        t = give ? smooth(u, 0.69, 0.97) : 1 - smooth(u, 0.03, 0.31)
      if (t > 0) {
        const c = bottle.getWorldPosition(v()),
          dest = v(-0.18, 1.13, 0.53)
        for (const [a, x, y, s, dx] of [
          [P, -0.59, 1.37, 'right', -0.047],
          [K, 0.23, -1.75, 'left', 0.047],
        ]) {
          const b = pos(a.b),
            dir = a.o.getWorldDirection(v()),
            yaw = Math.atan2(dir.x, dir.z)
          save(a.o)
          a.o.rotation.set(0, yaw + Math.atan2(Math.sin(y - yaw), Math.cos(y - yaw)) * t, 0, 'YXZ')
          save(a.h)
          a.h.rotation.x += (0.16 - a.h.rotation.x) * t
          a.h.rotation.y *= 1 - t
          pin(a, b.x + (x - b.x) * t, b.z + (0.6 - b.z) * t)
          if (record.bureau526) {
            relax(a, s === 'left' ? 'right' : 'left')
            if (give ? a === K : a === P) {
              a.o.rotation.y = y
              pin(a, x, 0.6)
              relax(a, s)
            }
          }
          if (record.bureau526 && a === K) {
            limb(K, 'shoulder-right', -0.18, 0.38)
            limb(K, 'elbow-right', -0.39)
          }
          touch(a, s, hand(a, s).lerp(dest.clone().add(v(dx, 0, 0)), t))
        }
        bottle.visible = true
        bottle.position.copy(bottle.parent.worldToLocal(c.lerp(dest.add(v(0, 0.055, 0)), t)))
        bottle.rotation.z *= 1 - t
        const q = cam.quaternion.clone()
        cam.position.lerp(v(-0.17, 1.38, -1.16), t)
        cam.lookAt(v(-0.18, 1.21, 0.59))
        cam.quaternion.slerp(q, 1 - t)
        cam.fov += (39 - cam.fov) * t
        cam.near += (0.9 - cam.near) * t
        cam.updateProjectionMatrix()
        if (record.bureau526) {
          // Cut to the receiving side before the handoff so the camera never crosses the desk.
          const c = pos(P.h).lerp(pos(K.h), 0.5)
          aim(v(-0.17, 1.52, -1.62), c.add(v(0, -0.12, 0)), 39, 1.5)
        }
      }
    }
    if (id === 'P51.04')
      for (const [i, a] of [L, role('bretelles'), role('fourrure')].entries()) {
        if (!a) continue
        const bend = 1 - smooth(u, 0.025 + 0.072 * i, 0.34 + 0.064 * i),
          bow = smooth(u, 0.5, 0.68) * (1 - smooth(u, 0.82, 0.99))
        save(a.b)
        save(a.h)
        a.b.rotation.set(0.37 * bend + 0.51 * bow, 0, 0)
        a.h.rotation.set(0.13 + 0.12 * bow, -0.09 * (i - 1), 0)
        for (const s of ['left', 'right']) {
          limb(a, 'hip-' + s, -1.42 * bend, (s === 'left' ? -1 : 1) * 0.14)
          limb(a, 'knee-' + s, 2.1 * bend)
          limb(a, 'foot-' + s, -0.68 * bend)
          relax(a, s)
          limb(a, 'shoulder-' + s, 0.44 * bow - 0.4 * bend, s === 'left' ? -0.18 : 0.18)
        }
        ground(a, 0.012)
      }
    // On the three street rigs, the neck and shoulders are siblings of
    // the chest. Carry their anchors through the same rotation as the jacket.
    if (record.fight != null || id === 'P51.04') {
      for (const a of [L, role('bretelles'), role('fourrure')]) {
        if (!a) continue
        for (const socket of [
          a.h,
          a.o.getObjectByName('shoulder-left'),
          a.o.getObjectByName('shoulder-right'),
        ]) {
          if (!socket || socket.parent !== a.b.parent) continue
          save(socket)
          socket.position.sub(a.b.position).applyQuaternion(a.b.quaternion).add(a.b.position)
          if (socket === a.h) socket.quaternion.premultiply(a.b.quaternion)
        }
      }
    }
    if (is('P54.01 P54.04')) {
      const m = world.getObjectByName('Miroir de poche')
      if (m) m.visible = false
      if (K) {
        relax(K, 'right')
        save(K.h)
        K.h.rotation.y = -0.12
      }
    }
    if (glass && K) {
      const t = id === 'P55.01' ? smooth(u, 0.36, 0.81) : 1,
        c = pos(K.h)
      save(K.h)
      K.h.rotation.y = 0.36 * t
      K.h.rotation.x = 0.16 + 0.18 * (1 - t)
      touch(K, 'right', c.clone().add(v(0.41, -0.69 + 0.31 * t, 0.18)))
      glass.visible = true
      glass.position.copy(glass.parent.worldToLocal(hand(K, 'right').add(v(0, 0.235, 0))))
      glass.lookAt(c)
      const prompt = id === 'P55.01'
      const eye = prompt
        ? v(1.97 - 0.21 * t, 0.53, 0.42)
        : v(0.21, 0.12, 1.37 - 0.24 * smooth(u, 0.12, 0.87))
      aim(c.clone().add(eye), c.add(v(0.09, -0.105, prompt ? -0.15 : 0)), prompt ? 38 : 34)
    }
  }
  const inspectCastResult = inspectCast({
    is,
    save,
    undo,
    finish,
    arms42,
    record,
    role,
    L,
    smooth,
    shift,
    v,
    limb,
    ground,
    id,
    aim,
    perform,
    T,
    list,
    sole,
    pos,
    travellingShots,
    K,
    P,
    D,
    pin,
    turn,
    touch,
    world,
    travel,
    cam,
    current,
    fightV5,
    intercept,
    streetFight,
    camp,
    seat,
    office,
    family,
    hall,
    shop,
    street,
    shots,
    E,
    continuityShots,
    clasp,
  })
  if (inspectCastResult) return inspectCastResult.value
}
