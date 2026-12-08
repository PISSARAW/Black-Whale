import * as T from 'three'
import { part, preserveRig, reachJoint } from './tour-pose'

type XYZ = [number, number, number]
type Motion = (phase: number, time: number) => void
type Staging = {
  eye: XYZ
  target: XYZ
  fov: number
  colors: [number, number, number, number, number]
}
const layouts: Record<string, Staging> = {
  'P1-02': {
    eye: [0.56, 1.51, 2.38],
    target: [0.16, 1.38, 0.36],
    fov: 36,
    colors: [0xc5c6e7, 0xffd0a3, 0xf7935b, 0x356cbe, 0xefaf7a],
  },
  'P2-06': {
    eye: [1.28, 0.83, 5.3],
    target: [0.13, 1.66, -0.42],
    fov: 52,
    colors: [0xa0abd8, 0xffc28f, 0xf9ac6c, 0x2b4d83, 0x876b80],
  },
  'P2-07': {
    eye: [2.9, 1.2, 11.38],
    target: [-0.92, 4.22, -0.18],
    fov: 51,
    colors: [0xc9bdd1, 0xffcd86, 0xf1a553, 0x435d95, 0xffa768],
  },
  'P2-03': {
    eye: [0.11, 0.47, 4.38],
    target: [0.01, 1.19, 0.25],
    fov: 51,
    colors: [0xbfb1c5, 0xffcc88, 0xffa646, 0x562758, 0xe98151],
  },
  'P3-07': {
    eye: [1.9, 0.69, 4.16],
    target: [0.29, 1.2, 0.12],
    fov: 47,
    colors: [0xcbb1b8, 0xffd2a3, 0xff8e58, 0x61537f, 0xe18d57],
  },
}
export const groupLayout = (id: string) => layouts[id]
const ease = T.MathUtils.smoothstep

function orangeWorkshop(scene: T.Scene) {
  const orange = part(scene, 'clean-orange-civil')!
  const head = part(orange, 'head')!
  const restore = preserveRig(orange)
  const arm = reachJoint(orange, 'arm', 'left')
  const shop = part(scene, 'terrasse-et-moteurs')
  if (shop) {
    shop.position.x -= 0.87
    shop.position.z -= 0.51
  }
  const stand = new T.Mesh(
    new T.BoxGeometry(0.78, 0.12, 0.43),
    new T.MeshStandardMaterial({ color: 0x5d6571, metalness: 0.34, roughness: 0.57 }),
  )
  stand.position.set(-0.37, 0.91, 0.6)
  scene.add(stand)
  const tool = new T.Group()
  tool.name = 'crochet-orange-atelier'
  const bronze = new T.MeshStandardMaterial({ color: 0xe69640, metalness: 0.45, roughness: 0.44 })
  const handle = new T.Mesh(new T.CylinderGeometry(0.036, 0.036, 0.34, 10), bronze)
  const wrench = new T.Mesh(new T.TorusGeometry(0.081, 0.019, 8, 24, Math.PI * 1.52), bronze)
  wrench.position.set(0, 0.204, 0)
  wrench.rotation.z = 0.72
  tool.add(handle, wrench)
  scene.add(tool)
  const hand = new T.Vector3()
  const elbow = new T.Vector3(-0.72, 0.92, 0.79)
  const restPoint = new T.Vector3(-0.29, 0.99, 0.61)
  const liftPoint = new T.Vector3(-0.32, 1.49, 0.77)
  const grip = new T.Vector3()
  const position = new T.Vector3()
  return (p: number, time: number) => {
    const pick = ease(time, 0.05, 0.38)
    const lift = ease(time, 0.32, 0.94)
    const look = ease(p, 0.2, 0.64)
    restore()
    orange.rotation.y = -0.48 + look * 0.62
    orange.rotation.x += 0.16 * pick - 0.19 * lift
    head.rotation.set(0.13 - 0.26 * look, 0.13 + 0.28 * look, -0.12 * look)
    hand.copy(restPoint).lerp(liftPoint, lift)
    arm.aim(hand, elbow)
    arm.end.getWorldPosition(grip)
    position.copy(restPoint).lerp(grip, pick)
    tool.position.copy(position)
    tool.rotation.set(0.62 - lift * 0.7, 0.64 * lift, Math.PI / 2 - lift * 1.73)
  }
}

