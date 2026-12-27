export function directEnding({ id, who, ease, head, v, lens, bind, beat, sin, cos, stride }) {
  if (id === 'P61.03') {
    const p = who('pairo')
    return {
      value: {
        act(u) {
          const lower = ease(u, 0.49, 0.98)
          p.getObjectByName('shoulder-left').rotation.z = -2.72 + 2.55 * lower
        },
        lens(u) {
          const c = head(p)
            .getWorldPosition(v())
            .add(v(0, -0.08, 0))
          lens(c.clone().add(v(0.36, 0.03, 1.35 + 0.44 * u)), c, 32)
        },
      },
    }
  }
  if (id === 'P28.03' || id === 'P55.11') {
    const k = who('kurapika'),
      p = who('pairo')
    return {
      value: {
        lens(u) {
          const c = head(p).getWorldPosition(v()).lerp(head(k).getWorldPosition(v()), 0.48)
          for (const o of [k, p]) {
            const h = head(o)
            for (const m of h.children) if (m.name === 'Articulation Tour') m.visible = false
            const lip = h.getObjectByName('face-mouth')
            if (lip) lip.visible = true
          }
          if (id === 'P55.11') {
            head(p).rotation.x = 0.02
            for (const side of ['left', 'right'])
              head(p).getObjectByName('face-eye-' + side).scale.y = 1
          }
          if (id === 'P28.03') lens(c.clone().add(v(-1.34 - 0.3 * u, 0.23, 0.76)), c, 33)
          else lens(c.clone().add(v(-2.31 - u, 1.27 + u, -3.1 - 3 * u)), c.add(v(0, -0.54, 0)), 42)
        },
      },
    }
  }
  if (id === 'P08.01')
    return {
      value: {
        lens(u) {
          const t = ease(u, 0, 1)
          lens(
            v(-2.65 - 2.42 * t, 3.86 - 2.49 * t, -0.52 + 0.4 * t),
            v(-4.37, 0.53 + 0.26 * t, -3.52),
            40 - 6 * t,
          )
        },
      },
    }
  if (id !== 'sortie') return { value: undefined }
  who('kurapika').visible = who('pairo').visible = false
  const s = who('sheila'),
    pivot = s.parent
  const solve = bind([s]),
    home = head(s).position.clone()
  const restY = pivot.position.y
  return {
    value: {
      custom: true,
      act(u) {
        const walk = ease(u, 0, 0.79),
          fall = ease(u, 0.665, 0.878),
          bend = beat(u, 0.714, 0.071)
        const a = 1.52 * fall
        pivot.position.set(
          -4.9 + 0.43 * walk + 0.05 * sin(17 * u) * (1 - fall),
          restY + 0.57 * cos(a) - 0.17 * bend,
          -5.01 + 2.16 * walk,
        )
        pivot.rotation.set(-a, 0.14 + 0.8 * ease(u, 0.43, 0.84), 0)
        head(s).position.copy(home)
        head(s).rotation.set(
          (0.23 + 0.19 * bend) * (1 - fall),
          0.04,
          0.12 * sin(14 * u) * (1 - fall),
        )
        s.getObjectByName('torso').rotation.set(
          0.19 * (1 - fall),
          0,
          0.09 * sin(16 * u) * (1 - fall),
        )
        stride(s, walk * 2.35, 1, (1 - ease(u, 0.61, 0.7)) * ease(u, 0, 0.1) * 0.62)
        for (const side of ['left', 'right']) {
          const right = side === 'right'
          s.getObjectByName('hip-' + side).rotation.x -= 0.76 * bend + (right ? 0.58 : 0) * fall
          s.getObjectByName('knee-' + side).rotation.x += 1.46 * bend + (right ? 1.0 : 0) * fall
          s.getObjectByName('shoulder-' + side).rotation.z =
            (right ? 1 : -1) * (0.125 + 0.55 * bend + (right ? 0.05 : 0.815) * fall)
        }
        solve()
      },
      lens(u) {
        const t = ease(u, 0.32, 0.94)
        lens(
          v(-3.33 - 2.23 * t, 1.49 + 1.34 * t, -0.74 + 0.68 * t),
          v(-4.82 + 0.36 * t, 1.0 - 0.54 * t, -4.53 + 1.48 * t),
          37 + 6 * t,
        )
      },
    },
  }
}
