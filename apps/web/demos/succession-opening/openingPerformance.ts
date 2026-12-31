import * as T from 'three'
import { filmActor } from '../fighting-tserriednich-hisoka/actors'
import { humanHandRig, type HumanHandPose } from '@black-whale/scene-kit/tour/humanHandRig'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { actor, flat, receiveLight } from './stage'
import type { Actor } from '../../src/lib/scenery/princes/shots'

type OpeningActor = ReturnType<typeof actor>
export const ease = T.MathUtils.smoothstep

function beat(time: number, marks: [number, number, number, number]) {
  const [start, peak, release, end] = marks
  return ease(time, start, peak) * (1 - ease(time, release, end))
}

function armPose(model: OpeningActor, side: 'left' | 'right', amount: number) {
  const shoulder = model.root.getObjectByName(`shoulder-${side}`)
  const elbow = model.root.getObjectByName(`elbow-${side}`)
  const hand = model.root.getObjectByName(`hand-${side}`)
  if (shoulder) {
    shoulder.rotation.x -= amount * 0.88
    shoulder.rotation.z += (side === 'left' ? -0.13 : 0.13) * amount
  }
  if (elbow) elbow.rotation.x -= amount * 0.94
  if (hand) humanHandRig(hand)?.pose('relaxed', amount)
}

function face(model: OpeningActor, options: { yaw: number; nod?: number; lean?: number }) {
  model.head.rotation.y += options.yaw
  model.head.rotation.x += options.nod ?? 0
  model.head.rotation.z += options.lean ?? 0
}

function shiftWeight(model: OpeningActor, amount: number) {
  const torso = model.root.getObjectByName('torso')
  if (torso) {
    torso.rotation.z += amount * 0.1
    torso.rotation.y -= amount * 0.21
  }
}

function walkSteps(model: OpeningActor, distance: number, weight: number) {
  for (const [index, side] of ['left', 'right'].entries()) {
    const hip = model.root.getObjectByName(`hip-${side}`)
    const knee = model.root.getObjectByName(`knee-${side}`)
    const step = Math.sin(distance * 11 + Math.PI * index) * weight
    if (hip) hip.rotation.x += 0.39 * step
    if (knee) knee.rotation.x += Math.max(0, -step * 0.5)
  }
}

function attachGoblet(king: OpeningActor) {
  const gold = new T.MeshStandardMaterial({ color: 0xc49b61, metalness: 0.58, roughness: 0.27 })
  const goblet = new T.Group()
  const pieces = [
    { radius: 0.043, bottom: 0.05, height: 0.02, y: 0 },
    { radius: 0.012, bottom: 0.012, height: 0.09, y: 0.042 },
    { radius: 0.057, bottom: 0.032, height: 0.078, y: 0.103 },
  ]
  for (const piece of pieces) {
    const mesh = new T.Mesh(
      new T.CylinderGeometry(piece.radius, piece.bottom, piece.height, 16),
      gold,
    )
    mesh.position.y = piece.y
    goblet.add(mesh)
  }
  const hand = king.root.getObjectByName('hand-right')!
  hand.add(goblet)
  goblet.position.set(0.006, -0.102, 0.035)
  return () => {
    humanHandRig(hand)?.pose('fist', 0.64)
    goblet.quaternion.copy(hand.getWorldQuaternion(new T.Quaternion()).invert())
  }
}

export function playBanquet(scene: T.Scene, king: OpeningActor, guests: Actor[]) {
  const cast = guests.map((guest) => {
    const model = actor(scene, guest)
    receiveLight(model.root)
    return model
  })
  const [benjamin, camilla, zhang, tserriednich, tubeppa, halkenburg, kacho, fugetsu] = cast
  const byId = new Map(guests.map(({ id }, index) => [id, cast[index]]))
  const oito = byId.get('queen-oito')!
  const woble = byId.get('prince-woble')!
  const goblet = attachGoblet(king)
  return (time: number) => {
    king.update(time)
    cast.forEach((guest) => guest.update(time))
    woble.root.position.copy(oito.root.localToWorld(new T.Vector3(0.1, 1.23, 0.27)))
    woble.root.rotation.y = oito.root.rotation.y
    face(oito, { nod: 0.16 * beat(time, [2.1, 2.7, 3.43, 3.92]), yaw: -0.12 })
    const toast = beat(time + 0.78, [0.05, 1.55, 2.52, 4.41])
    armPose(king, 'right', toast)
    face(king, { yaw: 0.13 * toast, nod: 0.11 * toast })
    goblet()
    face(benjamin, { yaw: 0.45 * ease(time, 1.06, 1.86) })
    face(camilla, { yaw: -0.46 * beat(time, [0.67, 1.34, 2.03, 2.9]), lean: -0.08 * toast })
    face(zhang, { yaw: 0.31 * toast, nod: 0.2 * beat(time, [1.71, 2.07, 2.22, 2.71]) })
    face(tserriednich, { yaw: -0.42 * ease(time, 1.96, 3.05) })
    armPose(tubeppa, 'right', 0.37 * toast)
    face(halkenburg, { yaw: 0.32 * toast, nod: 0.14 * beat(time, [2.4, 2.79, 2.95, 3.38]) })
    shiftWeight(kacho, beat(time, [0.36, 0.95, 1.97, 2.7]))
    shiftWeight(fugetsu, -beat(time, [0.66, 1.25, 2.2, 2.96]))
    face(kacho, { yaw: 0.62 * beat(time, [0.36, 0.95, 1.97, 2.7]), lean: 0.12 * toast })
    const seesEmptyPlace = ease(time, 2.62, 3.19)
    face(fugetsu, {
      yaw: -0.51 * beat(time, [0.66, 1.25, 2.2, 2.96]) - 0.24 * seesEmptyPlace,
      nod: 0.14 * seesEmptyPlace,
      lean: -0.08 * toast,
    })
  }
}

