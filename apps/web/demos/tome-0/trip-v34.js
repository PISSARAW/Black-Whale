import { holdPhone } from '/handset.ts'

export function intercept({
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
  const f = record.trip + u * (record.n - 1),
    s = (a, b) => smooth(f, a, b),
    beat = (a, b, c) => s(a, b) * (1 - s(b, c))
  const B = role('bretelles'),
    R = role('fourrure')
  function block(...[a, x, z, yaw, lean, look, bend, d = 0, effort = 0]) {
    save(a.o)
    save(a.b)
    save(a.h)
    a.o.rotation.set(0, yaw, 0)
    a.b.rotation.set(lean, 0, 0)
    a.h.rotation.set(look - lean * 0.55, 0, 0)
    for (const side of ['left', 'right']) {
      const sign = side === 'left' ? -1 : 1,
        ph = d * 6.28 + (sign < 0 ? Math.PI : 0)
      const swing = 0.38 * effort * Math.cos(ph),
        lift = 0.62 * effort * Math.max(0, Math.sin(ph))
      limb(a, 'hip-' + side, -1.34 * bend - swing - lift * 0.45, sign * 0.08)
      limb(a, 'knee-' + side, 0.055 + 2.01 * bend + lift)
      limb(a, 'foot-' + side, -0.055 - 0.67 * bend + swing - 0.55 * lift)
      limb(a, 'shoulder-' + side, -0.11 + swing, sign * 0.135)
      limb(a, 'elbow-' + side, -0.27 - 0.18 * effort)
    }
    pin(a, x, z)
    shift(a, v(0, 0.01 - sole(a.feet), 0))
  }
  const advance = s(10, 87),
    back = s(107, 162),
    trap = beat(88, 105, 127)
  block(
    L,
    0.93 * advance * (1 - back) + 0.41 * beat(107, 134, 168),
    -1.62 + 1.94 * (advance - back),
    0.27 - 1.1 * advance + 0.83 * back,
    0.07 * advance - 0.12 * trap,
    0.23 * advance,
    0.09 * trap,
    1.96 * (advance - back),
    beat(10, 29, 89) + beat(123, 143, 194),
  )
  limb(L, 'shoulder-left', -0.24 - 1.05 * beat(0, 17, 46), -0.25 - 0.55 * trap)
  limb(L, 'elbow-left', -0.35 - 0.5 * beat(11, 26, 43))
  limb(L, 'hip-left', -0.45 * trap, -0.18 * trap)
  limb(L, 'knee-left', 0.07 + 0.19 * trap)
  limb(L, 'foot-left', 0.27 * trap)
  if (trap) {
    const hip = L.o.getObjectByName('hip-left'),
      ankle = L.o.getObjectByName('foot-left')
    const planted = L.o.getObjectByName('foot-right')
    limb(L, 'hip-right', -0.48 * trap, 0.075)
    limb(L, 'knee-right', 0.94 * trap)
    limb(L, 'foot-right', -0.46 * trap)
    shift(L, v(0, 0.01 - sole([planted]), 0))
    const local = (p) => hip.parent.worldToLocal(p.clone())
    const h = local(pos(hip)),
      foot = local(pos(ankle)),
      target = local(v(0.29, 0.11, 0.61))
    const q = hip.quaternion.clone()
    const delta = q.clone().setFromUnitVectors(foot.sub(h).normalize(), target.sub(h).normalize())
    hip.quaternion.slerp(q.premultiply(delta), trap)
  }
  // The trip overrides the walk cycle after its initial sole constraint.
  if (record.v41) {
    const floor = sole(L.feet)
    if (floor < 0.009) shift(L, v(0, 0.009 - floor, 0))
  }
  const fall = s(107, 134),
    rise = s(155, 195),
    walk = s(63, 108)
  block(
    P,
    0.62 - 0.22 * walk + 0.16 * rise,
    1.16 - 0.46 * walk + 0.39 * rise,
    3.04 + 1.78 * rise,
    0.06,
    0.12 + 0.17 * walk,
    0.75 * rise,
    0.66 * walk,
    beat(65, 81, 106),
  )
  const lean = fall * (1 - rise)
  if (lean) {
    P.o.rotation.set(1.39 * lean, 3.04 + 1.78 * rise, 0, 'YXZ')
    pin(P, 0.4 + 0.16 * rise, 0.7 - 0.55 * lean + 0.39 * rise)
    shift(P, v(0, (0.301 - pos(P.b).y) * lean, 0))
    if (sole(P.feet) < 0.008) shift(P, v(0, 0.008 - sole(P.feet), 0))
    for (const side of ['left', 'right']) {
      limb(P, 'shoulder-' + side, -1.3 * lean, (side === 'left' ? -1 : 1) * 0.25)
      limb(P, 'elbow-' + side, -0.53 * lean)
    }
  }
  const tel = P.o.getObjectByName('Téléphone')
  if (tel) {
    save(tel)
    const stow = s(63, 93)
    tel.visible = f < 92
    if (tel.visible) {
      holdPhone(P.o, tel, 1 - s(42, 82), 1 - s(21, 62))
      const bag = P.b.localToWorld(v(0.052, -0.057, 0.211))
      tel.position.lerp(tel.parent.worldToLocal(bag), stow)
      touch(P, 'right', pos(tel))
    }
    const arm = P.o.getObjectByName('shoulder-right'),
      elbow = P.o.getObjectByName('elbow-right')
    const down = s(87, 106)
    if (f >= 87) {
      const bag = P.b.localToWorld(v(0.052, -0.057, 0.211))
      touch(P, 'right', bag)
      const qa = arm.quaternion.clone(),
        qe = elbow.quaternion.clone()
      limb(P, 'shoulder-right', -0.11, 0.135)
      limb(P, 'elbow-right', -0.27)
      arm.quaternion.slerp(qa, 1 - down)
      elbow.quaternion.slerp(qe, 1 - down)
    }
  }
  if (lean) {
    for (const side of ['left', 'right']) {
      limb(P, 'hip-' + side, -0.16 * lean - 0.94 * rise, side === 'left' ? -0.14 : 0.14)
      limb(P, 'knee-' + side, 0.08 + 0.67 * beat(110, 133, 164) + 1.42 * rise)
      limb(P, 'shoulder-' + side, -0.11 - 0.68 * lean, side === 'left' ? -0.19 : 0.19)
      limb(P, 'elbow-' + side, -0.27 - 0.6 * lean)
    }
  }
  if (lean) {
    const floor = sole(P.feet)
    if (floor < 0.009) shift(P, v(0, 0.009 - floor, 0))
    P.h.rotation.x = (record.v41 ? 0.26 * rise : 0) - 0.36 * lean
  }
  const help = s(109, 154)
  block(
    K,
    -0.66 + 0.49 * help,
    0.84 + 0.21 * help - 0.93 * beat(110, 153, 196),
    2.77 - 0.92 * s(42, 72) - 0.29 * help,
    0.04 + 0.24 * help,
    0.18 * s(43, 70) + 0.26 * lean,
    0.92 * help - 0.19 * rise,
    0.62 * help,
    beat(109, 123, 150),
  )
  if (help)
    touch(
      K,
      'left',
      pos(K.o.getObjectByName('hand-left')).lerp(pos(P.o.getObjectByName('shoulder-right')), help),
    )
  const flinch = beat(104, 131, 171)
  block(
    B,
    -1.38 - 0.2 * flinch,
    -1.47,
    0.62,
    0.06 + 0.19 * flinch,
    0.08 + 0.14 * flinch,
    0.12 * flinch,
  )
  limb(B, 'shoulder-right', -0.48 - 0.5 * flinch, 0.21)
  limb(B, 'elbow-right', -1.09 - 1.04 * flinch)
  block(R, 1.38 + 0.27 * advance, -1.47 + 0.31 * advance, -0.54, 0.1 * flinch, 0.15 * flinch, 0)
  limb(R, 'shoulder-left', -0.21 - 1.23 * beat(14, 58, 118), -0.19)
  limb(R, 'elbow-left', -0.29 - 0.47 * flinch)
  if (f < 43) aim(v(2.45, 1.86, 3.78 - 0.71 * s(0, 43)), v(0.08, 1, -0.38), 42)
  else if (f < 74) aim(v(3.43, 1.42, 1.87), v(0.22, 1.2, 0.36), 44)
  else if (f < 116) aim(v(1.47, 0.53, 1.97), v(0.52, 0.39, 0.53), 38)
  else
    aim(
      v(3.6 - 0.61 * s(116, 196), 1.56 + 0.64 * lean, 1.73 + 2.25 * rise),
      v(0.17, 0.8 - 0.14 * lean, 0.31),
      43,
    )
}
