import * as T from 'three'
import { part, reachJoint } from './tour-pose'
import { ease, orient, v } from './tour-v4-rig'

type Motion = (phase: number, time: number) => void

function redPass(scene: T.Scene): Motion {
  const red = part(scene, 'clean-red-civil')!
  const child = part(scene, 'enfant-du-quartier-0')!
  const head = part(red, 'head')!
  const ball = part(scene, 'market-play-ball')!
  const catchHand = reachJoint(red, 'arm', 'right')
  const childHand = reachJoint(child, 'arm', 'right')
  const glove = new T.Vector3()
  const ballAt = new T.Vector3()
  const initial = new T.Vector3()
  const childStart = child.position.clone()
  return (phase) => {
    const offer = ease(phase, 0.55, 0.93)
    const catchAt = ease(phase, 0.39, 0.53) * (1 - ease(phase, 0.6, 0.8))
    ball.getWorldPosition(ballAt)
    catchHand.end.getWorldPosition(initial)
    glove
      .copy(ballAt)
      .add(v(0.13, -0.084, 0.034))
      .lerp(initial, 1 - 0.73 * catchAt)
    catchHand.aim(glove, v(0.49, 1.03, 0.43))
    child.position
      .copy(childStart)
      .add(v(0.092 * offer, 0.035 * Math.sin(Math.PI * offer), 0.064 * offer))
    childHand.end.getWorldPosition(initial)
    glove
      .copy(ballAt)
      .add(v(-0.15, -0.071, 0.027))
      .lerp(initial, 1 - 0.83 * offer)
    childHand.aim(glove, v(-0.89, 0.75, 0.39))
    head.rotateZ(0.115 * offer)
    head.rotateX(0.052 * catchAt + 0.091 * offer)
  }
}

function pinkWaits(scene: T.Scene): Motion {
  const pink = part(scene, 'clean-pink-civil')!
  const dog = part(scene, 'stray-dog')!
  const muzzle = part(dog, 'muzzle')!
  const arm = reachJoint(pink, 'arm', 'right')
  const head = part(pink, 'head')!
  const knee = part(pink, 'knee-right')!
  const wrist = new T.Vector3()
  const rest = new T.Vector3()
  return (_, time) => {
    const offer = ease(time, 1.21, 1.6) * (1 - ease(time, 1.77, 2.19))
    const pleased = ease(time, 1.72, 2.27)
    arm.end.getWorldPosition(rest)
    muzzle.getWorldPosition(wrist)
    wrist.add(v(-0.22, 0.05, 0.1)).lerp(rest, 1 - 0.54 * offer)
    if (pleased > 0)
      wrist.lerp(knee.getWorldPosition(new T.Vector3()).add(v(0.06, 0.105, 0.07)), 0.56 * pleased)
    arm.aim(wrist, v(-0.3, 0.54, 0.78))
    head.rotateX(0.16 * pleased - 0.11 * offer)
    head.rotateZ(-0.09 * pleased)
  }
}

function blueOffersCup(scene: T.Scene): Motion {
  const blue = part(scene, 'clean-blue-civil')!
  const pupil = part(scene, 'enfant-du-quartier-1')!
  const head = part(blue, 'head')!
  const childHead = part(pupil, 'head')!
  const cup = part(scene, 'gobelet-blue')!
  const arm = reachJoint(blue, 'arm', 'right')
  const goal = new T.Vector3()
  const rest = new T.Vector3()
  return (_, time) => {
    const assist = ease(time, 0.62, 1.14) * (1 - ease(time, 1.37, 1.67))
    const nod = Math.sin(Math.PI * ease(time, 1.0, 1.63))
    arm.end.getWorldPosition(rest)
    cup.getWorldPosition(goal)
    goal.add(v(0.087, 0.035, 0.03)).lerp(rest, 1 - assist * 0.76)
    arm.aim(goal, v(0.43, 0.94, 0.56))
    head.rotateX(0.1 * nod)
    head.rotateY(-0.14 * assist)
    childHead.rotateX(-0.11 * nod)
  }
}

