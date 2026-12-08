import * as T from 'three'
import { cleaners, makeCleaner } from '../models/heroes'
import { part, placeWorld, poseMatch, preserveRig, reachJoint } from './tour-pose'

const smooth = T.MathUtils.smoothstep
const up = new T.Vector3(0, 1, 0)
type Motion = (phase: number, time: number) => void
type Staging = {
  scene: T.Scene
  id: string
  camera: T.PerspectiveCamera
  effects: Motion[]
  revision?: boolean
}
type ShotCamera = Omit<Staging, 'effects'> & { phase: number; time: number }

function metal(color: number) {
  return new T.MeshStandardMaterial({ color, roughness: 0.49, metalness: 0.37 })
}

function blueThroughWater(scene: T.Scene, camera: T.PerspectiveCamera) {
  const blue = part(scene, 'clean-blue-armor')!
  const restore = preserveRig(blue)
  const spray = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.025, 0),
    new T.MeshStandardMaterial({
      color: 0xb8efff,
      emissive: 0x47b7ff,
      emissiveIntensity: 1.04,
      roughness: 0.26,
    }),
    96,
  )
  spray.frustumCulled = false
  scene.add(spray)
  const drop = new T.Object3D()
  const origin = new T.Vector3()
  const anchor = part(blue, 'head')!
  return (_: number, time: number) => {
    const cross = smooth(time, 0.26, 1.3)
    const emerge = smooth(time, 0.93, 1.59)
    const x = 0.46 - 0.1 * cross + 0.19 * emerge
    const y = 0.37 + 0.15 * cross - 0.09 * emerge
    restore()
    poseMatch(blue, camera, {
      head: [x, y, 0.84 - 0.21 * cross],
      hips: [x + 0.075, y + 0.25, 1.02],
      angle: 0.1 + 0.36 * emerge,
      front: 0.62,
      leftHand: [x - 0.3 + emerge * 0.13, y + 0.28 - 0.1 * emerge, 0.71],
      leftElbow: [x - 0.14, y + 0.18, 0.84],
      rightHand: [x + 0.27, y - 0.12 + 0.08 * cross, 1.18],
      rightElbow: [x + 0.16, y - 0.06, 1.05],
      leftFoot: [x + 0.13, y + 0.44, 1.53],
      rightFoot: [x + 0.31, y + 0.31, 1.48],
    })
    anchor.getWorldPosition(origin)
    const splash = Math.max(0, Math.min(1, (time - 0.46) / 0.93))
    spray.visible = time > 0.46 && time < 1.57
    for (let i = 0; i < spray.count; i++) {
      const t = Math.max(0, splash - (i % 10) * 0.027)
      const angle = i * 2.399
      const kick = 0.57 + (i % 13) * 0.089
      drop.position.copy(origin)
      drop.position.x += -0.23 + Math.cos(angle) * (0.24 + t * kick)
      drop.position.y += 0.1 + Math.sin(angle) * (0.19 + t * kick) - 0.86 * t * t
      drop.position.z -= (i % 7) * 0.09 + t * 0.88
      drop.scale.setScalar(Math.max(0.02, Math.sin(Math.PI * t) * (1.26 + (i % 4) * 0.36)))
      drop.updateMatrix()
      spray.setMatrixAt(i, drop.matrix)
    }
    spray.instanceMatrix.needsUpdate = true
  }
}

