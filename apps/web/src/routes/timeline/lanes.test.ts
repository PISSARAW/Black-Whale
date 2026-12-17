import { describe, expect, it, vi } from 'vitest'
import { visibleLanes } from './lanes.server'

vi.mock('$lib/server/reading', () => ({
  loadParallelTimeline: async () => [
    {
      chapter: 408,
      lanes: {
        'nen-classes': [{ id: 'shown' }],
        'mafia-war': [],
        'morena-borksen': [{ id: 'hidden' }],
      },
      crossings: [{ from: { id: 'shown' }, to: { id: 'hidden' } }],
    },
  ],
}))

describe('parallel reading limits', () => {
  it('does not include hidden lanes, titles or either end of a hidden crossing', async () => {
    const rows = await visibleLanes(408, 'fr', new Set(['shown']))
    expect(rows).toEqual([
      {
        chapter: 408,
        groups: [{ id: 'nen-classes', label: 'Cours de Nen', events: [{ id: 'shown' }] }],
        crossings: [],
      },
    ])
  })
  it('does not announce plots before the first event', async () => {
    expect(await visibleLanes(359, 'en', new Set(['shown']))).toEqual([])
  })
})
