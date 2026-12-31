import * as T from 'three'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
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

function screenTexture() {
  const panel = document.createElement('canvas')
  panel.width = 448
  panel.height = 256
  const p = panel.getContext('2d')!
  p.fillStyle = '#101d35'
  p.fillRect(0, 0, 448, 256)
  p.strokeStyle = '#365074'
  for (let x = 20; x < 440; x += 20) p.strokeRect(x, 26, 20, 200)
  p.strokeStyle = '#b2ecf4'
  p.lineWidth = 4
  p.beginPath()
  p.moveTo(20, 161)
  for (let x = 20; x < 430; x += 12)
    p.lineTo(x, 140 + 31 * Math.sin(x * 0.029) + 10 * Math.cos(x * 0.16))
  p.stroke()
  p.fillStyle = '#dab6ff'
  for (const [i, width] of [74, 26, 113, 53].entries()) p.fillRect(26 + i * 95, 29, width, 7)
  const texture = new T.CanvasTexture(panel)
  texture.colorSpace = T.SRGBColorSpace
  return texture
}

export function purpleTerminal(scene: T.Scene) {
  const purple = freshCleaner(scene, 'purple', false)
  const yaw = 1.12
  const station = new T.Group()
  station.position.set(-0.49, 0, 0.33)
  station.rotation.y = yaw
  scene.add(station)
  purple.position.copy(station.position)
  purple.rotation.y = yaw
  const rig = grounded(purple, 0)
  const head = part(purple, 'head')!
  const torso = part(purple, 'torso')
  const arms = sides.map((side) => reachJoint(purple, 'arm', side))
  const worktop = new T.MeshStandardMaterial({ color: 0x4e4656, roughness: 0.66 })
  const plastic = new T.MeshStandardMaterial({ color: 0x66708a, roughness: 0.63 })
  const table = new T.Mesh(new T.BoxGeometry(1.0, 0.085, 0.52), worktop)
  const supervisor = new T.Group()
  station.add(table, supervisor)
  table.position.set(0, 1.01, 0.48)
  const cabinet = new T.Mesh(new T.BoxGeometry(0.39, 0.84, 0.41), worktop)
  cabinet.position.set(0.29, 0.54, 0.56)
  station.add(cabinet)
  const screen = new T.Mesh(new T.BoxGeometry(0.53, 0.35, 0.055), plastic)
  screen.position.set(0, 1.45, 0.73)
  screen.rotation.y = Math.PI
  supervisor.add(screen)
  const glass = new T.Mesh(
    new T.PlaneGeometry(0.487, 0.303),
    new T.MeshBasicMaterial({ map: screenTexture() }),
  )
  glass.name = 'ecran-purple'
  glass.position.z = 0.03
  screen.add(glass)
  const stand = cylinder([v(0, 1.06, 0.73), v(0, 1.3, 0.73)], plastic, 0.052)
  station.add(stand)
  const keyboard = new T.Mesh(new T.BoxGeometry(0.54, 0.032, 0.2), plastic)
  keyboard.position.set(0, 1.073, 0.388)
  station.add(keyboard)
  const caps = new T.BoxGeometry(0.035, 0.011, 0.038)
  const keys = new T.InstancedMesh(caps, new T.MeshStandardMaterial({ color: 0xd8d1e6 }), 42)
  const cap = new T.Object3D()
  for (let i = 0; i < keys.count; i++) {
    cap.position.set(-0.239 + (i % 14) * 0.037, 1.095, 0.326 + Math.floor(i / 14) * 0.052)
    cap.updateMatrix()
    keys.setMatrixAt(i, cap.matrix)
  }
  station.add(keys)
  const glow = new T.PointLight(0xb394ed, 3.2, 4)
  station.localToWorld(glow.position.set(0, 1.49, 0.53))
  scene.add(glow)
  const target = new T.Vector3()
  const elbow = new T.Vector3()
  return (_: number, time: number) => {
    const read = ease(time, 0.07, 0.34)
    const finish = ease(time, 1.0, 1.37)
    rig.rest()
    rig.settle()
    head.rotation.set(0.25 - 0.34 * read + 0.05 * finish, -0.07 * read - 0.26 * finish, -0.035)
    if (torso) torso.rotation.x = 0.025 + 0.04 * read
    for (const [i, arm] of arms.entries()) {
      const side = i === 0 ? -1 : 1
      const clock = time * (i === 0 ? 11 : 13) + i * 0.8
      const tap = Math.max(0, Math.sin(clock)) ** 4
      station.localToWorld(
        target.set(
          side * (0.157 + 0.009 * Math.cos(clock)),
          1.133 - tap * 0.014 * (1 - 0.75 * finish),
          0.294,
        ),
      )
      station.localToWorld(elbow.set(side * 0.37, 0.93, 0.11))
      arm.aim(target, elbow)
      orient(arm.end, new T.Euler(-1.28 + 0.095 * tap, yaw, side * 0.11, 'YXZ'))
      const hand = humanHandRig(arm.end)
      hand?.pose('relaxed', 0.77)
      if (hand) hand.fingers[(i + 1) % 4].proximal.rotation.x += tap * 0.13
    }
    glow.intensity = 3.1 + 1.05 * ease(time, 0.91, 1.38)
  }
}

