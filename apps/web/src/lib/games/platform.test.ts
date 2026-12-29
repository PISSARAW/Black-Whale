import { describe, expect, it } from 'vitest'
import { dayPoints, eventProgress, level, suggestions, weekAt } from './platform'
import { normalize, reconcile, restore, snapshot } from './saves'
import { libraryKey } from './library'
import { catalogue } from './catalog'
import { fr } from '$lib/i18n/messages/fr'

describe('Club seasons', () => {
  it('starts on UTC Monday and changes games across the year boundary', () => {
    const week = weekAt(new Date('2027-01-03T23:59:59Z'))
    expect(week.start).toBe('2026-12-28')
    expect(week.end).toBe('2027-01-04')
    expect(week.targets).not.toEqual(weekAt(new Date(week.end)).targets)
  })
  it('credits a game only after a cumulative minute and caps daily XP', () => {
    expect(
      eventProgress(
        [
          { game: 'arena', seconds: 25 },
          { game: 'arena', seconds: 35 },
          { game: 'free', seconds: 59 },
        ],
        ['arena', 'free'],
      ),
    ).toEqual(['arena'])
    expect([59, 60, 299, 300, 800].map(dayPoints)).toEqual([0, 10, 40, 50, 50])
    expect([0, 249, 250, 500].map(level)).toEqual([1, 1, 2, 3])
  })
  it('prefers relevant genres and honors the chapter-filtered catalogue', () => {
    const picks = suggestions(
      catalogue(fr.tour.modes, 'fr', 350),
      { favorites: ['arena'], recent: ['free'] },
      { morena: { average: 5, count: 8 } },
    )
    expect(picks[0].id).toBe('clash')
    expect(picks.some((g) => ['morena', 'arena', 'free'].includes(g.id))).toBe(false)
  })
})
describe('Cloud saves', () => {
  it('keeps secrets, private invitations and unknown keys out of a save', () => {
    for (const key of [
      'black-whale:arena:pvp:id',
      'hunterSession',
      'black-whale:clash:ranked',
      'constructor',
    ]) {
      expect(() => normalize({ [key]: '{}' })).toThrow()
    }
    expect(
      normalize({ [libraryKey]: '{"favorites":["arena","unknown"],"token":"private"}' }),
    ).toEqual({ [libraryKey]: '{"favorites":["arena"],"recent":[]}' })
  })
  it('does not silently replace divergent progress', () => {
    const base = { revision: 1, fingerprint: 'original' }
    const other = { revision: 2, fingerprint: 'other' }
    expect(reconcile(null, 'local', other)).toBe('conflict')
    expect(reconcile(base, 'local', other)).toBe('conflict')
    expect(reconcile(base, 'other', other)).toBe('equal')
    expect(reconcile(base, 'local', base)).toBe('push')
    expect(reconcile(base, 'original', other)).toBe('pull')
  })
  it('rolls back a partial restore without changing unrelated storage', () => {
    const save = 'black-whale:greed-island'
    const original = new Map([
      [save, '{"version":16}'],
      ['other', 'keep'],
    ])
    const entries = new Map(original)
    const store = {
      get length() {
        return entries.size
      },
      key: (index: number) => Array.from(entries.keys())[index],
      getItem: (key: string) => entries.get(key),
      removeItem: (key: string) => entries.delete(key),
      setItem: (key: string, value: string) => {
        if (key === libraryKey) throw new Error('quota')
        entries.set(key, value)
      },
    } as unknown as Storage
    expect(snapshot(store)).toEqual({ [save]: '{"version":16}' })
    expect(() => restore(store, { [libraryKey]: '{}' })).toThrow('quota')
    expect(entries).toEqual(original)
  })
})
