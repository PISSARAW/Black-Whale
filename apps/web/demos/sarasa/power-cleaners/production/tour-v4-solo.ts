import * as T from 'three'
import { part, reachJoint } from './tour-pose'
import {
  contactShadow,
  cylinder,
  ease,
  freshCleaner,
  grounded,
  litFloor,
  orient,
  sides,
  v,
} from './tour-v4-rig'

function removeOriginal(scene: T.Scene, pattern: RegExp) {
  scene.traverse((node) => {
    if (pattern.test(node.name)) node.visible = false
  })
}

export function blueWater(scene: T.Scene) {
  removeOriginal(scene, /^(fx-water|fx-gouttes|fx-ring)/)
  const blue = freshCleaner(scene, 'blue', true)
  blue.position.set(-0.49, 0, 0.21)
  blue.rotation.y = 0.81
  const rig = grounded(blue, 0)
  const arms = sides.map((side) => reachJoint(blue, 'arm', side))
  const head = part(blue, 'head')!
  const shadow = contactShadow(scene)
  const floor = litFloor(scene, 0x4c5a73)
  floor.position.z = -0.66
  const crate = new T.Mesh(
    new T.BoxGeometry(0.52, 0.32, 0.45),
    new T.MeshStandardMaterial({ color: 0x7d695b, roughness: 0.83 }),
  )
  crate.position.set(0.9, 0.16, 0.64)
  const dirt = new T.Mesh(
    new T.DodecahedronGeometry(0.158, 0),
    new T.MeshStandardMaterial({ color: 0x695341, roughness: 1 }),
  )
  const target = v(0.77, 0.46, 0.76)
  scene.add(crate, dirt)
  const origin = new T.Vector3()
  const color = [0x93d9ef, 0xd4f8ff, 0x4fb5e4].map(
    (color) =>
      new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.74, depthWrite: false }),
  )
  const drops = Array.from({ length: 68 }, (_, i) => {
    const mesh = new T.Mesh(new T.SphereGeometry(0.014 + (i % 4) * 0.003, 5, 4), color[i % 3])
    scene.add(mesh)
    return mesh
  })
  const ankle = [v(-0.16, 0, -0.075), v(0.21, 0, 0.12)]
  const palm = v(-0.02, 1.13, 0.58)
  const pole = v(-0.28, 0.91, 0.88)
  return (_: number, time: number) => {
    const step = ease(time, 0.01, 0.35)
    const push = ease(time, 0.35, 0.63)
    const end = ease(time, 1.12, 1.6)
    const bend = push * (1 - 0.77 * end)
    rig.rest()
    blue.position.x += 0.11 * step + 0.14 * bend
    blue.position.y -= 0.088 * bend
    shadow.position.set(blue.position.x, 0.003, blue.position.z + 0.14)
    blue.rotateX(0.16 * bend)
    blue.rotation.y += 0.12 * bend
    head.rotation.x += 0.23 * bend
    head.rotation.y += 0.23 * push
    rig.settle([
      ankle[0],
      ankle[1]
        .clone()
        .multiplyScalar(step)
        .add(v(0, 0.1 * Math.sin(step * Math.PI), 0)),
    ])
    arms[0].aim(palm.clone().add(v(0.41 * bend - 0.11 * end, -0.17 * bend, 0.19 * bend)), pole)
    arms[1].aim(v(-0.82 + 0.23 * step, 0.91 + 0.08 * bend, 0.33 + 0.17 * bend), v(-1.0, 0.87, 0.13))
    orient(arms[0].end, new T.Euler(0.48 + 0.19 * end, 0.97, 0.46))
    arms[0].end.localToWorld(origin.set(0.012, -0.056, 0.051))
    const wash = ease(time, 0.58, 0.93)
    const flow = ease(time, 0.34, 0.52) * (1 - ease(time, 1.02, 1.28))
    dirt.position.copy(target).add(v(wash * 0.52, -0.29 * wash ** 2, 0.16 * wash))
    dirt.scale.setScalar(1 - 0.44 * wash)
    dirt.rotation.z = wash * 2.8
    drops.forEach((drop, i) => {
      const t = (time * 4.65 + i * 0.618) % 1
      drop.visible = i / drops.length < flow && t <= Math.min(1, (time - 0.34) * 4.3)
      drop.position.copy(origin).lerp(target, t)
      drop.position.y += 0.1 * Math.sin(Math.PI * t) + 0.041 * Math.cos(i * 2.4) * t
      drop.position.z += 0.047 * t * Math.sin(i * 2.4)
      drop.scale.set(1.38, 0.78, 0.91)
    })
  }
}