function orangeLand(scene: T.Scene, camera: T.PerspectiveCamera) {
  const orange = part(scene, 'clean-orange-armor')!
  const restore = preserveRig(orange)
  const left = reachJoint(orange, 'leg', 'left')
  const right = reachJoint(orange, 'leg', 'right')
  const wreck = part(scene, 'epave-carrosserie')
  if (wreck) {
    wreck.position.x -= 0.46
    wreck.position.z -= 0.89
  }
  const deck = new T.Mesh(new T.BoxGeometry(2.8, 0.24, 1.4), metal(0x87674e))
  deck.position.set(0.5, 0.055, 0.87)
  deck.rotation.y = -0.11
  scene.add(deck)
  const treads = new T.InstancedMesh(new T.BoxGeometry(0.034, 0.012, 1.36), metal(0xa38865), 13)
  const marker = new T.Object3D()
  for (let i = 0; i < treads.count; i++) {
    marker.position.set(-0.83 + i * 0.22, 0.181, 0.87)
    marker.updateMatrix()
    treads.setMatrixAt(i, marker.matrix)
  }
  scene.add(treads)
  const start = new T.Vector3()
  const body = new T.Vector3()
  const foot = new T.Vector3()
  const knee = new T.Vector3()
  const correction = new T.Vector3()
  const footLock = new T.Vector3()
  const lockSince = 1.07
  const head = part(orange, 'head')!
  const dust = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.025, 0),
    new T.MeshBasicMaterial({ color: 0xdd995d }),
    35,
  )
  const puff = new T.Object3D()
  dust.frustumCulled = false
  scene.add(dust)
  return (_: number, time: number) => {
    dust.visible = time >= lockSince && time < 1.52
    if (time < 0.56) return
    const fall = smooth(time, 0.55, lockSince)
    const settle = smooth(time, lockSince, 1.57)
    const x = 0.62 - 0.11 * fall + 0.04 * settle
    const y = 0.3 + 0.16 * fall - 0.036 * settle
    start.copy(orange.getWorldPosition(start))
    restore()
    poseMatch(orange, camera, {
      head: [x, y, 0.97],
      hips: [x - 0.047, y + 0.29, 0.93],
      angle: 0.35 - 0.31 * fall,
      front: 0.51 + 0.29 * fall - 0.52 * settle,
      leftHand: [x - 0.27, y + 0.25 + 0.08 * fall, 1.02],
      rightHand: [x + 0.22, y + 0.28 + 0.06 * fall, 0.89],
      leftElbow: [x - 0.14, y + 0.14, 1.02],
      rightElbow: [x + 0.11, y + 0.17, 0.96],
      leftFoot: [x - 0.15, y + 0.58, 0.93],
      rightFoot: [x + 0.11, y + 0.54, 1.13],
      leftKnee: [x - 0.16, y + 0.43, 0.96],
      rightKnee: [x + 0.11, y + 0.44, 1.07],
    })
    const contact = smooth(time, 0.78, lockSince)
    const support = smooth(time, 1.04, 1.31)
    body.copy(orange.getWorldPosition(body))
    body.lerp(start, 0.28 * (1 - fall))
    placeWorld(orange, body)
    left.end.getWorldPosition(foot).lerp(footLock.set(-0.02, 0.261, 1.1), contact)
    left.aim(foot, knee.set(-0.27, 0.63, 1.3))
    if (contact > 0.97) {
      correction.copy(footLock).sub(left.end.getWorldPosition(foot))
      if (correction.length() < 0.25)
        placeWorld(orange, body.addScaledVector(correction, 0.72 * (1 - support)))
    }
    right.end.getWorldPosition(foot).lerp(footLock.set(0.54, 0.261, 0.97), support)
    right.aim(foot, knee.set(0.53, 0.69, 1.27))
    head.rotation.y += 0.42 * settle
    if (!dust.visible) return
    const age = Math.max(0, (time - lockSince) / 0.45)
    for (let i = 0; i < dust.count; i++) {
      const angle = i * 2.39
      const spread = age * (0.21 + (i % 9) * 0.082)
      puff.position.set(
        -0.02 + Math.cos(angle) * spread,
        0.192 + Math.sin(age * Math.PI) * (0.1 + (i % 6) * 0.052),
        1.1 + Math.sin(angle) * spread,
      )
      puff.scale.setScalar(Math.sin(Math.PI * age) * (0.66 + (i % 5) * 0.22))
      puff.updateMatrix()
      dust.setMatrixAt(i, puff.matrix)
    }
    dust.instanceMatrix.needsUpdate = true
  }
}

