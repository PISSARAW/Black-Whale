import * as T from 'three'
import {
  atPoint,
  depthOf,
  moveToPart,
  part,
  placeProjected,
  placeWorld,
  poseMatch,
  preserveRig,
  reachJoint,
} from './tour-pose'

const smooth = T.MathUtils.smoothstep
const mix = T.MathUtils.lerp
type Pose = Parameters<typeof poseMatch>[2]
type Point = [number, number, number]

type SwingKey = {
  at: number
  head: Point
  hips: Point
  leftHand: Point
  rightHand: Point
  leftFoot: Point
  rightFoot: Point
  angle: number
}
const swing: SwingKey[] = [
  {
    at: 0,
    head: [0.24, 0.49, 0.98],
    hips: [0.23, 0.76, 0.98],
    leftHand: [0.31, 0.72, 1],
    rightHand: [0.16, 0.64, 1],
    leftFoot: [0.12, 0.92, 1],
    rightFoot: [0.28, 0.96, 1],
    angle: 0.37,
  },
  {
    at: 0.18,
    head: [0.32, 0.44, 0.95],
    hips: [0.275, 0.76, 0.95],
    leftHand: [0.19, 0.61, 1],
    rightHand: [0.42, 0.33, 0.94],
    leftFoot: [0.23, 0.93, 1],
    rightFoot: [0.37, 0.87, 1],
    angle: 0.28,
  },
  {
    at: 0.42,
    head: [0.47, 0.4, 0.96],
    hips: [0.455, 0.7, 0.9],
    leftHand: [0.33, 0.52, 1],
    rightHand: [0.59, 0.2, 0.92],
    leftFoot: [0.35, 0.88, 1],
    rightFoot: [0.52, 0.79, 1],
    angle: 0.16,
  },
  {
    at: 0.66,
    head: [0.58, 0.44, 0.97],
    hips: [0.49, 0.725, 0.91],
    leftHand: [0.4, 0.57, 1],
    rightHand: [0.7, 0.18, 0.94],
    leftFoot: [0.31, 0.92, 1.08],
    rightFoot: [0.57, 0.76, 0.82],
    angle: 0.03,
  },
  {
    at: 1,
    head: [0.579, 0.44, 0.91],
    hips: [0.46, 0.714, 0.91],
    leftHand: [0.21, 0.51, 1.06],
    rightHand: [0.77, 0.16, 0.91],
    leftFoot: [0.29, 0.93, 1.12],
    rightFoot: [0.389, 0.865, 1.05],
    angle: -0.15,
  },
]
const blend = (a: Point, b: Point, u: number): Point => [
  mix(a[0], b[0], u),
  mix(a[1], b[1], u),
  mix(a[2], b[2], u),
]

export function stageRedSwing(scene: T.Scene, camera: T.PerspectiveCamera) {
  const figure = part(scene, 'clean-red-armor')!
  const old = part(scene, 'cable-aerien-tendu')
  if (old) old.visible = false
  const restore = preserveRig(figure)
  const arm = reachJoint(figure, 'arm', 'right')
  const depth = depthOf(camera, part(figure, 'head')!)
  const start = atPoint(camera, [-0.23, 0.4], depth * 1.07)
  const finish = atPoint(camera, [1.25, 0.04], depth * 0.89)
  const line = finish.clone().sub(start)
  const wire = new T.Mesh(
    new T.CylinderGeometry(0.017, 0.017, line.length(), 8),
    new T.MeshStandardMaterial({ color: 0x423e42, roughness: 0.49, metalness: 0.66 }),
  )
  wire.name = 'tour-cable-de-red'
  wire.position.copy(start).lerp(finish, 0.5)
  wire.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), line.normalize())
  scene.add(wire)
  const contact = new T.Vector3()
  const palm = new T.Vector3()
  const localOffset = new T.Vector3()
  const body = new T.Vector3()
  return (phase: number) => {
    const right = swing.findIndex((key) => key.at >= phase && key.at > 0)
    const b = swing[right]
    const a = swing[right - 1]
    const u = (phase - a.at) / (b.at - a.at)
    const pose: Pose = {
      head: blend(a.head, b.head, u),
      hips: blend(a.hips, b.hips, u),
      leftHand: blend(a.leftHand, b.leftHand, u),
      rightHand: blend(a.rightHand, b.rightHand, u),
      leftFoot: blend(a.leftFoot, b.leftFoot, u),
      rightFoot: blend(a.rightFoot, b.rightFoot, u),
      leftElbow: [0.38, 0.56, 1.03],
      rightElbow: [0.59, 0.36, 1.02],
      leftKnee: [0.32, 0.77, 1.0],
      rightKnee: [0.53, 0.71, 0.83],
      angle: mix(a.angle, b.angle, u),
      front: mix(0.23, -0.17, smooth(phase, 0.32, 1)),
    }
    restore()
    poseMatch(figure, camera, pose)
    const grip = smooth(phase, 0.2, 0.46)
    if (grip <= 0) return
    contact.copy(start).lerp(finish, mix(0.5, 0.675, smooth(phase, 0.32, 0.96)))
    arm.end.getWorldPosition(palm)
    arm.aim(palm.lerp(contact, grip), atPoint(camera, [0.62, 0.39], depth))
    localOffset.copy(contact).sub(arm.end.getWorldPosition(palm)).multiplyScalar(grip)
    placeWorld(figure, figure.getWorldPosition(body).add(localOffset))
  }
}