function yellowDeparture(scene: T.Scene): Motion {
  const rider = part(scene, 'clean-yellow-civil')!
  const head = part(rider, 'head')!
  const rear = part(scene, 'wheel-rear')!
  const front = part(scene, 'wheel-front')!
  const bases = [front, rear].map((wheel) => wheel.quaternion.clone())
  return (phase) => {
    const check = Math.sin(Math.PI * ease(phase, 0.15, 0.58))
    const drive = ease(phase, 0.54, 0.98)
    head.rotateY(0.39 * check - 0.29 * drive)
    head.rotateX(-0.07 * check + 0.15 * drive)
    rider.rotateX(0.085 * drive)
    for (const [i, wheel] of [front, rear].entries()) {
      wheel.quaternion.copy(bases[i])
      wheel.rotateZ(-0.89 * drive)
    }
  }
}

function greenChecksCrate(scene: T.Scene): Motion {
  const actor = part(scene, 'clean-green-civil')!
  const head = part(actor, 'head')!
  return (p) => {
    const load = Math.sin(Math.PI * ease(p, 0.02, 0.72))
    const react = ease(p, 0.62, 0.96)
    actor.position.y -= 0.085 * load
    actor.position.z += 0.061 * load
    actor.rotateX(0.133 * load)
    head.rotateX(0.2 * load)
    head.rotateY(-0.28 * react)
    head.rotateZ(0.052 * react)
  }
}

function purpleReads(scene: T.Scene): Motion {
  const actor = part(scene, 'clean-purple-civil')!
  const screen = part(scene, 'ecran-purple')!
  const head = part(actor, 'head')!
  const arm = reachJoint(actor, 'arm', 'right')
  const wrist = new T.Vector3()
  const standby = new T.Vector3()
  return (_, time) => {
    const read = ease(time, 0.67, 1.28)
    const mark = ease(time, 0.78, 1.22)
    arm.end.getWorldPosition(standby)
    screen.getWorldPosition(wrist)
    wrist.add(v(-0.15, -0.19, 0.04)).lerp(standby, 1 - 0.68 * mark)
    arm.aim(wrist, v(-0.39, 0.92, 0.62))
    orient(arm.end, new T.Euler(-1.28 + 0.29 * mark, 1.34, 0.13, 'YXZ'))
    head.rotateX(-0.17 * read)
    head.rotateY(0.12 * read)
  }
}

function orangeInspect(scene: T.Scene): Motion {
  const actor = part(scene, 'clean-orange-civil')!
  const prop = part(scene, 'crochet-orange-atelier')!
  const arm = reachJoint(actor, 'arm', 'right')
  const head = part(actor, 'head')!
  const wrist = new T.Vector3()
  const standby = new T.Vector3()
  return (_, time) => {
    const feel = ease(time, 0.47, 0.97) * (1 - ease(time, 1.17, 1.68))
    const look = ease(time, 0.41, 0.84) * (1 - ease(time, 1.17, 1.65))
    prop.rotateZ(0.17 * feel)
    arm.end.getWorldPosition(standby)
    prop.localToWorld(wrist.set(0.032, 0.126, 0.013))
    wrist.lerp(standby, 1 - feel * 0.8)
    arm.aim(wrist, v(0.31, 1.05, 0.63))
    head.rotateX(0.15 * look)
    head.rotateY(-0.29 * look)
  }
}

const portraits: Record<string, (scene: T.Scene) => Motion> = {
  'P3-01': redPass,
  'P1-04': pinkWaits,
  'P3-03': blueOffersCup,
  'P1-08': yellowDeparture,
  'P2-01': greenChecksCrate,
  'P1-06': purpleReads,
  'P1-02': orangeInspect,
}

export function v5Portrait(scene: T.Scene, id: string, effects: Motion[]) {
  const build = portraits[id]
  if (build) effects.push(build(scene))
}
