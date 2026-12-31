import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { it, expect } from 'vitest'
import { get } from 'svelte/store'
import { recent, clearRecent, rememberSearch, withRecent } from '$lib/search/recent'
import { visit } from './catalogueHistoryFixtures'
import { createSiteSearch } from './siteSearch'
import { loadSearchCatalog } from './siteSearchCatalog'
import { readDataFile } from './data-files'
import type { SearchResult } from '$lib/search/types'
import type { Section } from '$lib/search/sections'

type Trial = { query: string; locale: 'fr' | 'en'; section: Section; count: number; id?: string }
const hash = (key: string) =>
  createHash('sha256')
    .update('20261218:' + key)
    .digest()
    .readUInt32LE()
const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
const input = process.env.BW_INDIRECT
// Keep a reproducible sample in the repository. BW_INDIRECT still accepts a larger audit.
const sample: Trial[] = [
  { query: 'cha', section: 'chapter', locale: 'fr', count: 20, id: 'chapter:350' },
  {
    query: 'クラヒ',
    section: 'character',
    locale: 'fr',
    count: 2,
    id: 'character:chrollo-lucilfer',
  },
  { query: 'fa', section: 'faction', locale: 'fr', count: 17, id: 'faction:prince-salesale' },
  {
    query: 'bur',
    section: 'place',
    locale: 'fr',
    count: 11,
    id: 'place:tier-4-ei-i-family-office',
  },
  { query: 'wh', section: 'page', locale: 'en', count: 20 },
  { query: 'Who is vil?', section: 'all', locale: 'en', count: 4 },
  { query: 'Clash', section: 'game', locale: 'en', count: 2 },
  { query: 'the', section: 'all', locale: 'en', count: 2 },
]

it('replays indirect histories without a visit or search for any candidate', async () => {
  const trials: Trial[] = input ? JSON.parse(readFileSync(input, 'utf8')) : sample
  expect(trials.length).toBeGreaterThan(0)
  const { documents } = await loadSearchCatalog()
  const ship = await readDataFile<{
    doors: { a: string; b: string }[]
    links: { from: string; to: string }[]
  }>('ship/blueprint.json')
  const edges = [...ship.doors.map((d) => [d.a, d.b]), ...ship.links.map((l) => [l.from, l.to])]
  // Fixed sessions selected independently of the intended result.
  const controls = []
  for (const [name, ...paths] of [
    ['Kurapika', '/characters/kurapika', '/timeline#chapter-358'],
    ['Bill', '/characters/bill', '/ship?deck=1-A'],
    ['Hisoka Morrow', '/timeline#chapter-357', '/cinema/hisoka-vs-chrollo'],
    ['Emperor Time', '/abilities', '/characters/kurapika'],
    ['Faction Woble', '/relationships', '/ship?deck=2'],
    ['Visitor guide', '/guide', '/timeline'],
  ]) {
    clearRecent()
    rememberSearch(await search({ query: name, locale: 'en', cap: undefined, semantic: true }))
    paths.forEach(visit)
    controls.push({ name, paths, entries: get(recent) })
  }
  const rows = []
  for (const trial of trials) {
    const { query, section, locale, id, count } = trial
    const base = await search({ query, section, locale, cap: undefined, semantic: !!id })
    expect(base.ambiguousCount, query).toBe(count)
    const group = base.results.slice(0, count)
    const candidates = new Set([...group.map((x) => x.id), ...(base.otherChoiceIds ?? [])])
    const seed = hash(JSON.stringify([section, locale, query, id]))
    const target = id
      ? group.find((x) => x.id === id)!
      : [...group].sort((a, b) => (a.id < b.id ? -1 : 1))[seed % count]
    const trail: string[] = []
    const open = (path: string) => {
      if (path === target.href || group.some((x) => x.href === path)) return
      visit(path)
      trail.push(path)
    }
    clearRecent()
    open('/guide')
    const related = (match: (d: SearchResult) => boolean) => {
      const pool = documents.filter(
        (d) => match(d) && !candidates.has(d.id) && !group.some((x) => x.href === d.href),
      )
      return pool[seed % pool.length]
    }
    const nearbyPlace = (item: SearchResult) => {
      if (item.deck) open('/ship?deck=' + item.deck)
      const neighbors = edges
        .filter((pair) => pair.includes(item.id.slice(6)))
        .flat()
        .map((x) => 'place:' + x)
      return related((d) => neighbors.includes(d.id)) ?? related((d) => d.id === item.parentPlace)
    }
    const source = (item: SearchResult) => {
      const type = item.id.split(':')[0]
      if (type === 'place') return nearbyPlace(item)
      if (type === 'chapter')
        return related((d) => d.kind === 'event' && d.chapter === item.chapter)
      if (type === 'character' || type === 'faction') {
        const member = related((d) => d.relatedId === item.id)
        if (member) return member
      }
      if (item.relatedId) return related((d) => d.id === item.relatedId)
      if (item.chapter) return related((d) => d.id === 'chapter:' + item.chapter)
      if (type === 'page' && item.href.split('/').length > 2)
        return related((d) => d.href === '/' + item.href.split('/')[1])
      return undefined
    }
    async function visitRelated(doc: (typeof documents)[number]) {
      const name = locale === 'fr' ? doc.titleFr : doc.titleEn
      if (seed % 2 && name.length <= 160 && !group.some((x) => x.title === name)) {
        const found = await search({ query: name, locale, cap: undefined, semantic: true })
        if (found.identified && found.results[0].id === doc.id) {
          rememberSearch(found)
          trail.push('search:' + name)
        }
      }
      if (doc.kind !== 'faction') open(doc.href)
    }
    const doc = source(target)
    if (doc) await visitRelated(doc)
    const entries = get(recent)
    expect(
      entries.some((e) => candidates.has(e.id)),
      JSON.stringify([query, trail, target.id]),
    ).toBe(false)
    const result = withRecent(base, entries)!
    const control: (typeof controls)[number] = controls
      .slice(rows.length % controls.length)
      .concat(controls)
      .find(
        (c) =>
          !c.entries.some((e) => candidates.has(e.id)) &&
          !group.some((x) => x.title === c.name || c.paths.includes(x.href)),
      )!
    const independent = withRecent(base, control.entries)!
    const rank = (items: SearchResult[]) => items.findIndex((item) => item.id === target.id) + 1
    rows.push({
      control: control.name,
      controlIds: control.entries.map((e) => e.id),
      baseRank: rank(base.results),
      controlRank: rank(independent.results),
      relatedRank: rank(result.results),

      controlWinner: independent.results[0].id,
      controlPromoted: !!independent.historyUsed,
      controlResolved: !!independent.historyUsed && !independent.ambiguousCount,
      ...trial,
      target: target.id,
      trail,
      ids: entries.map((e) => e.id),
      first: base.results[0].id,
      winner: result.results[0].id,
      promoted: !!result.historyUsed,
      resolved: !!result.historyUsed && !result.ambiguousCount,
    })
  }
  clearRecent()
  if (input) writeFileSync(input + '.out', JSON.stringify(rows))
  const drops = rows.filter((row) => row.controlRank < 1 || row.controlRank > row.baseRank)
  expect(drops.slice(0, 5), drops.length + ' targets demoted by independent history').toEqual([])
}, 180000)

