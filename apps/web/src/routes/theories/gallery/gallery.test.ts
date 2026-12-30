import { describe, expect, it } from 'vitest'
import { routeTransitionKey } from '$lib/fighting/fightNavigation'
import { activity, initial, profilePath, type Artist } from './catalog'
import { bounds, exhibition, nearest, stands } from './positions'

describe('creator gallery', () => {
  it('keeps the walker between profiles but resets on leaving the gallery', () => {
    const first = routeTransitionKey('/fr/theories/creators/one')
    expect(first).toBe(routeTransitionKey('/fr/theories/creators/two'))
    expect(first).not.toBe(routeTransitionKey('/fr/theories/community'))
    expect(first).not.toBe(routeTransitionKey('/fr/theories/creators/one/source.md'))
    expect(profilePath('one', '?chapter=390')).toBe('/theories/creators/one?chapter=390')
  })
  it('keeps every stand reachable without activating a neighbour', () => {
    for (const [i, { stop }] of stands.entries()) {
      expect(Math.abs(stop.x)).toBeLessThan(bounds.x)
      expect(stop.z).toBeGreaterThan(bounds.front)
      expect(stop.z).toBeLessThan(bounds.back)
      expect(nearest(stop.x, stop.z)).toBe(i)
    }
    expect(nearest(0, 1.8)).toBe(-1)
  })
  it.each([0, 1, 7, 9, 10, 26, 81])(
    'displays each of %i creators once even when arriving via a deep link',
    (n) => {
      const authors = Array.from({ length: n }, (_, i) => ({ slug: String(i) }) as Artist)
      const anchor = Math.floor(n / 2)
      const rooms = Array.from({ length: Math.ceil(n / stands.length) }, (_, i) =>
        exhibition(authors, anchor, i),
      )
      expect(rooms.flat()).toEqual([...authors.slice(anchor), ...authors.slice(0, anchor)])
      expect(exhibition(authors, anchor, rooms.length)).toEqual([])
    },
  )
  it('preserves multilingual handles and counts independent works released on the same day', () => {
    expect(initial('@おもち')).toBe('お')
    expect(initial('  alpha')).toBe('A')
    const months = activity(['2024-12-01', '2026-01-03', '2025-02-11', '2025-02-11'])
    expect(months).toHaveLength(12)
    expect(months[0].period.toISOString().slice(0, 7)).toBe('2025-02')
    expect(months[0].count).toBe(2)
    expect(months[11].count).toBe(1)
    expect(activity([])).toEqual([])
  })
})
