import { PointLight, Vector3 } from 'three'
import { casinoPrince } from '$lib/tour/casinoEncounterBlocking'
import { CASINO_SPACE } from '$lib/tour/casinoLayout'
import { floorOf, theShip } from '$lib/tour/blueprint'
import { standingSurface } from '$lib/tour/standingSurface'
import { reachHumanLimb } from '@black-whale/scene-kit/tour/humanLimbReach'
import { WALK_STRIDE_METRES, WALK_STRIDE_SECONDS } from '@black-whale/scene-kit/tour/humanWalk'
import { ease, filmActor, mix, type Actor } from './actors'
import { mark, seated, type Casino } from './casino'
import { point } from './stage'
import { fallenGear, stageBody } from './props'
import { clearSteps, groundPose, lockStride, stepPath, travelYaw } from './cinemaContact'

const ship = theShip()
const room = ship.spaces.get(CASINO_SPACE)!
const deck = ship.plans.get(room.tierId)!
const base = floorOf(room, deck.tier)
const approach = mark(casinoPrince)

export const PROLOGUE_DURATION = 20
export const EMPTY_CHAIR = 17

export function terraceHeight(x: number, z: number): number {
  return standingSurface(deck, [x - 49, z + 30], room) - base
}

const approachTrack = stepPath(
  [
    point(-0.46, 0, -10.96),
    point(-0.79, 0, -8.81),
    point(-0.73, 0, -7.86),
    point(-0.33, 0, -1.85),
    point(-1.12, 0, -0.05),
    approach,
  ],
  ({ x, z }) => terraceHeight(x, z),
)

function stretchHand(actor: Actor) {
  const arm = actor.rig.arms[0]
  const hinge = actor.joints.elbows[0]
  const end = actor.joints.hands[0]
  const target = point(-0.21, 0.845, -9.44)
  reachHumanLimb({ root: arm, hinge, end }, target, { pole: point(0.42, 0.89, -9.09) })
  end.updateWorldMatrix(true, true)
  return end.getWorldPosition(point())
}

export function setPrologue(s: Casino) {
  const guard = filmActor('royal-patrol-opening', s.scene, { room: s.id, guard: true })
  stageBody(guard, { at: [0.57, 0.8, -9.41], yaw: 1.28, pose: 'back' })
  const hand = stretchHand(guard)
  stageBody(s.patrol[0], { at: [-2.62, 0.8, -8.68], yaw: 1.05, pose: 'back' })
  stageBody(s.patrol[1], { at: [2.89, 1.2, -4.54], yaw: 2.09, pose: 'front' })
  for (const soldier of [guard, ...s.patrol]) {
    const { x, z } = soldier.root.position
    fallenGear(s.scene, soldier, terraceHeight(x, z))
  }
  for (const [position, colour, strength] of [
    [point(0.5, 2.16, -10.5), 0xffc98e, 7.0],
    [point(2.0, 2.75, -7.45), 0x8aaccb, 4.6],
    [point(-1.4, 3.52, -3.05), 0xecc39a, 8.0],
  ] as const) {
    const light = new PointLight(colour, strength, 7.5, 1.85)
    light.position.copy(position)
    s.scene.add(light)
  }
  return { ...s, hand }
}

export type Prologue = ReturnType<typeof setPrologue>

function princePlace(t: number) {
  const stepOver = 0.57 * ease(t, 0.3, 1.65) + 0.43 * ease(t, 2.43, 3.35)
  const clearGuard = ease(t, 3.8, 5.03)
  const climb = ease(t, 7.18, 11.88)
  const close = ease(t, 13.37, 16.79)
  const [, a, b, c] = approachTrack.marks
  const steps =
    a! * stepOver + (b! - a!) * clearGuard + (c! - b!) * climb + (approachTrack.length - c!) * close
  const at = approachTrack.sample(steps)
  const floor =
    [-0.18, 0, 0.18].reduce((sum, offset) => sum + approachTrack.sample(steps + offset).y, 0) / 3
  return { at, steps, close, floor }
}

function movePrince(s: Prologue, t: number) {
  const { at, steps, close, floor } = princePlace(t)
  const gazeDown = ease(t, 1.0, 3.4) * (1 - ease(t, 5.99, 7.45))
  const hears = ease(t, 6.42, 7.12) * (1 - ease(t, 8.3, 9.1))
  const still = ease(t, 16.25, 16.79)
  s.prince.root.position.copy(at)
  s.prince.root.position.y = floor
  const walkingYaw = travelYaw(approachTrack, steps, 0)
  s.prince.root.rotation.y = mix(walkingYaw, 1.51, ease(t, 15.45, 16.79))
  const motion = (rig: Actor['rig']) => {
    rig.head.rotation.x += 0.24 * gazeDown - 0.13 * hears
    rig.head.rotation.y += 0.34 * gazeDown - 0.2 * hears
    rig.figure.rotation.x += 0.13 * gazeDown - 0.037 * still
    rig.arms[1].rotation.set(0.09, 0.03, -0.15)
    s.prince.joints.elbows[1].rotation.x = -0.18
    rig.arms[0].rotation.x -= 0.14 * gazeDown
  }
  const walking = t < 5.15 || (t >= 7.18 && t < 11.88) || (t >= 13.37 && t < 16.79)
  s.prince.play(t, walking ? 'walk' : 'idle', {
    motion,
    strideClock: (steps / WALK_STRIDE_METRES) * WALK_STRIDE_SECONDS,
  })
  if (walking) {
    const easeOut = t < 5.15 ? 1 - ease(t, 4.75, 5.13) : 1
    lockStride(s.prince, steps, { track: approachTrack, weight: Math.min(easeOut, 1 - still) })
  } else groundPose(s.prince, at.y)
  clearSteps(s.prince, approachTrack.floor)
  s.prince.rig.head.rotation.y += 0.19 * hears + 0.22 * close * (1 - still)
  s.prince.face(t, { eye: 0.98 - 0.24 * still, brow: 0.25 * gazeDown, mouthPress: 0.24 })
}

function rollBall(s: Prologue, t: number) {
  const angle = Math.PI + (t - 12.68) * 1.35
  const radius = mix(0.94, 0.79, ease(t, 10, 20))
  s.ball.position.set(radius * Math.sin(angle), 3.337, 3.68 + radius * Math.cos(angle))
  s.ball.visible = true
  s.reflection.position.copy(s.ball.position).add(new Vector3(0.06, 0.11, -0.15))
  s.reflection.visible = true
}

export function posePrologue(s: Prologue, t: number) {
  s.player.root.visible = t < EMPTY_CHAIR
  s.hisoka.root.visible = s.image.root.visible = s.card.visible = false
  s.prince.root.visible = true
  s.key.intensity = 0.47
  seated(s.player, t - 12.19)
  movePrince(s, t)
  rollBall(s, t)
}