export function playCheckpoint(cast: OpeningActor[], doors: T.Group[]) {
  const [babimyna, furykov, musse, bill, hanzo] = cast
  return (time: number) => {
    const halt = beat(time, [0.58, 1.2, 2.28, 2.94])
    const cleared = ease(time, 2.53, 3.96)
    cast.forEach((person) => person.update(time))
    const distance = 0.41 * ease(time, 0, 0.86) + 0.33 * cleared
    bill.root.position.x = -0.92 - distance
    const walking = beat(time, [0, 0.23, 0.52, 0.85]) + beat(time, [2.54, 2.85, 3.55, 3.99])
    walkSteps(bill, distance, walking)
    bill.root.rotation.y = -1.53 + 0.41 * halt
    face(bill, { yaw: -0.36 * halt, nod: 0.16 * halt })
    face(hanzo, { yaw: -0.52 * beat(time, [0.24, 0.98, 1.93, 2.53]) })
    armPose(furykov, 'right', 0.99 * halt)
    face(furykov, { yaw: -0.32 * halt })
    face(babimyna, { yaw: 0.39 * halt, nod: 0.1 * cleared })
    face(musse, { yaw: -0.38 * cleared })
    doors.forEach((door, index) => {
      door.position.z = (index === 0 ? -1 : 1) * (0.25 * cleared)
    })
  }
}

function reachSnack(
  actor: ReturnType<typeof filmActor>,
  side: 'left' | 'right',
  options: { target: T.Vector3; pose: HumanHandPose },
) {
  const hand = actor.root.getObjectByName(`hand-${side}`)!
  const elbow = actor.root.getObjectByName(`elbow-${side}`)!
  const index = side === 'right' ? 1 : 0
  const shoulder = actor.rig.arms[index]
  const pole = actor.root.localToWorld(new T.Vector3(index ? 0.62 : -0.55, 0.48, 0.45))
  reachHumanLimb({ root: shoulder, hinge: elbow, end: hand }, options.target, { pole })
  humanHandRig(hand)?.pose(options.pose, 0.82)
  return hand
}

export function cinemaPerformance(scene: T.Scene, bowl: T.Object3D) {
  const double = filmActor('bonolenov-ndongo', scene, {
    bonolenovDisguise: 'hisoka',
    room: 'tier-3-cineplex-entrance-concourse',
    pose: 'seated',
  })
  double.root.position.set(7.84, 0.15, -10.07)
  double.root.rotation.y = 1.09
  const kernel = new T.Mesh(new T.IcosahedronGeometry(0.018, 1), flat(0xc8ab7d))
  scene.add(kernel)
  return {
    root: double.root,
    update(time: number) {
      const notice = beat(time, [0.78, 1.54, 2.7, 3.91])
      const pick = beat(time, [0.05, 0.58, 1.88, 2.73])
      const bite = ease(time, 0.62, 1.37)
      double.play(time, 'seated')
      double.rig.head.rotation.y -= 0.73 + 0.12 * notice
      double.rig.head.rotation.x += 0.17 * pick * (1 - bite)
      double.face(time, {
        eye: 0.71 + notice * 0.2,
        jaw: 0.1 * beat(time, [1.15, 1.34, 1.5, 1.83]),
      })
      for (const knee of double.rig.knees) knee.rotation.x -= 0.29
      const support = double.root.localToWorld(new T.Vector3(-0.2, 0.67, 0.25))
      const palm = reachSnack(double, 'left', { target: support, pose: 'relaxed' })
      palm.getWorldPosition(bowl.position)
      bowl.position.y += 0.082

      const mouth = double.root.getObjectByName('face-mouth')!.getWorldPosition(new T.Vector3())
      const rest = double.root.localToWorld(new T.Vector3(0.19, 0.64, 0.32))
      const target = bowl.position.clone().add(new T.Vector3(0, 0.084, 0))
      target.lerp(mouth.add(new T.Vector3(0.038, -0.022, 0.033)), bite)
      const hand = reachSnack(double, 'right', { target: rest.lerp(target, pick), pose: 'book' })
      hand.getWorldPosition(kernel.position)
      kernel.position.add(new T.Vector3(-0.01, 0.007, 0.023))
      kernel.visible = time >= 0.57 && time < 1.48
    },
  }
}
