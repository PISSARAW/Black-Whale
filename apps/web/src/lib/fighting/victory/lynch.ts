import { Vector3 } from 'three'
import type { VictoryDriver } from './types'
import { createVictoryImpactFilm } from './victoryImpactFilm'
import { lynchPose } from './lynchPose'
import { lynchCamera } from './lynchCamera'
import { createLynchReply } from './lynchReply'
import { createLynchImpacts } from './lynchImpacts'

export function createLynchVictory(): VictoryDriver {
  const reply = createLynchReply(),
    impacts = createLynchImpacts()
  const film = createVictoryImpactFilm()
  return {
    update(source) {
      const context = { ...source, age: Math.round(source.age * 1e6) / 1e6 }
      const pose = lynchPose(context)
      lynchCamera(context, pose)
      const portrait = context.age < 78 || context.age >= 480
      const focus = pose.fall?.landingPoint ?? pose.contact
      film.apply(context, {
        focus: portrait ? context.hero.head.getWorldPosition(new Vector3()) : focus,
        impact: pose.beat.contact,
        strength: pose.beat.index === 6 ? 1.28 : 0.62,
        aperture: portrait ? 21 : 13,
        portraitAt: 480,
        landing: pose.fall,
      })
      const answer = reply.sync(context, pose),
        impact = impacts.sync(context, pose)
      context.scene.userData.lynchVictory = { ...pose, ...answer, ...impact }
      context.defer(() => {
        delete context.scene.userData.lynchVictory
      })
    },
    dispose() {
      film.dispose()
      reply.dispose()
      impacts.dispose()
    },
  }
}
