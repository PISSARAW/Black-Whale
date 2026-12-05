import { Vector3 } from 'three'
import type { VictoryContext } from './types'
import type { LynchPose } from './lynchPose'
import { victoryPortrait, victoryShot } from './camera'
import { visibleVictoryBounds } from './bodyBounds'
import { victoryContactShot } from './victoryImpactFilm'

function wide(context: VictoryContext) {
  const height = Math.max(context.hero.height, context.victim.height)
  victoryShot(context, {
    target: new Vector3(context.centre + 0.7, height * 0.6, 0),
    offset: new Vector3(0.2, 0.3, 6),
    width: context.gap + 3.8,
    height: height + 1.8,
  })
}
function dialogue(context: VictoryContext, pose: LynchPose) {
  const response = context.age >= 126 && context.age < 216
  const target = pose.contact.clone().lerp(context.victim.head.getWorldPosition(new Vector3()), 0.4)
  victoryShot(context, {
    target,
    offset: new Vector3(response ? -0.53 : 0.64, 0.08, 2.7),
    width: response ? 1.7 : 2.2,
    height: response ? 1.3 : 1.8,
  })
}
export function lynchCamera(context: VictoryContext, pose: LynchPose) {
  const { age, hero, victim } = context
  if (context.comfort.camera === 0) return wide(context)
  if (age >= 480) return victoryPortrait(context)
  if (age >= 412) {
    const bounds = visibleVictoryBounds(victim.root).union(visibleVictoryBounds(hero.root))
    const size = bounds.getSize(new Vector3())
    return victoryShot(context, {
      target: bounds.getCenter(new Vector3()),
      offset: new Vector3(-0.49, 0.16, 3.4),
      width: size.x + 1,
      height: size.y + 0.6,
    })
  }
  if (age < 78) return victoryPortrait(context)
  const { delta, index } = pose.beat
  if (age >= 309 || (delta >= -9 && delta <= 13)) {
    const height = Math.min(hero.height, victim.height)
    const framing = index === 6 ? { width: 1.45, angle: -0.8 } : { width: 1.58, angle: 0.34 }
    return victoryContactShot(context, {
      contact: pose.fall ? pose.contact.clone().lerp(pose.fall.landingPoint, 0.32) : pose.contact,
      delta,
      ...framing,
      height: height * 0.66,
      depth: 2.05,
    })
  }
  dialogue(context, pose)
}
