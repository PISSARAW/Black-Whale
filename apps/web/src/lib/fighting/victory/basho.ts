import type { VictoryContext, VictoryDriver } from './types'
import { createVictoryImpactFilm } from './victoryImpactFilm'
import { bashoPose } from './bashoPose'
import { bashoCamera } from './bashoCamera'
import { createBashoPaper } from './bashoPaper'
import { createBashoFire } from './bashoFire'
import { createBashoAura } from './bashoAura'
import { bashoInk } from './bashoInk'
import { BASHO_TIMING as T } from './bashoTrack'
import { ease } from '@black-whale/clash/victory/resources'

function quoteExpression(context: VictoryContext) {
  const { age, hero } = context
  if (age < T.quote) return
  const mouth = hero.head.getObjectByName('face-mouth')
  if (!mouth) return
  context.save(mouth)
  const delivery = ease((age - T.quote) / 11) * (1 - ease((age - T.verdict + 11) / 13))
  const smile = ease((age - T.quote) / 35)
  mouth.scale.x *= 1 + 0.2 * smile
  mouth.scale.y *= 1 + 0.55 * delivery * Math.abs(Math.sin(age * 0.41))
  mouth.rotation.z += 0.084 * smile
}

export function createBashoVictory(): VictoryDriver {
  const paper = createBashoPaper()
  const fire = createBashoFire()
  const aura = createBashoAura()
  const film = createVictoryImpactFilm()
  return {
    update(source) {
      const context = { ...source, age: Math.round(source.age * 1e6) / 1e6 }
      const { age } = context
      const pose = bashoPose(context)
      const focus = bashoCamera(context, pose)
      const ink = bashoInk(context, pose.contact)
      const heat = ease((age - T.fire) / 40) * (1 - ease((age - T.vanished) / 24))
      film.apply(context, {
        focus,
        lightAt: pose.contact,
        impact: T.impact,
        strength: 1.2,
        aperture: age > T.impact && age < T.release ? 4 : 15,
        portraitAt: T.quote,
        ink,
        sustainedLight: heat * 1.65,
      })
      const writing = paper.sync(context, pose)
      const burn = fire.sync(context, pose)
      aura.sync(context, pose.writing)
      quoteExpression(context)
      context.scene.userData.bashoVictory = { ...pose, ...writing, ...burn, ink }
      context.defer(() => delete context.scene.userData.bashoVictory)
    },
    dispose() {
      film.dispose()
      paper.dispose()
      fire.dispose()
      aura.dispose()
    },
  }
}
