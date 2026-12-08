import * as T from 'three'
import { part } from './tour-pose'
import { contactShadow, cylinder, ease, freshCleaner, grounded, sides, v } from './tour-v4-rig'
import { rooftop } from './tour-v5-squad'
import { armArc, reachOutside } from './tour-v6-arms'

type Color = 'pink' | 'green' | 'yellow' | 'red' | 'orange' | 'purple' | 'blue'
type Motion = (_: number, time: number) => void
const sector = {
  green: [-1.32, 0.64, -0.28],
  yellow: [-0.07, 0.57, 0.32],
  pink: [-2.64, -0.31, 0.61],
  blue: [-1.59, -1.02, 0.44],
  red: [-0.13, 1.87, -0.35],
  orange: [1.82, 1.63, -0.62],
  purple: [2.71, -0.55, -0.69],
} satisfies Record<Color, [number, number, number]>

export function worker(scene: T.Scene, color: Color, placement = sector[color]) {
  const actor = freshCleaner(scene, color, false)
  const [x, z, yaw] = placement
  actor.position.set(x, 0, z)
  actor.rotation.set(0, yaw, 0, 'YXZ')
  const body = grounded(actor, -0.01)
  const arms = sides.map((side) => reachOutside(actor, side))
  const swing = sides.map((side) => armArc(actor, side))
  const head = part(actor, 'head')!
  const shadow = contactShadow(scene)
  return { actor, body, arms, swing, head, shadow, yaw, x, z }
}
type Worker = ReturnType<typeof worker>

function gait({ p, dist, side }: { p: number; dist: T.Vector3; side: number }) {
  const drive =
    side === 0
      ? 0.58 * ease(p, 0.04, 0.45) + 0.42 * ease(p, 0.57, 0.95)
      : 0.73 * ease(p, 0.19, 0.68) + 0.27 * ease(p, 0.75, 1)
  const swing =
    side === 0
      ? Math.sin(Math.PI * ease(p, 0.04, 0.45)) + Math.sin(Math.PI * ease(p, 0.57, 0.95))
      : Math.sin(Math.PI * ease(p, 0.19, 0.68)) + Math.sin(Math.PI * ease(p, 0.75, 1))
  return dist
    .clone()
    .multiplyScalar(drive)
    .add(v(0, 0.116 * swing, 0))
}

function move(
  member: Worker,
  path: { progress: number; dist: T.Vector3; bend: number; turn: number },
) {
  const { actor, body, head, shadow, yaw } = member
  const p = path.progress
  body.rest()
  actor.position.addScaledVector(path.dist, p)
  actor.position.y -= path.bend * 0.108
  actor.rotation.set(0.07 + path.bend * 0.24, yaw + path.turn, path.bend * 0.04, 'YXZ')
  body.settle([gait({ p, dist: path.dist, side: 0 }), gait({ p, dist: path.dist, side: 1 })])
  head.rotation.set(0.1 + path.bend * 0.19, path.turn * 0.21, 0.013)
  shadow.position.set(actor.position.x, 0.004, actor.position.z + 0.13)
}

export function skip(scene: T.Scene) {
  const crate = new T.Group()
  const panels = new T.MeshStandardMaterial({ color: 0x536e6c, roughness: 0.69, metalness: 0.43 })
  const edge = new T.MeshStandardMaterial({ color: 0xe7a650, roughness: 0.55, metalness: 0.42 })
  const size = [
    [0.63, 0.046, 0.41, 0, -0.13, 0],
    [0.045, 0.27, 0.42, -0.301, 0, 0],
    [0.045, 0.27, 0.42, 0.301, 0, 0],
    [0.63, 0.27, 0.046, 0, 0, 0.191],
    [0.63, 0.27, 0.046, 0, 0, -0.191],
  ]
  for (const [w, h, d, x, y, z] of size) {
    const wall = new T.Mesh(new T.BoxGeometry(w, h, d), panels)
    wall.position.set(x, y, z)
    crate.add(wall)
  }
  for (const sign of [-1, 1]) {
    const x = sign * 0.345
    crate.add(cylinder([v(x, 0.083, -0.09), v(x, 0.083, 0.09)], edge, 0.028))
  }
  scene.add(crate)
  return crate
}