export function stageRedCivil(scene: T.Scene, camera: T.PerspectiveCamera) {
  const red = part(scene, 'clean-red-civil')!
  const ball = part(scene, 'market-play-ball')!
  const towel = part(scene, 'serviette-et-tissus')
  const child = part(scene, 'enfant-du-quartier-0')
  const childHead = child && part(child, 'head')
  if (child) placeProjected(child, camera, { point: [0.126, 1.055, 1.03], multiply: 1.09 })
  const childRest = childHead?.quaternion.clone()
  const head = part(red, 'head')!
  const restore = preserveRig(red)
  const depth = depthOf(camera, head)
  const key = new T.PointLight(0xffc98d, 6, 8)
  key.position.copy(atPoint(camera, [0.08, 0.04], depth * 0.74))
  scene.add(key)
  const launch = [0.175, 0.38, 0.84] as Point
  const receive = [0.202, 0.4, 0.84] as Point
  const offer = [0.232, 0.71, 0.78] as Point
  const offset = new T.Vector3(-0.018, 0.075, 0.047)
  const hand = part(red, 'hand-left')!
  const shoulder = part(red, 'shoulder-left')!
  const ballOrigin = new T.Vector3()
  const atRelease = new T.Vector3()
  const atCatch = new T.Vector3()
  const childTurn = new T.Quaternion()
  const childAxis = new T.Vector3(1, 0.24, 0).normalize()
  function pose(p: number) {
    const gift = smooth(p, 0.55, 0.88)
    const toss = Math.sin(Math.PI * smooth(p, 0.02, 0.28))
    const wrist = blend(launch, receive, smooth(p, 0.18, 0.48))
    wrist[1] -= 0.11 * toss
    restore()
    poseMatch(red, camera, {
      head: [0.411 - 0.025 * gift, 0.299 + 0.038 * gift - 0.017 * toss, 0.91],
      hips: [0.449, 0.831, 0.87],
      angle: -0.33 - 0.22 * gift,
      front: 0.07 + 0.1 * gift,
      leftHand: blend(wrist, offer, gift),
      leftElbow: [0.265, 0.56, 0.96],
      rightHand: [0.61 + 0.09 * toss, 0.75 - 0.17 * toss, 0.98],
      rightElbow: [0.58, 0.64, 0.97],
    })
    head.rotation.x += -0.23 * Math.sin(Math.PI * smooth(p, 0.14, 0.53)) + 0.24 * gift
    head.rotation.y -= 0.17 + 0.14 * gift
    if (towel) moveToPart(towel, shoulder, new T.Vector3(0.012, -0.19, 0.08))
    return hand.getWorldPosition(ballOrigin).add(offset)
  }
  atRelease.copy(pose(0.18))
  atCatch.copy(pose(0.5))
  return (p: number) => {
    pose(p)
    const flight = (p - 0.18) / 0.32
    if (flight > 0 && flight < 1) {
      ballOrigin.copy(atRelease).lerp(atCatch, flight)
      ballOrigin.y += 0.43 * 4 * flight * (1 - flight)
      ballOrigin.z += 0.14 * Math.sin(Math.PI * flight)
    }
    placeWorld(ball, ballOrigin)
    ball.rotation.set(0.15 + p * 3.8, p * 9.5, 0.15 + p * 1.8)
    if (childHead && childRest)
      childHead.quaternion
        .copy(childRest)
        .multiply(
          childTurn.setFromAxisAngle(
            childAxis,
            -0.23 - 0.22 * Math.sin(Math.PI * smooth(p, 0.03, 0.64)),
          ),
        )
  }
}
