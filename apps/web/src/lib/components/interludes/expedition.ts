import * as T from 'three'
import { buildBasicApparition } from '@black-whale/scene-kit/tour/apparitionBasicView'
import { buildCrawlingApparition } from '@black-whale/scene-kit/tour/apparitionCrawlingView'
import { buildInsectApparition } from '../../tour/apparitionInsectView'
import { momoze } from '@black-whale/scene-kit/tour/apparitionMangaGuardianView'
import { group, kit, part, reach } from './encounters'
import type { Actor } from './performances'

const { PI, sin, cos } = Math
const ease = T.MathUtils.smoothstep
const V = T.Vector3

function curse(scene: T.Scene, a: Actor) {
  const marks = [0x591677, 0xe6aaff].map((color) => {
    const root = group(scene, 'curse-mark')
    const ctx = kit(root)
    ctx.skin.color.setHex(color)
    buildBasicApparition({ ...a.seen, kind: 'mark', size: 0.105 }, ctx)
    return root
  })
  const shock = part(scene, new T.TorusGeometry(0.137, 0.008, 6, 40), 0xf7deff)
  return (t: number, p: number) => {
    const stamp = ease(t, 0.83, 1.05) * p
    a.pose(0.34 * p, 0.31 * p, 0.17)
    for (const i of [0, 1]) {
      reach(a, i, new V((i ? 1 : -1) * (0.23 - 0.17 * stamp), -0.44 + 0.155 * p, 0.32))
      const mark = marks[i]
      a.rig.joints!.hands[i].getWorldPosition(mark.position)
      mark.position.z += 0.13 + i * 0.014
      mark.rotation.z = (i ? 1 : -1) * PI * stamp
      mark.scale.setScalar(p * (1 - 0.31 * i * stamp))
    }
    shock.position.set(0, -0.285, 0.5)
    shock.scale.setScalar(stamp * (1 + ease(t, 1.05, 1.36)))
    shock.visible = t < 1.36
  }
}
function flock(scene: T.Scene, a: Actor) {
  const birds = Array.from({ length: 5 }, () => {
    const root = group(scene, 'messenger')
    const ctx = kit(root)
    ctx.skin.color.setHex(0x747f98)
    buildBasicApparition({ ...a.seen, kind: 'bird', size: 0.096 }, ctx)
    const wings = [-1, 1].map((i) => root.getObjectByName('bird-wing-' + i)!)
    const paper = part(root, new T.BoxGeometry(0.083, 0.052, 0.006), 0xfff8de)
    paper.position.set(0, -0.049, -0.077)
    paper.rotation.z = 0.25
    const seal = part(paper, new T.CircleGeometry(0.011, 12), 0xcd3541)
    seal.position.z = -0.004
    return { root, wings }
  })
  return (t: number, p: number) => {
    a.pose(-0.34 * p, 0.4 * p, 0.15)
    reach(a, 0, new V(-0.21, -0.44 + 0.25 * p, 0.23))
    birds.forEach(({ root, wings }, i) => {
      const u = ease(t, 0.16 + i * 0.18, 1.35 + i * 0.18)
      a.hand.getWorldPosition(root.position)
      root.position.x += 0.93 * u - 0.13
      root.position.y += -0.04 + 0.067 * sin(u * PI) - 0.071 * i + 0.37 * ease(u, 0.5, 1)
      root.position.z += 0.16
      root.rotation.set(0.35, -2.37, 0.1)
      root.scale.setScalar(p * ease(t, 0.08 + i * 0.18, 0.26 + i * 0.18) * (1 - ease(u, 0.86, 1)))
      wings.forEach((wing, j) => {
        const angle = 0.94 * sin(t * 24 - i * 4.32)
        wing.rotation.z = (j ? 1 : -1) * angle
        wing.position.set((j ? 1 : -1) * (0.019 + 0.046 * cos(angle)), 0.046 * sin(angle), 0)
      })
    })
  }
}
function owls(scene: T.Scene, a: Actor) {
  const trio = Array.from({ length: 3 }, () => {
    const root = group(scene, 'watcher')
    const ctx = kit(root)
    ctx.skin.color.setHex(0x7882ac)
    const face = buildBasicApparition({ ...a.seen, kind: 'owl', size: 0.094 }, ctx)!.turns!
    const ping = part(root, new T.TorusGeometry(0.087, 0.004, 6, 32), 0xe2fcff)
    return { root, face, ping }
  })
  return (t: number, p: number) => {
    a.pose(-0.36 * p, 0.21 * p, 0.4)
    reach(a, 0, new V(-0.158, -0.42 + 0.2 * p, 0.21))
    trio.forEach(({ root, face, ping }, i) => {
      const u = ease(t, 0.16 + i * 0.34, 0.58 + i * 0.34) * p
      a.hand.getWorldPosition(root.position)
      root.position.lerp(
        new V([-0.264, 0.25, 0.04][i], [-0.045, -0.1, -0.38][i] + 0.023 * sin(7 * t + i), 0.29),
        u,
      )
      root.scale.setScalar(u)
      root.rotation.y = PI + 0.53 * sin(t * 4 + i)
      face.rotation.z = 0.31 * sin(6 * t + i)
      const pulse = ease(t, 0.58 + i * 0.34, 1.17 + i * 0.34)
      ping.scale.setScalar(0.77 + pulse)
      ping.visible = pulse > 0 && pulse < 1
    })
  }
}
function littleEye(scene: T.Scene, a: Actor) {
  const bug = group(scene, 'little-eye')
  const ctx = kit(bug)
  const legs = buildInsectApparition(
    { ...a.seen, kind: 'insect', size: 0.051, colour: 0x55c2ff },
    {
      ...ctx,
      glow: (color, opacity) =>
        new T.MeshBasicMaterial({ color, opacity, transparent: opacity < 1 }),
    },
  )!
  const shell = bug.getObjectByName('little-eye-shell')!
  const rim = part(bug, new T.TorusGeometry(0.107, 0.005, 6, 36), 0x9befff)
  const orb = part(scene, new T.SphereGeometry(0.044, 16, 12), 0x198ae1)
  return (t: number, p: number) => {
    const catchTime = ease(t, 0.4, 0.86)
    const steer = ease(t, 0.86, 1.77) * p
    a.pose(0.42 * p, 0.4 * p, 0.33)
    reach(a, 0, new V(-0.18, -0.43 + 0.19 * p, 0.25))
    bug.position.set(0.2 - 0.26 * steer, -0.4 + 0.22 * steer + 0.04 * sin(t * 8) * p, 0.32)
    bug.rotation.set(0.75, PI * steer, 0.14 * sin(7 * t) * p)
    legs.rotation.y = 0.18 * sin(39 * t)
    a.hand.getWorldPosition(orb.position)
    orb.position.lerp(bug.position, catchTime)
    orb.scale.setScalar(p * (1 - catchTime))
    rim.quaternion.copy(bug.quaternion).invert()
    shell.scale.setScalar(ease(t, 0.76, 0.98) * p)
    rim.scale.copy(shell.scale)
  }
}
function contract(scene: T.Scene, a: Actor) {
  const page = group(scene, 'moonlight-act')
  part(page, new T.BoxGeometry(0.278, 0.34, 0.007), 0xfff0cc)
  const rows = Array.from({ length: 6 }, (_, i) => {
    const line = part(page, new T.BoxGeometry(0.17 + 0.023 * (i % 3), 0.007, 0.003), 0x554039)
    line.position.set(-0.011, 0.068 - i * 0.029, 0.006)
    return line
  })
  const moon = part(page, new T.TorusGeometry(0.026, 0.008, 8, 24, 4.7), 0xb7832d)
  moon.position.set(0, 0.122, 0.01)
  moon.rotation.z = 0.8
  const seal = part(page, new T.CircleGeometry(0.032, 20), 0xbe2445)
  seal.position.set(0.079, -0.117, 0.009)
  part(seal, new T.TorusGeometry(0.021, 0.003, 6, 24), 0xffce81).position.z = 0.005
  return (t: number, p: number) => {
    a.pose(-0.24 * p, 0.37 * p, 0.19)
    page.position.set(0.046, -0.52 + 0.19 * p, 0.285)
    page.rotation.z = -0.12 * p
    page.scale.y = 0.12 + 0.88 * p
    rows.forEach((line, i) => (line.scale.x = ease(t, 0.47 + i * 0.1, 0.68 + i * 0.1) * p))
    const stamp = ease(t, 1.15, 1.34) * p
    seal.scale.setScalar(stamp * (1 + 0.45 * sin(stamp * PI)))
    reach(a, 1, page.localToWorld(new V(0.136, 0.015, 0)))
    reach(
      a,
      0,
      new V(-0.15, -0.34, 0.32).lerp(
        seal.getWorldPosition(new V()),
        ease(t, 0.93, 1.32) * (1 - ease(t, 1.34, 1.62)),
      ),
    )
  }
}
function question(scene: T.Scene, a: Actor) {
  const mouse = group(scene, 'guardian-mouse')
  momoze({ ...a.seen, kind: 'sprite', size: 0.105 }, kit(mouse))
  const mouth = mouse.getObjectByName('rectangular-mouth')!
  const height = mouth.scale.y
  const hook = part(mouse, new T.TorusGeometry(0.035, 0.009, 6, 24, 4.7), 0x431936)
  hook.rotation.z = -1.57
  hook.position.set(0.015, 0.429, 0.088)
  const dot = part(mouse, new T.SphereGeometry(0.012, 10, 6), 0x431936)
  dot.position.set(0.015, 0.364, 0.088)
  return (t: number, p: number) => {
    const ask = sin(PI * ease(t, 0.48, 0.9)) + sin(PI * ease(t, 1.15, 1.57))
    a.pose(0.34 * p, 0.4 * p, 0.15)
    a.figure.position.x = -0.096 * p
    a.head.rotation.z += 0.19 * ask
    reach(a, 1, new V(0.165, -0.47 + 0.12 * p, 0.22))
    a.rig.joints!.hands[1].getWorldPosition(mouse.position)
    mouse.position.y += 0.043 + 0.045 * ask
    mouse.scale.setScalar(p)
    mouse.rotation.z = 0.1 - 0.29 * ask
    // The mouth vertices use the guardian's origin. Keep the top edge under the teeth.
    const opening = 0.52 + 0.48 * ask
    mouth.scale.y = height * opening
    mouth.position.y = 2.27 * 0.105 * (1 - opening)
    hook.visible = dot.visible = ask > 0.03
  }
}
function desire(scene: T.Scene, a: Actor) {
  const beast = group(scene, 'desire-trap')
  const jaw = buildCrawlingApparition(
    { ...a.seen, kind: 'centipede', size: 0.072, colour: 0xc98a5e },
    kit(beast),
  )!
  const segments = beast.getObjectByName('segments')!.children
  const bait = part(scene, new T.OctahedronGeometry(0.071), 0xffe351)
  bait.position.set(0.187, -0.247, 0.31)
  return (t: number, p: number) => {
    a.pose(0.42 * p, 0.35 * p, 0.16)
    reach(a, 1, new V(0.19, -0.45 + 0.095 * p, 0.28))
    const snap = ease(t, 0.89, 1.17)
    bait.scale.setScalar(p * (1 - snap))
    bait.rotation.y = t * 4
    beast.position.set(-0.46 + 0.47 * p + 0.17 * snap * p, -0.39 + 0.135 * snap, 0.36)
    beast.scale.setScalar(p)
    beast.rotation.y = -0.33
    jaw.rotation.z = -0.6 * sin(snap * PI)
    segments.forEach((s, i) => {
      const angle = i * 0.46 * snap
      s.position.x = -0.05 * i * (1 - snap) - 0.122 * sin(angle)
      s.position.y = 0.023 * sin(t * 9 - i * 0.8) - 0.115 * (1 - cos(angle))
      s.rotation.z = angle
    })
  }
}
function smoke(scene: T.Scene, a: Actor) {
  const beast = group(scene, 'diffusion')
  buildCrawlingApparition({ ...a.seen, kind: 'mouths', size: 0.128, colour: 0xb9a6d8 }, kit(beast))
  const clouds = Array.from({ length: 21 }, (_, i) => {
    const puff = part(scene, new T.SphereGeometry(0.077, 10, 8), i % 2 ? 0xf9e4ff : 0x9d79c5)
    puff.material.transparent = true
    puff.material.depthWrite = false
    return puff
  })
  return (t: number, p: number) => {
    a.pose(-0.27 * p, 0.35 * p, 0.27)
    a.figure.position.x = 0.092 * p
    reach(a, 0, new V(-0.16, -0.48 + 0.115 * p, 0.18))
    beast.position.set(-0.18, -0.21 + 0.047 * sin(t * 5), 0.26)
    beast.rotation.y = 0.48 * sin(4 * t)
    beast.scale.setScalar(p * (1 + 0.08 * sin(10 * t)))
    clouds.forEach((c, i) => {
      const u = ease(t, 0.49 + i * 0.06, 1.42 + i * 0.06)
      c.position
        .copy(beast.position)
        .add(new V(0.56 * u, 0.13 * sin(i * 2.7) + 0.18 * u - 0.09, 0.135))
      c.scale.setScalar(0.42 + u)
      c.material.opacity = p * 0.54 * sin(PI * u)
    })
  }
}
export const expedition = {
  'beyond-netero': curse,
  cluck: flock,
  musse: owls,
  sayird: littleEye,
  longhi: contract,
  'prince-momoze': question,
  'prince-luzurus': desire,
  'prince-salesale': smoke,
}
