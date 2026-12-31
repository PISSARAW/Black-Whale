import { animateFamily } from './examen-v513-animateFamily.js'
import { drawPaper } from './examen-v513-drawPaper.js'
import { examActing } from './examen-v513-examActing.js'
import { trunk } from './ajouts-v521.js'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
// The map, workbook and tests share a physical writing surface. Ink and pen use the same path.
const cache = new WeakMap()
const { PI, sin, cos } = Math
function props(...[T, world, v, home, _room]) {
  const group = new T.Group()
  world.add(group)
  function mesh(geo, color, parent = group) {
    const m = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({ color, roughness: 0.88, side: T.DoubleSide }),
    )
    parent.add(m)
    m.castShadow = true
    m.receiveShadow = true
    return m
  }
  function box(...[w, h, d, c, x, y, z, parent]) {
    const m = mesh(new T.BoxGeometry(w, h, d), c, parent)
    m.position.set(x, y, z)
    return m
  }
  const { sheet } = drawPaper({ T, mesh, PI, sin, v })

  const cup = new T.Group()
  group.add(cup)
  const _mug = mesh(new T.CylinderGeometry(0.065, 0.049, 0.128, 22), 0x35736d, cup)
  mesh(new T.CylinderGeometry(0.056, 0.056, 0.003, 22), 0x65391f, cup).position.y = 0.065
  const loop = mesh(new T.TorusGeometry(0.04, 0.009, 8, 18), 0x35736d, cup)
  loop.position.x = 0.062
  const pen = new T.Group()
  group.add(pen)
  mesh(new T.CylinderGeometry(0.008, 0.008, 0.204, 9), 0xc4812a, pen).position.y = 0.126
  mesh(new T.CylinderGeometry(0.008, 0.001, 0.025, 9), 0x282522, pen).position.y = 0.0125
  mesh(new T.CylinderGeometry(0.009, 0.009, 0.031, 9), 0x99463b, pen).position.y = 0.217
  const a = sheet(home ? 0 : 2, home ? 0.315 : 0.326, home ? 0.385 : 0.404),
    b = sheet(home ? 1 : 3, home ? 0.315 : 0.326, home ? 0.385 : 0.404)
  if (home) {
    box(0.68, 0.038, 0.419, 0x334955, -0.08, 0.87, -0.391)
    box(0.65, 0.037, 0.399, 0xf5ddb7, -0.08, 0.903, -0.391)
    box(0.012, 0.006, 0.395, 0xad8752, -0.08, 0.923, -0.391)
    for (const [page, x] of [
      [a, -0.24],
      [b, 0.08],
    ]) {
      page.m.position.set(x, 0.926, -0.391)
      page.m.rotation.order = 'YXZ'
      page.m.rotation.y = PI
    }
    const glow = new T.PointLight(0xffbf69, 0, 4)
    glow.position.set(-0.6, 1.42, -0.22)
    group.add(glow)
    const candle = mesh(new T.CylinderGeometry(0.039, 0.039, 0.19, 16), 0xfaddac)
    candle.position.set(-0.59, 0.94, -0.22)
    const flame = mesh(new T.SphereGeometry(0.02, 12, 8), 0xffcf68)
    flame.material.emissive.setHex(0xffa726)
    flame.position.set(-0.59, 1.062, -0.22)
    return { a, b, cup, pen, glow, flame, candle }
  }
  return { a, b, cup, pen }
}
export function examen({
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
  still,
  shot: _shot,
}) {
  const F = role('pere'),
    M = role('mere'),
    D = role('lukso-elder'),
    E = role('examinateur')
  const home = t < 67 || (t >= 78 && t < 98),
    out = (t >= 67 && t < 78) || (t >= 98 && t < 117),
    room = t >= 117 && t < 222
  const all = world.children
    .filter((o) => o.userData.role)
    .map((o) => role(o.userData.role))
    .filter(Boolean)
  if (!cache.has(record)) {
    if (record.restore === 'famille') trunk(world)
    // Close the reverse angle of the circular hall, outside the existing window bays.
    if (!out) {
      const back = new T.Group()
      world.add(back)
      for (let j = -5; j <= 5; j++) {
        const wall = new T.Group()
        back.add(wall)
        wall.rotation.y = j * 0.303
        for (const [x, y, z, w, h, d, c] of [
          [0, 2, 4.21, 1.34, 4, 0.13, 0xc3a17a],
          [0.633, 2, 4.12, 0.11, 4, 0.15, 0x71442d],
          [0, 0.77, 4.14, 1.35, 0.12, 0.12, 0x71442d],
          [0, 2.85, 4.14, 1.35, 0.12, 0.12, 0x71442d],
          [0, 1.93, 4.11, 0.53, 0.53, 0.075, j % 2 ? 0x2a645c : 0x9f4d39],
          [0, 1.93, 4.04, 0.26, 0.26, 0.055, 0xeabe76],
        ]) {
          const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color: c }))
          wall.add(m)
          m.position.set(x, y, z)
          if (w === h) m.rotation.z = PI / 4
        }
      }
    }
    const cape = joint(K, 'Pèlerine bleue')
    if (cape && (room || home)) {
      cape.scale.x = 1.13
      cape.scale.z = 1.12
      // Taper only the covered end of the sleeve beneath the shoulder cape.
      for (const side of ['left', 'right']) {
        const sleeve = joint(K, 'shoulder-' + side).getObjectByName('Manche de toile')
        if (!sleeve) continue
        sleeve.geometry = sleeve.geometry.clone()
        const points = sleeve.geometry.attributes.position
        for (let i = 0; i < points.count; i++) {
          const y = points.getY(i),
            f = 1 - 0.78 * smooth(y, -0.16, -0.042)
          points.setXYZ(i, points.getX(i) * f, Math.min(y, -0.015), points.getZ(i) * f)
        }
        sleeve.geometry.computeVertexNormals()
      }
    }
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
    cache.set(record, { rig, items: home || room ? props(T, world, v, home, room) : null })
  }
  const { rig, items } = cache.get(record)
  const walk = (a, k, c = 0.9) => move(a, k, t, c, a === K || a === P ? 0.105 : 0.125)
  const sit = (...[a, x, z, height, yaw = PI]) => {
    still(a, x, z, yaw)
    for (const [j, k] of ['left', 'right'].entries()) {
      limb(a, 'hip-' + k, -1.49, (j ? 1 : -1) * 0.067)
      limb(
        a,
        'knee-' + k,
        1.58 + (a === K ? 0.22 * sin(3.46 * t + PI * j) * (1 - s(11, 14)) : 0.02 * sin(t + j)),
      )
      limb(a, 'foot-' + k, -0.1)
    }
    shift(a, v(0, height - chest(a).y, 0))
  }
  const _at = (a, side) => pos(joint(a, 'shoulder-' + side))
  const grip = (...[a, side, p, w]) => {
    if (w > 0) reach(a, side, p, w)
  }
  const think = hold(181, 185, 190, 192),
    read = hold(131, 132, 145, 147) + hold(175, 177, 190, 192)
  const q = hold(27, 29.3, 39.7, 42),
    write = s(132, 145.5)
  if (record.restore === 'famille') {
    sit(K, -0.08, -1.01, 0.83, 0)
    walk(F, [
      [0, -1.7, -0.92, 1.14],
      [23, -1.7, -0.92, 1.14],
      [26, -1.71, -1.17, 1.55],
      [48, -1.71, -1.17, 1.55],
      [53, -1.51, -1.17, 1.57],
      [64, -1.51, -1.17, 1.57],
    ])
    walk(M, [
      [0, 1.78, -1.49, -1.22],
      [27, 1.78, -1.49, -1.22],
      [32, 1.31, -1.17, -1.33],
      [50, 1.31, -1.17, -1.33],
      [54, 1.08, -1.13, -1.41],
      [64, 1.08, -1.13, -1.41],
    ])
    const listen = hold(23.6, 25.5, 28.6, 30.7),
      snap = hold(54, 55.7, 60, 62)
    K.b.rotation.x += 0.22 - 0.19 * snap
    K.h.rotation.x += 0.4 - 0.17 * listen - 0.63 * snap
    K.h.rotation.y +=
      -0.46 * listen + 0.19 * beat(17, 19, 21) - 0.81 * snap + 1.54 * hold(57, 58, 60, 62)
    F.h.rotation.x +=
      0.58 -
      0.51 * hold(10, 12, 16, 19) -
      0.45 * hold(22, 24, 28, 30) -
      0.49 * hold(37, 39, 46, 48) -
      0.32 * s(49, 52)
    F.b.rotation.x += 0.18 * (1 - s(19, 23))
    F.h.rotation.y += 0.26 * hold(23, 24, 27, 30)
    M.h.rotation.y += -0.23 * hold(25, 27, 31, 34) + 0.22 * s(52, 55)
    M.h.rotation.x += 0.07 + 0.28 * beat(24, 27, 32) + 0.28 * s(50, 53)
  } else if (home) {
    if (t < 90) sit(K, -0.08, -1.01, 0.83, 0)
    else still(K, 0.94, -1.34, 0.03)
    walk(F, [
      [0, -1.81, -0.95, 1.34],
      [12, -1.81, -0.95, 1.34],
      [16, -1.46, -1.22, 1.62],
      [39, -1.46, -1.22, 1.62],
      [43, -1.29, -1.37, 1.65],
      [54, -1.29, -1.37, 1.65],
      [59, -1.92, -0.65, 1.38],
      [90, -1.92, -0.65, 1.38],
    ])
    walk(M, [
      [0, 1.63, -1.38, -1.31],
      [23, 1.63, -1.38, -1.31],
      [28, 0.74, -1.15, -1.2],
      [42, 0.74, -1.15, -1.2],
      [46, 1.64, -1.22, -1.27],
      [79, 1.64, -1.22, -1.27],
      [90, 1.66, -1.23, -1.65],
      [92, 1.52, -1.23, -1.67],
    ])
    K.h.rotation.y +=
      -0.87 * hold(10, 12, 25.9, 27) +
      0.86 * hold(26, 28, 40, 43) -
      0.81 * hold(43, 45, 54, 56) +
      0.61 * hold(90, 91, 95, 97)
    K.b.rotation.y += K.h.rotation.y * 0.34
    K.h.rotation.x +=
      0.45 -
      0.67 * (hold(10, 12, 26, 28) + hold(28, 30, 40, 43) + hold(43, 45, 54, 56)) +
      0.16 * beat(78, 83, 85) -
      0.56 * s(89, 91)
    K.b.rotation.x +=
      0.28 * (1 - s(9, 12)) + 0.29 * hold(55, 57, 84, 86) + 0.08 * beat(36, 37.5, 39)
    for (const [i, a] of [F, M].entries()) {
      a.h.rotation.x +=
        0.22 + 0.12 * beat(17, 19, 21) + 0.16 * beat(38, 39.4, 41) + 0.13 * beat(53, 54, 55)
      a.h.rotation.y += 0.21 * (i ? 1 : -1) * beat(34, 36, 39)
      a.b.rotation.x += 0.12 * beat(13, 16, 19) + 0.13 * beat(34, 36, 39) + 0.15 * beat(91, 93, 95)
    }
  } else if (out) {
    const morning = t > 90
    for (const [i, a] of all.filter((a) => a !== K && a !== P).entries())
      still(a, [-2.36, -1.69, 2.38][i], [2.4, 2.53, 0.22][i], [1.35, -1.4, -1.35][i])
    for (const [i, a] of [K, P].entries()) {
      const x = i ? 0.68 : -0.27
      if (morning)
        walk(
          a,
          [
            [98, x, 6.7, 3.14],
            [100, x, 5.64, 3.14],
            [105, x, 1.49, 3.16],
            [108, x, 0.13, i ? 4.5 : 2.06],
            [110, x, 0.13, i ? 4.5 : 2.06],
            [111, x, 0.13, 3.14],
            [114, i ? 0.67 : -0.56, i ? 0.12 : -1.12, 3.18],
            [117, i ? 0.67 : -0.56, i ? 0.12 : -1.12, 3.18],
          ],
          0.86,
        )
      else
        walk(
          a,
          [
            [66, x, -1.1, 0],
            [69, x, 0.62, 0],
            [74, x, 3.6, 0],
            [79, x, 6.75, 0],
          ],
          0.89,
        )
      a.h.rotation.y +=
        (i ? -1 : 1) * (0.73 * hold(68, 69.8, 76.8, 78) + 0.24 * hold(106, 108, 109.8, 111))
      a.b.rotation.y += a.h.rotation.y * 0.26
    }
    K.h.rotation.x += 0.21 * beat(112, 114, 116)
    K.b.rotation.x += 0.044 * beat(113, 114, 116)
  } else if (room) {
    sit(K, 1.13, 1.676, 0.881)
    for (const [i, k] of ['candidate', 'candidat-clair', 'candidat-brun'].entries()) {
      const a = role(k)
      sit(a, i === 1 ? 1.13 : -1.13, i === 2 ? 1.68 : -0.25, 1.095)
      a.h.rotation.x += 0.34 * hold(131 + i, 133 + i, 191, 194) + 0.26 * hold(199, 201, 211, 213)
      a.h.rotation.y +=
        (i === 1 ? -0.7 : -0.96) * beat(147 + i * 0.32, 150 + i * 0.3, 154 + i) +
        0.31 * sin(0.82 * t + i)
      a.b.rotation.x += 0.14 + 0.06 * sin(2 * t + i)
    }
    still(D, -0.63, -2.37, 0.43)
    walk(E, [
      [117, 0.61, -2.36, -0.26],
      [119, 0.61, -2.36, -0.26],
      [121, 0.03, -1.77, -0.03],
      [124, 0.02, 0.22, 0.11],
      [126, 0.07, 1.07, 1.04],
      [130, 0.07, 1.07, 1.04],
      [132, 0.01, 0.77, 0.13],
      [147, 0.01, 0.77, 0.13],
      [150, 0.01, 0.77, 0.81],
      [153, 0.12, 1.13, 1.41],
      [168, 0.12, 1.13, 1.41],
      [172, 0.05, 0.87, 1.16],
      [178, 0.05, 0.87, 1.16],
      [181, 0.02, 0.42, 0.49],
      [197, 0.02, 0.42, 0.49],
      [202, 0.15, 1.16, 1.32],
      [209, 0.15, 1.16, 1.32],
      [211, 0.07, 0.91, 3.34],
      [221, 0.07, 0.91, 3.34],
    ])
    E.h.rotation.x +=
      0.22 +
      0.33 * hold(124, 126, 129, 130) +
      0.31 * hold(152, 154, 165, 166) +
      0.36 * hold(201, 203, 209, 211)
    E.h.rotation.y +=
      0.88 * hold(147.9, 148.7, 150, 152) - 0.6 * beat(164, 166, 169) + 0.28 * beat(204, 206, 208)
    E.b.rotation.x +=
      0.31 * hold(125, 126, 128, 129) +
      0.32 * hold(152, 153, 155, 157) +
      0.35 * hold(201, 203, 207, 209)
    D.h.rotation.x +=
      0.09 + 0.13 * beat(147, 150, 154) + 0.18 * beat(197, 199.4, 202) + 0.16 * beat(212, 213, 215)
    D.h.rotation.y += -0.32 * beat(154, 158, 162) - 0.27 * beat(200, 204, 209)
    K.b.rotation.x +=
      0.235 * read - 0.14 * think + 0.08 * beat(147, 148, 149) - 0.1 * beat(215, 218, 221)
    K.h.rotation.x +=
      -0.13 + 0.53 * read + 0.055 * think + 0.17 * beat(155, 158, 160) + 0.43 * beat(218, 220, 222)
    K.h.rotation.y +=
      0.53 * hold(125, 127, 130, 132) +
      0.62 * hold(146, 148, 164, 166) +
      0.45 * hold(190, 192, 198, 200) +
      0.65 * hold(201, 203, 209, 211) +
      0.19 * think * sin(t * 3)
  } else {
    still(D, 0, -1.92, 0.1)
    still(K, 0.66, 0.85, 3.47)
    still(P, -1.28, 2.06, 2.79)
    still(F, 1.95, -2.31, -0.67)
    still(M, 2.52, -1.74, -0.99)
    still(E, -0.96, -1.92, 0.58)
    D.h.rotation.x += 0.12 * beat(229, 232, 235)
    K.h.rotation.x += 0.12 * beat(227, 229, 231) - 0.15 * s(232, 235)
    P.h.rotation.y += -0.47 * s(233, 236)
  }
  animateFamily({
    all,
    sin,
    t,
    K,
    think,
    E,
    beat,
    D,
    face,
    blink,
    hold,
    record,
    M,
    read,
    rig,
    joint,
    v,
    save,
  })

  const examActingResult = examActing({
    grip,
    v,
    items,
    hand,
    humanHandRig,
    joint,
    K,
    home,
    hold,
    room,
    PI,
    record,
    t,
    M,
    beat,
    F,
    sin,
    s,
    head,
    aim,
    u,
    cos,
    q,
    out,
    P,
    E,
    write,
    role,
    D,
    pos,
  })
  if (examActingResult) return examActingResult.value
}
