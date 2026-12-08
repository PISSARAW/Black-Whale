import * as T from 'three'
import { yellowRide, yellowCivil } from './tour-yellow'
import { greenCab, greenRoof } from './tour-green'
import { purpleSwing, purpleDesk } from './tour-purple'
import { armArc, reachOutside } from './tour-v6-arms'
import { part, poseMatch, preserveRig, reachJoint } from './tour-pose'

type XYZ = [number, number, number]
type Motion = (phase: number, time: number) => void
type Staging = {
  eye: XYZ
  target: XYZ
  fov: number
  colors: [number, number, number, number, number]
}
const between = T.MathUtils.smoothstep
const layouts: Record<string, Staging> = {
  'P3-03': {
    eye: [0.46, 1.48, 2.71],
    target: [-0.16, 1.13, 0.39],
    fov: 39,
    colors: [0xa6c8ed, 0xffdbac, 0x6daaf4, 0x3c6dab, 0xe29d68],
  },
  'P1-09': {
    eye: [1.16, 0.8, 2.66],
    target: [0.05, 1.01, 0.33],
    fov: 50,
    colors: [0xb6b8dd, 0xffc777, 0xf7a447, 0x28488f, 0xe69751],
  },
  'P1-08': {
    eye: [-0.4, 1.6, 2.98],
    target: [0.35, 1.35, 0.15],
    fov: 44,
    colors: [0xc4b4cc, 0xffcc88, 0xeab773, 0x625e9d, 0xffae70],
  },
  'P2-01': {
    eye: [0.57, 1.61, 2.87],
    target: [0.02, 1.38, 0.21],
    fov: 43,
    colors: [0xa3c9b9, 0xffcc90, 0x81daca, 0x426492, 0xe2aa73],
  },
  'P2-02': {
    eye: [0.77, 1.4, 1.76],
    target: [-0.2, 1.25, 0.12],
    fov: 53,
    colors: [0x8bbbb8, 0xffd49b, 0x80e0c3, 0x496580, 0xaa9575],
  },
  'P1-07': {
    eye: [0.25, 0.69, 3.78],
    target: [0, 1.44, 0.13],
    fov: 49,
    colors: [0x9a95c8, 0xefc3f4, 0xc17efe, 0x284aa6, 0xcfa6e5],
  },
  'P1-06': {
    eye: [0.93, 1.71, 2.22],
    target: [-0.04, 1.42, 0.27],
    fov: 45,
    colors: [0x8f8ab6, 0xffc887, 0xa478d1, 0x332139, 0x674631],
  },
  'P1-03': {
    eye: [0.6, 0.36, 3.3],
    target: [0.08, 1.31, 0.1],
    fov: 54,
    colors: [0xaac3eb, 0xffd18e, 0xff9a5c, 0x2466bb, 0xf49b63],
  },
}
export const nextLayout = (id: string) => layouts[id]

