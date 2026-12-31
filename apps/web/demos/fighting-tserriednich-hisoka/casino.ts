import * as THREE from 'three'
import {
  casinoHisokaOnFloor,
  casinoHisokaPerched,
  casinoHisokaSeated,
  casinoPrince,
  casinoPrinceClear,
} from '$lib/tour/casinoEncounterBlocking'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import type { MangaCastStaging } from '$lib/tour/mangaViewModel'
import {
  cardInHand,
  ease,
  eyeTarget,
  filmActor,
  mix,
  peak,
  pistolInHand,
  type Actor,
} from './actors'
import { filmRoom, point } from './stage'
import { drinkCan, shoulderBag, throatMark } from './props'

export const mark = (body: MangaCastStaging, floor = 1.6) =>
  point(body.at[0] + 49, floor + (body.floorOffset ?? 0), body.at[1] - 30)

const princeId = 'prince-tserriednich'
const start = mark(casinoPrince).add(point(-0.74, 0, -1.03))
const seat = mark(casinoHisokaSeated, 1.78)
const princeMark = mark(casinoPrince)
const perch = mark(casinoHisokaPerched)
const floor = mark(casinoHisokaOnFloor)
const clear = mark(casinoPrinceClear)

function setAt(actor: Actor, at: THREE.Vector3, yaw: number) {
  actor.root.position.copy(at)
  actor.root.rotation.y = yaw
}

export function seated(actor: Actor, t: number) {
  const press = peak(t, [2.11, 2.38, 2.55])
  setAt(actor, seat, 0)
  actor.play(t, 'seated', (rig) => {
    rig.figure.rotation.x += 0.08 + 0.06 * press
    rig.head.rotation.x = 0.15 + 0.09 * press
    const drink = peak(t, [1.04, 1.63, 2.18])
    rig.arms[0].rotation.set(-0.54 - 0.57 * drink, 0.09, -0.2)
    rig.head.rotation.x -= 0.12 * drink
    rig.arms[1].rotation.set(-0.67 - press * 0.26, 0.04, -0.19)
    actor.joints.elbows[0].rotation.x = -1.06 - 0.45 * drink
    actor.joints.elbows[1].rotation.x = -1.22 + 0.36 * press
  })
  actor.face(t, { eye: 0.84, smile: 0.12 })
}

function fallingHisoka(actor: Actor, t: number) {
  const drop = ease(t, 0.27, 1.03)
  const depth = Math.min(1, Math.max(0, (t - 0.39) / 0.64))
  const load = peak(t, [0.42, 0.84, 1.06])
  const hit = peak(t, [0.86, 1.09, 1.37])
  const land = peak(t, [0.96, 1.08, 1.43])
  const lean = peak(t, [2.14, 2.59, 3.34])
  const at = perch.clone().lerp(floor, drop)
  at.y = mix(perch.y, floor.y, depth * depth) + 0.1 * peak(t, [0.16, 0.34, 0.51])
  setAt(actor, at, casinoHisokaOnFloor.heading!)
  actor.play(t, 'idle', (rig) => {
    rig.figure.position.y -= 0.18 * land + 0.17 * lean
    rig.figure.rotation.x += 0.23 * land + 0.28 * lean
    rig.figure.rotation.y += 0.64 * load - 0.6 * hit
    rig.head.rotation.x += 0.44 * lean - 0.2 * ease(t, 3.12, 3.65)
    rig.legs[0].rotation.x = -0.85 * load
    rig.legs[1].rotation.x = 0.31 * load
    rig.knees[0].rotation.x = 0.78 * load + 0.5 * land
    rig.knees[1].rotation.x = 0.41 * load + 0.58 * land
    rig.arms[1].rotation.set(-0.13 - 0.98 * hit - 0.45 * lean, 0.37 * hit, 0.49 * hit - 0.71 * load)
    actor.joints.elbows[1].rotation.x = -0.25 - 1.43 * load - 0.28 * lean
    rig.arms[0].rotation.z = 0.37 * load + 0.21 * land
  })
  const speaks = ease(t, 0.1, 0.16) * (1 - ease(t, 0.74, 0.9))
  actor.face(t, {
    eye: 0.87,
    smile: 0.06 + 0.15 * lean,
    gazeY: -0.021 * lean,
    jaw: speaks * (0.19 + 0.18 * Math.sin(t * 27) ** 2),
  })
  const across = ease(t, 0.86, 1.24)
  const hand = {
    root: actor.rig.arms[1],
    hinge: actor.joints.elbows[1],
    end: actor.joints.hands[1],
  }
  reachHumanLimb(
    hand,
    princeMark.clone().add(point(mix(-0.47, 0.28, across), 1.4, -0.13)),
    hit * 0.97,
  )
}