it.each(
  (
    [
      [
        'chapter',
        'cha',
        '/events/ch-350-kurapika-recruits-guards-for-the-younger-princes',
        'chapter:350',
        true,
      ],
      ['character', 'クラヒ', '/abilities/indoor-fish', 'character:chrollo-lucilfer', true],
      ['faction', 'fa', '/characters/prince-salesale', 'faction:prince-salesale', false],
      ['place', 'bur', '/ship?deck=4-B', 'place:tier-4-ei-i-family-office', false],
    ] as const
  ).map(([section, query, path, id, confident]) => ({ section, query, path, id, confident })),
)(
  'uses indirect evidence for $section without learning the answer',
  async ({ section, query, path, id, confident }) => {
    clearRecent()
    const base = await search({ query, section, locale: 'fr', cap: undefined, semantic: false })
    visit(path)
    expect(get(recent).map((entry) => entry.id)).not.toContain(id)
    const result = withRecent(base, get(recent))!
    expect(result.results[0].id).toBe(id)
    expect(result.historyUsed).toBe(true)
    expect(result.ambiguousCount).toBe(confident ? 0 : base.ambiguousCount)
    rememberSearch(result)
    expect(get(recent).map((entry) => entry.id)).not.toContain(id)
    clearRecent()
  },
)

it('keeps choices for a matching chapter that is shared across pages', async () => {
  clearRecent()
  const base = await search({
    query: 'wh',
    section: 'page',
    locale: 'en',
    cap: undefined,
    semantic: false,
  })
  const shared = base.results.find(
    (item, index) =>
      index > 0 &&
      item.chapter &&
      item.chapter !== base.results[0].chapter &&
      base.otherChoiceIds?.some((id) =>
        base.choiceLinks?.[id]?.includes('chapter:' + item.chapter),
      ),
  )
  expect(shared).toBeDefined()
  visit('/timeline#chapter-' + shared!.chapter)
  const ranked = withRecent(base, get(recent))!
  expect(ranked.results[0].chapter).toBe(shared!.chapter)
  expect(ranked.ambiguousCount).toBe(base.ambiguousCount)
  expect(
    ranked.otherChoiceIds?.some((id) =>
      ranked.choiceLinks?.[id]?.includes('chapter:' + shared!.chapter),
    ),
  ).toBe(true)
  clearRecent()
})

it('orders an owned ability before a broader faction link and keeps both choices', async () => {
  clearRecent()
  const base = await search({ query: 'cross', locale: 'en', cap: undefined, semantic: false })
  visit('/characters/mizaistom-nana')
  const result = withRecent(base, get(recent))!
  expect(result.results[0].id).toBe('ability:cross-game')
  expect(result.ambiguousCount).toBe(base.ambiguousCount)
  clearRecent()
})

it.each(
  (
    [
      ['place', 'vi', 'en', '/characters/bill', '/ship?deck=1-A'],
      ['ability', 'st', 'fr', '/characters/kurapika', '/timeline#chapter-358'],
      ['character', 'sa', 'fr', '/characters/kurapika', '/timeline#chapter-358'],
    ] as const
  ).map(([section, query, locale, first, last]) => ({ section, query, locale, first, last })),
)(
  'preserves every choice for $section when just one subject in a mixed session matches',
  async ({ section, query, locale, first, last }) => {
    clearRecent()
    const base = await search({ query, section, locale, cap: undefined, semantic: false })
    expect(base.ambiguousCount).toBeGreaterThan(1)
    visit(first)
    visit(last)
    expect(withRecent(base, get(recent))).toBe(base)
    clearRecent()
  },
)