function rescueBeam(scene: T.Scene, revised = false) {
  const red = part(scene, 'clean-red-armor')!
  const green = part(scene, 'clean-green-armor')!
  const salvage = part(scene, 'kit-ferraille-et-epaves')
  if (salvage) salvage.visible = false
  const floor = new T.Mesh(new T.BoxGeometry(12, 0.21, 7), metal(0x46525e))
  floor.position.set(0, -0.12, 0.06)
  scene.add(floor)
  red.position.set(0.88, -0.02, 0.15)
  red.rotation.y = -0.41
  green.position.set(-0.91, -0.02, 0.2)
  green.rotation.y = 0.46
  const actors = [green, red].map((figure) => ({
    figure,
    rest: preserveRig(figure),
    hands: [reachJoint(figure, 'arm', 'left'), reachJoint(figure, 'arm', 'right')],
  }))
  const girder = new T.Group()
  const iron = metal(0xb27b44)
  const core = metal(0x5c4c48)
  girder.add(new T.Mesh(new T.BoxGeometry(2.8, 0.18, 0.18), core))
  for (const y of [-0.118, 0.118]) {
    const flange = new T.Mesh(new T.BoxGeometry(2.8, 0.056, 0.34), iron)
    flange.position.y = y
    girder.add(flange)
  }
  scene.add(girder)
  if (revised) {
    for (const x of [-1.02, -0.72, 0.72, 1.02]) {
      const grip = new T.Mesh(new T.BoxGeometry(0.15, 0.089, 0.13), core)
      grip.position.set(x, -0.177, -0.027)
      girder.add(grip)
    }
  }
  const goal = new T.Vector3()
  const elbow = new T.Vector3()
  return (_: number, time: number) => {
    const lift = smooth(time, revised ? 0.19 : 0.09, revised ? 0.81 : 0.66)
    girder.position.set(-0.04 + 0.14 * lift, 0.65 + 0.6 * lift, 0.83 - 0.13 * lift)
    girder.rotation.set(-0.27 + 0.26 * lift, 0.14 - 0.26 * lift, 0.17 - 0.21 * lift)
    if (revised) {
      girder.position.z -= 0.14
      girder.position.y -= 0.17 * lift
      girder.rotation.z *= 0.32
    }
    for (const [i, { figure, rest, hands }] of actors.entries()) {
      rest()
      figure.rotation.x = 0.27 - lift * 0.46
      if (revised) {
        const squat = 1 - lift
        figure.position.y -= 0.07 * squat
        for (const side of ['left', 'right']) {
          part(figure, 'hip-' + side)!.rotation.x -= 0.17 * squat
          part(figure, 'knee-' + side)!.rotation.x += 0.32 * squat
        }
      }
      figure.rotation.z = (i === 0 ? 1 : -1) * 0.065 * lift
      for (const [j, arm] of hands.entries()) {
        const x = (i === 0 ? -1 : 1) * 0.87 + (j === 0 ? -0.15 : 0.15)
        girder.localToWorld(goal.set(x, revised ? -0.23 : -0.155, revised ? -0.04 : 0.075))
        arm.aim(goal, elbow.set(x + (i === 0 ? -0.21 : 0.21), 0.82 + 0.37 * lift, 0.56))
      }
    }
  }
}

