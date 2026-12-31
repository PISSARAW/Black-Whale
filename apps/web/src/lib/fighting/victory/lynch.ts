import type { VictoryContext, VictoryDriver } from './types'
import { createVictoryImpactFilm } from './victoryImpactFilm'
import { lynchPose, type LynchPose } from './lynchPose'
import { lynchCamera } from './lynchCamera'
import { createLynchImpacts } from './lynchImpacts'
import { createLynchPlanEffects } from './lynchPlanEffects'
import { LYNCH_TIMING as T } from './lynchTiming'
import { ease } from '@black-whale/clash/victory/resources'

function lynchExpression(context: VictoryContext) {
  const { age, hero } = context
  const smile = ease((age - T.revealEnds[3] + 35) / 67)
  const laugh = ease((age - T.laugh) / 13) * (1 - ease((age - T.verdict) / 16))
  const mouth = hero.head.getObjectByName('face-mouth')
  if (!mouth || smile <= 0) return
  context.save(mouth)
  mouth.scale.x *= 1 + smile * 0.24
  mouth.scale.y *= 1 + laugh * (1.1 + 1.05 * Math.abs(Math.sin(age * 0.263)))
  mouth.rotation.z += smile * 0.09
}

function lynchFilmShot(context: VictoryContext, lynch: LynchPose) {
  const { scene, pose, beat } = lynch
  const matched = scene.kind !== 'present'
  return {
    focus: lynchCamera(context, lynch),
    lightAt: pose.contact,
    impact: matched ? -600 : beat.contact,
    strength: beat.index === T.contacts.length - 1 ? 1.25 : 0.82,
    aperture: matched ? 4 : 12,
    portraitAt: T.laugh,
    grade: scene.imagined ? ('monochrome' as const) : matched ? ('carmine' as const) : undefined,
    landing: scene.imagined ? undefined : pose.fall,
  }
}

export function createLynchVictory(): VictoryDriver {
  const effects = createLynchPlanEffects()
  const impacts = createLynchImpacts()
  const film = createVictoryImpactFilm()
  return {
    update(source) {
      const context = { ...source, age: Math.round(source.age * 1e6) / 1e6 }
      const lynch = lynchPose(context)
      const { scene, pose, plan } = lynch
      const shot = lynchFilmShot(context, lynch)
      const still =
        scene.kind !== 'present'
          ? { ...context, comfort: { ...context.comfort, shake: 0 as const } }
          : context
      film.apply(still, shot)
      effects.sync(context, lynch)
      const { impacts: count } = impacts.sync(context, lynch)
      lynchExpression(context)
      context.scene.userData.lynchVictory = {
        scene,
        plan: plan.technique,
        ...pose,
        impacts: count,
        answerVisible:
          scene.kind === 'reconstruction' || (context.age >= T.answer && context.age < T.reversal),
      }
      context.defer(() => delete context.scene.userData.lynchVictory)
    },
    dispose() {
      film.dispose()
      impacts.dispose()
      effects.dispose()
    },
  }
}