const crew = ['pink', 'green', 'yellow', 'red', 'orange', 'purple', 'blue']
type Cleaner = ReturnType<typeof setupCleaner>

function setupCleaner(scene: T.Scene, id: string, index: number) {
  const actor = freshCleaner(scene, id, false)
  const side = index < 3 ? 1 : -1
  const x = (index - 3) * 0.91
  const z = index % 2 === 0 ? 0.44 : -0.14
  const yaw = side * 0.26
  actor.position.set(x, 0, z)
  actor.rotation.y = yaw
  const rig = grounded(actor, 0)
  const arms = sides.map((side) => reachJoint(actor, 'arm', side))
  const head = part(actor, 'head')!
  const base = v(x + side * 0.19, 0.072, z + 0.56)
  const tool = new T.Group()
  const wood = new T.MeshStandardMaterial({ color: 0xb38b59, roughness: 0.65 })
  if (id === 'yellow') {
    const crate = new T.Mesh(new T.BoxGeometry(0.39, 0.35, 0.39), wood)
    const right = cylinder([v(0.19, 0.12, -0.085), v(0.19, 0.12, 0.099)], wood, 0.032)
    const left = cylinder([v(-0.19, 0.12, -0.085), v(-0.19, 0.12, 0.099)], wood, 0.032)
    tool.add(crate, left, right)
    scene.add(tool)
  } else if (id === 'pink') {
    const bottle = new T.Mesh(
      new T.CylinderGeometry(0.048, 0.058, 0.17, 16),
      new T.MeshStandardMaterial({ color: 0xe59bbd, roughness: 0.52 }),
    )
    const sprayer = new T.Mesh(new T.BoxGeometry(0.073, 0.046, 0.112), wood)
    bottle.position.y = 0.078
    sprayer.position.set(0, 0.172, 0.017)
    tool.add(bottle, sprayer)
    arms[1].end.add(tool)
    tool.position.set(0, -0.064, 0.045)
  } else {
    const shaft = cylinder([v(0, 0.052, 0), v(0, 1.12, 0)], wood)
    const mop = id === 'purple' || id === 'orange'
    const fibers = new T.MeshStandardMaterial({ color: mop ? 0xb0a9ba : 0xe2be87, roughness: 1 })
    const brush = new T.Mesh(new T.BoxGeometry(mop ? 0.27 : 0.23, 0.119, 0.136), fibers)
    brush.position.y = -0.011
    for (let i = 0; i < 10; i++) {
      const fringe = new T.Mesh(new T.CylinderGeometry(0.007, 0.011, 0.073, 5), fibers)
      fringe.position.set((i - 4.5) * 0.024, -0.047, ((i % 3) - 1) * 0.033)
      fringe.rotation.z = (i - 4.5) * 0.06
      brush.add(fringe)
    }
    tool.add(shaft, brush)
    scene.add(tool)
  }
  return { id, rig, arms, head, tool, base, x, z, side, shadow: contactShadow(scene) }
}

