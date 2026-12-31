import { humanAnimationRig } from '@black-whale/scene-kit/tour/humanAnimation'
import { applyFightPose, borrowFightRig } from '@black-whale/clash/fightRig'
import type { Turn } from '@black-whale/clash/fightPose'
import type { VictoryActor, VictoryContext } from './types'

export function lynchTorso(context: VictoryContext, actor: VictoryActor, chest: Turn) {
  const human = humanAnimationRig(actor.root.children[0])
  if (!human) throw new Error('Lynch requires the native fighting anatomy')
  const { rig, restore } = borrowFightRig(human)
  context.save(rig.chest)
  context.save(human.head)
  context.defer(restore)
  applyFightPose(rig, { chest }, 1)
  actor.root.updateWorldMatrix(true, true)
}
