import { describe, expect, it, vi, afterEach } from 'vitest'
import { achievementsVisible, badges, badgeFor, completion, timeValue } from './badges'
import { gamePaths, type GameId } from './library'
import { localBook, localTime, observe } from './journal'
import { explore, exploration, visit } from './explore'
describe('game achievement catalogue', () => {
  afterEach(() => vi.unstubAllGlobals())
  it('respects chapter boundaries for the case and negotiation, including timed goals', () => {
    expect(achievementsVisible('investigation', 369)).toBe(false)
    expect(achievementsVisible('investigation', 370)).toBe(true)
    expect(achievementsVisible('morena', 409)).toBe(false)
    expect(achievementsVisible('morena', 410)).toBe(true)
    expect(achievementsVisible('morena', null)).toBe(true)
  })
  it('assigns ten distinct goals to each playable title', () => {
    expect(new Set(badges.map((row) => row.key)).size).toBe(110)
    for (const key of Object.keys(gamePaths)) {
      const list = badges.filter((item) => item.game === key)
      expect(list).toHaveLength(10)
      expect(list.filter((item) => !item.timed)).toHaveLength(5)
      expect(list.every((item) => item.fr && item.en && item.target > 0)).toBe(true)
    }
  })
  it('uses the game participant count and distinguishes no sample from no unlocks', () => {
    const item = badgeFor('island.contests.1')!
    expect(completion(item, { counts: {}, players: {} })).toBeNull()
    expect(completion(item, { counts: {}, players: { island: 3 } })).toBe(0)
    expect(completion(item, { counts: { [item.key]: 1 }, players: { island: 3 } })).toBe(33.3)
    expect(timeValue(badgeFor('island.minutes.1')!, { seconds: 59, days: 1 })).toBe(0)
  })
  function storage() {
    const data = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => data.set(key, value),
    })
    vi.stubGlobal('window', new EventTarget())
  }
  it('keeps the first unlock when the save is removed and never exposes a hidden game', () => {
    storage()
    const visible: GameId[] = ['island']
    const first = localBook(observe({ contests: 1, hands: 2 }, visible))
    expect(first.awards.map((row) => row.badge)).toEqual(['island.contests.1'])
    expect(localBook(observe({ contests: 0 }, visible))).toEqual(first)
    localTime('island', 3600)
    expect(localBook().totals.island).toBeUndefined()
    for (let n = 0; n < 3; n++) localTime('island', 20)
    expect(localBook(observe({}, visible)).awards).toHaveLength(2)
  })
  it('deduplicates visits and keeps scene progress separate from rooms', () => {
    storage()
    visit('cabins', 'c101')
    visit('cabins', 'c101')
    explore('meteor', new URL('https://example.test/tour/meteor-city?lieu=foret'))
    explore('reconstruction', new URL('https://example.test/reconstruction?event=first&view=scene'))
    expect(exploration()).toMatchObject({ cabins: 1, locations: 1, forest: 1, events: 1, scene: 1 })
  })
})