function bridgeRescue(scene: T.Scene) {
  const orange = part(scene, 'clean-orange-armor')!
  const purple = part(scene, 'clean-purple-armor')!
  const pink = part(scene, 'clean-pink-armor')!
  const winch = part(scene, 'clean-purple-winch')!
  const shield = part(scene, 'clean-pink-shield')!
  const previous = part(scene, 'corde-en-charge')
  const trench = part(scene, 'pont-fissure-ferraillage')!
  const belt = part(orange, 'hip-left')!
  if (previous) previous.visible = false
  trench.position.y += 0.27
  const road = new T.Mesh(
    new T.BoxGeometry(15, 0.16, 9.2),
    new T.MeshStandardMaterial({ color: 0x545269, metalness: 0.18, roughness: 0.72 }),
  )
  road.position.set(0, -0.12, 0.47)
  scene.add(road)
  const mesh = new T.Mesh(
    new T.CylinderGeometry(0.024, 0.024, 1, 8),
    new T.MeshStandardMaterial({
      color: 0xd9a96f,
      metalness: 0.36,
      emissive: 0xf28b3f,
      emissiveIntensity: 0.42,
    }),
  )
  scene.add(mesh)
  const pinkPose = preserveRig(pink)
  const purplePose = preserveRig(purple)
  const pinkArm = reachJoint(pink, 'arm', 'right')
  const purpleArm = reachJoint(purple, 'arm', 'right')
  const shieldLight = new T.PointLight(0xffc271, 3.8, 5)
  scene.add(shieldLight)
  const end = new T.Vector3()
  const start = winch.localToWorld(new T.Vector3(0.08, 0.38, 0.16))
  const span = new T.Vector3()
  const up = new T.Vector3(0, 1, 0)
  const elbow = new T.Vector3(1.42, 0.7, 0.41)
  const shieldPole = new T.Vector3(-1.35, 0.76, 0.44)
  const screen = new T.Vector3()
  const air = orange.position.clone()
  const force = new T.Vector3()
  return (p: number, time: number) => {
    const tension = ease(p, 0.05, 0.75)
    const flare = Math.sin(Math.PI * tension)
    pinkPose()
    purplePose()
    orange.position.copy(air)
    orange.position.x -= 0.64 * tension
    if (scene.userData.v9) orange.position.x *= -1
    orange.position.y += 0.54 * flare - 0.07 * tension
    orange.position.z += 0.37 * tension
    purple.rotation.x += 0.12 - 0.27 * tension
    pink.rotation.z -= 0.09 * tension
    purpleArm.aim(start, elbow)
    belt.getWorldPosition(end)
    span.subVectors(end, start)
    mesh.position.copy(start).lerp(end, 0.5)
    mesh.scale.y = span.length()
    mesh.quaternion.setFromUnitVectors(up, span.normalize())
    screen.set(-1.07, 0.9 + 0.11 * flare, 1.18)
    pinkArm.aim(force.copy(screen).add(new T.Vector3(-0.09, -0.03, -0.12)), shieldPole)
    shield.position.copy(screen)
    shield.scale.setScalar(0.91 + 0.18 * flare)
    shield.rotation.y = 0.61 - 0.23 * tension
    shieldLight.position.copy(screen)
    shieldLight.intensity = 3.2 + 3.9 * flare + Math.sin(time * 32) * 0.65
  }
}