function teamingBin(scene: T.Scene, green: Worker, yellow: Worker) {
  const bin = skip(scene)
  const walk = v(1.11, 0, 0.075)
  const start = v(-0.7, 0.93, 1.04)
  const stand = new T.Mesh(
    new T.BoxGeometry(0.94, 0.08, 0.61),
    new T.MeshStandardMaterial({ color: 0x4b5567, roughness: 0.64, metalness: 0.42 }),
  )
  stand.position.set(start.x + walk.x, 0.424, start.z + walk.z)
  const mounting = new T.MeshStandardMaterial({ color: 0x323d49, roughness: 0.59 })
  for (const x of [-0.35, 0.35]) {
    const support = cylinder(
      [
        v(stand.position.x + x, 0.08, stand.position.z),
        v(stand.position.x + x, 0.39, stand.position.z),
      ],
      mounting,
      0.036,
    )
    const wheel = new T.Mesh(new T.CylinderGeometry(0.094, 0.094, 0.075, 14), mounting)
    wheel.position.set(stand.position.x + x, 0.095, stand.position.z)
    wheel.rotation.x = Math.PI / 2
    scene.add(support, wheel)
  }
  scene.add(stand)
  return {
    bin,
    go(time: number) {
      const travel = ease(time, 0.12, 1.36)
      const lower = ease(time, 1.43, 2.02)
      const lift = ease(time, 0.02, 0.24)
      const bend = lower * (1 - 0.65 * ease(time, 2.12, 2.61))
      move(green, { progress: travel, dist: walk, bend, turn: 0.22 * travel })
      move(yellow, { progress: travel, dist: walk, bend: bend * 0.93, turn: -0.28 * travel })
      bin.position.copy(start).addScaledVector(walk, travel)
      bin.position.y += 0.044 * lift - 0.379 * lower
      bin.rotation.set(
        0.053 * Math.sin(Math.PI * travel),
        0.06 + 0.08 * travel,
        -0.026 * Math.sin(travel * Math.PI),
      )
      const release = ease(time, 1.83, 2.1)
      const greenGrip = bin.localToWorld(v(-0.36, 0.07, 0.003))
      const yellowGrip = bin.localToWorld(v(0.36, 0.07, 0.003))
      // Each reaches from the side facing the bin, with the other arm free for balance.
      green.swing[0].pose(-0.2 + 0.14 * travel, 0.43, 0.18)
      yellow.swing[1].pose(-0.23 + 0.18 * travel, 0.38, 0.19)
      green.arms[1].aim(greenGrip.lerp(green.actor.localToWorld(v(0.32, 0.83, 0.28)), release))
      yellow.arms[0].aim(yellowGrip.lerp(yellow.actor.localToWorld(v(-0.32, 0.81, 0.28)), release))
      green.head.rotateY(0.29 * lower)
      yellow.head.rotateY(-0.31 * lower)
    },
  }
}

function longBrush(scene: T.Scene, color: number) {
  const shaft = new T.MeshStandardMaterial({ color: 0xbe9664, roughness: 0.53 })
  const prop = new T.Group()
  prop.add(cylinder([v(0, 0.044, 0), v(0, 1.16, 0)], shaft, 0.025))
  const brush = new T.Mesh(
    new T.BoxGeometry(0.29, 0.127, 0.13),
    new T.MeshStandardMaterial({ color, roughness: 1 }),
  )
  brush.position.y = -0.013
  prop.add(brush)
  scene.add(prop)
  return prop
}

export function sweepLane(
  scene: T.Scene,
  member: Worker,
  config: { start: number; dist: T.Vector3; color: number },
) {
  const tool = longBrush(scene, config.color)
  const { start, dist } = config
  return (time: number) => {
    const p = ease(time, start, start + 1.37)
    const sweep = ease(time, start + 0.28, start + 0.92)
    const release = ease(time, start + 0.96, start + 1.56)
    const drag = sweep * (1 - 0.55 * release)
    move(member, {
      progress: p,
      dist,
      bend: 0.39 + 0.52 * drag,
      turn: 0.29 * sweep - 0.26 * release,
    })
    const actor = member.actor
    tool.position.set(
      actor.position.x - 0.42 + 0.67 * sweep,
      0.084,
      actor.position.z + 0.6 - 0.21 * drag,
    )
    tool.rotation.set(-0.32 - 0.18 * drag, 0.11 - 0.25 * drag, -0.28 + 0.41 * sweep)
    member.arms[0].aim(tool.localToWorld(v(-0.087, 0.69, 0.022)))
    member.arms[1].aim(tool.localToWorld(v(0.087, 0.94, 0.037)))
  }
}

