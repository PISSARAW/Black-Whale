import * as THREE from 'three'
import { buildFightFigure } from '../../../../web/src/lib/fighting/fighterFigure'
import { animateChrolloBook } from '../../../../web/src/lib/fighting/chrolloFigure'
import { createFighter } from '../../../../web/src/lib/fighting/fightState'
import { applyAuraContext } from '../../../../web/src/lib/fighting/nen'
import { EMPTY_INPUT, type ArcadeFighter } from '../../../../web/src/lib/fighting/types'
import { castHumanLook, castHumanProfile } from './humanLook'
import { editionDetails } from './editionLooks'
import { finishCastAppearance, modelPaint, type CastModelOptions } from './tourModel'
import { castNenMode } from './ten'
import { castClashDefinition } from './clashIdentity'

export function buildCastClash(options: CastModelOptions) {
  const { character, version } = options
  const seen = castHumanLook(character, 'clash', options.nenMode)
  const definition = castClashDefinition(seen.human?.identity)
  if (!definition) return
  const fighter = createFighter({ id: definition.id, x: 0, facing: 1, health: 100 })
  const nen = castNenMode(character, 'clash', options.nenMode)
  const resting = applyAuraContext(fighter, {
    ...EMPTY_INPUT,
    aura: nen === 'ren',
    zetsuIntent: !nen || nen === 'zetsu',
  })
  const verified = editionDetails(character.id, version)
  const appearance = verified ? castHumanProfile(character, seen, version) : undefined
  function makeFigure(body: ArcadeFighter) {
    const glow = modelPaint()
    const model = buildFightFigure({ THREE, glow, fighter: body, appearance })
    if (appearance) finishCastAppearance(options, { model, paint: glow, profile: appearance })
    return model
  }
  const model = makeFigure(resting)
  model.animate(0, 'guard')
  // The register shows Chrollo during the seal. The Hatsu replay uses its own combat state.
  animateChrolloBook(model.turns, { ...resting, chrolloBook: undefined })
  model.root.name = `clash:${character.id}`
  return {
    root: model.root,
    figure: model,
    fighter: definition.id,
    makeFigure,
    origin: appearance ? 'Apparence Greed Island · Clash' : 'Modèle Clash du catalogue',
  }
}
