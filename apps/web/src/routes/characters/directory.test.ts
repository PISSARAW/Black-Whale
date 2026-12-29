import type { Cookies } from '@sveltejs/kit'
import { describe, expect, it } from 'vitest'
import type { ChapterTrajectory } from '$lib/server/character-timeline'
import { SPOILER_COOKIE } from '$lib/server/spoiler'
import {
  blankFilters,
  connectionsFor,
  matchFilters,
  normalize,
  orderCards,
  sectionNames,
  sectionOf,
} from './directory'
import { journeyEvent, latestPosition, registryDecks } from './locations'
import { registry } from './registry.server'
import { DirectoryState, perPage } from './directoryState.svelte'

function directory(chapter?: number, cookie?: number) {
  const url = new URL('http://localhost/fr/characters')
  if (chapter) url.searchParams.set('chapter', String(chapter))
  const cookies = {
    get: (name: string) => (name === SPOILER_COOKIE && cookie ? String(cookie) : undefined),
  } as Cookies
  return registry(cookies, url)
}

describe('character directory', () => {
  it('renders the selected page and portraits before the browser restores preferences', async () => {
    const data = await directory()
    const url = new URL('http://localhost/fr/characters?preview=hanzo')
    const state = new DirectoryState(
      () => ({ directory: data, id: 'hanzo', lang: 'fr', dictionary: undefined }),
      url,
      false,
    )
    expect(state.index).toBeGreaterThanOrEqual(perPage)
    expect(state.rows.map((row) => row.id)).toContain('hanzo')
  })

  it('maps every tab and legacy section link to its panel', () => {
    expect(sectionNames.map(sectionOf)).toEqual([0, 1, 2, 3, 4])
    expect(
      [
        '#biography',
        '#identity',
        '#role',
        '#ability-emperor-time',
        '#appearances',
        '#prophecy',
        '#answer-contagion',
      ].map(sectionOf),
    ).toEqual([0, 0, 1, 2, 3, 4, 4])
  })

  it('combines the four filters and accepts alternate spellings of Nen categories', () => {
    const card = {
      id: 'a',
      canonicalName: 'A',
      factionId: 'zodiacs',
      nenType: 'conjuration',
      tier: 2,
      beyondLineage: { status: 'suspected' as const, revealedInChapterId: 'ch-401', evidence: '' },
    }
    const filters = { group: 'zodiacs', nen: 'conjurer', tier: '2', lineage: 'any' }
    expect(matchFilters(card, filters)).toBe(true)
    for (const change of [
      { group: 'independent' },
      { nen: 'specialist' },
      { tier: '1' },
      { lineage: 'confirmed' },
    ]) {
      expect(matchFilters(card, { ...filters, ...change })).toBe(false)
    }
    expect(matchFilters({ ...card, tier: undefined }, { ...blankFilters(), tier: '0' })).toBe(true)
  })

  it('ignores accents during lookup and leaves undated appearances last', () => {
    expect(normalize('  Salé-Salé ')).toBe('sale sale')
    const people = [
      { id: 'a', canonicalName: 'A' },
      { id: 'b', canonicalName: 'B', firstAppearanceChapterId: 'ch-100' },
      { id: 'c', canonicalName: 'C', firstAppearanceChapterId: 'ch-9' },
    ]
    expect(orderCards(people, 'first', 'fr').map((p) => p.id)).toEqual(['c', 'b', 'a'])
  })

  it('honours the stricter cap for the list, identities, locations and relationship data', async () => {
    const data = await directory(415, 410)
    expect(data.spoilerLimit).toBe(410)
    expect(data.characters.find((c) => c.id === 'feitan-portor')?.tier).toBe(4)
    expect(data.characters.find((c) => c.id === 'oito-nephew-fake-woble')).toBeUndefined()
    expect(
      data.characters.every((c) => !c.aliases && !c.factionId && !c.nenType && !c.description),
    ).toBe(true)
    expect([...data.contacts, ...data.alliances]).toEqual([])
    const revealed = await directory(412)
    expect(revealed.characters.some((c) => c.id === 'oito-nephew-fake-woble')).toBe(true)
  })

  it('shows dated contacts in both directions starting at their reveal chapter', async () => {
    const at = async (chapter: number) =>
      connectionsFor('prince-benjamin', await directory(chapter)).map((c) => c.person.id)
    expect(await at(410)).not.toContain('prince-luzurus')
    expect(await at(411)).toContain('prince-luzurus')
    const data = await directory()
    expect(connectionsFor('prince-luzurus', data).map((c) => c.person.id)).toContain(
      'prince-benjamin',
    )
    expect(connectionsFor('prince-kacho', data).map((c) => c.person.id)).toContain('prince-fugetsu')
    expect(connectionsFor('prince-woble', data).map((c) => c.person.id)).toContain('prince-tubeppa')
  })
  it('only indexes roles and abilities for unrestricted searches', async () => {
    const full = (await directory()).characters.find((p) => p.id === 'kurapika')
    expect(full?.powers).toContain('Emperor Time')
    expect(full?.role).toBeTruthy()
    expect((await directory(410)).characters.every((p) => !p.role && !p.powers)).toBe(true)
  })

  it('exposes only the lineage a reader can know, in their language', async () => {
    const before = await directory(400, 415)
    expect(before.characters.some((c) => c.beyondLineage)).toBe(false)
    const after = await directory(401)
    const marks = after.characters.flatMap((c) => c.beyondLineage ?? [])
    expect(marks.length).toBeGreaterThan(0)
    expect(
      marks.every((m) => m.status === 'suspected' && m.evidence.startsWith('Longhi demande')),
    ).toBe(true)
  })

  it('links related profiles both ways, omitting missing contacts', async () => {
    const data = await directory()
    const { from, to, forward, reverse } = data.contacts[0]
    expect(connectionsFor(from, data).find((c) => c.person.id === to)?.role).toBe(forward)
    expect(connectionsFor(to, data).find((c) => c.person.id === from)?.role).toBe(reverse)
    expect(connectionsFor(from, { ...data, characters: [] })).toEqual([])
  })
})

