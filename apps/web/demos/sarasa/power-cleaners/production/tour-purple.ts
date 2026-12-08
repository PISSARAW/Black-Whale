import * as T from 'three'
import { atPoint, depthOf, part, placeWorld, poseMatch, preserveRig, reachJoint } from './tour-pose'

const ease = T.MathUtils.smoothstep

export function purpleSwing(scene: T.Scene, camera: T.PerspectiveCamera) {
  const purple = part(scene, 'clean-purple-armor')!
  const oldCable = part(scene, 'cable-lumineux-violet')
  const gantry = part(scene, 'gantry-module')
  if (oldCable) oldCable.visible = false
  if (gantry) gantry.position.y -= 0.94
  const head = part(purple, 'head')!
  const depth = depthOf(camera, head)
  const restore = preserveRig(purple)
  const arm = reachJoint(purple, 'arm', 'right')
  const up = new T.Vector3(0, 1, 0)
  const anchor = atPoint(camera, [0.77, -0.36], depth + 0.75)
  const point = new T.Vector3()
  const elbow = new T.Vector3()
  const pull = new T.Vector3()
  const tail = new T.Vector3()
  const next = new T.Vector3()
  const strand = new T.Vector3()
  const normal = new T.Vector3()
  const from = new T.Vector3()
  const segment = new T.Object3D()
  const geometry = new T.CylinderGeometry(0.017, 0.018, 1, 7)
  const material = new T.MeshStandardMaterial({
    color: 0xff9aff,
    emissive: 0xc155ff,
    emissiveIntensity: 2.9,
  })
  const cable = new T.InstancedMesh(geometry, material, 42)
  cable.frustumCulled = false
  const arcLight = new T.PointLight(0xdb67ff, 3.8, 5)
  scene.add(cable, arcLight)
  return (_: number, time: number) => {
    const launch = ease(time, 0.035, 0.28)
    const travel = ease(time, 0.175, 1.3)
    const follow = Math.sin(travel * Math.PI)
    const x = 0.26 + 0.43 * travel
    const y = 0.37 + 0.15 * follow - 0.24 * launch
    const armX = x + 0.135
    const armY = y - 0.11 - launch * 0.04
    restore()
    poseMatch(purple, camera, {
      head: [x, y, 0.93],
      hips: [x - 0.095 * launch, y + 0.28, 0.97],
      angle: 0.42 - travel * 0.81,
      front: 0.19 + launch * 0.17,
      rightHand: [armX, armY, 0.94],
      rightElbow: [x + 0.18, y + 0.07, 1.04],
      leftHand: [x - 0.27 * launch, y + 0.11 + travel * 0.05, 1.05],
      leftElbow: [x - 0.11, y + 0.08, 1.06],
      leftFoot: [x - 0.19 * launch, y + 0.55 - 0.06 * follow, 1.23],
      rightFoot: [x + 0.1, y + 0.52 - 0.18 * follow, 0.89],
      leftKnee: [x - 0.18, y + 0.43, 1.18],
      rightKnee: [x + 0.13, y + 0.37, 0.85],
    })
    point.copy(atPoint(camera, [armX, armY], depth - 0.29 * travel))
    elbow.copy(atPoint(camera, [x + 0.19, y + 0.105], depth))
    arm.aim(point, elbow)
    arm.end.getWorldPosition(from)
    const gravityBow = (1 - launch) * 0.32 + 0.045 * follow
    tail.copy(from).lerp(anchor, launch)
    pull.subVectors(tail, from)
    const reachStart = from.clone()
    if (scene.userData.finalCut) {
      const letGo = ease(time, 0.76, 0.99)
      reachStart.lerp(anchor, 0.23 * letGo)
      from.copy(reachStart)
      pull.subVectors(tail, reachStart)
    }
    arcLight.position.copy(from)
    arcLight.intensity = 1.8 + launch * 3
    for (let i = 0; i < cable.count; i++) {
      const t = (i + 1) / cable.count
      next.copy(reachStart).addScaledVector(pull, t)
      const wave = gravityBow * Math.sin(t * Math.PI)
      next.x += wave * Math.sin(19 * t - time * 20)
      next.y -= wave * (0.82 + 0.2 * Math.cos(t * 22 - time * 12))
      next.z += wave * 0.7 * Math.cos(t * 13 - time * 13)
      strand.subVectors(next, from)
      normal.copy(strand).normalize()
      segment.position.copy(from).lerp(next, 0.5)
      segment.quaternion.setFromUnitVectors(up, normal)
      segment.scale.set(0.7 + launch * 0.3, Math.max(0.001, strand.length()), 0.7 + launch * 0.3)
      segment.updateMatrix()
      cable.setMatrixAt(i, segment.matrix)
      from.copy(next)
    }
    cable.instanceMatrix.needsUpdate = true
  }
}

