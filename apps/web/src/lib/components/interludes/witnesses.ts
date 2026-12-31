import * as T from 'three'
import { buildGrimmelArrow } from '@black-whale/scene-kit/tour/emittedHatsuModels'
import { buildGuardianApparition } from '@black-whale/scene-kit/tour/apparitionGuardianView'
import { guardianCoin } from './succession'
import { group, kit, part, reach } from './encounters'
import type { Actor } from './performances'

const { PI, sin, cos } = Math
const ease = T.MathUtils.smoothstep
const V = T.Vector3
const ink = 0x221c32
function choice(scene: T.Scene, a: Actor) {
  const cards = [false, true].map((yes) => {
    const card = group(scene, 'answer-card')
    part(card, new T.BoxGeometry(0.158, 0.229, 0.013), ink)
    part(card, new T.BoxGeometry(0.144, 0.215, 0.014), 0xfff0d7)
    if (yes) part(card, new T.TorusGeometry(0.045, 0.009, 6, 36), 0x198c77).position.z = 0.009
    else
      for (const i of [-1, 1]) {
        const stroke = part(card, new T.BoxGeometry(0.017, 0.116, 0.005), 0xb22d58)
        stroke.position.z = 0.01
        stroke.rotation.z = (i * PI) / 4
      }
    return card
  })
  const threads = Array.from({ length: 5 }, () =>
    part(scene, new T.CylinderGeometry(0.003, 0.003, 1, 6), 0xc51762),
  )
  return (t: number, p: number) => {
    const pull = ease(t, 0.91, 1.42) * p
    a.pose(-0.34 * pull, 0.31 * p, 0.17)
    a.head.rotation.z += 0.14 * sin(PI * pull)
    cards.forEach((card, i) => {
      card.position.set(
        (i ? 1 : -1) * 0.142 - 0.095 * pull,
        -0.55 + 0.19 * p + (i ? 0.075 : -0.42) * pull,
        0.31,
      )
      card.rotation.z = (i ? -1 : 1) * 0.19 * (1 - pull)
      card.rotation.y = PI * (1 - p)
      reach(a, i, card.localToWorld(new V((i ? 1 : -1) * 0.067, -0.076, 0)))
    })
    threads.forEach((s, i) => {
      const start = cards[1].localToWorld(new V(0.03 * i - 0.06, 0.106, 0))
      const delta = new V(0.32 + i * 0.022, 0.31, 0.38).sub(start)
      s.position.copy(start).addScaledVector(delta, 0.5)
      s.scale.set(pull, delta.length(), pull)
      s.quaternion.setFromUnitVectors(new V(0, 1, 0), delta.normalize())
    })
  }
}
function doctrine(scene: T.Scene, a: Actor) {
  const book = group(scene, 'tyson-scripture')
  const covers = [-1, 1].map((side) => {
    const cover = new T.Group()
    book.add(cover)
    part(cover, new T.BoxGeometry(0.183, 0.237, 0.03), 0x982351).position.set(
      side * 0.091,
      0,
      -0.013,
    )
    part(cover, new T.BoxGeometry(0.165, 0.214, 0.021), 0xffedc4).position.set(
      side * 0.084,
      0,
      0.009,
    )
    for (let i = 0; i < 6; i++)
      part(cover, new T.BoxGeometry(0.109, 0.006, 0.003), 0x995a51).position.set(
        side * 0.085,
        0.056 - 0.022 * i,
        0.021,
      )
    return cover
  })
  const wog = group(scene, 'reader')
  buildGuardianApparition({ ...a.seen, kind: 'wog', size: 0.177 }, kit(wog))
  return (t: number, p: number) => {
    a.pose(-0.23 * p, 0.24 * p, 0.19)
    a.head.rotation.x += 0.26 * p
    book.position.set(0, -0.535 + 0.162 * p, 0.284)
    book.rotation.x = -0.35
    covers.forEach((c, i) => {
      c.rotation.y = (i ? 1 : -1) * (1.43 - 1.11 * p)
      reach(a, i, c.localToWorld(new V(i ? 0.166 : -0.166, -0.063, 0)))
    })
    const jump = ease(t, 0.66, 1.61) * p
    wog.position.set(0.266 * Math.sqrt(jump), -0.311 + 0.141 * jump + 0.149 * sin(jump * PI), 0.354)
    wog.scale.setScalar(ease(t, 0.6, 0.98) * p)
    wog.rotation.z = -0.49 * jump + 0.14 * sin(t * 9)
  }
}
function exchange(scene: T.Scene, a: Actor) {
  const arrow = buildGrimmelArrow(T, new T.MeshBasicMaterial({ color: 0xe2ffff }))
  scene.add(arrow)
  arrow.rotation.y = -PI / 2
  arrow.scale.setScalar(0.32)
  const spirits = [0x4ab6ff, 0xffdc77].map((c) =>
    part(scene, new T.SphereGeometry(0.052, 20, 12), c),
  )
  const wave = part(scene, new T.TorusGeometry(0.126, 0.012, 6, 40), 0xfbffff)
  wave.position.set(0, -0.263, 0.38)
  return (t: number, p: number) => {
    const hit = ease(t, 0.42, 0.86)
    const swap = ease(t, 0.71, 1.71)
    a.pose(0.31 * p - 0.49 * sin(PI * swap), 0.24 * p, 0.15)
    a.head.rotation.x += 0.5 * sin(PI * swap)
    arrow.position.set(-1.06 + 2.1 * hit, -0.263, 0.31)
    wave.scale.setScalar(2.84 * ease(t, 0.57, 0.97) * (1 - ease(t, 1.02, 1.18)))
    spirits.forEach((s, i) => {
      const side = i ? 1 : -1
      s.position.set(side * 0.286 * sin(PI * swap), -0.25 + side * 0.32 * cos(PI * swap), 0.38)
      s.scale.setScalar(sin(PI * swap))
    })
  }
}
function malice(scene: T.Scene, a: Actor) {
  const threads = Array.from({ length: 12 }, (_, i) => {
    const s = part(
      scene,
      new T.TorusGeometry(0.124, 0.006, 6, 48, PI * 1.76),
      i % 3 ? ink : 0xc61856,
    )
    s.name = 'curse-thread'
    return s
  })
  const core = part(scene, new T.OctahedronGeometry(0.073), 0x641445)
  core.position.set(0, -0.296, 0.317)
  return (t: number, p: number) => {
    a.pose(0.21 * p, 0.46 * p, 0.19)
    a.head.rotation.x += 0.21 * p
    core.rotation.set(3 * t, t, 0)
    core.scale.setScalar(p)
    for (const i of [0, 1])
      reach(a, i, new V((i ? 1 : -1) * (0.256 - 0.139 * p), -0.444 + 0.147 * p, 0.25))
    threads.forEach((s, i) => {
      s.position.copy(core.position)
      s.rotation.set(i * 0.57, t * 2 + i * 0.34, t * 3 + i)
      s.scale.setScalar(ease(t, 0.18 + 0.063 * i, 0.69 + 0.063 * i) * p * (1 + 0.11 * sin(t * 9)))
    })
  }
}
function inspectCoin(scene: T.Scene, a: Actor) {
  const coin = guardianCoin(scene)
  const lens = group(scene, 'inspection-lens')
  part(lens, new T.TorusGeometry(0.121, 0.012, 8, 48), ink)
  const glass = part(lens, new T.CircleGeometry(0.117, 40), 0x8ddaff)
  glass.material.transparent = true
  glass.material.opacity = 0.21
  const handle = part(lens, new T.CylinderGeometry(0.018, 0.021, 0.17), ink)
  handle.position.set(0.136, -0.146, 0)
  handle.rotation.z = 0.74
  return (t: number, p: number) => {
    a.pose(0.26 * p, 0.21 * p, 0.19)
    a.head.rotation.x += 0.18 * p
    const scan = ease(t, 0.53, 1.25) * p
    coin.position.set(-0.081, -0.49 + 0.179 * p, 0.298)
    coin.rotation.y = PI * 2 * (1 - p)
    coin.scale.setScalar(0.66 + 0.39 * scan)
    lens.position.copy(coin.position).add(new V(0.34 * (1 - scan), 0.067 * (1 - scan), 0.09))
    lens.scale.setScalar(p)
    reach(a, 0, coin.localToWorld(new V(-0.072, -0.07, 0)))
    reach(a, 1, handle.getWorldPosition(new V()))
  }
}
function barrier(scene: T.Scene, a: Actor) {
  const door = group(scene, 'room-1013')
  for (const side of [-1, 1])
    part(door, new T.BoxGeometry(0.033, 0.96, 0.04), 0x554341).position.x = 0.161 * side
  part(door, new T.BoxGeometry(0.355, 0.033, 0.04), 0x554341).position.y = 0.445
  door.position.set(0.218, -0.21, 0.36)
  const wall = part(door, new T.PlaneGeometry(0.3, 0.91), 0x36baff)
  wall.material.transparent = true
  wall.material.depthWrite = false
  const waves = Array.from({ length: 3 }, () => {
    const w = part(scene, new T.TorusGeometry(0.128, 0.005, 6, 40), 0xdcffff)
    w.name = 'barrier-contact'
    return w
  })
  return (t: number, p: number) => {
    const bounce = sin(PI * ease(t, 0.72, 1.28))
    a.pose(0.63 * p, 0.16 * p, 0.2)
    a.figure.position.x = -0.173 + 0.053 * p - 0.046 * bounce
    reach(a, 1, new V(0.17, -0.4 + 0.22 * p, 0.353 - 0.13 * bounce))
    wall.material.opacity = 0.072 + 0.36 * bounce
    waves.forEach((s, i) => {
      const u = ease(t, 0.71 + 0.146 * i, 1.38 + 0.146 * i)
      a.rig.joints!.hands[1].getWorldPosition(s.position)
      s.position.z = 0.404
      s.scale.setScalar(u)
      s.material.transparent = true
      s.material.opacity = sin(PI * u)
    })
  }
}
function timing(scene: T.Scene, a: Actor) {
  const clock = group(scene, 'zetsu-watch')
  part(clock, new T.CylinderGeometry(0.137, 0.137, 0.039, 42).rotateX(PI / 2), ink)
  part(clock, new T.CircleGeometry(0.12, 44), 0xfff6d9).position.z = 0.021
  part(clock, new T.BoxGeometry(0.053, 0.038, 0.03), ink).position.y = 0.148
  for (let i = 0; i < 12; i++) {
    const angle = (i * PI) / 6
    const tick = part(clock, new T.BoxGeometry(0.008, 0.023, 0.004), ink)
    tick.position.set(-0.101 * sin(angle), 0.101 * cos(angle), 0.025)
    tick.rotation.z = angle
  }
  const needle = part(
    clock,
    new T.BoxGeometry(0.011, 0.119, 0.006).translate(0, 0.044, 0),
    0xd92b47,
  )
  needle.name = 'stopwatch-hand'
  needle.position.z = 0.029
  return (t: number, p: number) => {
    a.pose(-0.26 * p, 0.28 * p, 0.3)
    clock.position.set(-0.092, -0.54 + 0.235 * p, 0.278)
    needle.rotation.z = -PI * 2.35 * ease(t, 0.44, 1.53) * p
    reach(a, 0, clock.localToWorld(new V(-0.105, -0.077, 0)))
    const press = sin(PI * ease(t, 0.27, 0.61)) + sin(PI * ease(t, 1.36, 1.7))
    reach(a, 1, new V(0.19, -0.336, 0.25).lerp(clock.localToWorld(new V(0.02, 0.159, 0)), press))
  }
}
function clinic(scene: T.Scene, a: Actor) {
  const monitor = group(scene, 'monitor')
  part(monitor, new T.BoxGeometry(0.456, 0.194, 0.035), 0x243b44)
  part(monitor, new T.BoxGeometry(0.423, 0.158, 0.037), 0x082b35)
  const path = new T.CatmullRomCurve3(
    [
      [-0.194, 0],
      [-0.13, 0],
      [-0.099, 0.02],
      [-0.07, -0.009],
      [-0.047, 0.062],
      [-0.026, -0.047],
      [0, 0],
      [0.045, 0.019],
      [0.096, 0],
      [0.194, 0],
    ].map(([x, y]) => new V(x, y, 0.023)),
  )
  const trace = part(monitor, new T.TubeGeometry(path, 96, 0.005, 5), 0x5dffc2)
  trace.name = 'pulse-trace'
  const cursor = part(monitor, new T.SphereGeometry(0.012, 10, 8), 0xeeffea)
  return (t: number, p: number) => {
    a.pose(0.29 * p, 0.28 * p, 0.14)
    a.head.rotation.x += 0.22 * p
    monitor.position.set(0, -0.56 + 0.199 * p, 0.29)
    monitor.rotation.z = -0.064 * p
    const u = (t % 0.8) / 0.8
    trace.geometry.setDrawRange(0, Math.floor(u * 96) * 30)
    cursor.position.copy(path.getPointAt(u))
    for (const i of [0, 1]) reach(a, i, monitor.localToWorld(new V(i ? 0.217 : -0.217, -0.058, 0)))
  }
}
export const witnesses = {
  borksen: choice,
  izunavi: doctrine,
  'balsamilco-might': exchange,
  sarahell: malice,
  coventoba: inspectCoin,
  belerainte: barrier,
  salkov: timing,
  'cheadle-yorkshire': clinic,
}
