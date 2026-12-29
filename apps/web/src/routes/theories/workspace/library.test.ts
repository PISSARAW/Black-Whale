import { get } from 'svelte/store'
import { describe, expect, it, vi } from 'vitest'
import { chooseGroup, duelPath, nextPair, preferredPair, selectDossiers, voteKey } from './library'
import { parseSettings, remember, settings, vote } from './preferences'
import {
  comparisonTarget,
  notebookPath,
  nextSelection,
  orderedTracks,
  trackName,
  selectPair,
} from './notebook'

const groups = [
  {
    slug: 'silent-majority',
    path: '/mysteries/silent-majority',
    question: { fr: 'Qui ?', en: 'Who?' },
    ids: ['a', 'b', 'c'],
    count: 3,
  },
  {
    slug: 'real-woble',
    path: '/mysteries/real-woble',
    question: { fr: 'Où ?', en: 'Where?' },
    ids: ['b', 'd'],
    count: 2,
  },
]
const state = {
  shelf: 'all',
  sort: 'default',
  locale: 'fr',
  favorites: ['locked', 'real-woble'],
  recent: ['real-woble', 'locked', 'silent-majority'],
} as const

describe('Theory workspace', () => {
  it('only uses a character as a shortcut when it identifies a single visible theory', () => {
    const a = {
      id: 'a',
      actor: 'kurapika',
      title: { fr: 'Kurapika pourrait survivre', en: 'Kurapika may survive' },
    }
    const b = {
      id: 'b',
      actor: 'kurapika',
      title: { fr: 'Kurapika serait en danger', en: 'An uncertain fate' },
    }
    expect(trackName(a, 'fr', [a])).toBe('Kurapika')
    expect(trackName(a, 'fr', [a, b])).toBeUndefined()
    expect(trackName(a, 'en', [a, b])).toBe('Kurapika')
    expect(trackName(b, 'en', [a, b])).toBeUndefined()
  })
  it('keeps the active theory and the second theory distinct when navigating the notebook', () => {
    const cards = groups[0].ids.map((id) => ({ id }))
    expect(selectPair(cards, 'b', 'a')).toEqual({ active: cards[1], other: cards[0] })
    expect(selectPair(cards, 'b', 'b').other).toBeUndefined()
    expect(selectPair(cards, 'b', 'locked').other).toBeUndefined()
    expect(selectPair(cards, 'locked', 'c')).toEqual({ active: cards[0], other: undefined })
    expect(nextSelection('a', 'b', 'a')).toEqual(['a', 'b'])
    expect(nextSelection('c', 'b', 'a')).toEqual(['c', 'a'])
    expect(nextSelection('a', 'b')).toEqual(['a'])
  })
  it('keeps the chapter in shareable comparisons and never compares a theory with itself', () => {
    const topic = { path: '/mysteries/topic', chapter: 405 }
    expect(notebookPath(topic, ['a', 'b'])).toBe('/mysteries/topic?chapter=405&track=a&compare=b')
    expect(notebookPath(topic, ['a', 'a'])).toBe('/mysteries/topic?chapter=405&track=a')
    expect(notebookPath(topic, ['b'], true)).toBe('/mysteries/topic?chapter=405&track=b&mode=read')
    expect(notebookPath(topic, ['a', 'b'], true)).toBe(
      '/mysteries/topic?chapter=405&track=a&compare=b&mode=read',
    )
  })
  it('only offers visible alternatives and prefers the last relevant duel', () => {
    const cards = ['silent-majority-kurapika', 'c', 'bw-002'].map((id) => ({ id }))
    const [active, other, ryoji] = cards
    expect(orderedTracks(cards)).toEqual([ryoji, active, other])
    expect(comparisonTarget(cards, active.id, [])).toBe(ryoji)
    expect(comparisonTarget(cards, active.id, [active.id, other.id])).toBe(other)
    expect(comparisonTarget(cards, active.id, [active.id, 'locked'])).toBe(ryoji)
    expect(comparisonTarget([active], active.id, [active.id, 'locked'])).toBeUndefined()
  })
  it('only restores favorites and recent topics visible at the current chapter', () => {
    const options = { ...state, favorites: [...state.favorites], recent: [...state.recent] }
    expect(selectDossiers(groups, { ...options, shelf: 'favorites' })).toEqual([groups[1]])
    expect(selectDossiers(groups, { ...options, shelf: 'recent' })).toEqual([groups[1], groups[0]])
    expect(selectDossiers(groups, { ...options, sort: 'title' })).toEqual([groups[1], groups[0]])
    expect(selectDossiers(groups, { ...options, shelf: 'troupe' })).toEqual([])
    expect(selectDossiers(groups, { ...options, sort: 'count' })).toEqual(groups)
  })
  it('uses the entire pair to identify the topic and avoids repeating the same opponent', () => {
    expect(chooseGroup(groups, ['b', 'd'])).toBe(groups[1])
    expect(chooseGroup(groups, ['a', 'd'])).toBeUndefined()
    expect(nextPair(groups, ['a', 'b'], [])).toEqual(['a', 'c'])
    expect(nextPair(groups, ['a', 'c'], [])).toEqual(['a', 'b'])
    expect(nextPair(groups, ['b', 'd'], [])).toEqual(['a', 'b'])
    expect(duelPath(['a', 'b'], 400)).toBe('/theories/arena?chapter=400&a=a&b=b')
  })
  it('never restores a hidden theory or an invalid pair', () => {
    expect(preferredPair(['a', 'b'], ['b', 'locked'])).toEqual([])
    expect(preferredPair(['a', 'b'], ['b', 'b'])).toEqual([])
    expect(preferredPair(['a', 'b'], ['b', 'a'])).toEqual(['b', 'a'])
  })
  it('keeps private choices independent across chapter limits and theory versions', () => {
    const a = { id: 'a', version: 1 },
      b = { id: 'b', version: 2 }
    expect(voteKey(410, [a, b])).toBe(voteKey(410, [b, a]))
    expect(voteKey(410, [a, b])).not.toBe(voteKey(411, [a, b]))
    expect(voteKey(410, [a, b])).not.toBe(voteKey(410, [a, { ...b, version: 3 }]))
  })
  it('recovers from invalid browser data', () => {
    expect(parseSettings('{')).toEqual(parseSettings(null))
    expect(
      parseSettings(
        JSON.stringify({ recent: ['a', 'a', null], scene: 'unknown', votes: { a: 42 } }),
      ),
    ).toMatchObject({ recent: ['a'], scene: 'earth', votes: {} })
  })
  it('restores preferences after hydration and preserves them when changing or undoing a vote', async () => {
    let saved = JSON.stringify({ scene: 'sea', favorites: ['silent-majority'] })
    vi.stubGlobal('window', new EventTarget())
    vi.stubGlobal('localStorage', {
      getItem: () => saved,
      setItem: (_key: string, value: string) => (saved = value),
    })
    const unsubscribe = settings.subscribe(() => {})
    try {
      expect(get(settings).scene).toBe('earth')
      remember('silent-majority')
      await Promise.resolve()
      expect(get(settings).scene).toBe('sea')
      vote('pair', 'a')
      vote('pair', 'b')
      expect(parseSettings(saved).votes).toEqual({ pair: 'b' })
      vote('pair', 'b')
      expect(parseSettings(saved)).toMatchObject({
        votes: {},
        favorites: ['silent-majority'],
        recent: ['silent-majority'],
        scene: 'sea',
      })
    } finally {
      unsubscribe()
      vi.unstubAllGlobals()
    }
  })
})
