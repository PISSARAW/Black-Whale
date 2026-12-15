import { expect, it } from 'vitest'
import { scenario } from './scenario.server'
it('limits the premise, relations and competing revisions by chapter', () => {
  expect(scenario('beyond-no-royal-child', 409, 'fr')).toBeNull()
  const early = scenario('beyond-no-royal-child', 410, 'fr')!
  expect(early.links.map((item) => item.id)).not.toContain('bw-012')
  expect(early.edges.every((edge) => edge.chapter <= 410)).toBe(true)
  const result = scenario('bw-012', 420, 'en')!
  expect(result.links).toContainEqual(
    expect.objectContaining({ id: 'beyond-no-royal-child', kind: 'excluded' }),
  )
  expect(result.links).toContainEqual(expect.objectContaining({ id: 'bw-013', kind: 'shared' }))
  expect(result.links.some((row) => row.id === 'bw-012')).toBe(false)
})
