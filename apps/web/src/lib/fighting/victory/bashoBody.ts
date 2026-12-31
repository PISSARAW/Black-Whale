import { humanAnimationRig } from '@black-whale/scene-kit/tour/humanAnimation'
import { applyFightPose, borrowFightRig } from '@black-whale/clash/fightRig'
import type { Turn } from '@black-whale/clash/fightPose'
import type { VictoryActor, VictoryContext } from './types'
import { bashoBeat, BASHO_TIMING as T } from './bashoTrack'
import { ease } from '@black-whale/clash/victory/resources'

function chest(context: VictoryContext, actor: VictoryActor, turn: Turn) {
  const human = humanAnimationRig(actor.root.children[0])
  if (!human) throw new Error('Basho requires native fighting anatomy')
  const { rig, restore } = borrowFightRig(human)
  context.save(rig.chest)
  context.save(human.head)
  context.defer(restore)
  applyFightPose(rig, { chest: turn }, 1)
  actor.root.updateWorldMatrix(true, true)
}
export function bashoBodies(context: VictoryContext, slip: number) {
  const beat = bashoBeat(context.age)
  const recoil = ease(beat.delta / 5) * (1 - ease(Math.max(0, beat.delta - 5) / 38))
  const reach = ease((context.age - T.dodge + 13) / 29) * (1 - ease((context.age - 794) / 29))
  const breath = Math.sin(context.age * 0.052) * 0.016
  chest(context, context.hero, [
    breath + beat.extension * 0.12 - slip * 0.14,
    -beat.extension * 0.23 + slip * 0.08,
    -slip * 0.17,
  ])
  chest(context, context.victim, [
    recoil * 0.28 - reach * 0.15,
    reach * 0.27 + recoil * 0.13,
    recoil * 0.08,
  ])
}
