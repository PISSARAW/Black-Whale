import * as T from 'three'
import { buildRoyalBeastApparition } from '@black-whale/scene-kit/tour/apparitionRoyalBeastView'
import { buildInsectApparition } from '../../tour/apparitionInsectView'
import { group, kit, part, reach } from './encounters'
import type { Actor } from './performances'

const { PI, sin, cos } = Math
const ease = T.MathUtils.smoothstep
const V = T.Vector3
function drawSword(scene: T.Scene, a: Actor) {
  const blade = group(scene, 'iai')
  const ring = part(scene, new T.TorusGeometry(0.36, 0.006, 6, 64), 0xfff0a3)
  ring.position.set(0, -0.17, 0.23)
  const edge = part(blade, new T.BoxGeometry(0.022, 0.62, 0.012), 0xf3ffff)
  edge.position.y = 0.389
  part(blade, new T.CylinderGeometry(0.019, 0.019, 0.17), 0x241928)
  part(blade, new T.CylinderGeometry(0.056, 0.056, 0.014), 0xbd7e24).position.y = 0.079
  const arc = part(scene, new T.TorusGeometry(0.396, 0.017, 6, 48, 2.38), 0xfff7da)
  arc.position.set(0, -0.33, 0.44)
  const y = a.figure.position.y
  return (t: number, p: number) => {
    const cut = ease(t, 0.76, 1.04) * (1 - ease(t, 1.71, 2.32))
    a.figure.position.y = y - 0.055
    a.pose(-0.48 * p + 0.92 * cut, 0.14 * p, 0.4)
    a.head.rotation.x += 0.21 * p
    reach(a, 1, new V(-0.125 + 0.245 * cut, -0.395 + 0.144 * sin(cut * PI), 0.31))
    reach(a, 0, new V(-0.205, -0.437, 0.25))
    a.rig.joints!.hands[1].getWorldPosition(blade.position)
    blade.rotation.z = 1.36 - 1.71 * cut
    edge.scale.y = cut
    edge.position.y = 0.079 + 0.31 * cut
    ring.scale.setScalar(ease(t, 0.14, 0.71) * (1 - ease(t, 0.81, 1.18)))
    arc.rotation.z = 1.18 - cut
    arc.scale.setScalar(sin(PI * ease(t, 0.76, 1.25)))
  }
}
function spy(scene: T.Scene, a: Actor) {
  const bug = group(scene, 'spy-eye')
  const legs = buildInsectApparition(
    { ...a.seen, kind: 'insect', size: 0.04, colour: 0x55c2ff },
    {
      ...kit(bug),
      glow: (color, opacity) =>
        new T.MeshBasicMaterial({ color, opacity, transparent: opacity < 1 }),
    },
  )!
  const lens = part(bug, new T.TorusGeometry(0.086, 0.004, 6, 36), 0xd6ffff)
  const line = part(scene, new T.CylinderGeometry(0.002, 0.002, 1, 6), 0x75edff)
  const origin = new V()
  return (t: number, p: number) => {
    const fly = ease(t, 0.53, 1.73) * p
    a.pose(0.34 * p, 0.41 * p, 0.17)
    a.head.rotation.y += 0.39 * fly
    reach(a, 0, new V(-0.19, -0.49 + 0.41 * p, 0.19))
    a.hand.getWorldPosition(origin)
    bug.position.copy(origin).add(new V(0.45 * fly, -0.21 * sin(fly * PI), 0.115))
    bug.rotation.set(0.85, 0, 0.22 * sin(8 * t))
    legs.rotation.y = 0.27 * sin(38 * t)
    lens.quaternion.copy(bug.quaternion).invert()
    bug.scale.setScalar(p)
    const delta = bug.position.clone().sub(origin)
    line.position.copy(origin).addScaledVector(delta, 0.5)
    line.scale.y = delta.length() * p
    line.quaternion.setFromUnitVectors(new V(0, 1, 0), delta.normalize())
  }
}
function track(scene: T.Scene, a: Actor) {
  const motes = Array.from({ length: 24 }, (_, i) => {
    const s = part(scene, new T.OctahedronGeometry(0.025), [0xfff374, 0x952447, 0xffffee][i % 3])
    s.name = 'scent'
    return s
  })
  const focus = part(scene, new T.TorusGeometry(0.069, 0.007, 6, 32), 0xffee8c)
  focus.position.set(0.248, -0.247, 0.34)
  return (t: number, p: number) => {
    const lock = ease(t, 1.25, 1.55) * p
    a.pose(0.57 * lock, 0.21 * p, 0.4)
    a.head.rotation.x += 0.155 * sin(12 * t) * p
    a.head.rotation.y += 0.29 * lock
    const nose = a.head.localToWorld(new V(0, -0.048, 0.193))
    motes.forEach((s, i) => {
      const u = ease(t, 0.16 + i * 0.045, 0.77 + i * 0.045)
      s.position.set(0.395, -0.41 + 0.19 * (i % 3), 0.31).lerp(nose, u)
      s.position.y += 0.046 * sin(8 * u + i) * sin(PI * u)
      s.scale.setScalar(p * sin(PI * u))
    })
    focus.scale.setScalar(lock * (1 + 0.21 * sin(15 * t)))
  }
}
function card(scene: T.Scene, a: Actor) {
  const frame = group(scene, 'culdcept')
  const panel = part(frame, new T.BoxGeometry(0.231, 0.283, 0.012), 0x40217b)
  for (const i of [-1, 1]) {
    part(frame, new T.BoxGeometry(0.013, 0.3, 0.018), 0xd9afff).position.x = 0.117 * i
    part(frame, new T.BoxGeometry(0.244, 0.013, 0.018), 0xd9afff).position.y = 0.144 * i
  }
  part(frame, new T.OctahedronGeometry(0.065), 0xba89ff).scale.z = 0.3
  const spark = part(scene, new T.OctahedronGeometry(1), 0xffffed)
  spark.position.set(0, -0.323, 0.422)
  return (t: number, p: number) => {
    const open = ease(t, 0.61, 1.11) * p
    a.pose(0.23 * p, 0.23 * p, 0.12)
    frame.position.set(0, -0.324, 0.313)
    frame.scale.setScalar(open)
    frame.rotation.z = 0.09 * sin(t * 4)
    panel.material.color.setRGB(0.42 - 0.392 * open, 0.27 - 0.25 * open, 0.83 - 0.72 * open)
    for (const i of [0, 1])
      reach(
        a,
        i,
        new V(
          (i ? 1 : -1) * (0.18 * (1 - p) + 0.025 + 0.11 * open),
          -0.324 + (i ? 1 : -1) * 0.101 * open,
          0.294,
        ),
      )
    const pulse = sin(PI * ease(t, 0.45, 0.79))
    spark.scale.set(0.32 * pulse, 0.058 * pulse, 0.035 * pulse)
    spark.rotation.z = 12 * t
  }
}
function pressure(scene: T.Scene, a: Actor) {
  const waves = Array.from({ length: 4 }, () => {
    const wave = part(scene, new T.TorusGeometry(0.139, 0.009, 6, 42), 0xdeffff)
    wave.name = 'air-blow'
    return wave
  })
  const hand = a.figure.getObjectByName('hand-left')!
  const scale = hand.scale.clone()
  return (t: number, p: number) => {
    const push = ease(t, 0.47, 0.74) * (1 - ease(t, 1.32, 1.82))
    a.pose(-0.47 * push, 0.35 * p, 0.16)
    reach(a, 0, new V(-0.165, -0.4 + 0.22 * p, 0.22 + 0.27 * push))
    hand.scale.copy(scale).multiplyScalar(1 + 0.66 * push)
    waves.forEach((w, i) => {
      const u = ease(t, 0.62 + i * 0.113, 1.27 + i * 0.113)
      hand.getWorldPosition(w.position)
      w.position.z += 0.13 + u * 0.58
      w.position.x -= 0.157 * u
      w.rotation.y = -0.49
      w.scale.setScalar((0.38 + 2.55 * u) * (1 - ease(u, 0.78, 1)) * p)
      w.visible = u > 0 && u < 1
    })
  }
}
function relay(scene: T.Scene, a: Actor) {
  const crate = group(scene, 'relay-crate')
  part(crate, new T.BoxGeometry(0.145, 0.136, 0.132), 0xa46939)
  for (const i of [-1, 1]) {
    part(crate, new T.BoxGeometry(0.015, 0.143, 0.14), 0x553320).position.x = 0.049 * i
    part(crate, new T.BoxGeometry(0.148, 0.014, 0.14), 0xffdba0).position.y = 0.061 * i
  }
  const hoops = [-1, 1].map((side) => {
    const h = part(scene, new T.TorusGeometry(0.117, 0.012, 8, 36), 0x408880)
    h.position.set(side * 0.195, -0.32, 0.257)
    h.rotation.y = 1.09
    return h
  })
  const rails = [-1, 1].map(() => part(scene, new T.BoxGeometry(0.41, 0.007, 0.007), 0xfff8bb))
  return (t: number, p: number) => {
    const u = ease(t, 0.46, 1.81)
    a.pose(-0.39 * p + 0.78 * u * p, 0.25 * p, 0.26)
    crate.position.set(-0.31 + 0.62 * u, -0.32 + 0.054 * sin(PI * u), 0.275)
    crate.rotation.set(0.16, 0.33 + u * PI * 2, 0)
    crate.scale.setScalar(p)
    hoops.forEach((h, i) => {
      h.scale.setScalar(p * (1 + 0.21 * sin(PI * ease(u, i * 0.63, 0.37 + i * 0.63))))
      rails[i].position.set(0, -0.32 + (i ? 1 : -1) * 0.112, 0.255)
      rails[i].scale.x = p
      reach(a, i, new V((i ? 1 : -1) * 0.228, -0.46 + 0.039 * p, 0.2))
    })
  }
}
function successionRite(scene: T.Scene, a: Actor) {
  const guardian = group(scene, 'royal-guardian')
  buildRoyalBeastApparition({ ...a.seen, kind: 'nasubi-guardian', size: 0.107 }, kit(guardian))
  const eyes = [-1, 1].map((i) => guardian.getObjectByName('round-eye-pupil-' + i)!)
  const heights = eyes.map((eye) => eye.scale.y)
  const y = a.figure.position.y
  return (t: number, p: number) => {
    a.pose(-0.31 * p, 0.48 * p, 0.23)
    a.figure.position.set(-0.112 * p, y - 0.083, 0)
    guardian.position.set(0.178, -0.556 + 0.113 * p, 0.4)
    guardian.scale.setScalar(p * (1 + 0.046 * sin(8 * t)))
    guardian.rotation.y = 0.35 * sin(4 * t)
    eyes.forEach(
      (eye, i) => (eye.scale.y = heights[i] * (1 - 0.91 * sin(PI * ease(t, 1.25, 1.54)))),
    )
  }
}
function sentry(scene: T.Scene, a: Actor) {
  const ear = a.head.getObjectByName('babimyna-left-earpiece')!
  const floor = group(scene, 'en-sweep')
  floor.position.set(0, -0.365, 0.29)
  floor.rotation.x = -1.09
  const circles = [0.16, 0.286, 0.413].map((r) =>
    part(floor, new T.TorusGeometry(r, 0.004, 6, 56), 0xddffff),
  )
  const beam = part(floor, new T.PlaneGeometry(0.403, 0.009).translate(0.2015, 0, 0), 0x1b716c)
  const contacts = [0.62, 1.08, 1.54].map((at, i) => {
    const dot = part(floor, new T.SphereGeometry(0.021, 12, 8), i === 2 ? 0xff584b : 0x256159)
    const angle = (at - 0.26) * 4
    dot.position.set(0.316 * cos(angle), 0.316 * sin(angle), 0.014)
    return { at, dot }
  })
  return (t: number, p: number) => {
    a.pose(-0.37 * p, 0.18 * p, 0.21)
    a.head.rotation.y += 0.4 * sin(4 * t) * p
    reach(a, 1, new V(0.175, -0.46, 0.146).lerp(ear.getWorldPosition(new V()), p))
    floor.scale.setScalar(p)
    beam.rotation.z = (t - 0.26) * 4
    circles.forEach((c, i) => c.scale.setScalar(ease(t, 0.14 + i * 0.12, 0.58 + i * 0.12)))
    for (const { at, dot } of contacts)
      dot.scale.setScalar(
        ease(t, at - 0.051, at + 0.049) * (1 + 0.45 * sin(PI * ease(t, at, at + 0.32))),
      )
  }
}
export const watch = {
  'nobunaga-hazama': drawSword,
  'queen-oito': spy,
  dogman: track,
  shikaku: card,
  vincent: pressure,
  tokarine: relay,
  'nasubi-hui-guo-rou': successionRite,
  babimyna: sentry,
}