function blueTap(scene: T.Scene) {
  const figure = part(scene, 'clean-blue-civil')!
  const natural = Boolean(scene.userData.v6)
  const station = part(scene, 'point-eau-medina')!
  station.position.y += natural ? 0.12 : 0.3
  const valve = part(scene, 'tap-valve')!
  const tap = part(scene, 'market-water-tap')!
  const old = part(scene, 'filet-deau')
  if (old) old.visible = false
  const head = part(figure, 'head')!
  const band = part(figure, 'band-tail')
  figure.position.set(0.13, -0.34, 0.42)
  figure.rotation.set(natural ? 0.13 : 0.24, -0.36, 0, 'YXZ')
  for (const [i, x, z] of [
    [0, -1.25, 0.04],
    [1, -0.82, -0.24],
    [2, 0.45, -0.91],
  ] as const) {
    const child = part(scene, 'enfant-du-quartier-' + i)
    if (child) {
      child.position.set(x, 0.03, z)
      child.scale.multiplyScalar(0.72)
    }
  }
  const child = part(scene, 'enfant-du-quartier-1')!
  child.position.set(-0.84, 0.045, 0.58)
  child.rotation.y = 0.79
  const headChild = part(child, 'head')!
  const childRest = preserveRig(child)
  const offer = reachJoint(child, 'arm', 'right')
  const rest = preserveRig(figure)
  const arm = reachJoint(figure, 'arm', 'left')
  const left = reachOutside(figure, 'left', 0.19)
  const right = armArc(figure, 'right')
  const releasePoint = new T.Vector3(-0.31, 1.01, 0.28)
  const cup = new T.Mesh(
    new T.LatheGeometry(
      [
        new T.Vector2(0, 0),
        new T.Vector2(0.055, 0),
        new T.Vector2(0.068, 0.135),
        new T.Vector2(0.058, 0.135),
        new T.Vector2(0.045, 0.015),
        new T.Vector2(0, 0.015),
      ],
      24,
    ),
    new T.MeshStandardMaterial({ color: 0xf2bc68, roughness: 0.48, metalness: 0.27 }),
  )
  const cupStart = new T.Vector3(-0.72, 0.76, 0.65)
  const cupEnd = new T.Vector3()
  const childElbow = new T.Vector3(-0.66, 0.68, 0.77)
  const cupHand = new T.Vector3()
  cup.name = 'gobelet-blue'
  scene.add(cup)
  const out = tap.localToWorld(new T.Vector3(0, 0.334, 0.36))
  const basin = part(station, 'eau')!.getWorldPosition(new T.Vector3()).y
  cupEnd.copy(out).add(new T.Vector3(0.012, -0.3, 0.007))
  const water = new T.Mesh(
    new T.CylinderGeometry(0.021, 0.029, 1, 12),
    new T.MeshStandardMaterial({
      color: 0x9eeaff,
      emissive: 0x227ab0,
      emissiveIntensity: 0.75,
      roughness: 0.25,
      transparent: true,
      opacity: 0.84,
    }),
  )
  const spray = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.016, 0),
    new T.MeshBasicMaterial({ color: 0xb4eaff }),
    22,
  )
  const drop = new T.Object3D()
  scene.add(water, spray)
  const point = new T.Vector3()
  const pole = new T.Vector3(-0.25, 1.18, 0.73)
  return (_: number, time: number) => {
    const turn = between(time, 0.12, 0.64)
    const release = between(time, 0.76, 1.31)
    const flow = between(time, 0.45, 0.73)
    rest()
    childRest()
    const fill = between(time, 0.44, 0.91)
    cup.position.copy(cupStart).lerp(cupEnd, fill)
    cup.position.y += 0.035 * Math.sin(fill * Math.PI)
    headChild.rotation.set(0.16 - 0.32 * fill, 0.09 - 0.4 * fill, -0.095 * fill)
    cupHand.copy(cup.position).add(new T.Vector3(-0.044, 0.067, 0.041))
    offer.aim(cupHand, childElbow)
    figure.rotation.x += 0.13 * turn - 0.17 * release
    valve.rotation.y = -1.3 * turn
    point.copy(valve.localToWorld(new T.Vector3(0.08, 0.15, 0)))
    if (natural) {
      point.lerp(figure.localToWorld(releasePoint.clone()), 0.83 * release)
      left.aim(point)
      right.pose(0.045 - 0.10 * release, 0.24 + 0.16 * release, 0.20)
    } else {
      point.lerp(new T.Vector3(0.29, 1.02, 0.37), release)
      arm.aim(point, pole)
    }
    head.rotation.set(0.26 - release * 0.25, -0.32 + release * 0.61, 0.05)
    if (band) band.rotation.x = -0.35 + Math.sin(time * 8) * 0.16
    const bottom = T.MathUtils.lerp(basin, cup.position.y + 0.111, fill)
    const height = out.y - bottom
    water.position.copy(out)
    water.position.y -= (height * flow) / 2
    water.scale.set(0.55 + 0.45 * flow, Math.max(0.001, height * flow), 1)
    water.visible = flow > 0
    spray.visible = flow > 0.85
    spray.frustumCulled = false
    for (let i = 0; i < spray.count; i++) {
      const t = (time * 3.8 + i / spray.count) % 1
      const angle = i * 2.4
      drop.position.set(
        out.x + Math.sin(angle) * t * 0.15,
        bottom + Math.sin(t * Math.PI) * 0.078,
        out.z + Math.cos(angle) * t * 0.13,
      )
      drop.scale.setScalar(1 - t * 0.91)
      drop.updateMatrix()
      spray.setMatrixAt(i, drop.matrix)
    }
    spray.instanceMatrix.needsUpdate = true
  }
}

function blueExit(scene: T.Scene) {
  const diver = part(scene, 'clean-blue-armor')!
  return (_: number, time: number) => {
    const dive = between(time, 0.333, 0.85)
    diver.position.add(new T.Vector3(-0.48 * dive, -0.15 * dive, 0.85 * dive))
    diver.rotateZ(0.24 * dive)
  }
}

function orangeJump(scene: T.Scene, camera: T.PerspectiveCamera) {
  const figure = part(scene, 'clean-orange-armor')!
  poseMatch(figure, camera, {
    head: [0.6, 0.32, 0.94],
    hips: [0.46, 0.63, 0.94],
    angle: 0.34,
    front: 0.43,
    leftHand: [0.19, 0.47, 1],
    rightHand: [0.75, 0.68, 0.86],
    leftFoot: [0.51, 0.9, 0.63],
    rightFoot: [0.36, 0.71, 1.16],
    leftKnee: [0.41, 0.63, 0.77],
  })
  const halo = part(scene, 'fx-energy')
  if (halo) {
    halo.rotation.z += 0.51
    halo.scale.set(0.85, 1.31, 1)
  }
  return (p: number) => {
    const pass = between(p, 0.17, 0.96)
    figure.position.z += p * 0.73 + pass * 0.49
    figure.position.x += 0.35 * pass
    figure.position.y +=
      0.22 * Math.sin(p * Math.PI) + 0.17 * Math.sin(pass * Math.PI) - 0.17 * pass
    figure.rotateZ(-0.23 * p - 0.12 * pass)
  }
}

type Card = (scene: T.Scene, camera: T.PerspectiveCamera) => Motion
const cards: Record<string, Card> = {
  'P3-03': blueTap,
  'P3-04': blueExit,
  'P1-09': yellowRide,
  'P1-08': yellowCivil,
  'P2-01': greenRoof,
  'P2-02': greenCab,
  'P1-07': purpleSwing,
  'P1-06': purpleDesk,
  'P1-03': orangeJump,
}
export function stageNextCard(scene: T.Scene, camera: T.PerspectiveCamera, id: string) {
  return cards[id]?.(scene, camera)
}
