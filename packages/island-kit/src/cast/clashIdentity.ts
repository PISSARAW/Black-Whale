import { KAMEO_CATALOGUE } from '@black-whale/clash/kameos/catalogue'
import { FIGHTING_ROSTER, fighterDefinition } from '@black-whale/clash/roster'
import type { FighterId } from '@black-whale/clash/types'

const definitions = [...FIGHTING_ROSTER, ...Object.values(KAMEO_CATALOGUE)]

// Some Clash builds register Gon separately from the roster.
const gon = fighterDefinition('gon' as FighterId)

export function castClashDefinition(identity: string | null | undefined) {
  return (
    definitions.find(({ modelId }) => modelId === identity) ??
    (identity === 'gon-freecss' && gon.modelId === identity ? gon : undefined)
  )
}
