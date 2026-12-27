export function directShots({
  id,
  players,
  actor,
  world,
  bindSpine,
  secs,
  sin,
  cos,
  beat,
  stride,
  float,
  lens,
  v,
  bank,
  T,
  PI,
  speak,
  record,
  ease,
  bend,
  clamp,
}) {
  if (window.repair && ['race', 'woods', 'P11.04'].includes(id)) {
    const village = id === 'race',
      woods = id === 'woods'
    for (const o of players) if (['kurapika', 'pairo'].includes(o.userData.role)) o.visible = false
    const ks = [actor(world, 0, 0, 0)]
    if (!window.v32 || id !== 'P11.04') ks.push(actor(world, 1, 0, 0))
    const solve = bindSpine({
      traverseVisible(f) {
        ks.forEach(f)
      },
    })
    return {
      value: {
        custom: true,
        act(u) {
          const _t = u * secs,
            d = village ? u * 6.66 : woods ? u * 5.56 : u * 4.74
          ks.forEach((o, j) => {
            const z = (village ? 1.06 : -2.16) + d - j * 0.86
            o.position.set((j ? -0.06 : 0.81) + 0.145 * sin(z * 0.63), 0, z)
            o.rotation.set(0, 0.09 * cos(z * 0.63), 0)
            const h = o.getObjectByName('manga-face').parent
            h.rotation.set(
              -0.03 + 0.04 * cos(d * 6),
              j ? 0.27 * beat(u, 0.6, 0.18) : -0.58 * beat(u, 0.54, 0.16),
              0,
            )
            o.getObjectByName('torso').rotation.set(0.105, 0, 0)
            stride(o, d + j * 0.35, 1.03, 0.86)
          })
          solve()
        },
        lens(u) {
          float(u * secs)
          if (village) lens(v(1.02, 1.46, 4.92 + u * 6.48), v(0.29, 0.87, 0.62 + u * 6.66), 36)
          else if (woods) lens(v(2.69, 5.65, 1.05 + u * 5.38), v(0.35, 0.8, -2.61 + u * 5.56), 36)
          else lens(v(-1.32, 1.48, 2.25 + u * 3.23), v(0.37, 0.84, -2.51 + u * 4.74), 39)
        },
      },
    }
  }
  if (id === 'race') {
    const k = actor(world, 0, 0, 0),
      p = actor(world, 1, 0, 0),
      floor = k.position.y
    const solve = bindSpine({
      traverseVisible(f) {
        f(k)
        f(p)
      },
    })
    return {
      value: {
        act(u) {
          const t = u * secs
          for (const [j, o] of [k, p].entries()) {
            o.position.set(
              j ? -0.46 : 0.43,
              floor + 0.038 * Math.abs(sin(t * 7.3)),
              -2.5 + t * 1.04 - j * 1.16,
            )
            const h = o.getObjectByName('manga-face').parent
            h.rotation.y = j ? 0.21 : -0.16 - 0.91 * beat(u, 0.69, 0.14)
            o.getObjectByName('torso').rotation.set(0.105, 0, 0)
            stride(o, t, 1.14, 0.91)
          }
          solve()
        },
        lens(u) {
          float(u * secs)
          lens(v(1.13, 1.02, 1.65 + u * 6.8), v(0.03, 0.94, -2.65 + u * 8.15), 41)
        },
      },
    }
  }
  if (bank.includes(id) || id === 'returnBank') {
    for (const o of players)
      o.visible =
        window.v32 && ['crack', 'turn', 'approach'].includes(id) && o.userData.role === 'sheila'
    const k = actor(world, 0, -2.51, 0.23, 1.49),
      p = actor(world, 1, -2.89, -0.82, 1.15)
    const solve = bindSpine(world),
      step = bank.indexOf(id)
    const stageTimes = [0, 9, 17, 23, 30, 36, 45, 52, 58, 66, 75, 83, 90, 96, 101]
    const leaves = []
    for (let j = 0; j < 2; j++) {
      const g = new T.Group()
      world.add(g)
      const shape = new T.Shape()
      shape.moveTo(-0.23, 0)
      shape.quadraticCurveTo(-0.02, 0.198, 0.25, 0)
      shape.quadraticCurveTo(-0.02, -0.198, -0.23, 0)
      const sheet = new T.Mesh(
        new T.ShapeGeometry(shape),
        new T.MeshStandardMaterial({ color: j ? 0xffbe24 : 0xb33819, side: T.DoubleSide }),
      )
      sheet.rotation.x = -PI / 2
      g.add(sheet)
      const vein = new T.Mesh(
        new T.CylinderGeometry(0.004, 0.006, 0.51, 6),
        new T.MeshBasicMaterial({ color: 0xffdb91 }),
      )
      vein.rotation.z = PI / 2
      vein.position.y = 0.003
      g.add(vein)
      const ring = new T.Mesh(
        new T.RingGeometry(0.97, 1, 60),
        new T.MeshBasicMaterial({
          color: 0xbde9dd,
          transparent: true,
          side: T.DoubleSide,
          depthWrite: false,
        }),
      )
      ring.rotation.x = -PI / 2
      world.add(ring)
      leaves.push({ g, ring })
    }
    const talker = {
      bet: 0,
      pick: 1,
      tease: 0,
      listen: 1,
      win: 1,
      question: 0,
      answer: 1,
      turn: 1,
    }[id]
    const rigs = [k, p].map((o, j) => {
      const h = o.getObjectByName('manga-face').parent
      const lips = speak(
        h,
        h.getObjectByName('face-mouth'),
        j ? 'P06.03' : 'P05.06',
        j ? 'P' : 'K',
        3.3,
        step < 12,
        false,
        false,
      )
      const eyes = ['left', 'right'].map((s) => h.getObjectByName('face-eye-' + s))
      return { o, h, lips, eyes, scales: eyes.map((e) => e.scale.y), home: o.position.clone() }
    })
    const shots = {
      bank: [[-0.2, 4.9, 4.6], [-1.53, 0.39, -0.64], 46],
      bet: [[0.11, 1.42, 1.26], [-2.64, 1, -0.28], 36],
      pick: [[-0.71, 1.26, -0.77], [-2.9, 1.17, -0.82], 27],
      tease: [[-0.91, 1.29, -0.47], [-2.53, 1.15, 0.22], 31],
      listen: [[-0.92, 1.27, -1.1], [-2.87, 1.15, -0.82], 29],
      win: [[-0.37, 1.15, -0.04], [-2.72, 1.12, -0.3], 40],
      rest: [[-4.52, 1.84, 1.24], [-1.67, 0.67, -0.36], 49],
      question: [[-0.95, 1.09, -0.91], [-2.55, 1.15, 0.2], 30],
      answer: [[-0.95, 1.33, -0.46], [-2.89, 1.18, -0.82], 29],
      crack: [[0.13, 1.02, 1.47], [-2.65, 1.03, -0.33], 37],
      turn: [[-1.11, 1.36, -0.37], [-2.9, 1.17, -0.82], 30],
      approach: [[-0.53, 2.48, 1.77], [-3.4, 0.74, -2], 45],
      returnBank: [[-3.8, 2.2, 2.2], [-1.6, 0.67, -0.4], 47],
    }
    return {
      value: {
        custom: true,
        act(u) {
          const t =
            window.v32 && id === 'crack'
              ? 90.56 + u * 5.44
              : id === 'returnBank'
                ? 37 + u * 19
                : (stageTimes[step] || 0) +
                  u *
                    (record.v4 && step >= 0 && step < 11
                      ? stageTimes[step + 1] - stageTimes[step]
                      : secs)
          if (id === 'returnBank') {
            k.visible = p.visible = false
          }
          float(t)
          for (const [j, { g, ring }] of leaves.entries()) {
            if (record.lastLeaf && !j) {
              g.visible = ring.visible = false
              continue
            }
            const z = record.lastLeaf
              ? -0.87 + 2.32 * u
              : -2.3 + 3.99 * ease(t, 13, j ? 57 : 68) - (j ? 0 : 0.75 * beat(t, 52, 7))
            const x = bend(z) + (j ? 0.38 : -0.39) + 0.1 * sin(t * 0.4 + j)
            g.position.set(x, -0.022 + 0.004 * cos(t * 4), z)
            g.rotation.set(0.033 * sin(5 * t), t * (j ? 0.18 : -0.26), 0.03 * cos(t * 4))
            const phase = (t * 0.63 + j * 0.5) % 1
            ring.position.copy(g.position)
            ring.position.y -= 0.003
            ring.scale.setScalar(0.14 + 0.34 * phase)
            ring.material.opacity = (1 - phase) * 0.49
          }
          for (const [j, { o, h, lips, eyes, scales, home }] of rigs.entries()) {
            const turn = ease(t, 91 + j * 0.3, 93.1 + j * 0.35),
              walk = ease(t, 101 + j * 0.95, 106.9 + j * 0.8)
            const exchange = beat(t, 28, 5) + beat(t, 60, 4) + beat(t, 81, 6)
            const point = beat(t, j ? 55 : 13, 2.2) + beat(t, j ? 26 : 34, 2)
            const active = talker === j,
              em = active ? beat(u, 0.39, 0.17) : 0
            o.position.copy(home)
            o.rotation.y = (j ? 1.15 : 1.49) + (j ? 2.16 : 2.08) * turn
            o.position.z -= 3.03 * walk
            o.position.x -= walk * (j ? 1.38 : 2.31)
            if (window.repair && id === 'approach') {
              o.position.x = home.x - (j ? 1.0 : 2.3) * walk + (j ? 0.18 : -1.17) * sin(PI * walk)
              o.position.z = home.z - (j ? 3.21 : 4.22) * walk + (j ? -0.13 : 0.31) * sin(PI * walk)
              o.rotation.set(0, (j ? 3.31 : 3.72) + (j ? -3.52 : -3.54) * ease(u, 0.79, 1), 0)
            }
            if (window.repair && id === 'bank') {
              const enter = 1 - ease(u, 0, 0.49 + j * 0.08)
              o.position.z -= 1.55 * enter
              o.position.x -= enter * (j ? 0.47 : 1.04)
              o.rotation.y = 0.27 * enter + (j ? 1.15 : 1.49) * (1 - enter)
            }
            const moving = 4 * walk * (1 - walk)
            stride(
              o,
              t,
              0.96,
              window.repair && id === 'bank' ? 0.74 * (1 - ease(u, 0.25, 0.5)) : moving,
            )
            o.position.y += 0.028 * moving * Math.abs(sin(t * 6))
            const a = o.getObjectByName('shoulder-right'),
              b = o.getObjectByName('elbow-right')
            a.rotation.x -= point * 1.04
            b.rotation.x -= point * 0.36
            h.rotation.set(
              0.22 * (1 - turn) + 0.042 * sin(2 * t + j) - 0.145 * exchange + 0.1 * em,
              (j ? -0.69 : 0.84) * exchange + 0.17 * sin(0.57 * t + j) + 0.48 * beat(t, 91, 0.71),
              0.04 * cos(t * 1.23) + em * 0.06,
            )
            o.getObjectByName('torso').rotation.set(
              0.064 + 0.053 * point + 0.02 * sin(t * 2),
              0.12 * sin(0.92 * t) * exchange,
              0.024 * sin(1.13 * t),
            )
            for (let k = 0; k < 2; k++)
              eyes[k].scale.y = scales[k] * (1 - 0.96 * beat((t + 1.6 * j) % 4.21, 2.04, 0.071))
            lips(active ? clamp((u - 0.12) * 1.45) : 0, t, em)
          }
          solve()
        },
        lens(u) {
          if (['leaves', 'current', 'eddy'].includes(id)) {
            const a = leaves[0].g.position.clone().lerp(leaves[1].g.position, 0.5)
            const d = id === 'eddy' ? 3.76 : id === 'current' ? 2.9 : 1.67
            lens(a.clone().add(v(0.34, d, 0.58)), a, 48)
          } else {
            const [e, c, f] = shots[id],
              eye = v(...e),
              at = v(...c)
            if (id === 'returnBank') {
              eye.y += 1.13
              at.y -= 0.53
              at.x += u * 0.6
              at.z += u * 1.25
            }
            if (id === 'bank') {
              eye.y -= u * 2.35
              at.y += 0.4 * u
            }
            if (id === 'approach') {
              eye.z -= u * 1.7
              at.z -= u * 1.49
              if (window.repair) {
                eye.set(-1.04, 3.57, 2.27 - 3.74 * u)
                at.set(-3.04 - 1.26 * u, 0.65, -0.48 - 3.44 * u)
              }
            }
            if (id === 'rest') {
              eye.x -= u * 0.64
              at.z += u * 0.65
            }
            lens(eye, at, f)
          }
        },
      },
    }
  }
}
