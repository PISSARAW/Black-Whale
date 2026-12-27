import { jar as buildJar } from '/sequences.ts'
import { reach } from '/returnCast.ts'
// A single scatter pattern follows the jar through all of the shop angles.
export function shopCoins(...[T, world, record, list]) {
  const k = record.ref
  if (!record.v34 || !/^P3[1-7]\./.test(k)) return
  const baked = [],
    legacy = [],
    jars = []
  world.traverse((o) => {
    if (o.name === 'Monnaie dispersée') baked.push(o)
    if (o.name === 'Pièce' || o.name === 'Dernière pièce') legacy.push(o)
    if (o.name === 'Bocal de pièces') jars.push(o)
  })
  if (k === 'P34.04' && !jars.length) {
    buildJar(world, 0, 1, 0)
    const added = world.getObjectByName('Bocal de pièces')
    added.userData.panel = true
    jars.push(added)
  }
  const spill = k === 'P35.03',
    jar = jars.find((o) => o.visible) || jars[0]
  const count =
    {
      'P35.03': 42,
      'P35.04': 42,
      'P35.05': 42,
      'P36.04': 42,
      'P37.01': 34,
      'P37.02': 24,
      'P37.03': 14,
      'P37.04': 7,
      'P37.06-A': 1,
    }[k] || 0
  const coins = []
  if (count) {
    const geom = new T.CylinderGeometry(0.036, 0.036, 0.009, 18)
    const mats = [0xf1cd79, 0xc79950].map(
      (color) => new T.MeshStandardMaterial({ color, roughness: 0.48, metalness: 0.18 }),
    )
    for (let i = 0; i < count; i++) {
      const m = new T.Mesh(geom, mats[i % 2])
      m.name = 'Économie ' + i
      world.add(m)
      coins.push(m)
    }
  }
  const pos = (o) => o.getWorldPosition(new T.Vector3())
  const origin = new T.Vector3(0.11, 1.69, -1.07)
  const hand = list.find((a) => a.stat.role === 'temoin')?.o.getObjectByName('hand-right')
  return (u) => {
    for (const o of [...baked, ...legacy]) o.visible = false
    const offer = k === 'P34.04',
      pass = k === 'P34.06',
      take = k === 'P34.07',
      tip = k === 'P35.02'
    const active = offer || pass || take || tip || spill
    for (const o of jars) o.visible = active && o === jar
    if (active && jar) {
      const actor = (r) => list.find((a) => a.stat.role === r)?.o
      const P = actor('pairo'),
        L = actor('meneur')
      const v = (...a) => new T.Vector3(...a)
      const t = u * u * (3 - 2 * u)
      const aim = (o, side, target) => reach(o, side, target, [side === 'right' ? 1 : -1, -1, 0.1])
      const pile = jar.getObjectByName('Monnaie dans le bocal')
      const lid = jar.getObjectByName('Couvercle du bocal')
      if (lid) lid.visible = offer || pass || take || (record.v41 && (tip || spill))
      if (pile && !spill) {
        pile.visible = true
        pile.scale.y = 1
        pile.position.y = 0
      }
      const center = offer ? P.localToWorld(v(0, 1.08 + 0.16 * t, 0.425)) : v(0.17, 0.99, -1.05)
      if (offer) center.y = 1.0 + 0.12 * t
      if (pass) center.y += 0.13 * t
      if (take) center.y += 0.13
      if (take) center.lerp(v(-0.14, 1.66, -1.05), t)
      if (tip || spill) center.set(-0.14, 1.66, -1.05)
      if (L && !offer) {
        const grip = center.clone().add(v(-0.13, 0, 0.056))
        if (pass)
          grip.lerp(pos(L.getObjectByName('shoulder-right')).add(v(0.1, -0.38, 0.05)), 1 - t)
        aim(L, 'right', grip)
        const contact = pos(L.getObjectByName('hand-right')).add(v(0.13, 0, -0.056))
        center.lerp(contact, pass ? Math.max(0, (t - 0.75) * 4) : 1)
      }
      const open = Math.max(0, Math.min(1, (u - 0.32) / 0.68))
      jar.rotation.set(
        0,
        0,
        spill ? -2.24 : tip ? -2.24 * (record.v41 ? open * open * (3 - 2 * open) : t) : 0,
      )
      jar.position.copy(
        jar.parent.worldToLocal(center.clone().sub(v(0, 0.14, 0).applyQuaternion(jar.quaternion))),
      )
      if (record.v41 && lid && L && (take || tip || spill)) {
        const removal = spill ? 1 : tip ? Math.min(1, u / 0.38) : 0
        const reachIn = take ? Math.max(0, (u - 0.67) / 0.33) : 1
        const anchor = jar.localToWorld(v(0, 0.28, 0))
        const handTarget = anchor
          .clone()
          .lerp(L.localToWorld(v(-0.35, 1.27, 0.39)), removal * removal * (3 - 2 * removal))
        handTarget.y += 0.19 * Math.sin(Math.PI * removal)
        aim(L, 'left', L.localToWorld(v(-0.3, 0.86, 0.27)).lerp(handTarget, reachIn))
        lid.quaternion.copy(jar.getWorldQuaternion(new T.Quaternion()).invert())
        lid.position
          .copy(jar.worldToLocal(anchor.lerp(pos(L.getObjectByName('hand-left')), removal)))
          .sub(v(0, 0.28, 0).applyQuaternion(lid.quaternion))
      }
      if (P) {
        for (const side of ['left', 'right']) {
          const sign = side === 'left' ? -1 : 1
          const hand = center
            .clone()
            .add(
              offer
                ? v(sign * 0.142, -0.02, 0).applyQuaternion(P.quaternion)
                : v(0.046, -0.032, sign * 0.134),
            )
          const r = take ? Math.min(1, Math.max(0, (u - 0.048) / 0.36)) : offer || pass ? 0 : 1
          const release = r * r * (3 - 2 * r)
          const rest = P.localToWorld(v(sign * 0.263, 0.64, 0.12))
          if (record.v4 && spill) {
            const reach = Math.sin(Math.PI * Math.min(1, u / 0.47)) ** 2
            rest.lerp(
              center.clone().add(v(0.29, -0.39, sign * 0.15)),
              reach * (sign > 0 ? 0.81 : 0.47),
            )
          }
          aim(P, side, hand.lerp(rest, release))
        }
      }
    }
    if (spill && jar) origin.copy(jar.localToWorld(new T.Vector3(0, 0.29, 0)))
    const f = u * (record.n - 1)
    for (const [i, m] of coins.entries()) {
      const a = i * 2.399963,
        rad = 0.23 + (0.91 * ((i * 23 + 19) % 43)) / 43
      const end = new T.Vector3(0.11 + rad * Math.cos(a), 0.019, -0.37 + 1.04 * rad * Math.sin(a))
      const age = spill ? (f - 1 - ((i * 17) % 42) * 0.93) / 24 : 4
      m.visible = age >= 0
      if (!m.visible) continue
      const fall = Math.sqrt((2 * (origin.y - end.y)) / 9.81),
        b = Math.max(0, age - fall)
      m.position
        .copy(origin)
        .lerp(end, 0.66 * Math.min(1, age / fall) + 0.34 * (1 - Math.exp(-7 * b)))
      m.position.y =
        age < fall
          ? origin.y - 4.905 * age * age
          : 0.019 + 0.115 * Math.abs(Math.sin(21 * b)) * Math.exp(-6 * b)
      m.rotation.set((a + age * 12) * Math.exp(-15 * b), a, 0.53 * Math.exp(-10 * b))
      if (record.v4 && spill && i === 0 && b > 0) {
        const decay = Math.max(0, 1 - b / 3.66),
          tilt = 1.38 * Math.sqrt(decay)
        m.rotation.set(0, 6 * b + 3 * b * b, tilt, 'YXZ')
        m.position.y =
          0.018 + 0.035 * Math.sin(tilt) + 0.061 * Math.abs(Math.sin(21 * b)) * Math.exp(-6 * b)
      }
      if (k === 'P37.06-A' && hand) {
        m.position.copy(pos(hand))
        m.position.y += 0.047
        m.position.z += 0.038
        m.rotation.x = 1.3
      }
    }
    if (window.measure) {
      if (k < 'P35.03' && [...baked, ...legacy, ...coins].some((m) => m.visible))
        throw Error('Monnaie anticipée ' + k)
      if (spill && f < 13 && coins.some((m) => m.visible && m.position.y < 0.05))
        throw Error('Chute prématurée')
    }
  }
}
