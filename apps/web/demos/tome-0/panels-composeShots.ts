import { holdPhone } from './handset'
import * as T from 'three'
import { part, pos, reach } from './returnCast'
import {
  pi,
  v,
  head,
  matches,
  pigment,
  actors,
  direction,
  frame,
  isolate,
  facePoint,
} from './panelTools'

export function composeShots({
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
}: {
  ref: string
  root: T.Group
  get: ReturnType<typeof actors>
  scene: T.Scene
  ratio: number
  selected: T.Object3D[]
  a: number
  b: number
  pose: typeof import('./panels').pose
  plain: string[]
}) {
  if (ref === 'P08.08' || ref === 'P09.05' || ref === 'P09.01')
    part(root, 'Roman de Sheila · D Hunter').visible = false
  if (ref === 'P09.05') {
    const s = get('S')!
    reach(s, 'right', head(s).localToWorld(v(0.082, -0.171, 0.235)), [1, -1, 0.3])
    part(s, 'shoulder-left').rotation.set(-0.55, 0, -0.43)
    part(s, 'elbow-left').rotation.set(-0.41, 0, 0)
  }
  if (
    ref === 'P19.06' ||
    ref === 'P19.04' ||
    ref === 'P19.03' ||
    ref === 'P17.03' ||
    ref === 'P17.04' ||
    ref === 'P18.05'
  ) {
    const bottle = part(root, 'Collyre')
    if (bottle) bottle.visible = false
  }
  if (ref === 'P55.09' || ref === 'P24.02') {
    const p = get('P')!
    part(p, 'torso').rotation.x = 0.06
    head(p).rotation.x = -0.06
  }
  if (ref === 'P10.02') {
    const s = get('S')!,
      flask = part(root, 'Gourde de Sheila')
    const mouth = head(s).localToWorld(v(0.03, -0.103, 0.198))
    flask.scale.setScalar(0.73)
    const axis = v(-0.62, -0.48, 0.76)
      .normalize()
      .applyQuaternion(head(s).getWorldQuaternion(new T.Quaternion()))
    flask.quaternion.setFromUnitVectors(v(0, -1, 0), axis)
    flask.position.copy(mouth).sub(v(0, 0.39 * 0.73, 0).applyQuaternion(flask.quaternion))
    reach(s, 'right', flask.localToWorld(v(0.074, 0.21, 0.03)), [1, -1, 0.3])
  }
  if (['P26.06', 'P28.03', 'P54.03', 'P55.11'].includes(ref)) {
    const index = Number(ref.slice(1, 3))
    scene.background = new T.Color(0x0d152a)
    scene.fog = null
    const points: number[] = []
    for (let i = 1; i <= 360; i++) {
      const x = Math.sin(73.77 * i + index) * 1.12,
        y = Math.cos(i * 37.02) * 0.66,
        r = 0.0012 + 0.0029 * Math.sin(i) ** 8
      points.push(
        x - r,
        y,
        0,
        x + r,
        y,
        0,
        x,
        y + r * 2,
        0,
        x - r,
        y,
        0,
        x,
        y - r * 2,
        0,
        x + r,
        y,
        0,
      )
    }
    const sky = new T.BufferGeometry()
    sky.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    pigment(root, sky, 0xf5ebca, 'Voûte étoilée', 0, 82, 0)
    return { value: frame(v(0, 82, 0), v(0, 0, 1), 1, ratio, 32) }
  }
  if (ref === 'P39.02') {
    const lineup = [get('T')!, get('L')!, get('J')!]
    for (const [j, o] of lineup.entries()) {
      o.rotation.set(0, (1 - j) * 0.26, 0)
      o.position.add(v((j - 1) * 0.84, j === 1 ? 1.84 : 1.55, 0).sub(facePoint(o)))
    }
    return { value: frame(v(0, 1.55, 0), v(0, 0, 1), 1.25, ratio) }
  }
  if (ref === 'P42.03') {
    const k = get('K')!,
      p = get('P')!
    const ground = pos(p)
    root.add(p)
    p.rotation.set(0.47, 0.1, -0.15)
    p.position.set(-0.42, -0.57, ground.z)
    k.position.set(0.5, k.position.y, ground.z - 0.14)
    k.rotation.set(0, -0.55, 0)
    head(k).rotation.x = 0.32
    reach(k, 'left', pos(part(p, 'shoulder-right')), [0, -1, 0.2])
    for (const side of ['left', 'right'])
      reach(p, side, v(side === 'left' ? -0.7 : -0.17, 0.064, ground.z + 0.58), [0, 0, -1])
    return { value: frame(v(0, 0.59, ground.z + 0.32), direction(0, 0.17), 1.64, ratio, 37, 1.52) }
  }
  const handset = part(root, 'Téléphone')
  if (handset && ref < 'P40.05') handset.visible = false
  if (handset && ref >= 'P40.05' && ref <= 'P41.08') {
    const p = get('P')!
    holdPhone(p, handset)
  }
  if (handset && ref === 'P50.04') holdPhone(get('L')!, handset, 1, 0)
  if (handset && ref === 'P51.03') handset.visible = false
  if (handset && ref === 'P51.02') {
    const leader = get('L')!,
      child = get('P')!
    root.attach(handset)
    isolate(root, [leader, child, handset], true)
    scene.background = new T.Color(0x243333)
    handset.position.set(0, 1, 0)
    handset.rotation.set(0.08, 0.14, -0.12)
    handset.scale.setScalar(1)
    for (const [actor, side] of [
      [leader, -1],
      [child, 1],
    ] as const) {
      actor.rotation.set(0, -side * 1.35, 0)
      actor.position.add(
        v(side * (side < 0 ? 0.55 : 0.41), 1 + side * 0.08, -0.075).sub(
          pos(part(actor, 'shoulder-right')),
        ),
      )
    }
    return { value: frame(v(0, 1, 0), direction(0.04, 0.08), 0.86, ratio, 32) }
  }
  if (ref === 'P52.02' || ref === 'P53.01') {
    const w = get('W')!,
      h = get('H')!
    h.position.set(0.42, h.position.y, -0.32)
    reach(h, 'left', pos(part(w, 'shoulder-right')), [1, -1, 0])
    return {
      value: frame(
        v(0.15, 1.12, 0.01),
        direction(ref === 'P52.02' ? 0.06 : -0.69, 0.06),
        2.26,
        ratio,
        32,
      ),
    }
  }
  if (ref === 'P61.02' || ref === 'P58.01') {
    const rider = get('K')!
    head(rider).rotation.y = -0.54
    rider.position.x -= 0.19
    if (ref === 'P61.02') part(rider, 'shoulder-left').rotation.z = -2.72
    return {
      value: frame(
        v(0.02, 1.77, 0.27),
        direction(-0.46, 0.125),
        ref === 'P61.02' ? 4.23 : 5.7,
        ratio,
        34,
      ),
    }
  }
  if (ref === 'P57.07')
    return { value: frame(v(0, 1.12, 0.1), direction(-1.21, 0.04), 3.12, ratio) }
  if (ref === 'P20.01' || ref === 'P21.01') {
    const d = get('D')!,
      flask = part(root, 'Collyre')
    const point = head(d).localToWorld(v(-0.29, -0.23, 0.21))
    flask.position.copy(point).y -= 0.087
    reach(d, 'left', point.clone().add(v(-0.038, 0, 0)), [-1, -1, 0])
    flask.position.copy(pos(part(d, 'hand-left'))).add(v(0.037, -0.085, 0.019))
    selected.push(flask)
    isolate(root, selected, true)
    return { value: frame(facePoint(d).add(v(-0.18, -0.12, 0.03)), direction(a, b), 0.94, ratio) }
  }
  if (ref === 'P24.08' || ref === 'P24.09') {
    const o = selected[0]
    if (ref === 'P24.09') {
      part(o, 'shoulder-right').rotation.set(-0.08, 0, 0.15)
      part(o, 'elbow-right').rotation.set(-0.25, 0, 0)
    }
    const drops = root.children.filter((c) => c.name === 'Collyre')
    const pt = head(o).localToWorld(v(ref === 'P24.09' ? -0.065 : 0.065, 0.1, 0.26))
    drops.forEach((f, i) => {
      f.visible = i === 0
      if (i === 0) {
        f.scale.setScalar(0.66)
        f.position.copy(pt).y += 0.24
        f.rotation.set(pi, 0, 0)
        reach(o, ref === 'P24.09' ? 'left' : 'right', pos(f).add(v(0, -0.09, 0)), [
          ref === 'P24.09' ? -1 : 1,
          -1,
          0,
        ])
      }
    })
  }
  if (ref === 'P24.08' || ref === 'P24.09') {
    const h = head(selected[0])
    return {
      value: frame(
        h.localToWorld(v(0, 0.082, 0.14)),
        v(ref === 'P24.08' ? -0.44 : 0.44, 0.16, 1)
          .normalize()
          .applyQuaternion(h.getWorldQuaternion(new T.Quaternion())),
        0.83,
        ratio,
        32,
      ),
    }
  }
  if (ref === 'P30.02') pose(get('K')!, 'spread')
  if (ref === 'P37.05') {
    const k = get('K')!,
      p = get('P')!
    for (const [i, o] of [k, p].entries()) {
      root.attach(o)
      o.rotation.set(0, 0, 0)
      o.position.add(v(i ? 0.37 : -0.37, 1.2, 0).sub(facePoint(o)))
    }
    isolate(root, [k, p], true)
    return { value: frame(v(0, 1.14, 0), direction(0, 0.14), 0.89, ratio) }
  }
  if (ref === 'P26.07' || ref === 'P26.07-A') {
    const p = get('P')!
    part(p, 'torso').rotation.x = 0.12
    head(p).rotation.x = 0.38
    head(p).position.z += 0.048
  }
  if (ref === 'P51.06') {
    const h = head(get('K')!)
    pigment(h, new T.DodecahedronGeometry(0.038), 0x6a5546, 'Caillou', 0.25, 0.04, 0.025)
  }
  // Preserve the geography of the desk, the edge of the cliff and the saddle.
  if (ref === 'P01.03' || ref === 'P12.01' || ref === 'P11.05') {
    const k = get('K')!,
      d = get('D')!
    k.rotation.set(0, pi, 0)
    if (ref === 'P11.05') {
      k.position.set(0.13, 0.08, 1.77)
      isolate(root, [k], false)
      return { value: frame(v(0.13, 1.1, 1.68), direction(3.14, -0.04), 1.69, ratio, 42, 1.19) }
    }
    d.rotation.set(0, 0, 0)
    d.position.y -= 0.22
    k.position.x = 0
    return { value: frame(v(0, 1.22, -0.57), direction(-1.42, 0.03), 3.48, ratio, 37, 2.1) }
  }
  if (ref === 'P09.02') {
    const s = get('S')!,
      book = part(root, 'Roman de Sheila · D Hunter')
    isolate(root, [s, book], true)
    s.rotation.set(0, 0, 0)
    part(s, 'shoulder-right').rotation.set(-0.12, 0, 0.15)
    part(s, 'elbow-right').rotation.set(-0.22, 0, 0)
    const at = facePoint(s)
    book.position.copy(at).add(v(-0.4, -0.115, 0.101))
    book.rotation.set(1.52, -0.22, 0.16)
    reach(s, 'left', pos(book).add(v(0.067, -0.116, -0.06)), [-1, -1, 0])
    book.position.z += 0.035
    return { value: frame(at.add(v(-0.21, -0.062, 0)), v(0, 0, 1), 0.69, ratio) }
  }
  if (ref === 'P06.03' || ref === 'P08.05') {
    const o = selected[0],
      h = head(o)
    const at = h.localToWorld(v(0.026, -0.143, 0.05))
    isolate(root, [o], false)
    const dir = v(0.29, -0.48, 1)
      .normalize()
      .applyQuaternion(h.getWorldQuaternion(new T.Quaternion()))
    const f = frame(at, dir, ref === 'P08.05' ? 1.42 : 0.98, ratio, 36)
    if (ref === 'P08.05') {
      const flask = part(root, 'Gourde de Sheila')
      const target = h.localToWorld(v(0.31, -0.39, 0.14))
      target.y = 0.155
      flask.position.copy(target).add(v(0, -0.14, 0))
      reach(o, 'right', target, [1, -1, 0.15])
    }
    return { value: f }
  }
  if (ref === 'P21.03')
    return { value: frame(v(3.46, 1.92, 1.39), direction(1.57, 0.02), 1.74, ratio, 41, 1.54) }
  if (ref === 'P27.05') {
    const k = get('K')!,
      p = get('P')!
    const contact = pos(part(k, 'hand-right'))
    reach(p, 'right', contact, [1, 0, 0])
    return { value: frame(contact.add(v(0, -0.31, 0)), direction(-0.89, -0.21), 3.51, ratio, 39) }
  }
  if (ref === 'P32.05') {
    const p = get('P')!,
      k = get('K')!
    const target = facePoint(p).lerp(facePoint(k), 0.09)
    return { value: frame(target, direction(0.51, 0.65), 2.41, ratio, 34) }
  }
  if (matches('P34.05 P34.07 P35.03 P35.02', ref)) {
    const p = get('P')!,
      l = get('L')!,
      jar = part(root, 'Bocal de pièces')
    const spill = ref === 'P35.03',
      detail = ref === 'P35.02'
    const take = ref === 'P34.07'
    isolate(root, spill ? [l, p, jar] : detail || take ? [l, jar] : [p, jar], !spill)
    part(jar, 'Couvercle du bocal').visible = !(spill || detail)
    if (!spill) scene.background = new T.Color(0x101014)
    p.position.set(0.53, 0.04, -1.2)
    p.rotation.set(0, spill ? -1.31 : -0.63, 0)
    const at = facePoint(p).add(v(-0.35, -0.18, 0.21))
    jar.position.copy(at).add(v(0, -0.148, 0))
    jar.rotation.set(0, 0, 0)
    if (detail || take) {
      l.position.set(-0.54, 0.02, -1.2)
      l.rotation.set(0, 1.1, 0)
      const center = v(-0.02, take ? 1.31 : 1.78, -1.05)
      jar.position.copy(center).y -= 0.14
      reach(l, 'right', center.clone().add(v(-0.08, 0, 0.098)), [0, -1, 0])
      return { value: frame(center, direction(0.07, 0.12), take ? 1.06 : 0.45, ratio, 32) }
    }
    if (spill) {
      l.position.set(-0.54, 0.02, -1.2)
      l.rotation.set(0, 1.1, 0)
      jar.position.set(-0.12, 1.87, -1.07)
      jar.rotation.z = -2.24
      reach(l, 'right', pos(jar).add(v(0.06, -0.07, 0)), [0, 1, 0])
      const outlet = jar.localToWorld(v(0, 0.29, 0))
      for (let i = 0; i < 42; i++) {
        const y = (i + 0.1) / 42
        const m = pigment(
          root,
          new T.CylinderGeometry(0.032, 0.032, 0.011, 14),
          i % 2 ? 0xc79950 : 0xf1cd79,
          'Pièce',
          outlet.x + 0.19 * Math.sin(i * 17) * y,
          outlet.y * (1 - y) + 0.045,
          outlet.z + y * 0.19 * Math.sin(i * 3),
        )
        m.rotation.set(i * 0.8, 0.3, i * 0.46)
      }
      return { value: frame(v(0, 1.12, -1.08), direction(0.17, -0.04), 1.99, ratio, 35, 1.74) }
    }
    for (const side of ['left', 'right'])
      reach(p, side, at.clone().add(v(side === 'left' ? -0.1 : 0.1, -0.05, 0)), [0, -1, 0])
    return { value: frame(at, direction(-0.05, 0.08), 0.63, ratio, 32) }
  }
  if (ref === 'P44.01') {
    const k = get('K')!,
      p = get('P')!,
      l = get('L')!
    isolate(root, [k, p, l], false)
    p.position.set(-1.11, 0.02, 0.28)
    p.rotation.set(0, 2.96, 0)
    k.position.set(0.75, 0.21, -0.64)
    k.rotation.set(0, -1.63, 0.19)
    l.position.set(0.03, 0.02, -1.39)
    l.rotation.set(0, 0.65, 0)
    return { value: frame(v(0, 1.04, -0.51), direction(0, -0.015), 2.88, ratio, 37) }
  }
  if (ref === 'P56.02') {
    const p = get('P')!,
      k = get('K')!
    p.position.set(-0.44, 0, 1)
    k.position.set(0.44, 0, 1)
    p.rotation.set(0, 1.03, 0)
    k.rotation.set(0, -0.96, 0)
    part(p, 'shoulder-right').rotation.set(-0.31, 0, 0.24)
    part(k, 'shoulder-left').rotation.set(-0.31, 0, -0.24)
    return { value: frame(v(0, 1.04, 1), direction(0.04, 0.16), 2.39, ratio, 36) }
  }
  if (ref === 'P02.03') {
    selected[0].traverse((n) => {
      if (n instanceof T.Mesh) n.material = new T.MeshBasicMaterial({ color: 0xf9f6e8 })
    })
  }
  if (ref === 'P19.05' || plain[0] === 'sky') {
    isolate(root, [], true)
    scene.background = new T.Color(plain[0] === 'sky' ? 0xbadbe5 : 0xf9f6ee)
    if (ref === 'P19.05') {
      for (let i = 0; i < 53; i++) {
        const x = Math.sin(i * 31.12) * 1.78,
          y = Math.cos(i * 26.73) * 0.44,
          r = 0.009 + 0.12 * Math.pow(Math.sin(i * 11), 8)
        pigment(root, new T.CircleGeometry(r, 13), 0x111115, 'Encre', x, y, 0)
      }
    }
    if (plain[0] === 'sky')
      for (let i = 0; i < 12; i++)
        pigment(
          root,
          new T.SphereGeometry(0.062, 16, 12).scale(1.7, 0.3, 1),
          0xf3f2e9,
          'Nuage',
          Math.sin(i * 2.7) * 0.21,
          0.24 * Math.cos(i * 3.1) + Math.sin(i) * 0.02,
          0,
        )
    return { value: frame(v(), v(0, 0, 1), 1, ratio) }
  }
}
