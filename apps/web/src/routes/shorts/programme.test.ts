import { describe, expect, it } from 'vitest'
import { change, lineup, screenings, searchShows, type Library } from './programme'
import { arc, bySight, floorRadius, step, stop, wrap } from './theatre/positions'

const empty: Library = { saved: [], recent: [] }
const shows = screenings(null, 'fr')

describe('Shorts programme', () => {
  it('respects chapter limits in saved items, suggestions and search', () => {
    const personal = { saved: shows.map((s) => s.id), recent: shows.map((s) => s.id) }
    const early = screenings(350, 'fr')
    expect(early.map((s) => s.slug)).toEqual(['greed-island'])
    expect(lineup(early, 'saved', personal)).toEqual(early)
    expect(lineup(early, 'suggested', personal)).toEqual(early)
    expect(searchShows(early, 'Hisoka')).toHaveLength(0)
    expect(early[0].link).toBeUndefined()
  })
  it('searches cast, arc, chapter and titles in either language', () => {
    expect(searchShows(shows, 'Borksen')[0].slug).toBe('morenas-game')
    expect(searchShows(shows, 'CH. 395').map((s) => s.slug)).toEqual([
      'meteor-city',
      'power-cleaners',
    ])
    expect(searchShows(shows, 'tour celeste')).toHaveLength(3)
    expect(searchShows(shows, 'one card left')[0].slug).toBe('morenas-game')
  })
  it('recommends related, unseen Shorts and keeps list order stable', () => {
    const arena = lineup(shows, 'arena', empty)
    const watched = change(empty, arena[0].id, 'recent')
    expect(lineup(shows, 'suggested', watched)[0].id).toBe(arena[1].id)
    const saved = change(change(watched, arena[0].id, 'saved'), arena[2].id, 'saved')
    expect(lineup(shows, 'saved', saved)).toEqual([arena[2], arena[0]])
    expect(change(saved, arena[2].id, 'saved').saved).toEqual([arena[0].id])
  })
  it('places each visit inside the walkable circle with its screen straight ahead', () => {
    for (const show of shows) {
      const theta = show.index * step
      const point = stop(show.index)
      expect(Math.hypot(point.x, point.z)).toBeLessThan(floorRadius)
      expect(
        bySight(-Math.sin(theta) * 2.5, Math.cos(theta) * 2.5, {
          angle: theta,
          count: shows.length,
        }),
      ).toBe(show.index)
    }
    expect(arc(9 * step, 0)).toBeCloseTo(step)
    expect(wrap(-1, shows.length)).toBe(shows.length - 1)
    expect(wrap(1, 1)).toBe(0)
  })
})