export function bottleWorker(
  scene: T.Scene,
  member: Worker,
  config: { start: number; dist: T.Vector3; shade: number },
) {
  const nozzle = new T.Group()
  const bottle = new T.Mesh(
    new T.CylinderGeometry(0.051, 0.062, 0.171, 13),
    new T.MeshStandardMaterial({ color: config.shade, roughness: 0.58 }),
  )
  const cap = new T.Mesh(
    new T.BoxGeometry(0.048, 0.043, 0.112),
    new T.MeshStandardMaterial({ color: 0x7d7776 }),
  )
  cap.position.set(0, 0.114, 0.035)
  nozzle.add(bottle, cap)
  scene.add(nozzle)
  const waypoint = new T.Vector3()
  return {
    nozzle,
    move(time: number) {
      const step = ease(time, config.start, config.start + 1.11)
      const spray =
        ease(time, config.start + 0.29, config.start + 0.65) *
        (1 - ease(time, config.start + 1.03, config.start + 1.48))
      move(member, {
        progress: step,
        dist: config.dist,
        bend: 0.3 + 0.54 * spray,
        turn: 0.3 * step,
      })
      member.swing[0].pose(-0.13 + 0.22 * spray, 0.22 + 0.43 * spray, 0.2)
      member.swing[1].pose(-0.28 - 0.33 * spray, 0.35 + 0.14 * spray, 0.24 + 0.053 * spray)
      member.swing[1].hand.localToWorld(waypoint.set(0.005, -0.061, 0.036))
      nozzle.position.copy(waypoint)
      nozzle.rotation.set(0.4 + 0.62 * spray, 0.45 + member.yaw, 0.23 * spray)
    },
  }
}

export function sharedCleanup(scene: T.Scene): Motion {
  rooftop(scene)
  const green = worker(scene, 'green')
  const yellow = worker(scene, 'yellow')
  const bin = teamingBin(scene, green, yellow)
  const pink = bottleWorker(scene, worker(scene, 'pink'), {
    start: 0.02,
    dist: v(0.36, 0, 0.64),
    shade: 0xe0a1c0,
  })
  const blue = bottleWorker(scene, worker(scene, 'blue'), {
    start: 0.38,
    dist: v(0.37, 0, 0.53),
    shade: 0x7fcde5,
  })
  const red = sweepLane(scene, worker(scene, 'red'), {
    start: 0.54,
    dist: v(-0.88, 0, -0.2),
    color: 0xe8c08b,
  })
  const orange = sweepLane(scene, worker(scene, 'orange'), {
    start: 0.39,
    dist: v(-0.18, 0, -0.14),
    color: 0xf0b77f,
  })
  const purple = sweepLane(scene, worker(scene, 'purple'), {
    start: 0.87,
    dist: v(-0.41, 0, 0.91),
    color: 0xcbb9dd,
  })
  const grit = new T.InstancedMesh(
    new T.DodecahedronGeometry(0.061, 0),
    new T.MeshStandardMaterial({ color: 0x9b785e, roughness: 0.93 }),
    56,
  )
  const droplets = new T.InstancedMesh(
    new T.SphereGeometry(0.019, 6, 5),
    new T.MeshBasicMaterial({ color: 0x8fe6fb }),
    46,
  )
  grit.frustumCulled = false
  droplets.frustumCulled = false
  const mote = new T.Object3D()
  scene.add(grit, droplets)
  return (_, time) => {
    bin.go(time)
    pink.move(time)
    blue.move(time)
    red(time)
    orange(time)
    purple(time)
    for (let i = 0; i < grit.count; i++) {
      const right = i > 24
      const clear = ease(
        time,
        (right ? 1.57 : 1.32) + (i % 9) * 0.052,
        (right ? 2.32 : 2.08) + (i % 7) * 0.039,
      )
      mote.position.set(
        (right ? 1.67 : -1.58) + 0.45 * Math.sin(i * 2.4),
        0.034,
        0.75 + 0.44 * Math.cos(i * 3.2),
      )
      mote.position.lerp(bin.bin.position, clear)
      mote.position.y += 0.44 * Math.sin(Math.PI * clear) * (0.5 + (i % 5) * 0.09)
      mote.rotation.z = 2.52 * clear
      mote.scale.setScalar(
        Math.max(0.001, 0.76 + 0.23 * Math.sin(i * 5.2) - 0.91 * ease(clear, 0.81, 1)),
      )
      mote.updateMatrix()
      grit.setMatrixAt(i, mote.matrix)
    }
    for (let i = 0; i < droplets.count; i++) {
      const right = i > 22
      const start = right ? 0.7 : 0.32
      const flow = ease(time, start, start + 0.21) * (1 - ease(time, start + 0.55, start + 0.82))
      const step = (time * 4.12 + i * 0.618) % 1
      const from = (right ? blue : pink).nozzle.position
      mote.position.copy(from).lerp(v(right ? -0.72 : -1.87, 0.043, right ? 0.14 : 0.66), step)
      mote.position.y += 0.1 * Math.sin(step * Math.PI)
      mote.scale.setScalar(Math.max(0.001, 0.95 * flow))
      mote.updateMatrix()
      droplets.setMatrixAt(i, mote.matrix)
    }
    grit.instanceMatrix.needsUpdate = true
    droplets.instanceMatrix.needsUpdate = true
  }
}
