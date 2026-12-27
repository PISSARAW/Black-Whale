export function inspectCast({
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
}) {
  const visitors = is('P21.05 P22.01 P22.03-A P22.05')
  return {
    value: {
      save,
      reset() {
        while (undo.length) undo.pop()()
      },
      finish(u) {
        finish(u)
        arms42?.(u)
        if (record.blockade) {
          const t = (record.clock + u * (record.n - 1)) / 24
          for (const [a, side, start] of [
            [role('bretelles'), -1, 0.25],
            [L, 0, 1.3],
            [role('fourrure'), 1, 2.1],
          ]) {
            const q = smooth(t, start, start + 3.1),
              speed = Math.sin(Math.PI * q)
            const stride = 0.42 * speed * Math.sin(q * 15.7)
            shift(a, v(side * (q - 1) * 0.86, 0, 1.64 * (q - 1)))
            for (const [leg, d] of [
              ['left', 1],
              ['right', -1],
            ]) {
              limb(a, 'hip-' + leg, d * stride, -d * 0.14)
              limb(a, 'knee-' + leg, 0.07 + 0.54 * speed * Math.max(0, d * Math.cos(q * 15.7)))
            }
            ground(a, 0.012)
            save(a.h)
            a.h.rotation.y += side * 0.29 * Math.sin(Math.PI * q)
          }
          if (id === 'P39.01')
            aim(v(1.46 - 1.41 * u, 1.52 - 0.31 * u, 8.94 - 2.04 * u), v(0, 1.03, -0.42), 38)
        }
      },
      acting: record.v4 ? perform(T, list, record, save, sole, pos) : null,
      separate(u, measure) {
        travellingShots({
          record,
          smooth,
          u,
          id,
          K,
          pos,
          v,
          aim,
          role,
          limb,
          P,
          save,
          D,
          visitors,
          L,
          sole,
          ground,
          pin,
          turn,
          touch,
          is,
          shift,
          world,
          list,
          travel,
          cam,
          current,
        })

        if (!K?.o.visible || !P?.o.visible) return
        const mounted = pos(K.b).y > 2 && pos(P.b).y > 2
        const pairs = [
          [K.h, P.h, 0.485],
          [K.b, P.b, 0.49],
          [K.h, P.b, 0.422],
          [K.b, P.h, 0.422],
        ]
        if (mounted) {
          const axis = pos(P.b).sub(pos(K.b))
          axis.y = 0
          if (is('P26.07-A P27.01 P27.03 P27.07 P26.07 P28.03 P28.04 P54.01 P54.04 P55.11')) {
            const delta = axis
              .clone()
              .normalize()
              .multiplyScalar(-1.88 * (u - 0.5))
            const mount = world.children.find((o) => o.userData.role === 'selle' && o.visible)
            if (mount) {
              shift(P, delta)
              shift(K, delta)
              save(mount)
              mount.position.add(delta)
              cam.position.addScaledVector(delta, 0.88)
              cam.lookAt(current.at.clone().addScaledVector(delta, 0.93))
            }
          }
          const adjust = axis
            .clone()
            .normalize()
            .multiplyScalar((0.617 - axis.length()) * 0.5)
          shift(P, adjust)
          shift(K, adjust.clone().negate())
        }
        // Resolve horizontal penetration without lifting either child's feet.
        const dir = pos(P.b).sub(pos(K.b))
        dir.y = 0
        dir.normalize()
        for (const [a, b, min] of pairs) {
          const d = pos(b).sub(pos(a)),
            along = d.dot(dir)
          const sq = min * min - d.lengthSq() + along * along
          if (sq <= 0 || d.length() >= min) continue
          const adjust = dir.clone().multiplyScalar((Math.sqrt(sq) - along + 0.001) * 0.5)
          shift(P, adjust)
          shift(K, adjust.clone().negate())
        }
        if (id === 'P42.05') {
          const release = smooth(u, 0.46, 0.88)
          limb(K, 'shoulder-left', -0.2, -0.12)
          limb(K, 'elbow-left', -0.28)
          touch(
            K,
            'left',
            pos(P.o.getObjectByName('shoulder-right')).lerp(
              pos(K.o.getObjectByName('hand-left')),
              release,
            ),
          )
        }
        for (const [a, b, min] of pairs) {
          const d = pos(b).sub(pos(a)),
            dist = d.length()
          if (dist >= min) continue
          if (measure) {
            const q = K.stat
            if (!q.overlap || dist < q.overlap[0])
              q.overlap = [
                +dist.toFixed(3),
                min,
                Math.round(u * (record.n - 1)),
                a === K.h,
                b === P.h,
              ]
          }
        }
      },
      run(u) {
        const t = smooth(u)
        if (record.v5)
          return fightV5({
            T,
            world,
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
          })
        if (record.trip != null)
          return intercept({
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
          })
        if (record.fight != null)
          return streetFight({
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
          })
        for (const a of list) {
          if (!a.o.visible || !a.feet.length) continue
          const c = pos(a.b),
            r = a.stat.role
          if (window.v32 && id === 'sortie' && r === 'sheila') {
            // The prone pose rotates around its support, not the actor's local up.
            const lift = 0.008 - sole(a.feet)
            a.o.parent.position.y += Math.max(lift, lift * (1 - smooth(u, 0.7, 0.87)))
            continue
          }
          if (window.v32 && is('P16.08 P02.06') && a === K) ground(a, 0.012)
          if (c.y > 2.1 || c.y < -0.01 || a.o.parent.name === 'Appui au sol') continue
          if (is('P42.03 P42.02') && a === K) {
            const down = id === 'P42.02' ? smooth(u, 0.28, 0.96) : 1
            for (const side of ['left', 'right']) {
              limb(K, 'hip-' + side, -1.45 * down)
              limb(K, 'knee-' + side, 1.93 * down)
              limb(K, 'foot-' + side, -0.48 * down)
            }
            ground(K, 0.013)
          }
          if (id === 'P06.02' && a === P) ground(a, 0.012)
          if (
            camp ||
            (is('P09.01 P09.04 P09.02-A') && r === 'sheila') ||
            (is('P06.05 P06.07 P24.01 P24.05 P55.08 P55.08-A P37.02') && c.y < 0.7) ||
            (r === 'meneur' && c.y < 0.8 && id !== 'P51.02')
          ) {
            seat(a)
            const floor = office ? 0.085 : camp ? 0.038 : 0.007
            if (sole(a.feet) < floor) ground(a, floor)
          }
          if (office && c.y > 0.72 && !is('P23.05 P23.06 P24.08 P24.09 P20.01 P23.07')) {
            ground(
              a,
              0.085 +
                (id === 'P23.01' && a === K
                  ? 0.115 * Math.sin(Math.PI * smooth(u, 0.27, 0.68))
                  : 0),
            )
          }
          if (family) ground(a, 0.047)
          if (hall && a !== K && a.stat.role !== 'candidat') ground(a, 0.047)
          if (
            (shop || street) &&
            c.y > 0.8 &&
            !is('P41.07 P42.01 P42.02 P44.01 P44.02 P45.01 P46.01 P51.02 P35.03 P34.07 P35.02')
          )
            ground(a, 0.009)
          if (
            is(
              'P58.02 P58.02-A P58.03 P59.01 P59.03-A P05.04 P05.06 P06.02 P09.03 P30.02 P30.04-A P38.02 P38.03-A',
            )
          )
            ground(a, 0.011)
          if (
            travel &&
            (a === K ||
              a === P ||
              (id === 'P37.01' && ['bretelles', 'fourrure', 'meneur'].includes(r)))
          ) {
            if (id === 'P37.01' && (a === K || a === P)) continue
            const speed = {
              race: 6.66,
              woods: 5.56,
              approach: 4.25,
              'P11.04': 4.74,
              'P06.06': 1.7,
              'P05.01': 1.7,
              'P31.01': 1.7,
              'P31.06': 1.7,
              'P37.01': 0.52,
            }[id]
            if (speed) {
              const d =
                (id === 'approach' ? speed * smooth(u, a === P ? 0.16 : 0, 1) : speed * u) +
                (a === P ? 0.32 : 0)
              for (const s of ['left', 'right']) {
                const phase =
                  (d * 2 * Math.PI) / (id === 'race' || id === 'woods' ? 1.04 : 0.81) +
                  (s === 'left' ? Math.PI : 0)
                const swing = 0.34 * Math.cos(phase),
                  lift = 0.64 * Math.max(0, Math.sin(phase))
                limb(a, 'hip-' + s, -swing - lift * 0.45)
                limb(a, 'knee-' + s, lift + 0.04)
                limb(a, 'foot-' + s, swing - 0.55 * lift - 0.04)
                if (!is('P31.01 P31.06'))
                  limb(a, 'shoulder-' + s, swing - 0.12, s === 'left' ? -0.1 : 0.1)
              }
            }
            ground(a, 0.01)
          }
        }

        if (is('P05.01 P05.04 P05.06 P06.02') && K && P) {
          const intro = id === 'P05.01',
            sit = id === 'P06.02' ? smooth(u, 0.5, 0.98) : 0
          const d = intro ? 1.47 * (1 - u) : 0
          pin(K, -3.39 - 0.35 * d, -0.04 + d)
          pin(P, -2.74 - 0.55 * d, -0.43 + d)
          turn(K, intro ? 2.91 - 1.06 * t : 1.86)
          turn(P, intro ? 2.86 + 1.79 * t : -1.52)
          if (sit) {
            for (const side of ['left', 'right']) {
              limb(P, 'hip-' + side, -1.59 * sit, side === 'left' ? -0.25 * sit : 0.25 * sit)
              limb(P, 'knee-' + side, 1.24 * Math.sin(sit * Math.PI) + 0.21 * sit)
              limb(P, 'foot-' + side, 0.5 * sit)
            }
            shift(P, v(0, -0.389 * sit, 0))
            if (sole(P.feet) < 0.008) ground(P, 0.008)
          }
          const focus = v(-3.07, 1.12 - 0.21 * sit, -0.22 + d)
          aim(
            intro
              ? v(-2.51, 2.02, 4.87 - 1.67 * t)
              : v(-3.12 + (id === 'P05.06' ? -0.6 : 0.34), 1.37, 1.57 - 0.19 * t),
            focus,
            intro ? 41 : 35,
          )
        }
        if (id === 'P09.04' && K && P) {
          ground(K, 0.012)
          ground(P, 0.012)
        }
        if (id === 'P06.03' && P) {
          const a = pos(P.h)
          aim(a.clone().add(v(0.64, 0.25, 1.32 - 0.19 * t)), a.add(v(0, -0.08, 0)), 32)
        }
        if (shots && K && D) {
          pin(D, 0, -1.97)
          pin(K, 0.35, 0.47)
          turn(K, -3)
          turn(D, 0.14)
          const side = id === 'P13.01' || id === 'P19.04' ? 1 : -1
          aim(v(side * (3.25 - 0.35 * t), 1.46, -0.38), v(0.12, 1.31, -0.74), 35, 0.45)
        }
        if (visitors) {
          const people = list.filter((a) => a !== D)
          people.forEach((a, i) => {
            pin(a, 2.13 + (i % 2) * 0.12, -1.57 + i * 0.81)
            turn(a, -1.27)
          })
          if (D) {
            pin(D, 0, -1.98)
            turn(D, 0.78)
          }
          aim(v(-0.71, 1.67, 1.45 - 0.36 * t), v(1.83, 1.42, -0.75), 32, 1.08)
        }
        if (family && is('P15.04 P16.07-A P16.06')) {
          pin(role('pere'), -1.09, -1.45)
          pin(role('mere'), -0.28, -1.55)
          pin(K, 0.71, -1.34)
          turn(role('pere'), 0.7)
          turn(role('mere'), 0.47)
          turn(K, -0.82)
          aim(v(0.2, 1.57, 1.54 - 0.25 * t), v(K ? -0.18 : -0.67, 1.48, -1.45), K ? 32 : 25, 1.08)
        }
        if (hall && K && is('P18.02 P18.03 P18.06')) {
          pin(K, 1.13, 1.67)
          turn(K, Math.PI)
          shift(K, v(0, 0.76 - pos(K.b).y, 0))
          pin(E, 0.14, 0.12)
          turn(E, 0.52)
          pin(D, -0.71, 0.12)
          turn(D, 0.73)
          save(K.h)
          K.h.rotation.y = 0.55
          K.h.rotation.x = -0.19
          aim(v(2.64 - 0.24 * t, 1.94, 3.32), v(0.26, 1.23, 0.86), 36, 1.22)
        }
        if (id === 'P11.02' && u > 0.55) {
          const p = smooth(u, 0.55, 0.88)
          aim(
            cam.position.clone().lerp(v(0.12, 1.16, -1.14), p),
            current.at.clone().lerp(v(0, 0.126, -0.58), p),
            cam.fov * (1 - p) + 32 * p,
          )
        }
        continuityShots({
          is,
          world,
          id,
          record,
          list,
          K,
          P,
          pos,
          turn,
          save,
          u,
          pin,
          role,
          smooth,
          limb,
          aim,
          v,
          T,
          t,
          L,
          sole,
          ground,
          touch,
          clasp,
          shift,
          current,
          cam,
          D,
          undo,
        })
      },
    },
  }
}