describe('position on the Black Whale', () => {
  it('ignores flashbacks and observations after the selected chapter', () => {
    const visit = { charactersInvolved: ['a'], location: 'Tier 3' }
    const chapters = [
      { number: 342, timeline: [{ ...visit, location: 'Room 1014' }] },
      { number: 340, timeline: [visit] },
      { number: 341, timeline: [{ ...visit, location: 'Tier 5', isFlashback: true }] },
    ]
    expect(registryDecks(chapters, [], 341).get('a')?.tier).toBe(3)
    expect(registryDecks(chapters, [], 342).get('a')?.tier).toBe(1)
  })

  it('filters state changes as well as stops by subject', () => {
    const change = {
      chapter: 410,
      sequence: 1,
      kind: 'consciousness-state' as const,
      label: 'ALIVE',
    }
    expect(journeyEvent(change, 'body')).toBe(false)
    expect(journeyEvent(change, 'consciousness')).toBe(true)
    expect(journeyEvent({ ...change, kind: 'appearance' }, 'character')).toBe(true)
    expect(journeyEvent({ ...change, kind: 'body-location' }, '')).toBe(false)
  })

  it('distinguishes the body and consciousness and respects the journey chapter', () => {
    const rows: ChapterTrajectory[] = [
      {
        chapter: 400,
        visits: [{ sequence: 1, subject: 'body', location: 'Room 1014' }],
        events: [],
        isMovement: false,
      },
      {
        chapter: 401,
        visits: [{ sequence: 1, subject: 'consciousness', location: 'Tier 5' }],
        events: [],
        isMovement: false,
      },
    ]
    expect(latestPosition(rows, 'body')?.chapter).toBe(400)
    expect(latestPosition(rows, 'consciousness')?.chapter).toBe(401)
    expect(latestPosition(rows, 'consciousness', 400)).toBeUndefined()
  })
})
