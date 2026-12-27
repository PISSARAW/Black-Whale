export function directCast({
  players,
  base,
  T,
  world,
  id,
  secs,
  float,
  beat,
  cos,
  sin,
  ease,
  v,
  reach,
  pos,
  lens,
  cam,
  current,
}) {
  const byRole = (role) => players.find((o) => o.userData.role === role)
  const K = byRole('kurapika'),
    P = byRole('pairo'),
    D = byRole('lukso-elder')
  const face = (o) => o?.getObjectByName('manga-face')?.parent
  const hands = (o, side) => o?.getObjectByName('hand-' + side)
  const Khead = face(K),
    Ph = face(P),
    Dh = face(D)
  const pen =
    base === 'P01.03' && D
      ? new T.Mesh(
          new T.CylinderGeometry(0.008, 0.015, 0.27, 12),
          new T.MeshStandardMaterial({ color: 0x572a19 }),
        )
      : null
  if (pen) {
    world.add(pen)
    pen.rotation.z = 0.38
    pen.rotation.x = -0.5
  }
  const bottle = world.getObjectByName('Collyre')
  const other = id === 'P55.08' && bottle ? bottle.clone() : null
  if (other) {
    world.add(other)
    other.visible = true
    other.traverse((m) => {
      if (m.isMesh) {
        m.material = m.material.clone()
        m.material.color.setHex(m.material.color.r < 0.52 ? 0x844221 : 0xffe6b6)
      }
    })
    other.scale.copy(bottle.scale)
    other.rotation.copy(bottle.rotation)
  }
  const actors = players
    .map((o) => ({
      o,
      h: face(o),
      g: o.userData.acting?.gesture || '',
      e: o.userData.acting?.emotion || '',
    }))
    .filter(({ h }) => h)
  const still = /^P(2[34]|27|4[2-8]|51|55|59|60|63)\./.test(base)
  const focus = actors.filter((a) => a.o.userData.acting)
  const isChild = (o) => o === K || o === P
  return {
    value: {
      act(u) {
        const t = u * secs
        float(t)
        for (const [j, { o, h, g, e }] of actors.entries()) {
          if (
            !h ||
            /sleep|shut|pain/.test(e) ||
            /phone|ears|drink|eyes|drops|grip|clasp|restrain|basket|reins|write|map|glasses|chin/.test(
              g,
            ) ||
            still
          )
            continue
          const f = beat(t, 1.08 + ((0.49 * j) % 2.3), 0.47),
            a = beat(t, secs * 0.73 + 0.17 * j, 0.76)
          const sign = j % 2 ? 1 : -1
          const reacting = focus.length > 1 && !!o.userData.acting
          const resp = reacting ? 0.116 : 0.052
          h.rotation.y += sign * resp * (f - a * 0.75)
          h.rotation.x += resp * (f * 0.58 - a * 0.39)
          if (!o.userData.acting && !isChild(o) && o !== D) {
            const elbow = o.getObjectByName('elbow-left')
            if (elbow && j % 3 === 1)
              elbow.rotation.x -= 0.4 * beat(t, secs * (0.26 + 0.48 * Math.abs(cos(j))), 0.94)
          }
        }
        if ((id === 'P11.05' || id === 'P30.02') && K) {
          const ask = beat(u, 0.41, 0.19)
          for (const side of ['left', 'right']) {
            const sign = side === 'right' ? 1 : -1
            const lift = ask * (side === 'right' ? 1 : 0.27)
            K.getObjectByName('shoulder-' + side).rotation.set(
              -0.1 - 1.09 * lift,
              0,
              sign * (0.09 + 0.18 * lift),
            )
            K.getObjectByName('elbow-' + side).rotation.set(-0.17 - 0.31 * lift, 0, 0)
          }
          Khead.rotation.y += id === 'P30.02' ? 0.53 * sin(u * 5.4) : 0.06 * ask
          Khead.rotation.x -= 0.15 * ask
        }
        if (pen) {
          const writing = 1 - ease(t, 5.3, 6.1),
            look = ease(t, 6.3, 7.36)
          Dh.rotation.x += 0.38 * (1 - look)
          Dh.rotation.y -= 0.14 * (1 - look)
          const target = v(
            0.18 + 0.21 * ease(t, 0, 5),
            0.99 + 0.055 * look + 0.008 * sin(21 * t) * writing,
            -1.34 + 0.017 * sin(9 * t) * writing,
          )
          reach(D, 'right', target, [1, -1, 0])
          Khead.rotation.x += 0.14 * beat(t, 3.8, 0.93)
          K.getObjectByName('torso').rotation.x += 0.11 * ease(t, 4.7, 6.1)
        }
        if (base === 'P24.01' && P && bottle) {
          Ph.rotation.x += 0.23
          Ph.rotation.y -= 0.28 * ease(u, 0.07, 0.63)
          reach(
            P,
            'right',
            pos(bottle).add(v(-0.14 + 0.09 * ease(u, 0.1, 0.79), 0.025, 0.06)),
            [-1, -1, 0],
          )
        }
        if (other && P) {
          const pull = ease(u, 0.12, 0.49),
            swap = ease(u, 0.45, 0.84)
          const ground = (x, z) => {
            const a = P.localToWorld(v(x, 0, z))
            a.y = 0.155
            return a
          }
          bottle.visible = true
          bottle.position.copy(ground(0.54 - 0.15 * pull, 0.51 - 0.46 * pull))
          bottle.position.y += 0.21 * pull
          other.position.copy(ground(-0.45 + 0.84 * swap, 0.03 + 0.48 * swap))
          other.position.y += 0.24 * (1 - swap)
          bottle.rotation.set(0, 0, -1.57 + pull)
          other.rotation.set(0, 0, -0.55 - swap)
          reach(P, 'right', pos(bottle).add(v(0, 0.05, 0)), [1, -1, 0])
          reach(P, 'left', pos(other).add(v(0, 0.05, 0)), [-1, -1, 0])
        }
        if (id === 'P42.06' && K) {
          const stop = ease(u, 0.38, 0.69)
          Khead.rotation.y -= 0.37 * stop
          Khead.rotation.x += 0.14 * stop
          K.getObjectByName('elbow-right').rotation.x -= 0.27 * stop
        }
        if (id === 'P53.03' && Khead) {
          Khead.rotation.x += 0.27 * ease(u, 0.47, 0.9)
          Khead.rotation.y -= 0.09 * ease(u, 0.26, 0.56)
        }
        if (id === 'P60.02' && Khead) {
          Khead.rotation.x += 0.17 * beat(u, 0.69, 0.14)
          Khead.rotation.z -= 0.075 * ease(u, 0.25, 0.71)
        }
      },
      lens(u) {
        if (pen) pen.position.copy(pos(hands(D, 'right'))).add(v(0.012, 0.036, 0.01))
        if (other) {
          if (K) K.visible = false
          for (const [obj, side] of [
            [bottle, 'right'],
            [other, 'left'],
          ]) {
            obj.visible = true
            obj.position.copy(pos(hands(P, side))).add(v(0, -0.055, 0))
            obj.rotation.set(0.16, 0.2, side === 'left' ? 0.24 : -0.32)
          }
          const a = P.localToWorld(v(0.03, 0, 0.26)),
            e = P.localToWorld(v(0.04, 0, 1.58))
          a.y = 0.52
          e.y = 1.24
          lens(e, a, 39)
        }
        if (id === 'P15.02') cam.near = cam.position.distanceTo(current.at) * 0.52
        if (id === 'P11.05') {
          lens(v(0.32, 1.11, -0.27), v(0.13, 1.27, 1.77), 35)
          cam.near = 1.23
        }
        if (id === 'P30.02') cam.fov *= 0.9
        if (id === 'P41.05' && Khead && Ph) {
          const a = pos(Khead).lerp(pos(Ph), 0.5)
          a.y += 0.13
          lens(a.clone().add(v(1.47, 1.36, 3.35)), a, 39)
        }
        if (id === 'P39.02') {
          cam.fov *= 0.56
          current.at.y += 0.4
        }
        if (id === 'P37.05') {
          cam.fov *= 0.8
          current.at.y += 0.098
        }

        if (id === 'P23.08') lens(v(0.13, 0.5, 0.81), v(-0.51, 0.22, 0.32), 33)
        if (id === 'P11.02') {
          const a = ease(u, 0.18, 0.94)
          cam.position.lerp(v(0.29, 1.36, -1.06), a)
          current.at.lerp(v(0, 0.122, -0.58), a)
          cam.fov = cam.fov * (1 - a) + 32 * a
        }
        if (id === 'empty') {
          cam.fov *= 1.02
          cam.position.y += 0.21
        }
        if (id === 'P37.02') {
          cam.position.y -= 0.21
          cam.fov *= 0.9
        }
        if (id === 'P15.01') cam.near = cam.position.distanceTo(current.at) * 0.68
        if (id === 'P62.03') cam.fov = current.fov
      },
    },
  }
}
