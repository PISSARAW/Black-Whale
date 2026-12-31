import { cases } from '../../../../../packages/ability-modules/test/canonCases'
import { it, expect } from 'vitest'
import { scenarioParameters } from './scenarioFields'
it('limits simulation facts to the selected action', () => {
  const data = new URLSearchParams('nen_eyesClosed=yes&nen_zetsu=yes&nen_targetAbilityId=forged')
  expect(scenarioParameters('parallel-future', 'open-window', data)).toEqual({
    eyesClosed: true,
    zetsu: true,
  })
  expect(scenarioParameters('parallel-future', null, data)).toEqual({})
})
it('keeps GET and POST consistent and rejects non-finite times', () => {
  const data = new FormData()
  data.set('nen_elapsedMinutes', 'Infinity')
  data.set('nen_see-ability', 'yes')
  data.set('nen_hear-answer', 'no')
  const facts = scenarioParameters('skill-hunter', 'steal', data)
  expect(facts).toEqual({ completedSteps: ['see-ability'] })
  expect(
    scenarioParameters('skill-hunter', 'steal', new URLSearchParams('nen_see-ability=yes')),
  ).toEqual(facts)
})

it.each(
  cases.map(([ability, action, _kind, _target, facts]) => ({
    ability,
    action,
    _kind,
    _target,
    facts,
  })),
)('preserves the input facts for $ability / $action', ({ ability, action, facts }) => {
  const data = new URLSearchParams()
  for (const [key, value] of Object.entries(facts)) {
    if (key === 'completedSteps' && Array.isArray(value)) {
      for (const step of value) data.set('nen_' + step, 'yes')
    } else data.set('nen_' + key, value === true ? 'yes' : String(value))
  }
  expect(scenarioParameters(ability, action, data)).toEqual(facts)
})

it('allows a concluded negotiation only as proof for infection', async () => {
  const { acceptsEndedGame } = await import('./scenarioFields')
  expect(acceptsEndedGame('contagion', 'infect', 'gameEffectId')).toBe(true)
  expect(acceptsEndedGame('contagion', 'infect', 'effectId')).toBe(false)
  expect(acceptsEndedGame('contagion', 'witness-murder', 'gameEffectId')).toBe(false)
})