export function collapse(actor: Actor, t: number) {
  const buckle = ease(t, 0.06, 0.59)
  const fall = ease(t, 0.56, 1.16)
  actor.play(t, 'idle', (rig) => {
    rig.figure.position.y -= 0.56 * buckle - 0.6 * fall
    rig.figure.position.x += 0.3 * fall
    rig.figure.rotation.z += 1.49 * fall - 0.07 * buckle
    rig.figure.rotation.x += 0.24 * buckle - 0.19 * fall
    rig.head.rotation.x += 0.25 * buckle
    rig.legs[0].rotation.x = -0.97 * buckle + 0.63 * fall
    rig.legs[1].rotation.x = -0.78 * buckle + 0.54 * fall
    rig.knees[0].rotation.x = 1.8 * buckle - 1.34 * fall
    rig.knees[1].rotation.x = 1.64 * buckle - 1.22 * fall
    rig.arms[0].rotation.z = 0.64 * fall
    rig.arms[1].rotation.set(-0.98 * buckle + 0.51 * fall, 0, -0.6 * fall)
    actor.joints.elbows[1].rotation.x = -1.37 * buckle + 0.9 * fall
  })
  actor.face(t, { eye: 1 - 0.9 * fall, brow: 0.3 * buckle, effort: 0.51 * buckle * (1 - fall) })
}

function sidestep(actor: Actor, t: number) {
  const slide = ease(t, 0.86, 1.34)
  const lean = peak(t, [0.77, 1.12, 1.49])
  const crouch = ease(t, 1.11, 1.5) * (1 - 0.35 * ease(t, 3.08, 4.66))
  setAt(actor, princeMark.clone().lerp(clear, slide), mix(casinoPrince.heading!, -1.35, slide))
  actor.play(t, 'idle', (rig) => {
    rig.figure.position.y -= 0.42 * crouch
    rig.figure.rotation.z -= 0.51 * lean
    rig.figure.rotation.x -= 0.34 * lean - 0.28 * crouch
    rig.legs[0].rotation.x = -0.68 * crouch + 0.42 * lean
    rig.legs[1].rotation.x = -0.64 * crouch - 0.47 * lean
    rig.knees[0].rotation.x = 1.36 * crouch
    rig.knees[1].rotation.x = 1.12 * crouch + 0.34 * lean
    rig.arms[0].rotation.z = 0.65 * lean + 0.21 * crouch
    rig.arms[1].rotation.x = -0.29 * crouch - 0.53 * lean
    actor.joints.elbows[1].rotation.x = -1.1 * crouch
    rig.head.rotation.x += 0.1 * crouch + 0.19 * lean
  })
  actor.face(t, { eye: 1.06, brow: 0.38, gaze: -0.009, mouthPress: 0.41 })
}

export function casinoStage({ unmaskedPrince = false } = {}) {
  const room = filmRoom('casino')
  const { scene, id } = room
  const player = filmActor('hisoka', scene, { room: id, pose: 'seated' })
  const hisoka = filmActor('hisoka', scene, { room: id })
  const prince = filmActor(princeId, scene, { room: id, unmasked: unmaskedPrince })
  const image = filmActor(princeId, scene, {
    room: id,
    extra: princeId + ':projection',
    unmasked: unmaskedPrince,
  })
  const patrol = [
    filmActor('royal-patrol-1', scene, { room: id, guard: true }),
    filmActor('royal-patrol-2', scene, { room: id, guard: true }),
  ]
  setAt(patrol[0], point(-4.25, 1.6, -1.24), 0.4)
  setAt(patrol[1], point(2.64, 1.6, 0.3), 2.1)
  for (const guard of patrol) collapse(guard, 2.55)
  const card = cardInHand(hisoka)
  const wounds = [throatMark(prince), throatMark(image)]
  for (const body of [prince, image]) {
    pistolInHand(body)
    shoulderBag(body)
  }
  drinkCan(player)
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.049, 32, 24),
    new THREE.MeshStandardMaterial({ color: 0xaedbd7, metalness: 0.5, roughness: 0.21 }),
  )
  scene.add(ball)
  const reflection = new THREE.PointLight(0xa7f5db, 3.8, 0.8, 1.6)
  scene.add(reflection)
  return { ...room, player, hisoka, prince, image, patrol, card, ball, reflection, wounds }
}
export type Casino = ReturnType<typeof casinoStage>

