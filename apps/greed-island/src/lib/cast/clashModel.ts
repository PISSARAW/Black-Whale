import * as THREE from 'three'
import { buildFightFigure } from '../../../../web/src/lib/fighting/fighterFigure'
import { createFighter } from '../../../../web/src/lib/fighting/fightState'
import { FIGHTING_ROSTER, fighterDefinition } from '../../../../web/src/lib/fighting/roster'
import { KAMEO_CATALOGUE } from '../../../../web/src/lib/fighting/kameos/catalogue'
import type { ArcadeFighter, FighterId } from '../../../../web/src/lib/fighting/types'
import { castHumanLook, castHumanProfile } from './humanLook'
import { editionDetails } from './editionLooks'
import { finishCastAppearance, modelPaint, type CastModelOptions } from './tourModel'

const definitions = [...FIGHTING_ROSTER, ...Object.values(KAMEO_CATALOGUE)]

// Some Clash builds register Gon separately from the roster.
const gon = fighterDefinition('gon' as FighterId)

export function buildCastClash(options: CastModelOptions) {
  const { character, version } = options
  const seen = castHumanLook(character, 'clash')
  const identity = seen.human?.identity
  const definition =
    definitions.find(({ modelId }) => modelId === identity) ??
    (identity === 'gon-freecss' && gon.modelId === identity ? gon : undefined)
  if (!definition) return
  const fighter = createFighter({ id: definition.id, x: 0, facing: 1, health: 100 })
  fighter.nen.mode = 'zetsu'
  const verified = editionDetails(character.id, version)
  const appearance = verified ? castHumanProfile(character, seen, version) : undefined
  function makeFigure(body: ArcadeFighter) {
    const glow = modelPaint()
    const model = buildFightFigure({ THREE, glow, fighter: body, appearance })
    if (appearance) finishCastAppearance(options, { model, paint: glow, profile: appearance })
    return model
  }
  const model = makeFigure(fighter)
  model.animate(0, 'guard')
  model.root.name = `clash:${character.id}`
  return {
    root: model.root,
    figure: model,
    fighter: definition.id,
    makeFigure,
    origin: appearance ? 'Apparence Greed Island · Clash' : 'Modèle Clash du catalogue',
  }
}