function terminalTexture() {
  const screen = document.createElement('canvas')
  screen.width = 512
  screen.height = 320
  const g = screen.getContext('2d')!
  g.fillStyle = '#091121'
  g.fillRect(0, 0, 512, 320)
  g.strokeStyle = '#294268'
  g.lineWidth = 1
  for (let i = 0; i < 512; i += 24) {
    g.beginPath()
    g.moveTo(i, 0)
    g.lineTo(i, 320)
    g.stroke()
  }
  for (let i = 0; i < 320; i += 24) {
    g.beginPath()
    g.moveTo(0, i)
    g.lineTo(512, i)
    g.stroke()
  }
  g.strokeStyle = '#d280ff'
  g.lineWidth = 4
  g.beginPath()
  g.moveTo(25, 190)
  for (let i = 0; i < 65; i++) {
    g.lineTo(
      25 + i * 7,
      180 + 45 * Math.sin(i * 0.22) * Math.cos(i * 0.071) + 16 * Math.sin(i * 0.86),
    )
  }
  g.stroke()
  g.fillStyle = '#a4f5ff'
  g.font = '23px monospace'
  g.fillText('DIAGNOSTIC // TREUIL', 24, 52)
  g.font = '17px monospace'
  g.fillText('TENSION     82 %', 24, 252)
  g.fillText('CONTINUITE  OK', 24, 282)
  const map = new T.CanvasTexture(screen)
  map.colorSpace = T.SRGBColorSpace
  return map
}

export function purpleDesk(scene: T.Scene) {
  const purple = part(scene, 'clean-purple-civil')!
  purple.position.set(-0.42, 0.12, 0.43)
  purple.rotation.set(0.19, 0.79, -0.025, 'YXZ')
  const restore = preserveRig(purple)
  const head = part(purple, 'head')!
  const arms = [reachJoint(purple, 'arm', 'left'), reachJoint(purple, 'arm', 'right')]
  const material = new T.MeshStandardMaterial({ color: 0x263344, roughness: 0.64 })
  const desk = new T.Mesh(new T.BoxGeometry(1.47, 0.1, 0.53), material)
  desk.position.set(0.32, 1.0, 0.38)
  desk.rotation.y = -0.25
  scene.add(desk)
  const screens = new T.Group()
  screens.position.set(0.51, 1.5, 0.24)
  const map = terminalTexture()
  const cover = new T.BoxGeometry(0.37, 0.26, 0.055)
  const glass = new T.PlaneGeometry(0.342, 0.222)
  const glow = new T.MeshBasicMaterial({ map })
  for (const [i, y] of [1.01, 1.14, -0.25].entries()) {
    const monitor = new T.Group()
    monitor.position.set(i * 0.26, i === 2 ? 0.22 : 0, -i * 0.065)
    monitor.rotation.y = y
    monitor.add(new T.Mesh(cover, material))
    const image = new T.Mesh(glass, glow)
    image.position.z = 0.03
    monitor.add(image)
    screens.add(monitor)
  }
  scene.add(screens)
  const keys = new T.InstancedMesh(
    new T.BoxGeometry(0.033, 0.016, 0.026),
    new T.MeshStandardMaterial({ color: 0x8e91c6, emissive: 0x743ac2, emissiveIntensity: 0.42 }),
    48,
  )
  const key = new T.Object3D()
  for (let i = 0; i < keys.count; i++) {
    key.position.set(-0.02 + (i % 12) * 0.037, 1.066, 0.5 + Math.floor(i / 12) * 0.031)
    key.updateMatrix()
    keys.setMatrixAt(i, key.matrix)
  }
  scene.add(keys)
  const screenLight = new T.PointLight(0xbd8cff, 4.0, 4)
  screenLight.position.set(0.22, 1.55, 0.63)
  scene.add(screenLight)
  const hand = new T.Vector3()
  const pole = new T.Vector3()
  return (p: number, time: number) => {
    const glance = ease(p, 0.32, 0.78)
    restore()
    purple.rotation.y -= 0.43 * glance
    head.rotation.set(0.26 - 0.37 * glance, 0.21 - 0.6 * glance, 0.04 - 0.08 * glance)
    for (const [i, arm] of arms.entries()) {
      hand.set(
        0.02 + i * 0.22,
        1.105 + 0.029 * Math.sin(time * (i === 0 ? 16 : 21)),
        0.54 + 0.044 * Math.cos(time * 8 + i * 2),
      )
      arm.aim(hand, pole.set(-0.45 + i * 0.08, 0.84, 0.59 + i * 0.14))
    }
    screenLight.intensity = 3.7 + 0.3 * Math.sin(time * 16)
  }
}
