import { expect, it } from 'vitest'
import { knowledgeFact } from './knowledgeFact'
it('expresses the full fact in both languages', () => {
  const fact = {
    predicate: 'is',
    value: JSON.stringify({ title: '1st Prince', family: 'Hui Guo Rou' }),
  }
  expect(knowledgeFact(fact, 'fr')).toBe('est le 1er prince de la famille Hui Guo Rou')
  expect(knowledgeFact(fact, 'en')).toBe('is the 1st Prince of the Hui Guo Rou family')
  expect(knowledgeFact({ predicate: 'information A', value: 'false' }, 'fr')).toBe(
    'information A non',
  )
})
