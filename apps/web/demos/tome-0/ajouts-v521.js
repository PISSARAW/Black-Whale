import { study } from './places.ts'
import { archive } from '../../src/lib/scenery/kurta/dressing.ts'
import { dinoHunter } from './memories.ts'
import { actor } from './cast.ts'
import { elder } from './returnCast.ts'
import { family, hideout } from './lukso.ts'
import { SetBuilder } from '../../src/lib/scenery/kurta/scenery.ts'
export function trunk(world) {
  const b = new SetBuilder()
  b.block(0x75472b, 0, 0, 0, 0.68, 0.33, 0.41)
  b.block(0x98633c, 0, 0.19, 0, 0.7, 0.085, 0.425)
  for (const x of [-0.22, 0.22]) {
    b.block(0x412c23, x, 0.045, 0, 0.049, 0.4, 0.44)
    b.block(0xd0a557, x, 0.091, 0.224, 0.066, 0.071, 0.019)
  }
  b.block(0x473224, 0, 0.054, 0.226, 0.183, 0.034, 0.029)
  return b.mount(world, 'Malle de voyage', -1.11, 1.02, -0.46)
}
export function room521(...[_T, w, r, sun]) {
  const empty = r.restore === 'memoire',
    i = +r.ref.slice(-2)
  if (empty && i === 0) {
    family(w, true)
    trunk(w)
  } else if (empty && i === 1) hideout(w, false, true)
  else {
    study(w)
    archive(w)
    const b = new SetBuilder()
    for (let j = -5; j <= 5; j++) {
      const a = j * 0.29
      b.block(0x965e3b, 4.7 * Math.sin(a), 2.1, 4.7 * Math.cos(a), 1.43, 4.3, 0.14, [0, a, 0])
      b.block(0x41281f, 4.59 * Math.sin(a), 2.1, 4.59 * Math.cos(a), 0.084, 4.3, 0.13, [0, a, 0])
    }
    b.mount(w, 'Boiseries')
    if (!empty) {
      const book = dinoHunter()
      book.name = 'Exemplaire de Sheila'
      book.position.set(0.13, 0.96, -0.48)
      w.add(book)
      actor(w, 0, 0.42, 0.46, 3.3)
      elder(w, 0, -1.92, 0.1)
    } else {
      bPhone(w)
    }
  }
  if (empty) {
    for (const o of [...w.children]) if (o.userData.role) w.remove(o)
    sun.color.setHex(0xa6b5c5)
    sun.intensity = 0.8
  } else sun.color.setHex(0xffdfaa)
}
function bPhone(w) {
  const b = new SetBuilder()
  b.block(0x292831, 0, 0, 0, 0.126, 0.041, 0.27)
  b.block(0x394857, 0, 0.022, -0.055, 0.101, 0.006, 0.097)
  for (let i = 0; i < 12; i++)
    b.block(
      0xd3cdbf,
      ((i % 3) - 1) * 0.032,
      0.024,
      0.021 + Math.floor(i / 3) * 0.027,
      0.023,
      0.006,
      0.016,
    )
  b.mount(w, 'Téléphone du doyen', 0.28, 0.923, -0.61, 0.38)
}
export function chamber({
  joint,
  save,
  K,
  role,
  t,
  u,
  v,
  head,
  chest,
  move,
  still,
  reach,
  shot,
  face,
  beat,
  hold,
  s,
  blink,
  record,
  limb,
  shift,
}) {
  const i = +record.ref.slice(-2)
  if (record.restore === 'memoire') {
    if (!i) shot([0.66 - 0.46 * u, 1.65, 3.19 - 0.87 * u], v(-0.21, 1.04, -0.43), 44)
    if (i === 1) shot([0.41 - 0.33 * u, 1.49, -3.93 + 1.12 * u], v(0, 1.21, 3.58), 51)
    if (i === 2) shot([1.62 - 0.86 * u, 1.94, 0.96 - 0.68 * u], v(0.26, 1.32 - 0.39 * u, -0.67), 37)
    return
  }
  const D = role('lukso-elder'),
    joy = hold(14, 17, 25, 29),
    urge = beat(5, 7, 9) + beat(11, 12, 14) + beat(17, 19, 21) + beat(23, 25, 28) + beat(42, 44, 46)
  const rig = [K].map((a) => {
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

  move(
    K,
    [
      [0, 0.44, 0.72, 3.31],
      [5, 0.44, 0.72, 3.31],
      [7, 0.31, 0.19, 3.28],
      [31, 0.31, 0.19, 3.28],
      [34, 0.25, 0.13, 3.29],
      [45, 0.25, 0.13, 3.29],
      [49, 0.44, 0.72, 3.31],
    ],
    t,
    0.75,
    0.104,
  )
  still(D, 0, -1.98, 0.14)
  for (const side of ['left', 'right']) limb(K, 'foot-' + side, 0.27 * urge - 0.29)
  shift(K, v(0, 0.067 * urge, 0))
  K.h.rotation.x += -0.13 + 0.31 * beat(3, 5, 7) - 0.13 * urge + 0.21 * s(45, 48)
  K.h.rotation.y += 0.18 * beat(7, 8, 10) - 0.09 * beat(19, 20, 22)
  K.h.rotation.z = 0.13 * joy - 0.1 * beat(39, 42, 45)
  K.b.rotation.x += 0.096 * urge + 0.06 * hold(6, 7, 26, 29)
  D.h.rotation.y += -0.48 * hold(8, 10, 14, 16) + 0.34 * beat(19, 22, 25)
  D.h.rotation.x +=
    0.29 * hold(26, 28, 30.5, 32.7) +
    0.14 +
    0.27 * beat(1, 3, 6) +
    0.19 * beat(13, 15, 17) +
    0.18 * beat(39, 41, 43)
  D.b.rotation.x += 0.08 * beat(37, 41, 45)
  face(K, {
    shut: blink(2, 6, 9, 16, 20, 27, 30, 37, 42, 45, 47),
    up: 0.76 * joy + 0.48 * urge,
    slant: 0.19 * beat(30, 34, 40),
    lid: 1 + 0.16 * joy,
    asym: joy + 0.62 * beat(22, 24, 26),
    x: 0.55 * beat(6, 7, 9),
    y: -0.62 * beat(7, 8, 10),
  })
  face(D, {
    shut: blink(4, 8, 11, 17, 24, 28, 34, 40, 46),
    lid: 0.7 + 0.23 * beat(17, 18, 21),
    slant: 0.22 - 0.15 * joy,
    y: -0.24 - 0.57 * hold(25.8, 26.8, 31, 32.5),
    x: -0.64 * beat(8, 12, 15),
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
  reach(K, 'left', v(0.27, 0.991, -0.29), hold(6, 7, 26, 28) + hold(32, 34, 39, 41))
  reach(
    K,
    'right',
    chest(K).add(v(-0.28, 0.29, -0.29)),
    beat(10, 12, 14) + beat(17, 19, 21) + beat(23, 25, 28) + beat(42, 44, 46),
  )
  reach(D, 'left', chest(D).add(v(-0.29, 0.21, 0.38)), hold(1, 3, 6, 8) + hold(19, 21, 24, 27))
  const k = head(K),
    d = head(D)
  if (i === 2) shot([0.41, 1.98, -0.21], v(0.14, 0.945, -0.49), 33 - 4 * u)
  else if (i === 5) shot([0.79 - 0.14 * u, 1.58, -0.35], d.add(v(0, -0.09, 0)), 32)
  else if ([0, 7].includes(i))
    shot([3.26 - 0.29 * u, 1.67, -0.36], k.lerp(d, 0.5).add(v(0, -0.17, 0)), 48)
  else if ([2, 4, 8].includes(i)) shot([0.64, 1.59, -0.34 - 0.18 * u], d.add(v(0, -0.07, 0)), 32)
  else shot([-0.22, 1.51, -1.14 + 0.19 * u], k.add(v(0, -0.04, 0)), 32)
}
