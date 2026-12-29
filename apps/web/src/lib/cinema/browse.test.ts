import { describe, expect, it, vi } from 'vitest'
import { editions, forYou, groupOf, matches, sortEntries } from './browse'
import { readableFilms } from './catalog'
import { PUBLISHED_RELEASES } from './published.server'
import { emptyLibrary, resumeAt, updateLibrary } from './library'
import { permissions, validChange, visibleLibrary } from './library.server'
import { playbackClock } from './progress'

function all(limit?: number) {
  return readableFilms(limit).flatMap((film) => editions(film, PUBLISHED_RELEASES[film.slug] ?? {}))
}

describe('Cinema browsing', () => {
  const entries = all()
  it('separates the films from all six trailers and the unfinished project', () => {
    const group = (name: string) => entries.filter((item) => groupOf(item) === name)
    expect(
      group('films')
        .map((item) => item.key)
        .sort(),
    ).toEqual(['hisoka-vs-chrollo', 'lukso', 'meteor-city', 'morenas-game'])
    expect(group('trailers')).toHaveLength(6)
    expect(group('projects')).toHaveLength(1)
    expect(group('projects')[0].seconds).toBe(0)
  })

  it('publishes the seven separate releases including both Lukso trailers', () => {
    const sources = entries.filter((entry) => entry.views != null).map((entry) => entry.source)
    expect(new Set(sources).size).toBe(32)
    expect(sources).toEqual(
      expect.arrayContaining([
        'TjeQdVNb1PU',
        'J3uJzlfm5Vg',
        'G6I92zX8LJw',
        'FDvpw5a1MdY',
        '_cMPrlMQxxU',
        'r1-ta-Wqwwc',
        'XxYwrG0m4n0',
      ]),
    )
    expect(entries.filter((e) => e.seconds)).toHaveLength(34)
    expect(entries.filter((e) => matches(e, 'lukso') && e.status === 'trailer')).toHaveLength(2)
  })
  it('searches both languages and keeps unknown publication dates last', () => {
    expect(entries.filter((e) => matches(e, 'NIVEAU zero'))).toHaveLength(2)
    expect(entries.filter((e) => matches(e, 'hisoka 351')).length).toBeGreaterThan(0)
    expect(sortEntries(entries, 'recent')[0].key).toBe('silent-majority-theories')
    expect(sortEntries(entries, 'popular')[0].key).toBe('lukso')
    const oldest = sortEntries(entries, 'oldest')
    expect(oldest[0].key).toBe('live-reconstruction')
    expect(oldest.at(-1)?.date).toBe(0)
  })
  it('recommends only visible cast matches without duplicating previews', () => {
    const library = { ...emptyLibrary(), characters: ['kurapika'] }
    expect(forYou(all(350), library).map((x) => x.key)).toEqual(['lukso', 'lukso-promise'])
    expect(forYou(all(419), library).map((x) => x.key)).not.toContain('silent-majority-theories')
    expect(forYou(all(), library)[0].key).toBe('silent-majority-theories')
    expect(forYou(entries, emptyLibrary())).toEqual([])
  })
})

describe('Cinema library', () => {
  it('keeps watch positions isolated by cut and clears finished films', () => {
    const save = vi.fn()
    const clock = playbackClock(120, save)
    clock.flush()
    expect(save).not.toHaveBeenCalled()
    clock.time(12.2)
    clock.time(43.1)
    clock.time(Number.NaN)
    clock.flush()
    clock.flush()
    clock.ended()
    clock.flush()
    expect(save.mock.calls).toEqual([[12], [43], [0]])
    const progress = { at: 43, source: 'film-id', updated: 1 }
    expect(resumeAt(progress, 'film-id', 120)).toBe(43)
    expect(resumeAt(progress, 'trailer-id', 120)).toBe(0)
    expect(resumeAt(progress, 'film-id', 30)).toBe(0)
  })
  it('edits named lists without overwriting favorites or revealing later chapters', () => {
    let library = updateLibrary(emptyLibrary(), { type: 'favorite', key: 'lukso', on: true })
    library = updateLibrary(library, { type: 'list', id: 'one', name: ' Film club ', key: 'lukso' })
    library = updateLibrary(library, { type: 'member', id: 'one', key: 'morenas-game', on: true })
    library = updateLibrary(library, { type: 'member', id: 'one', key: 'morenas-game', on: true })
    library = updateLibrary(library, { type: 'list', id: 'one', name: 'Edited' })
    expect(library.lists[0]).toEqual({
      id: 'one',
      name: 'Edited',
      videos: ['lukso', 'morenas-game'],
    })
    expect(visibleLibrary(library, permissions(400)).lists[0].videos).toEqual(['lukso'])
    expect(visibleLibrary(library, permissions(410)).lists[0].videos).toHaveLength(2)
    expect(updateLibrary(library, { type: 'delete', id: 'one' })).toEqual({
      ...emptyLibrary(),
      favorites: ['lukso'],
    })
  })
  it('rejects unknown, hidden, unbounded and malformed changes', () => {
    const allowed = permissions(359)
    const valid = (change: unknown) => validChange(change, emptyLibrary(), allowed)
    expect(valid({ type: 'favorite', key: 'lukso', on: true })).toBe(true)
    expect(valid({ type: 'favorite', key: 'morenas-game', on: true })).toBe(false)
    expect(valid({ type: 'progress', key: 'lukso', at: -10, source: 'invalid' })).toBe(false)
    expect(valid({ type: 'list', name: ' ', id: 'a' })).toBe(false)
    expect(valid({ type: 'list', name: 'x'.repeat(61), id: 'a' })).toBe(false)
    expect(valid({ type: 'favorite', key: '__proto__', on: true })).toBe(false)
  })
})
