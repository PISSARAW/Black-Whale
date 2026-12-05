import { humanAnimationRig } from '../../tour/humanAnimation'
import { applyFightPose, borrowFightRig } from '../fightRig'
import type { Turn } from '../fightPose'
import type { VictoryActor, VictoryContext } from './types'
import { lynchBeat } from './lynchTiming'
import { ease } from './resources'

function bendChest(context: VictoryContext, actor: VictoryActor, chest: Turn) {
  const human = humanAnimationRig(actor.root.children[0])
  if (!human) throw new Error('Lynch requires the native fighting anatomy')
  const { rig, restore } = borrowFightRig(human)
  context.save(rig.chest)
  context.save(human.head)
  context.defer(restore)
  applyFightPose(rig, { chest }, 1)
  actor.root.updateWorldMatrix(true, true)
}
export function lynchUpperBodies(context: VictoryContext) {
  if (context.age >= 397) return
  const beat = lynchBeat(context.age)
  const recovery = beat.index >= 2 && beat.index <= 5 ? 7 : 18
  const shock = Number(beat.delta >= 0) * (1 - ease(Math.max(0, beat.delta - 2) / recovery))
  const final = beat.index === 6 ? 1.45 : 1
  const crumple = ease((context.age - 246) / 36) * 0.14
  const twist = (beat.side === 'right' ? -1 : 1) * beat.extension
  bendChest(context, context.hero, [0.07 * beat.extension, twist * 0.26, 0])
  bendChest(context, context.victim, [
    crumple + shock * 0.42 * final,
    -twist * 0.12,
    shock * 0.09 * final,
  ])
}