export function casinoOpening(s: Casino, t: number) {
  s.key.intensity = 0.4
  const travel = ease(t, 1.18, 4.0)
  const vanish = 3.54
  s.player.root.visible = t < vanish
  s.prince.root.visible = t > 1.5
  s.hisoka.root.visible = t >= 4.51
  s.card.visible = false
  s.image.root.visible = false
  seated(s.player, t)
  s.prince.root.position.copy(start).lerp(princeMark, travel)
  s.prince.root.rotation.y = casinoPrince.heading! - 0.4 * ease(t, 4.9, 5.7)
  s.prince.play(t, t < 3.95 ? 'walk' : 'idle', (rig) => {
    rig.head.rotation.y -= 0.91 * ease(t, 4.72, 5.21)
    rig.head.rotation.x -= 0.3 * ease(t, 4.75, 5.61)
    rig.head.rotation.x += 0.11 * ease(t, 6.69, 7.14)
  })
  s.prince.face(t, { eye: 1 - 0.96 * ease(t, 6.91, 7.22), brow: 0.33, mouthPress: 0.43 })
  setAt(s.hisoka, perch, casinoHisokaPerched.heading!)
  s.hisoka.play(t, 'idle', (rig) => {
    rig.head.rotation.x += 0.2 * ease(t, 4.95, 5.72)
  })
  s.hisoka.face(t, { eye: 0.86, smile: 0.18 })
  const spin = t * 1.9 + 2.86
  const radius = 0.87 - 0.31 * ease(t, 1.3, 4.6)
  s.ball.position.set(
    Math.sin(spin) * radius,
    3.38 - 0.21 * ease(t, 4.37, 4.6),
    3.68 + Math.cos(spin) * radius,
  )
  s.ball.visible = t < 4.59
  s.reflection.position.copy(s.ball.position).add(point(0.09, 0.13, -0.23))
  s.reflection.visible = s.ball.visible
}

export function casinoExchange(s: Casino, t: number, replay: boolean) {
  s.player.root.visible = false
  s.ball.visible = s.reflection.visible = false
  s.hisoka.root.visible = s.prince.root.visible = true
  fallingHisoka(s.hisoka, t)
  s.key.intensity = 0.4 + 0.19 * peak(t, [0.94, 1.065, 1.22])
  s.card.visible = t >= 0.54
  const timeOfFall = t - 1.09
  setAt(s.image, princeMark, casinoPrince.heading!)
  collapse(s.image, timeOfFall)
  s.image.root.visible = replay && t > 1.01
  if (replay) sidestep(s.prince, t)
  else {
    setAt(s.prince, princeMark, casinoPrince.heading!)
    collapse(s.prince, timeOfFall)
  }
}

export function casinoAftermath(s: Casino, t: number) {
  casinoExchange(s, 4.7, true)
  const lookUp = peak(t, [0.16, 0.52, 1.2])
  const notice = ease(t, 1.02, 1.39)
  const leave = ease(t, 2.06, 3.8)
  const escape = ease(t, 2.87, 4.84)
  setAt(
    s.hisoka,
    floor.clone().add(point(0.15 * leave, 0, -1.48 * leave)),
    mix(1.23, Math.PI, leave),
  )
  s.hisoka.play(t, t > 2.17 ? 'walk' : 'idle', (rig) => {
    rig.head.rotation.x -= 0.29 * lookUp
    rig.head.rotation.y += 0.25 * notice * (1 - leave)
  })
  s.hisoka.face(t, { eye: 0.91 - 0.14 * notice, gazeY: 0.06 * lookUp, gaze: -0.018 * notice })
  s.card.visible = t < 2.2
  s.image.root.visible = t < 2.83
  if (t >= 4.42) {
    setAt(s.prince, point(-0.99, 0, 18.72 + 1.64 * ease(t, 4.42, 5.18)), 0)
    s.prince.play(t, 'walk')
    return
  }
  if (t < 2.92) return
  setAt(s.prince, clear.clone().add(point(-0.69 * ease(t, 2.93, 3.54), 0, 4.8 * escape)), 0.05)
  s.prince.play(t, 'walk', (rig) => {
    rig.figure.rotation.x += 0.21
    rig.figure.position.y -= 0.2 * (1 - ease(t, 2.96, 3.49))
  })
  s.prince.face(t, { eye: 1.06, brow: 0.28 })
}

export const hisokaEyes = (s: Casino) => eyeTarget(s.hisoka, -0.039)
