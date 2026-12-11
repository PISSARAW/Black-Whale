import { KAMEO_CATALOGUE } from '../../../../web/src/lib/fighting/kameos/catalogue'
import { FIGHTING_ROSTER, fighterDefinition } from '../../../../web/src/lib/fighting/roster'
import type { FighterId } from '../../../../web/src/lib/fighting/types'

const definitions = [...FIGHTING_ROSTER, ...Object.values(KAMEO_CATALOGUE)]

// Some Clash builds register Gon separately from the roster.
const gon = fighterDefinition('gon' as FighterId)

export function castClashDefinition(identity: string | null | undefined) {
  return (
    definitions.find(({ modelId }) => modelId === identity) ??
    (identity === 'gon-freecss' && gon.modelId === identity ? gon : undefined)
  )
}
