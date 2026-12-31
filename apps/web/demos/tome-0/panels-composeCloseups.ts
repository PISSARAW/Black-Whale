import { holdPhone } from './handset'
import * as T from 'three'
import { part, pos, reach } from './returnCast'
import { form, type XYZ } from '../../src/lib/scenery/kurta/forms'
import {
  pi,
  v,
  head,
  pigment,
  actors,
  direction,
  frame,
  isolate,
  facePoint,
  focus,
} from './panelTools'
import { rad } from './panelTools'
import { composeShots } from './panels-composeShots'

export function composeCloseups({
  ref,
  get,
  root,
  scene,
  ratio,
  selected,
  a,
  b,
  pose,
  plain,
  who,
  black,
  look,
  base,
  fov,
  kind,
  codes,
}: {
  ref: string
  get: ReturnType<typeof actors>
  root: T.Group
  scene: T.Scene
  ratio: number
  selected: T.Object3D[]
  a: number
  b: number
  pose: typeof import('./panels').pose
  plain: string[]
  who: string
  black: boolean
  look: XYZ
  base: XYZ
  fov: number
  kind: string
  codes: string[]
}) {
  if (ref === 'P28.01' || ref === 'P32.02' || ref === 'P58.05' || ref === 'P22.07') {
    const o = get('K')!
    root.attach(o)
    o.rotation.set(0, 0, 0)
    head(o).rotation.set(0, 0, 0)
  }
  if (part(root, 'Cabinet du doyen')) {
    // The original half set was open behind the children. Complete its reverse angle.
    const wall = new T.Group()
    wall.name = 'Contrechamp · panneaux et porte'
    root.add(wall)
    for (let i = -5; i <= 5; i++) {
      const theta = (i * pi) / 12,
        x = Math.sin(theta) * 5,
        z = Math.cos(theta) * 5
      const panel = new T.Group()
      wall.add(panel)
      panel.position.set(x, 0, z)
      panel.rotation.y = theta
      form(panel, 'box', {
        colour: i === 0 ? 0xffe6a3 : 0xbc9768,
        at: [0, 2.7, 0],
        size: [1.35, 5.4, 0.15],
      })
      for (const s of [-1, 1])
        form(panel, 'box', {
          colour: 0x604027,
          at: [s * 0.64, 2.69, -0.12],
          size: [0.098, 5.4, 0.12],
        })
      for (const y of [0.27, 1.03, 3.54, 4.2])
        form(panel, 'box', { colour: 0x765033, at: [0, y, -0.13], size: [1.32, 0.081, 0.12] })
      if (i)
        for (const y of [1.73, 2.85]) {
          const pts = Array.from({ length: 45 }, (_, j) =>
            v(
              0.48 * (1 - j / 50) * Math.sin(j * 0.24),
              y + 0.48 * (1 - j / 50) * Math.cos(j * 0.24),
              -0.11,
            ),
          )
          pigment(
            panel,
            new T.TubeGeometry(new T.CatmullRomCurve3(pts), 48, 0.032, 5),
            0x775134,
            'Volute',
            0,
            0,
            0,
          )
        }
    }
  }
  const composeShotsResult = composeShots({
    ref,
    root,
    get,
    scene,
    ratio,
    selected,
    a,
    b,
    pose,
    plain,
  })
  if (composeShotsResult) return { value: composeShotsResult.value }

  // Position contact shots in the street independently of the wide establishing view.
  if (['P44.02', 'P45.01', 'P46.01', 'P47.02'].includes(ref)) {
    const k = get('K')!,
      l = get('L')!
    const double = ref === 'P46.01',
      kick = ref === 'P47.02',
      close = ref === 'P44.02'
    const opponents = double ? [get('T')!, get('J')!] : [l]
    isolate(root, [k, ...opponents], false)
    k.rotation.set(0, double ? 0 : 1.28, 0)
    k.position.set(double ? 0 : -0.43, 0.03, -1)
    if (kick) {
      l.position.set(0.4, l.position.y, -1)
      l.rotation.set(0, -1.3, 0)
      const foot = part(k, 'foot-right')
      const impact = pos(part(l, 'torso')).add(v(-0.18, 0, 0.09))
      k.position.add(impact.sub(pos(foot)))
    } else {
      for (const [i, o] of opponents.entries()) {
        const s = double && !i ? -1 : 1,
          side = s < 0 ? 'left' : 'right'
        o.position.set(s * (double ? 0.84 : 0.43), 0.01, -1)
        o.rotation.set(0, -s * 1.14, 0)
        const target = head(o).localToWorld(v(-0.07 * s, -0.062, 0.193))
        if (!double) k.position.y += target.y - pos(part(k, 'shoulder-right')).y - 0.24
        else o.position.y += pos(part(k, 'shoulder-' + side)).y + 0.18 - target.y
        const touch = head(o).localToWorld(v(-0.07 * s, -0.062, 0.193))
        const shoulder = pos(part(k, 'shoulder-' + side))
        const adjustment = touch.clone().sub(shoulder)
        if (adjustment.length() > 0.47) {
          adjustment.setLength(adjustment.length() - 0.47)
          if (double) o.position.sub(adjustment)
          else k.position.add(adjustment)
        }
        reach(k, side, head(o).localToWorld(v(-0.07 * s, -0.062, 0.193)), [s, -1, 0.6])
      }
    }
    const center = double
      ? facePoint(k)
      : kick
        ? pos(part(k, 'foot-right'))
        : facePoint(l).lerp(facePoint(k), close ? 0.24 : 0.5)
    if (!close && !kick) center.y -= 0.23
    return {
      value: frame(
        center,
        direction(close ? -0.37 : double ? 0.09 : 0.21, close ? 0.12 : double ? -0.17 : 0.26),
        close ? 0.77 : double ? 1.93 : kick ? 1.97 : 1.66,
        ratio,
        34,
      ),
    }
  }
  if (who === 'V') {
    if (black) isolate(root, [], true)
    const target = v(...look),
      offset = v(...base).sub(target),
      dist = offset.length()
    const polar = Math.min(1.47, Math.max(-1.27, Math.asin(offset.y / dist) + b))
    const theta = Math.atan2(offset.x, offset.z) + a
    const span = 2 * dist * Math.tan((fov * rad) / 2)
    return {
      value: frame(
        target,
        direction(theta, polar),
        span * Math.max(0.78, Math.min(1.92, 1.49 / ratio)),
        ratio,
        fov,
        Math.max(0.02, dist * (Math.max(0.78, Math.min(1.92, 1.49 / ratio)) - 0.94)),
      ),
    }
  }
  if (who === 'X') {
    const match: Record<string, string> = {
      letter: 'Enveloppe · dossier médical',
      vial: 'Collyre',
      bottle: 'Gourde de Sheila',
      pages: 'Abri · tapis et dictionnaire',
      fallen: 'Collyre',
      jar: 'Bocal de pièces',
      phone: 'Téléphone',
    }
    const obj = part(root, match[plain[0]])
    if (obj) {
      const at =
        plain[0] === 'pages' ? v(0, 0.147, -1.4) : new T.Box3().setFromObject(obj).getCenter(v())
      isolate(root, [], false)
      if (plain[0] === 'phone') {
        root.attach(obj)
        obj.rotation.set(0, 0.15, -0.17)
        at.copy(new T.Box3().setFromObject(obj).getCenter(v()))
      }
      if (plain[0] !== 'pages' && plain[0] !== 'fallen') {
        root.attach(obj)
        isolate(root, [obj], true)
        obj.visible = true
        scene.background = new T.Color(0x283838)
      }
      return {
        value: frame(
          at,
          direction(a, b),
          plain[0] === 'pages'
            ? 0.49
            : plain[0] === 'fallen'
              ? 0.62
              : plain[0] === 'phone'
                ? 0.74
                : plain[0] === 'letter'
                  ? 0.33
                  : plain[0] === 'jar'
                    ? Math.max(0.37, 0.34 / ratio)
                    : 0.55,
          ratio,
          31,
        ),
      }
    }
    return { value: { eye: v(...base), at: v(...look), ratio, fov, near: 0.01, roll: 0 } }
  }
  if (!selected.length) throw Error(ref + ' · aucun sujet')
  isolate(root, selected, black)
  const main = selected[0]
  if (kind === 'j') {
    const foot = part(main, 'foot-right')
    const left = part(main, 'foot-left')
    const floor = ref === 'P11.03' ? pos(main).y + 0.04 : 0.02
    main.position.y += floor + 0.074 - Math.min(pos(foot).y, pos(left).y)
    for (const node of [foot, left]) {
      // The original skinned soles keep the bind pose in a static clone.
      for (const child of node.children) child.visible = false
      const shoe = pigment(
        node,
        new T.SphereGeometry(1, 20, 12).scale(0.083, 0.074, 0.15),
        0x241d24,
        'Bottine',
        0,
        0,
        0.027,
      )
      const upper: T.Mesh = shoe
      shoe.material.dispose()
      upper.material = new T.MeshLambertMaterial({ color: 0x35252a })
    }
    const mid = pos(foot).lerp(pos(left), 0.5)
    mid.y += 0.074
    if (ref === 'P42.01') {
      const l = get('L')!
      l.visible = true
      l.rotation.set(0, -1.47, 0)
      part(l, 'hip-left').rotation.x = -0.96
      l.position.add(mid.clone().sub(pos(part(l, 'foot-left'))))
    }
    return {
      value: frame(mid, direction(a, Math.max(b, 0.22)), Math.max(0.51, 0.68 / ratio), ratio, 34),
    }
  }
  if (selected.length > 1) {
    const tight = kind === 'u',
      full = kind === 'g' || kind === 'w'
    const spacing = tight ? 0.48 : full ? 1.06 : 0.71
    const center = selected
      .map(facePoint)
      .reduce((p, q) => p.add(q), v())
      .multiplyScalar(1 / selected.length)
    const origin = v(...base).sub(v(...look))
    origin.y = 0
    origin.normalize()
    const right = v(origin.z, 0, -origin.x)
    selected.forEach((o, j) => {
      const s = j - (selected.length - 1) / 2
      const dest = center.clone().addScaledVector(right, s * spacing)
      const from = facePoint(o)
      if (full) dest.y = from.y
      else dest.y += T.MathUtils.clamp((from.y - center.y) * 0.52, -0.126, 0.126)
      const parent = o.parent!
      o.position.add(parent.worldToLocal(dest).sub(parent.worldToLocal(from)))
      const yaw =
        Math.atan2(origin.x, origin.z) - (s === 0 ? 0 : Math.sign(s)) * Math.min(1.45, Math.abs(a))
      o.rotation.set(0, yaw, 0)
      if (Math.abs(a) > 2.58) o.rotation.y = Math.atan2(origin.x, origin.z) + pi - s * 0.26
    })
    if (['P23.05', 'P35.05', 'P48.01', 'P34.06', 'P53.04'].includes(ref)) {
      const p = get('P')!,
        k = get('K')!
      const contact =
        ref === 'P23.05'
          ? facePoint(k)
              .lerp(facePoint(p), 0.5)
              .addScaledVector(origin, 0.21)
              .add(v(0, -0.24, 0))
          : pos(part(k, codes[0] === 'K' ? 'shoulder-right' : 'shoulder-left'))
      reach(p, codes[0] === 'K' ? 'left' : 'right', contact, [0, -1, 0])
      if (ref === 'P23.05') reach(k, 'right', contact, [0, -1, 0])
    }
    if (ref === 'P12.06') {
      const k = get('K')!,
        d = get('D')!
      k.position.addScaledVector(right, 0.073)
      d.position.addScaledVector(right, -0.073)
    }
    if (ref === 'P30.02') {
      for (const actor of selected) actor.position.y = 0.025
      center.y = 1.48
      form(root, 'box', { colour: 0xc7ae85, at: [center.x, -0.039, center.z], size: [6, 0.086, 6] })
    }
    if (ref === 'P49.04' || ref === 'P41.01' || ref === 'P51.03') {
      const l = get('L')!
      l.rotation.set(0, Math.atan2(origin.x, origin.z) + pi, 0)
      l.position.addScaledVector(origin, 0.32)
    }
    if (ref === 'P41.01') {
      const p = get('P')!
      p.rotation.y += 0.36
      holdPhone(p, part(p, 'Téléphone'))
    }
    if (ref === 'P43.01') {
      get('L')!.rotation.set(0, Math.atan2(origin.x, origin.z) + 1.93, 0)
      get('P')!.rotation.set(0, Math.atan2(origin.x, origin.z) + pi, 0)
    }
    if (ref === 'P54.05' || ref === 'P54.06')
      for (const o of selected)
        o.rotation.set(
          0,
          Math.atan2(origin.x, origin.z) +
            (o === get('K') ? -1 : 1) * (ref === 'P54.05' ? 1.11 : 0.82),
          0,
        )
    if (['P31.03', 'P31.04'].includes(ref)) {
      const jar = part(root, 'Bocal de pièces')
      jar.position.copy(center).addScaledVector(origin, 0.25)
      jar.position.y -= tight ? 0.31 : 0.4

      for (const [j, o] of selected.entries())
        reach(
          o,
          j ? 'left' : 'right',
          pos(jar)
            .addScaledVector(right, j ? 0.1 : -0.1)
            .add(v(0, 0.1, 0)),
          [0, -1, 0],
        )
    }
    const span = Math.max(
      full ? 2.36 : tight ? 0.62 : 1.04,
      ((selected.length - 1) * spacing + (tight ? 0.44 : 0.68)) / ratio,
    )
    center.y -= full ? 0.58 : tight ? 0.033 : 0.195
    if (ref === 'P42.06') {
      for (const actor of selected) actor.position.y = 0.018
      center.y = 1.1
      form(root, 'box', {
        colour: 0xc5ac86,
        at: [center.x, -0.062, center.z],
        size: [10, 0.12, 10],
      })
      return {
        value: frame(center, direction(Math.atan2(origin.x, origin.z), 0.075), 3.94, ratio, 32),
      }
    }
    if (ref === 'P48.01') {
      const k = get('K')!,
        p = get('P')!,
        shoulder = part(k, 'shoulder-right')
      const target = shoulder.localToWorld(v(0.024, -0.16, 0)).addScaledVector(origin, 0.113)
      const from = pos(part(p, 'shoulder-left'))
      const gap = target.clone().sub(from)
      if (gap.length() > 0.41) p.position.add(gap.setLength(gap.length() - 0.41))
      reach(p, 'left', target, [0, -1, 0.2])
      const hand = part(p, 'hand-left')
      hand.quaternion
        .copy(hand.parent!.getWorldQuaternion(new T.Quaternion()).invert())
        .multiply(new T.Quaternion().setFromUnitVectors(v(0, 0, 1), origin.clone().normalize()))
      hand.rotateZ(-0.68)
    }
    const groupFrame = frame(center, direction(Math.atan2(origin.x, origin.z), b), span, ratio, 30)
    if (ref === 'P30.02')
      return {
        value: frame(
          center,
          direction(Math.atan2(origin.x, origin.z), 0.075),
          2.12,
          ratio,
          35,
          1.02,
        ),
      }
    groupFrame.near = Math.max(0.018, groupFrame.eye.distanceTo(center) - (full ? 1.68 : 0.7))
    return { value: groupFrame }
  }
  const scale = head(main).getWorldScale(v()).y
  const size =
    (
      {
        e: 0.195,
        l: 0.162,
        f: 0.556,
        c: 0.91,
        m: 1.37,
        b: 2.08,
        w: 3.1,
        d: 1.12,
        h: 0.354,
        j: 0.54,
      } as Record<string, number>
    )[kind] || 0.95
  const at = focus(main, kind)
  if (kind === 'e' && Math.abs(a) > 0.8)
    at.copy(head(main).localToWorld(v(Math.sign(a) * 0.068, 0.011, 0.158)))

  if (kind === 'h') {
    const palm = part(main, 'hand-right')
    // The inserts read the count from the palm side, with the forearm below.
    const facing = direction(a, b).applyQuaternion(main.getWorldQuaternion(new T.Quaternion()))
    palm.quaternion
      .copy(palm.parent!.getWorldQuaternion(new T.Quaternion()).invert())
      .multiply(new T.Quaternion().setFromUnitVectors(v(0, 0, 1), facing))
      .multiply(new T.Quaternion().setFromAxisAngle(v(0, 0, 1), pi))
    palm.rotateY(-0.32)
    at.copy(palm.localToWorld(v(0, -0.015, 0)))
    return { value: frame(at, facing, ref === 'P59.08' ? 0.17 : 0.21, ratio, 27) }
  }
  if (kind === 'f') at.copy(head(main).localToWorld(v(0, -0.013, 0.11)))
  const offset =
    ({ c: 0.163, m: 0.37, b: 0.696, w: 0.62, d: 0.15 } as Record<string, number>)[kind] || 0
  at.y -= offset * scale
  const span = Math.max(
    size * scale,
    Math.min(
      size * 1.64,
      ((kind === 'e' ? 0.31 : kind === 'l' ? 0.15 : kind === 'b' ? 0.75 : 0.412) * scale) / ratio,
    ),
  )
  const angleLimit = kind === 'e' ? 0.98 : kind === 'l' ? 0.49 : 1.135
  const yaw = gestureAngle(ref, a, angleLimit)
  function gestureAngle(ref: string, a: number, angleLimit: number) {
    if (ref === 'P24.08' || ref === 'P24.09') return Math.sign(a) * 0.35
    return Math.abs(a) > 2.1 ? a : T.MathUtils.clamp(a, -angleLimit, angleLimit)
  }
  const dir = direction(yaw, b).applyQuaternion(head(main).getWorldQuaternion(new T.Quaternion()))
  if (kind === 'h') {
    dir.y = Math.max(0.16, dir.y)
    dir.normalize()
  }
  const f = frame(at, dir, span, ratio, kind === 'l' || kind === 'e' ? 19 : 31)
  f.near = Math.max(
    0.018,
    f.eye.distanceTo(at) -
      (kind === 'b' || kind === 'w'
        ? 1.06
        : kind === 'm' || kind === 'c'
          ? 0.63
          : kind === 'h'
            ? 0.49
            : 0.35),
  )
  return { value: f }
}
