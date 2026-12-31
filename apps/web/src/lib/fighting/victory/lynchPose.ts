import { Vector3 } from 'three'
import type { VictoryActor, VictoryContext } from './types'
import { localToHead } from './pose'
import { guardHand } from './personalGuardStaging'
import { nativeVictoryFall } from './nativeFall'
import { ease } from '@black-whale/clash/victory/resources'
import { lynchBeat, lynchScene, LYNCH_TIMING as T } from './lynchTiming'
import { lynchPlan, type LynchPlan } from './lynchPlan'
import { lynchHome, lynchTorsoContact, placeLynchActor } from './lynchStaging'
import { lynchTorso } from './lynchBody'
import { lynchDuelPose } from './lynchDuelPose'

interface LynchActorPose {
  contact: Vector3
  hand: Vector3
  fall?: ReturnType<typeof nativeVictoryFall>
  checked?: boolean
}

function relaxedHand(actor: VictoryActor, side: 'left' | 'right', raise: number) {
  const sign = side === 'left' ? -1 : 1
  return localToHead(
    actor,
    new Vector3(sign * 0.17, -0.83 + raise * 0.41, 0.08 + raise * 0.17).multiplyScalar(
      actor.height / 1.8,
    ),
  )
}

function retreatLynch(age: number) {
  return (
    ease((age - T.revealEnds[3]) / (T.exchange - T.revealEnds[3])) *
    (1 - ease((age - (T.exchange + T.takeFrames * 6)) / 20))
  )
}

function questioningSteps(age: number, x: number, cross: number) {
  if (age >= T.answer) return { x, z: 0.03, phase: cross, lead: 1 }
  return { x: -0.41, z: -0.045, phase: retreatLynch(age), lead: 1 }
}

function interrogate(context: VictoryContext, beat: ReturnType<typeof lynchBeat>, plan: LynchPlan) {
  const { hero, victim, age } = context
  const home = lynchHome(context)
  const short = Math.max(0, hero.height - victim.height - 0.08)
  const cross = (age - T.answer - 32) / (T.reversal - T.answer - 32)
  const transfer = ease(cross)
  const arc = Math.sin(Math.PI * transfer)
  const reversalDistance = Math.min(0.65, 0.38 + victim.width * 0.19)
  const leftMark = context.centre + 0.06 - reversalDistance / 2
  const rightMark = context.centre + 0.06 + plan.distance
  placeLynchActor(hero, {
    x: home.x,
    z: 0.08 + 0.36 * arc,
    yaw: Math.PI / 2 - 0.32 * (1 - ease(age / 75)) - Math.PI * ease((cross - 0.44) / 0.56),
    dip: 0.04 + Math.min(0.13, short * 0.28) + 0.07 * (1 - ease(age / 118)),
    motion: questioningSteps(age, rightMark - home.x, cross),
  })
  placeLynchActor(victim, {
    x: home.rivalX,
    z: 0.02 - 0.23 * arc,
    yaw: -Math.PI / 2 + Math.PI * ease((cross - 0.44) / 0.56),
    dip: 0.044 + 0.33 * (1 - ease(age / 108)),
    motion: { x: leftMark - home.rivalX, z: -0.06, phase: cross, lead: 0 },
  })
  const hit = ease(beat.delta / 5) * (1 - ease((beat.delta - 7) / 29))
  lynchTorso(context, hero, [
    beat.extension * 0.12,
    beat.extension * (beat.side === 'right' ? -0.23 : 0.18),
    0,
  ])
  lynchTorso(context, victim, [0.37 * (1 - ease(age / 105)) + hit * 0.29, hit * 0.14, 0])
  const shoulder = hero.root
    .getObjectByName(`shoulder-${beat.side}`)!
    .getWorldPosition(new Vector3())
  const contact = lynchTorsoContact(victim, 1, shoulder.y - 0.2)
  const lift = ease(age / 28) * (1 - ease((age - 90) / 24))
  const guard = ease(age / 99)
  for (const side of ['left', 'right'] as const) {
    const target = relaxedHand(hero, side, guard * 0.63)
    if (side === 'left') target.lerp(contact.clone().add(new Vector3(-0.08, 0.16, 0.028)), lift)
    if (side === beat.side) target.lerp(contact, beat.extension)
    guardHand(hero, side, target)
    guardHand(victim, side, relaxedHand(victim, side, 0.34 + 0.4 * hit))
  }
  return {
    contact,
    hand: hero.root.getObjectByName(`hand-${beat.side}`)!.getWorldPosition(new Vector3()),
  }
}

function ending(context: VictoryContext, beat: ReturnType<typeof lynchBeat>) {
  const { hero, victim, age, centre } = context
  const laugh = ease((age - T.laugh) / 8) * (1 - ease((age - T.verdict + 3) / 26))
  const lower = ease((age - T.down) / 52) * (1 - ease((age - T.contacts[5] - 8) / 47))
  const stand = ease((age - T.contacts[5] - 12) / 50)
  placeLynchActor(victim, { x: centre - 0.26, z: -0.075, yaw: Math.PI / 2, dip: 0.035 })
  const fall = nativeVictoryFall(context, {
    start: T.reversedContact + 1,
    velocityX: -11,
    velocityY: 16,
  })
  const contact = lynchTorsoContact(victim, -1)
  placeLynchActor(hero, {
    x: contact.x + 0.39 - beat.extension * 0.09,
    z: 0.07,
    yaw: -Math.PI / 2 + 1.17 * stand,
    dip: 0.035 + lower * 0.29 + beat.extension * 0.24,
    motion: { x: 0.42, z: -0.06, phase: stand, lead: 0 },
  })
  lynchTorso(context, hero, [
    lower * 0.22 + beat.extension * 0.44 + 0.051 * Math.sin(age * 0.28) * laugh,
    -beat.extension * 0.09,
    0,
  ])
  const right = relaxedHand(hero, 'right', 0.42 * lower).lerp(contact, beat.extension)
  guardHand(hero, 'right', right)
  guardHand(hero, 'left', relaxedHand(hero, 'left', laugh * 0.7))
  const hand = hero.root.getObjectByName('hand-right')!.getWorldPosition(new Vector3())
  return { contact, hand, fall, laugh }
}

export function lynchPose(context: VictoryContext) {
  const { state, frame, age } = context
  const scene = lynchScene(age)
  const beat = lynchBeat(age)
  const plan = lynchPlan(state[frame.loser].id)
  const acting = scene.kind !== 'present'
  const pose: LynchActorPose = acting
    ? lynchDuelPose(context, scene, plan)
    : age >= T.down
      ? ending(context, beat)
      : interrogate(context, beat, plan)
  return { pose, scene, plan, beat }
}

export type LynchPose = ReturnType<typeof lynchPose>
