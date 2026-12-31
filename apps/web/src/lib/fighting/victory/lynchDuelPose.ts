import { Vector3 } from 'three'
import { localToHead } from './pose'
import { guardHand } from './personalGuardStaging'
import { nativeVictoryFall } from './nativeFall'
import { ease } from '@black-whale/clash/victory/resources'
import type { VictoryActor, VictoryContext } from './types'
import { lynchTorso } from './lynchBody'
import { lynchTorsoContact, placeLynchActor } from './lynchStaging'
import type { LynchPlan } from './lynchPlan'
import { LYNCH_TIMING as T, type LynchScene } from './lynchTiming'

function handMark(actor: VictoryActor, side: 'left' | 'right') {
  const stride = actor.height / 1.8
  const sideSign = side === 'left' ? -1 : 1
  return localToHead(actor, new Vector3(sideSign * 0.18, -0.42, 0.24).multiplyScalar(stride))
}

function raisedGuard(actor: VictoryActor, target: Vector3, weight: number) {
  guardHand(actor, 'left', handMark(actor, 'left').lerp(target, weight))
  guardHand(actor, 'right', handMark(actor, 'right').add(new Vector3(0, weight * 0.08, 0)))
}

function preparation(
  attacker: VictoryActor,
  plan: LynchPlan,
  cycle: { time: number; strike: number; checked: boolean },
) {
  const { time, strike, checked } = cycle
  const mark = handMark(attacker, plan.hand)
  const orbit = ease((time - 0.07) / 0.14) * (1 - ease((time - 0.41) / 0.12))
  if (plan.technique === 'cyclotron') {
    const theta = time * 35
    mark.y += Math.sin(theta) * orbit * 0.24
    mark.x += Math.cos(theta) * orbit * 0.17
  } else {
    mark.z += plan.sidestep * orbit * (checked ? 0.3 : 1)
    mark.y += orbit * (0.08 + plan.lift)
  }
  mark.y += 0.045 * strike
  return mark
}

function planFall(context: VictoryContext, scene: LynchScene) {
  if (scene.kind === 'reversal') {
    if (context.age <= T.reversedContact) return
    return nativeVictoryFall(context, {
      start: T.reversedContact + 1,
      velocityX: -11,
      velocityY: 16,
    })
  }
  if (scene.kind !== 'reconstruction' || scene.step !== 0 || scene.time <= 0.5) return
  const start = T.contacts[0] + 8
  const strike = Math.ceil(start + (T.revealEnds[0] - start) * 0.5)
  return nativeVictoryFall(
    { ...context, victim: context.hero, frame: { ...context.frame, loser: context.frame.winner } },
    { start: strike, velocityX: -11, velocityY: 16 },
  )
}

function exchangeBeat(context: VictoryContext, scene: LynchScene, plan: LynchPlan) {
  const { hero, victim } = context
  const { time, step, imagined, kind } = scene
  const reversed = kind === 'reversal'
  const attacker = reversed ? hero : victim
  const defender = reversed ? victim : hero
  const accepted = !imagined && !reversed && step === 0
  const checked = !imagined && !reversed && step !== 0
  const wind = 0.21 * plan.tempo
  const strike = ease((time - 0.5 + wind) / wind) * (1 - ease((time - 0.545) / 0.23))
  const lean = ease((time - 0.15) / 0.4) * (1 - ease((time - 0.58) / 0.31))
  return { attacker, defender, reversed, accepted, checked, strike, lean, time, step }
}
type Exchange = ReturnType<typeof exchangeBeat>

function blockDuel(centre: number, beat: Exchange, plan: LynchPlan) {
  const { attacker, defender, time, checked, lean } = beat
  const distance = Math.min(0.65, 0.38 + defender.width * 0.19)
  placeLynchActor(attacker, {
    x: centre + 0.06 + plan.distance,
    z: 0.11,
    yaw: -Math.PI / 2,
    dip: 0.04 + lean * 0.047,
    motion: {
      x: -(plan.distance - distance / 2) * (checked ? 0.83 : 1),
      z: -0.085,
      phase: (time - 0.04) / 0.43,
      lead: plan.hand === 'left' ? 0 : 1,
    },
  })
  placeLynchActor(defender, {
    x: centre + 0.06 - distance / 2,
    z: -0.04,
    yaw: Math.PI / 2,
    dip: 0.04 + (checked ? lean * 0.115 : 0.02),
    motion: {
      x: checked ? 0.13 : -0.095,
      z: checked ? plan.sidestep : -0.035,
      phase: (time - 0.22) / 0.41,
      lead: plan.sidestep < 0 ? 1 : 0,
    },
  })
}

function actDuel(beat: Exchange, plan: LynchPlan, target: Vector3) {
  const { attacker, defender, checked, time, step, strike, lean } = beat
  const attackHand = preparation(attacker, plan, { time, strike, checked })
  guardHand(
    attacker,
    plan.hand,
    attackHand.lerp(target, strike * (checked && step === 2 ? 0.54 : 1)),
  )
  const offHand = plan.hand === 'right' ? 'left' : 'right'
  guardHand(attacker, offHand, handMark(attacker, offHand))
  const intercept = handMark(defender, 'left').lerp(target, 0.55)
  raisedGuard(defender, intercept, checked ? lean * 0.89 : 0.22)
  if (checked && step > 0) {
    const reply = ease((time - 0.27) / 0.25) * (1 - ease((time - 0.62) / 0.27))
    const opening = lynchTorsoContact(attacker, 1)
    guardHand(
      defender,
      'right',
      handMark(defender, 'right').lerp(opening, reply * (step === 2 ? 0.82 : 0.61)),
    )
  }
}

export function lynchDuelPose(context: VictoryContext, scene: LynchScene, plan: LynchPlan) {
  const beat = exchangeBeat(context, scene, plan)
  const { attacker, defender, accepted, checked, strike, lean } = beat
  blockDuel(context.centre, beat, plan)
  lynchTorso(context, attacker, [strike * 0.15, strike * 0.23, plan.sidestep * lean * 0.18])
  const reaction = checked ? lean * 0.08 : strike * 0.2
  lynchTorso(context, defender, [
    -reaction,
    -reaction * 0.6,
    checked ? plan.sidestep * lean * 0.52 : 0,
  ])
  const shoulder = attacker.root
    .getObjectByName(`shoulder-${plan.hand}`)!
    .getWorldPosition(new Vector3())
  const target = lynchTorsoContact(defender, -1, shoulder.y - 0.17 + plan.lift)
  if (checked) target.z -= plan.sidestep * 0.88
  actDuel(beat, plan, target)

  const hand = attacker.root.getObjectByName(`hand-${plan.hand}`)!.getWorldPosition(new Vector3())
  const fall = planFall(context, scene)
  return { contact: target, hand, fall, checked, accepted }
}