export function orangeTool(hand: T.Object3D) {
  const metal = new T.MeshStandardMaterial({ color: 0xdb9049, metalness: 0.55, roughness: 0.35 })
  const tool = new T.Group()
  const shaft = cylinder([v(0, 0.08, 0), v(0, -0.48, 0)], metal, 0.031)
  const hook = new T.Mesh(new T.TorusGeometry(0.12, 0.028, 10, 28, Math.PI * 1.48), metal)
  hook.position.y = -0.52
  hook.rotation.z = -0.22
  tool.add(shaft, hook)
  tool.position.set(0.012, -0.037, 0.043)
  hand.add(tool)
  return hook
}

export function landingPlatforms(scene: T.Scene) {
  const floor = new T.MeshStandardMaterial({ color: 0x495969, metalness: 0.17, roughness: 0.75 })
  const paint = new T.MeshBasicMaterial({ color: 0xbb8153 })
  for (const [x, width] of [
    [-1.42, 1.84],
    [1.13, 2.42],
  ]) {
    const board = new T.Mesh(new T.BoxGeometry(width, 0.215, 1.88), floor)
    board.position.set(x, -0.11, 0.59)
    scene.add(board)
    const edge = new T.Mesh(new T.BoxGeometry(width, 0.051, 0.022), paint)
    edge.position.set(x, -0.03, 1.53)
    scene.add(edge)
  }
}

export function orangeJump(scene: T.Scene) {
  removeOriginal(scene, /^(fx-|epave-carrosserie)/)
  const orange = freshCleaner(scene, 'orange', true)
  orange.position.set(-1.01, 0, 0.76)
  orange.rotation.y = 1.22
  const rig = grounded(orange, 0)
  const arms = sides.map((side) => reachJoint(orange, 'arm', side))
  const hook = orangeTool(arms[0].end)
  const head = part(orange, 'head')!
  landingPlatforms(scene)
  const shadow = contactShadow(scene)
  const scrap = new T.Mesh(
    new T.BoxGeometry(0.27, 0.105, 0.23),
    new T.MeshStandardMaterial({ color: 0xb18a5b, metalness: 0.55, roughness: 0.56 }),
  )
  const eyelet = new T.Mesh(
    new T.TorusGeometry(0.07, 0.012, 7, 24),
    new T.MeshStandardMaterial({ color: 0xffc67f, metalness: 0.59, roughness: 0.47 }),
  )
  eyelet.position.set(-0.05, 0.085, 0)
  scrap.add(eyelet)
  scene.add(scrap)
  const where = v(1.03, 0.08, 0.96)
  const latch = new T.Vector3()
  return (_: number, time: number) => {
    const takeOff = 0.31
    const contact = 1.02
    const p = T.MathUtils.clamp((time - takeOff) / (contact - takeOff), 0, 1)
    const height = 0.43 * 4 * p * (1 - p)
    const load = Math.sin(Math.PI * ease(time, 0, takeOff))
    const absorb = Math.sin(Math.PI * ease(time, 1.02, 1.42))
    const catchUp = ease(time, 1.11, 1.36)
    const haul = ease(time, 1.34, 1.71)
    const advance = 1.4 * p
    rig.rest()
    orange.position.x += advance + 0.09 * catchUp
    orange.position.y += height - 0.125 * load - 0.112 * absorb
    const air = Math.sin(Math.PI * p)
    orange.rotateX(0.29 * load + 0.34 * air + 0.19 * absorb + 0.16 * catchUp - 0.12 * haul)
    orange.rotateZ(-0.19 * air + 0.052 * absorb)
    shadow.visible = p < 0.29 || p > 0.66
    shadow.position.set(orange.position.x, 0.003, orange.position.z + 0.08)
    shadow.material.opacity = 0.98 - 0.75 * air
    orange.rotation.y -= 0.26 * catchUp
    head.rotation.x += 0.28 * catchUp - 0.21 * haul
    const tuck = 0.31 * air
    rig.settle([
      v(advance + 0.22 * air, height + tuck * 0.56, 0.12 * air + 0.08 * catchUp),
      v(advance - 0.3 * air + 0.34 * catchUp, height + tuck, -0.09 * air - 0.06 * catchUp),
    ])
    arms[0].aim(
      v(
        orange.position.x + 0.29 + 0.31 * catchUp,
        0.92 + height - 0.39 * catchUp + 0.33 * haul,
        1.01,
      ),
      v(orange.position.x - 0.22, 0.98 + height, 1.21),
    )
    arms[1].aim(
      v(
        orange.position.x - 0.36 - 0.15 * load + 0.38 * air + 0.19 * catchUp,
        0.92 + height + 0.25 * air,
        0.57 - 0.11 * air,
      ),
      v(orange.position.x - 0.52, 0.84 + height, 0.42),
    )
    orient(arms[0].end, new T.Euler(-0.23 + 0.31 * catchUp - 0.44 * haul, 0.98, 0.19))
    hook.getWorldPosition(latch)
    latch.y = Math.max(0.07, latch.y - 0.082)
    scrap.position.copy(where).lerp(latch, ease(time, 1.32, 1.5))
    scrap.rotation.z = -0.24 * haul
  }
}
