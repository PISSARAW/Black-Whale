import * as THREE from 'three'
import { buildFightFigure } from '../../../../web/src/lib/fighting/fighterFigure'
import { createFighter } from '../../../../web/src/lib/fighting/fightState'
import { FIGHTING_ROSTER } from '../../../../web/src/lib/fighting/roster'
import { KAMEO_CATALOGUE } from '../../../../web/src/lib/fighting/kameos/catalogue'
import { castHumanLook, castHumanProfile } from './humanLook'
import { editionDetails } from './editionLooks'
import { finishCastAppearance, modelPaint, type CastModelOptions } from './tourModel'

const definitions = [...FIGHTING_ROSTER, ...Object.values(KAMEO_CATALOGUE)]

export function buildCastClash(options: CastModelOptions) {
  const { character, version } = options
  const seen = castHumanLook(character, 'clash')
  const identity = seen.human?.identity
  const definition = definitions.find(({ modelId }) => modelId === identity)
  if (!definition) return
  const fighter = createFighter({ id: definition.id, x: 0, facing: 1, health: 100 })
  fighter.nen.mode = 'zetsu'
  const verified = editionDetails(character.id, version)
  const appearance = verified ? castHumanProfile(character, seen, version) : undefined
  const glow = modelPaint()
  const model = buildFightFigure({ THREE, glow, fighter, appearance })
  if (appearance) finishCastAppearance(options, { model, paint: glow, profile: appearance })
  model.animate(0, 'guard')
  model.root.name = `clash:${character.id}`
  return {
    root: model.root,
    origin: appearance ? 'Apparence Greed Island · Clash' : 'Modèle Clash du catalogue',
  }
}