function sweeperReveal(scene: T.Scene) {
  const tower = part(scene, 'grue-balayeuse-monumentale')!
  const left = part(tower, 'spinning-sweeper')!
  const right = part(tower, 'seconde-brosse-independante')!
  const lamps = new T.PointLight(0xffcb71, 7, 9)
  lamps.position.set(-0.83, 2.49, 2.44)
  scene.add(lamps)
  const brushes = [left, right]
  const mounts = brushes.map((brush) => brush.rotation.clone())
  const dust = new T.InstancedMesh(
    new T.OctahedronGeometry(0.043, 0),
    new T.MeshBasicMaterial({ color: 0xe99d63 }),
    90,
  )
  dust.frustumCulled = false
  scene.add(dust)
  const spark = new T.Object3D()
  const contact = new T.Vector3()
  return (p: number, time: number) => {
    for (const [i, brush] of brushes.entries()) {
      brush.rotation.copy(mounts[i])
      brush.rotateX(time * 16 * (i === 0 ? 1 : -1))
    }
    lamps.intensity = 4.3 + ease(p, 0.06, 0.65) * 9
    for (let i = 0; i < dust.count; i++) {
      const brush = brushes[i % 2]
      brush.getWorldPosition(contact)
      const t = (time * 2.7 + i * 0.79) % 1
      const angle = i * 2.318 + 0.72 * time
      spark.position.set(
        contact.x + Math.cos(angle) * (0.4 + t * 2.0),
        0.035 + Math.sin(t * Math.PI) * (0.67 + (i % 9) * 0.09),
        contact.z + Math.sin(angle) * (0.4 + t * 1.27) + t * 1.1,
      )
      spark.scale.setScalar((1 - t) * (0.56 + (i % 5) * 0.19))
      spark.updateMatrix()
      dust.setMatrixAt(i, spark.matrix)
    }
    dust.instanceMatrix.needsUpdate = true
  }
}

function charge(scene: T.Scene, side: boolean) {
  const ids = side
    ? ['orange', 'red', 'pink', 'purple', 'yellow', 'blue', 'green']
    : ['orange', 'pink', 'green', 'purple', 'yellow']
  const heroes = ids.map((name) => part(scene, 'clean-' + name + '-armor')!)
  const starts = heroes.map((figure) => figure.position.clone())
  const stances = heroes.map((figure) => figure.quaternion.clone())
  const plate = new T.Mesh(
    new T.BoxGeometry(15, 0.12, 10),
    new T.MeshStandardMaterial({ color: 0x59637c, metalness: 0.18, roughness: 0.56 }),
  )
  plate.position.set(0, -0.074, 0.12)
  if (!side) scene.add(plate)
  const motes = new T.InstancedMesh(
    new T.OctahedronGeometry(0.024, 0),
    new T.MeshBasicMaterial({ color: 0xffb05c }),
    100,
  )
  motes.frustumCulled = false
  scene.add(motes)
  const spark = new T.Object3D()
  return (p: number, time: number) => {
    const run = ease(p, 0.01, 0.99)
    for (const [i, figure] of heroes.entries()) {
      const step = Math.abs(Math.sin(time * 13 + i * 1.17))
      const x = side ? 0.72 * run + ((0.14 * i) / ids.length) * run : 0.08 * run * (i - 2)
      figure.position.copy(starts[i])
      figure.position.x += x
      figure.position.y += 0.011 + 0.043 * step
      figure.position.z += (side ? 0.51 : 1.14) * run
      figure.quaternion.copy(stances[i])
      figure.rotateZ((step - 0.5) * 0.045)
    }
    for (let i = 0; i < motes.count; i++) {
      const tick = (time * 3.1 + i * 0.618) % 1
      spark.position.set(
        ((i % 29) - 14) * 0.23 + tick * (i % 2 ? 0.28 : -0.28),
        0.035 + tick * (0.24 + (i % 11) * 0.1),
        -1.11 + (i % 7) * 0.15 - tick * 0.53 + run * 0.67,
      )
      spark.scale.setScalar((1 - tick) * (0.7 + (i % 5) * 0.2))
      spark.updateMatrix()
      motes.setMatrixAt(i, spark.matrix)
    }
    motes.instanceMatrix.needsUpdate = true
  }
}

const actions: Record<string, (scene: T.Scene) => Motion> = {
  'P1-02': orangeWorkshop,
  'P2-06': bridgeRescue,
  'P2-07': sweeperReveal,
  'P2-03': (scene) => charge(scene, false),
  'P3-07': (scene) => charge(scene, true),
}
export function stageGroup(scene: T.Scene, id: string) {
  return actions[id]?.(scene)
}
