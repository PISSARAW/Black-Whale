export function roadCamera({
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
}) {
  const follow = (...[p, x, y, z, f = 39]) => aim(p.clone().add(v(x, y, z)), p, f)
  const cam = (...[x, y, z, p, f = 39]) => aim(v(x, y, z), p, f)
  const close = (...[a, x, z, f = 35]) =>
    follow(head(a).add(v(0, -0.071, 0)), x * (1 - 0.09 * u), 0.064, z * (1 - 0.09 * u), f)
  const mid = () => head(K).lerp(head(P), 0.5)
  const grab = (...[a, side, p, f]) => {
    if (f > 0) reach(a, side, p, Math.min(f, 1))
  }
  for (const l of leaves) l.visible = false
  rock.visible = mem
  card.visible = false
  bag.visible = false
  for (const m of bars) m.visible = false
  if (mem) {
    const anchor = pos(joint(P, 'shoulder-right')),
      other = pos(joint(K, 'shoulder-left'))
    const range = (a, k) =>
      pos(joint(a, 'shoulder-' + k)).distanceTo(pos(joint(a, 'elbow-' + k))) +
      pos(joint(a, 'elbow-' + k)).distanceTo(hand(a, k)) -
      0.009
    const pLen = range(P, 'right'),
      kLen = range(K, 'left')
    const delta = anchor.clone().sub(other)
    const pull = hold(199, 201.42, 206.71, 209.6)
    shift(K, delta.clone().setLength(Math.max(0, delta.length() - pLen - kLen) * pull))
    const at = anchor.clone().lerp(pos(joint(K, 'shoulder-left')), pLen / (kLen + pLen))
    const clasp = hold(199, 201.42, 206.71, 208.26)
    const catchAt = at
    grab(P, 'right', catchAt, clasp)
    grab(K, 'left', catchAt, clasp)
    grab(K, 'right', head(K).add(v(0.41, -0.04, 0.23)), hold(197, 199, 211, 216))
    grab(P, 'left', v(-0.69, 0.06, -0.34), hold(198, 201, 206, 208))
    rock.position.set(
      0.21 + 0.29 * s(196, 199),
      0.095 - 7 * s(197.49, 201.8),
      -0.06 + 1.57 * s(196.5, 201),
    )
    rock.rotation.x = t * 3
    if (clasp === 1) {
      const gap = hand(P, 'right').distanceTo(hand(K, 'left'))
      K.stat.contact = Math.max(K.stat.contact || 0, gap)
    }
    const palm = hand(P, 'right').lerp(hand(K, 'left'), 0.5)
    switch (n) {
      case 46:
        cam(2.5, 1.81, 3.54, v(0, 0.64, -0.83), 45)
        break
      case 47:
        cam(1.31, 0.27, 1.93, v(0.22, 0.14, 0.12), 38)
        break
      case 48:
        follow(head(P), 0.63, 0.19, 1.27, 38)
        break
      case 49:
        cam(2.75, 0.52, 2.54, mid(), 44)
        break
      case 50:
        follow(palm, -0.69, 0.55, 0.84, 36)
        break
      case 51:
        follow(mid(), 1.42, -0.57, 2.92, 44)
        break
      case 52:
        follow(mid(), 3.4, 1.05, 3.51, 48)
        break
      case 53:
        follow(mid(), 2.49, 4.52, 2.65, 46)
        break
      case 54:
        cam(3.84, -2.61, 6.51, v(0, -7.6, 1), 57)
        break
    }
    return { value: undefined }
  }
  const local = (x, y, z) => ride.body.localToWorld(v(x, y, z))
  const trail = road(t),
    lead = pos(ride.body),
    pack = pos(birds[1].getObjectByName('Bassin')),
    pair = lead.clone().lerp(pack, 0.49)
  const sheet = local(-0.19, 1.07, 0.46)
  card.visible = t >= 80 && t < 95
  card.position.copy(sheet)
  card.rotation.set(-0.58, ride.yaw + 0.1, 0.036 * sin(4 * t), 'YXZ')
  for (const [j, key] of ['left', 'right'].entries()) {
    const d = j ? 1 : -1
    const target = local(d * 0.204, 1.01 + 0.03 * sin(phase), 0.415)
    if (!j) target.lerp(card.localToWorld(v(-0.18, 0, 0.03)), hold(79, 81, 94, 96))
    grab(K, key, target, 1 - offK)
    const arm = hand(K, key),
      neck = ride.neck.localToWorld(v(0.226 * d, 0.64, 0.164))
    const rest = local(0.29 * d, 0.69, 0.19)
    arm.lerp(rest, offK)
    const curve = new T.QuadraticBezierCurve3(
      arm,
      arm
        .clone()
        .lerp(neck, 0.55)
        .add(v(d * 0.085, -0.14 - 0.03 * cos(phase), 0)),
      neck,
    )
    for (let k = 0; k < 12; k++) {
      const a = curve.getPoint(k / 12),
        b = curve.getPoint((k + 1) / 12),
        m = bars[j * 12 + k]
      m.visible = true
      m.position.lerpVectors(a, b, 0.5)
      m.scale.y = a.distanceTo(b) + 0.006
      m.quaternion.setFromUnitVectors(v(0, 1, 0), b.sub(a).normalize())
    }
    const support = local(d * 0.157, 1.08 + 0.11 * run, -0.057)
    support.lerp(K.b.localToWorld(v(d * 0.136, 0.118, -0.09)), hold(132, 133, 137.46, 138))
    support.lerp(local(0.37 * d, 0.66, -0.42), 1 - hold(6, 9, 326, 329))
    grab(P, key, support, hold(1, 3, 329, 331))
  }
  if (t >= 316) {
    const grip = s(336.3, 338)
    const from = v(-0.54, 0.988, end + 2.01),
      to = K.b.localToWorld(v(0.28, -0.38, 0.13))
    grab(K, 'right', from.clone().lerp(to, grip), s(334.5, 336))
    bag.visible = true
    bag.position
      .copy(from)
      .lerp(hand(K, 'right'), s(335.94, 336.51))
      .add(v(0, -0.14, 0))
    bag.rotation.y = K.o.rotation.y * grip
  }
  const side = (d = 1) => follow(mid().add(v(0, -0.16, 0)), d * 1.94, 0.04, 0.74, 38)
  const back = () => follow(mid(), -1.64, 0.27, -1.19, 37)
  const front = () => close(K, -1.21, 0.86)
  const rear = () => close(P, -1.27, -0.32, 37)
  const feet = () => follow(lead.clone().add(v(0, -0.91, 0)), -2.14, 0.11, 0.41, 37)
  const hands = () => follow(hand(P, 'left'), -0.79, 0.27, 0.12, 37)
  switch (n) {
    case 0:
      convoy(aim, v, birds, -4.25, 4.46, 2.1 - u, 61, 0.19)
      break
    case 1:
      follow(chest(P), -3.1, 0.42, 0.71, 47)
      break
    case 2:
      follow(mid(), -1.82, 0.26, -0.46, 37)
      break
    case 3:
      rear()
      break
    case 4:
      close(D, 0.78, -1.61, 39)
      break
    case 5:
      front()
      break
    case 6:
      follow(lead.clone().add(v(0, -0.8, 0)), 2.44, 0.14, 0.56, 39)
      break
    case 7:
      convoy(aim, v, birds, -5.8, 3, -1.7 + u, 51)
      break
    case 8:
      cam(-1.36, 2.72, trail - 1.94, v(-2.36, 1.36, 1.13), 36)
      break
    case 9:
      convoy(aim, v, birds, 4.15, 3.8, 1.6, 61)
      break
    case 10:
      convoy(aim, v, birds, -4.1, 3.5, 0.9 - u * 1.7, 61)
      break
    case 11:
      convoy(aim, v, birds, -2.6, 7.8, -3.3, 53)
      break
    case 12:
      follow(mid(), -2.45, 0.32, -1.23, 39)
      break
    case 13:
      convoy(aim, v, birds, 6.8, 1.74, 1.9 - u, 47)
      break
    case 14:
      follow(pair, -1.6, 6.42, -7.72, 52)
      break
    case 15:
      follow(pack, 2.89, 0.42, 0.36, 49)
      break
    case 16:
      convoy(aim, v, birds, 7.6, 3.12, 0.8, 43)
      break
    case 17:
      leaves.forEach((l, i) => {
        l.visible = true
        l.position.set(6.7 + i * 0.48 + 0.19 * sin(t), 0.047, road(83) + (t - 83) * 0.72 + i * 0.27)
        l.rotation.y = t * 0.62 + i
      })
      follow(leaves[0].position, 0.69, 1.61, 0.62, 44)
      break
    case 18:
      front()
      break
    case 19:
      follow(sheet, -0.52, 0.62, -0.28, 41)
      break
    case 20:
      rear()
      break
    case 21:
      convoy(aim, v, birds, -6.5, 2.2, -1.1, 48)
      break
    case 22:
      side(-1)
      break
    case 23:
      front()
      break
    case 24:
      rear()
      break
    case 25:
      front()
      break
    case 26:
      side(-1)
      break
    case 27:
      feet()
      break
    case 28:
      convoy(aim, v, birds, -4.15, 3.8, -1.5, 62)
      break
    case 29:
      follow(pack, 3.1, 0.48, -0.4, 53)
      break
    case 30:
      side(-1)
      break
    case 31:
      rear()
      break
    case 32:
      convoy(aim, v, birds, -1.44, 8.48, 1.2, 57)
      break
    case 33:
      convoy(aim, v, birds, 4.12, 3.25, 0.78 - u, 63)
      break
    case 34:
      side(-1)
      break
    case 35:
      convoy(aim, v, birds, 6.5, 4, -1.3, 46)
      break
    case 36:
      follow(lead.clone().add(v(0, 0.35, 0)), -4.28, 0.95, 1.5, 50)
      break
    case 37:
      rear()
      break
    case 38:
      back()
      break
    case 39:
      hands()
      break
    case 40:
      side(-1)
      break
    case 41:
      convoy(aim, v, birds, -4.2, 3.74, -1.2, 62)
      break
    case 42:
      follow(lead, 0.31, 0.52, -1.61, 37)
      aim(v(0, 2, trail), e.moon.position.clone().add(v(1, 0, 0)), 36)
      break
    case 43:
      front()
      break
    case 44:
      rear()
      break
    case 45:
    case 55:
      hands()
      break
    case 56:
      front()
      break
    case 57:
      side(-1)
      break
    case 58:
      rear()
      break
    case 59:
      side(-1)
      break
    case 60:
      front()
      break
    case 61:
      convoy(aim, v, birds, -4.2, 3.76, -1.1, 61)
      break
    case 62:
      convoy(aim, v, birds, 4.25, 4, 1.2, 62)
      break
    case 63:
      front()
      break
    case 64:
      rear()
      break
    case 65:
      side(-1)
      break
    case 66:
      convoy(aim, v, birds, -7.4, 2.12, 1.51 - u, 45)
      break
    case 67:
      convoy(aim, v, birds, -6.7, 3.7, -1.43, 46)
      break
    case 68:
      follow(mid(), -2.45, 0.32, -1.23, 39)
      break
    case 69:
      feet()
      break
    case 70:
      back()
      break
    case 71:
      front()
      break
    case 73:
      rear()
      break
    case 75:
      convoy(aim, v, birds, -6.7, 3.88, -1.26, 47)
      break
    case 76:
      convoy(aim, v, birds, 6.94, 1.99, 1.45, 47)
      break
    case 77:
      follow(lead, -4.55, 0.88, 2.64, 46)
      break
    case 78:
      follow(chest(K), -3.17, 0.23, 1.36, 52)
      break
    case 79:
      follow(chest(P), -3.14, 0.42, 0.39, 52)
      break
    case 80:
      convoy(aim, v, birds, -6.6, 3.52, 2.16, 51, 1.1)
      break
    case 81:
      close(K, 1.71, 0.51, 43)
      break
    case 82:
      convoy(aim, v, birds, -6.55, 3.4, 1.74, 58, 2.17)
      break
    case 83:
      close(P, 1.18, 0.76, 42)
      break
    case 84:
      follow(mid().add(v(0, -0.32, -1.23)), -3.04, 1.98, 4.34, 50)
      break
  }
}