function sweep(cleaner: Cleaner, time: number, i: number) {
  const { id, rig, arms, head, tool, base, x, z, side, shadow } = cleaner
  const start = 0.09 + i * 0.077
  const move = ease(time, start, start + 0.78)
  const retract = ease(time, start + 0.82, start + 1.76)
  const regroup = ease(time, 2.19, 2.8)
  const swing = move - 0.85 * retract
  const follow = Math.sin(Math.PI * move) * (1 - 0.75 * regroup)
  rig.rest()
  rig.actor.position.x -= side * swing * 0.156
  shadow.position.set(rig.actor.position.x, 0.004, z + 0.16)
  rig.actor.position.y -= 0.135 * swing + 0.027 * retract
  rig.actor.rotateX(0.14 + 0.19 * swing - 0.12 * regroup)
  rig.actor.rotateY(side * (0.18 * follow - 0.11 * swing))
  rig.actor.rotateZ(side * 0.065 * follow)
  rig.settle()
  head.rotation.set(0.24 + 0.17 * swing - 0.32 * regroup, -side * 0.24 * swing, 0.032 * side)
  if (id === 'yellow') {
    const lift = ease(time, 0.47, 1.35)
    tool.position.set(x, 0.82 + 0.19 * lift, z + 0.41 - 0.1 * lift)
    tool.rotation.set(0.09 * swing, 0.16 - 0.19 * lift, 0)
    for (const [j, arm] of arms.entries()) {
      const sign = j ? 1 : -1
      arm.aim(tool.localToWorld(v(sign * 0.19, 0.12, 0.02)), v(x + sign * 0.5, 0.86, z + 0.08))
      orient(arm.end, new T.Euler(-0.67, 0.06, sign * 0.14))
    }
    return
  }
  if (id === 'pink') {
    arms[1].aim(
      v(x + 0.24, 1.08 - 0.1 * swing, z + 0.38 + 0.2 * swing),
      v(x + 0.44, 0.82, z + 0.29),
    )
    arms[0].aim(v(x - 0.25, 0.86 + 0.07 * swing, z + 0.19), v(x - 0.46, 0.83, z + 0.02))
    orient(arms[1].end, new T.Euler(-0.55 + 0.34 * regroup, 0.34, -0.14))
    return
  }
  tool.position.copy(base).add(v(side * (0.22 - 0.52 * swing), 0, -0.32 * swing))
  tool.rotation.set(-0.31 - 0.09 * swing, -side * 0.14, side * (0.25 - 0.41 * swing))
  const upper = i % 2
  for (const [j, arm] of arms.entries()) {
    const palm = tool.localToWorld(v(0, j === upper ? 0.89 : 0.65, 0.025))
    arm.aim(palm, v(x + (j ? 0.47 : -0.47), 0.87, z + 0.19))
    const elbow = part(rig.actor, 'elbow-' + sides[j])!
    const down = palm.clone().sub(elbow.getWorldPosition(new T.Vector3()))
    if (down.lengthSq() > 0.001) {
      const angle = Math.atan2(down.x, down.z)
      orient(arm.end, new T.Euler(-0.93, angle, j ? -0.14 : 0.14, 'YXZ'))
    }
  }
}

export function civilianCleanup(scene: T.Scene) {
  const former = part(scene, 'P3-08')
  if (former) former.visible = false
  scene.background = new T.Color(0x303455)
  litFloor(scene, 0x5c5369).scale.set(2.1, 1, 2.8)
  const warm = new T.DirectionalLight(0xffdcca, 2.18)
  warm.position.set(-1.1, 4.2, 4.6)
  const fill = new T.HemisphereLight(0xd2d8fa, 0x655976, 1.12)
  scene.add(warm, fill)
  const team = crew.map((color, i) => setupCleaner(scene, color, i))
  const flakes = new T.InstancedMesh(
    new T.DodecahedronGeometry(0.024, 0),
    new T.MeshBasicMaterial({ color: 0xe8c5a6 }),
    70,
  )
  const speck = new T.Object3D()
  scene.add(flakes)
  return (_: number, time: number) => {
    team.forEach((cleaner, i) => sweep(cleaner, time, i))
    for (let i = 0; i < 70; i++) {
      const lane = team[Math.floor(i / 10)]
      const start = 0.29 + Math.floor(i / 10) * 0.077
      const progress = ease(time, start, start + 0.91 + 0.02 * (i % 8))
      speck.position.set(
        lane.base.x + 0.22 * Math.sin(i * 11) - lane.side * 0.28 * progress,
        0.035 + (0.12 * Math.sin(progress * Math.PI) * (i % 4)) / 3,
        lane.base.z + 0.19 * Math.cos(i * 8) - 0.14 * progress,
      )
      speck.scale.setScalar(Math.max(0.001, 1 - progress))
      speck.updateMatrix()
      flakes.setMatrixAt(i, speck.matrix)
    }
    flakes.instanceMatrix.needsUpdate = true
  }
}
