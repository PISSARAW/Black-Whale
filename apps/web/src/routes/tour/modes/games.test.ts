import { describe, expect, it, vi, afterEach } from 'vitest'
import {
  gameAt,
  libraryKey,
  parseLibrary,
  readLibrary,
  rememberGame,
  saveLibrary,
} from '$lib/games/library'
import { fr } from '$lib/i18n/messages/fr'
import { en } from '$lib/i18n/messages/en'
import { createStrategySave, STRATEGY_SAVE_KEY } from '$lib/strategy/persistence'
import { INVESTIGATION_PORTFOLIO_KEY } from '$lib/investigation/portfolio'
import { CAREER_STORAGE, emptyCareer } from '@black-whale/clash/career/types'
import { HUNT_CAMPAIGN_KEY } from '$lib/hunt/campaign'
import { catalogue, collection, matches, sectionOf } from '$lib/games/catalog'
import { invitationPath } from './invitation'
import { playerProgress } from './progress'

const origin = 'https://example.test'
const id = 'c0d2f3c7-2187-451e-a85d-ca9e09ab2292'
const token = '15c98f1e-1a9f-45a6-b3e6-d68658f15ed0'

function storage() {
  const values = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  })
  return values
}
afterEach(() => {
  vi.unstubAllGlobals()
})

describe('game catalogue', () => {
  it('filters a saved collection and its history through the current chapter', () => {
    const limited = catalogue(fr.tour.modes, 'fr', 409)
    const unlocked = catalogue(fr.tour.modes, 'fr', 410)
    expect(limited).toHaveLength(10)
    expect(collection(limited, ['morena', 'free']).map((game) => game.id)).toEqual(['free'])
    expect(collection(unlocked, ['morena', 'free']).map((game) => game.id)).toEqual([
      'morena',
      'free',
    ])
    expect(catalogue(en.tour.modes, 'en', null).map((game) => game.href)).toEqual(
      unlocked.map((game) => game.href),
    )
    expect(sectionOf('invalid')).toBe('discover')
  })

  it('combines accent-insensitive searches with genre filters', () => {
    const games = catalogue(fr.tour.modes, 'fr', null)
    expect(games.filter((g) => matches(g, ' ARENE ', 'fight')).map((g) => g.id)).toEqual(['arena'])
    expect(games.filter((g) => matches(g, 'arène', 'think'))).toEqual([])
    expect(games.filter((g) => matches(g, 'en ligne', 'all')).map((g) => g.id)).toEqual([
      'arena',
      'clash',
    ])
  })

  it('stores only known IDs, deduplicating visits regardless of locale', () => {
    const values = storage()
    expect(gameAt(new URL('/fr/tour/modes?view=library', origin))).toBeUndefined()
    expect(gameAt(new URL('/tour?mode=reader', origin))).toBeUndefined()
    for (const path of [
      '/fr/tour?world=free',
      '/arena',
      '/fighting/pvp/' + id + '#' + token,
      '/fr/arena',
    ]) {
      rememberGame(new URL(path, origin))
    }
    expect(readLibrary()).toEqual({ favorites: [], recent: ['arena', 'clash', 'free'] })
    expect(values.get(libraryKey)).not.toContain(token)
    expect(
      parseLibrary('{"favorites":["arena","arena","constructor","/tour",123]}').favorites,
    ).toEqual(['arena'])
    expect(parseLibrary('broken')).toEqual({ favorites: [], recent: [] })
  })

  it('keeps favorites usable when browser writes are blocked', () => {
    vi.stubGlobal('localStorage', {
      setItem: () => {
        throw Error('denied')
      },
    })
    expect(saveLibrary({ favorites: ['hunt'], recent: [] })).toBe(false)
    expect(readLibrary().favorites).toEqual(['hunt'])
    storage()
    saveLibrary({ favorites: [], recent: [] })
  })
})

describe('private lobbies', () => {
  it('preserves the Clash join fragment while translating only the route', () => {
    expect(invitationPath(origin + '/fr/fighting/pvp/' + id + '#' + token, origin)).toBe(
      '/fighting/pvp/' + id + '#' + token,
    )
    expect(invitationPath(origin + '/arena/pvp/' + id, origin)).toBe('/arena/pvp/' + id)
  })
  it('rejects foreign links, spectators, incomplete keys and unrelated routes', () => {
    for (const value of [
      'https://elsewhere.test/arena/pvp/' + id,
      '/arena/pvp/' + id + '?next=elsewhere',
      '/fighting/pvp/' + id,
      '/fighting/pvp/watch/' + id + '#' + token,
      '/tour/modes',
      'bad input',
    ]) {
      expect(invitationPath(value, origin)).toBeNull()
    }
  })
})

describe('game saves', () => {
  it('reads goals from existing game results and does not rewrite any save', () => {
    const values = storage()
    values.set(
      CAREER_STORAGE,
      JSON.stringify({
        ...emptyCareer(),
        totals: {
          kurapika: {
            matches: 3,
            wins: 2,
            bestCombo: 6,
            points: 90,
            frames: 40,
            bestComboDamage: 60,
          },
        },
      }),
    )
    values.set(
      HUNT_CAMPAIGN_KEY,
      JSON.stringify({
        schemaVersion: 1,
        contracts: { solo: { attempts: 6, wins: 4, bestSeconds: 12 } },
      }),
    )
    values.set(
      'black-whale:greed-island',
      JSON.stringify({ version: 16, stage: 'town', rewards: { april: true } }),
    )
    values.set(
      'black-whale:infiltration:campaign:v1',
      JSON.stringify({
        version: 1,
        completed: ['missing-report'],
        knownSpaces: [],
        compromisedRoles: [],
        procedures: [],
        sources: [],
      }),
    )
    const before = new Map(values)
    expect(playerProgress(null)).toMatchObject({
      clashWins: 2,
      combo: 6,
      contracts: 1,
      missions: 1,
      contests: 1,
      resume: { island: '/greed-island' },
    })
    expect(values).toEqual(before)
  })
  it('resumes only a visible, validated case or strategy scenario', () => {
    const values = storage()
    values.set(
      INVESTIGATION_PORTFOLIO_KEY,
      JSON.stringify({
        version: 2,
        cases: { 'eleven-seconds': { status: 'in-progress' }, other: { status: 'solved' } },
      }),
    )
    values.set(
      STRATEGY_SAVE_KEY,
      JSON.stringify(
        createStrategySave({
          baseEventId: 'event',
          seed: 'seed',
          selectedFactionId: 'prince-woble',
          savedAt: '2026-01-01',
          turns: [],
        }),
      ),
    )
    expect(playerProgress(359)).toMatchObject({ cases: null, resume: {} })
    expect(Object.keys(playerProgress(359).resume)).toEqual([])
    expect(playerProgress(370)).toMatchObject({
      cases: 0,
      resume: {
        investigation: '/investigation/eleven-seconds',
        strategy: '/strategy?scenario=succession-guards-359',
      },
    })
    values.set(STRATEGY_SAVE_KEY, 'broken')
    expect(playerProgress(null).resume.strategy).toBeUndefined()
  })
})