function gateBlock(scene: T.Scene) {
  const room = part(scene, 'hall-du-grand-rotor')!
  const floor = new T.Mesh(new T.BoxGeometry(5, 0.16, 4.2), metal(0x40394e))
  floor.position.set(0, -0.079, 2.1)
  scene.add(floor)
  const gate = new T.Group()
  const shutter = new T.Mesh(new T.BoxGeometry(2.2, 1.95, 0.16), metal(0x5f5574))
  shutter.position.y = 0.97
  gate.add(shutter)
  for (let i = 0; i < 8; i++) {
    const strip = new T.Mesh(
      new T.BoxGeometry(2.24, 0.05, 0.185),
      metal(i % 3 === 0 ? 0xaa8e4d : 0x827695),
    )
    strip.position.set(0, 0.134 + i * 0.24, 0.045)
    gate.add(strip)
  }
  scene.add(gate)
  room.position.z -= 1.8
  const [purple, yellow] = ['purple', 'yellow'].map(
    (id) =>
      makeCleaner(
        cleaners.find((cleaner) => cleaner.id === id)!,
        true,
      ).root,
  )
  purple.position.set(-0.81, 0.03, 2.21)
  purple.rotation.set(0.16, 0.43, -0.07, 'YXZ')
  yellow.position.set(0.84, 0.018, 2.27)
  yellow.rotation.set(0.24, -0.64, 0.08, 'YXZ')
  scene.add(purple, yellow)
  const poses = [purple, yellow].map(preserveRig)
  const pull = reachJoint(purple, 'arm', 'right')
  const press = reachJoint(yellow, 'arm', 'left')
  const light = new T.PointLight(0xee76e6, 3, 6)
  light.position.set(0.03, 1.52, 2.71)
  scene.add(light)
  const line = new T.Mesh(
    new T.CylinderGeometry(0.019, 0.019, 1, 9),
    new T.MeshStandardMaterial({ color: 0xe98eff, emissive: 0xc75bff, emissiveIntensity: 2.1 }),
  )
  scene.add(line)
  const start = new T.Vector3()
  const end = new T.Vector3()
  const dir = new T.Vector3()
  const palm = new T.Vector3()
  const brace = new T.Vector3()
  return (_: number, time: number) => {
    const lower = smooth(time, 0.09, 0.64)
    const latch = smooth(time, 0.49, 0.87)
    for (const reset of poses) reset()
    gate.position.set(0, 1.48 - 1.42 * lower, 1.46)
    purple.rotation.x = 0.23 + 0.18 * lower
    yellow.rotation.x = 0.16 + 0.34 * latch
    pull.aim(palm.set(-0.47, 1.14 + 0.15 * lower, 2.39), brace.set(-0.47, 0.97, 2.39))
    press.aim(palm.set(0.45, 0.95 + 0.17 * lower, 1.71), brace.set(0.52, 0.77, 2.14))
    pull.end.getWorldPosition(start)
    gate.localToWorld(end.set(-0.96, 0.79, 0.13))
    dir.subVectors(end, start)
    line.position.copy(start).lerp(end, 0.5)
    line.scale.y = dir.length()
    line.quaternion.setFromUnitVectors(up, dir.normalize())
    light.intensity = 4 + 4 * latch
  }
}

export function remixActors({ scene, id, camera, effects, revision }: Staging) {
  if (id === 'P3-04' && !scene.userData.finalCut) effects.push(blueThroughWater(scene, camera))
  else if (id === 'P1-03') effects.push(orangeLand(scene, camera))
  else if (id === 'P3-08' && !scene.userData.finalCut) effects.push(rescueBeam(scene, revision))
  else if (id === 'P2-09') effects.push(gateBlock(scene))
}

export function remixCamera({ id, camera, phase, time, scene }: ShotCamera) {
  if (id === 'P3-08') {
    camera.position.set(1.11 - 0.98 * phase, 0.79 + 0.18 * phase, 3.83 - 0.28 * phase)
    camera.lookAt(0.02, 1.1, 0.49)
    camera.rotateZ(-0.07 + 0.1 * phase)
    camera.fov = 43
  } else if (id === 'P2-09') {
    camera.position.set(0.62 - 0.99 * phase, 0.79 + 0.3 * phase, 4.21 - 0.28 * phase)
    camera.lookAt(0.02, 1.3, 1.96)
    camera.rotateZ(0.11 - 0.18 * phase)
    camera.fov = 52
  } else if (id === 'P1-03') {
    const land = smooth(time, 0.58, 1.52)
    camera.clearViewOffset()
    camera.position.set(0.6 + 0.46 * land, 0.36 + 0.4 * land, 3.3 + 0.24 * land)
    camera.lookAt(0.11 + 0.15 * land, 1.16 - 0.17 * land, 0.39)
    camera.rotateZ(-0.1 + 0.17 * land)
    camera.fov = 50
  } else if (id === 'P3-04') {
    const cross = smooth(time, 0.48, 1.46)
    camera.rotateZ(-0.1 * cross)
    camera.position.z += 0.14 * cross
    camera.fov += 5 * cross
  } else if (id === 'P1-05') {
    const hit = Math.exp(-((time - 0.66) ** 2) / 0.012)
    const shake = Math.sin(time * 47) * hit
    camera.position.x -= 0.055 * shake
    camera.rotateZ(shake * 0.022)
    const plate = part(scene, 'dome-protecteur-de-pink')
    if (plate) plate.visible = false
  }
  camera.updateProjectionMatrix()
}
