import { expect, it } from 'vitest'
import { variants } from '../../../../../packages/ability-modules/test/variantScenes'
import { expectedOutcomes } from '../../../../../packages/ability-modules/test/expectedOutcomes'
import { prepared } from '../../../../../packages/ability-modules/test/preparedScene'
import { scenarioParameters } from './scenarioFields'
export function encode(id: string, action: string, params: Record<string, unknown>) {
  const data = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue
    if (key === 'completedSteps' && Array.isArray(value)) {
      for (const step of value) data.set('nen_' + step, 'yes')
    } else
      data.set('nen_' + key, typeof value === 'boolean' ? (value ? 'yes' : 'no') : String(value))
  }
  return scenarioParameters(id, action, data)
}

it.each(variants.filter((v) => expectedOutcomes[v.abilityId + '/' + v.actionId]))(
  'simulation form / $abilityId / $actionId commits the expected effects',
  async (v) => {
    expect(
      await prepared(v, 'simulation', ({ id, action }, params) => encode(id, action, params)),
    ).toBe(expectedOutcomes[v.abilityId + '/' + v.actionId])
  },
)
