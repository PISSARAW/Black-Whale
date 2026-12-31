import { FILMS, filmPath } from '$lib/cinema/catalog'
import { warPages } from '$lib/war/pages'
import { TOUR_MODE_PATHS } from '$lib/tour/modePaths'
import guide from '../../routes/guide/+page.svelte?raw'
import { describe, it, expect, vi } from 'vitest'
import { foldSearch } from '@black-whale/archive/search/text'
import { SITE_URL } from '$lib/seo/config'
import {
  topics,
  questionIndex,
  questionTopic,
  questionDocuments,
  topicPath,
  readableFrom,
  chapterQuestions,
} from './voyageQuestions'
import { voyageNotes } from './voyageNotes'
import { createSiteSearch } from './siteSearch'
import { loadSearchCatalog } from './siteSearchCatalog'
import { visibleSearchDocuments } from './siteSearchRanking'
import { readDataFile } from './data-files'
import { discoveryGuides, fullDiscoveryDocument } from './discovery-documents'
import { GET as sitemap } from '../../routes/sitemap.xml/+server'
import { load as topicLoad } from '../../routes/questions/[slug]/+page.server'

const pages = new Set(
  Object.keys(import.meta.glob('../../routes/**/+page.svelte')).map((file) =>
    file.slice('../../routes'.length, -'/+page.svelte'.length),
  ),
)
const resources = new Set([...pages].filter((path) => !path.includes('[')))
if (pages.has('/war')) for (const { path } of Object.values(warPages)) resources.add(path)
if (pages.has('/cinema/[film]')) for (const film of FILMS) resources.add(filmPath(film))
if (pages.has('/tour')) resources.add(TOUR_MODE_PATHS.free)
if (pages.has('/guide')) {
  for (const [, id] of guide.matchAll(/<section id="([^"]+)"/g)) resources.add('/guide#' + id)
}

describe('Black Whale search targets', () => {
  it('maps every question to an existing voyage source or a site feature', async () => {
    const chapters =
      await readDataFile<{ number: number; timeline: { event: string }[] }[]>(
        'chapters/chapters.json',
      )
    const targets = new Set<string>()
    expect(topics.length).toBeGreaterThanOrEqual(25)
    expect(new Set(topics.map((t) => t.slug)).size).toBe(topics.length)
    for (const topic of topics) {
      expect(topic.questions.length).toBeGreaterThanOrEqual(10)
      expect(new Set(topic.questions.map((q) => q.id)).size).toBe(topic.questions.length)
      for (const q of topic.questions) {
        expect(voyageNotes.has(readableFrom(q))).toBe(true)
        for (const text of [q.query.en, q.query.fr, q.question.en, q.question.fr]) {
          const key = foldSearch(text)
          expect(key).not.toBe('')
          expect(targets.has(key), text).toBe(false)
          targets.add(key)
        }
        if (q.resource) {
          expect(resources.has(q.resource.path), q.resource.path).toBe(true)
          expect(q.resource.path).not.toMatch(/greed-island|hisoka-vs-chrollo/)
          continue
        }
        for (const ref of q.sources) {
          expect(voyageNotes.has(ref.chapter)).toBe(true)
          const data = chapters.find((c) => c.number === ref.chapter)
          if (ref.scene)
            expect(
              data?.timeline.some((s) => s.event === ref.scene),
              ref.scene,
            ).toBe(true)
        }
      }
    }
    expect(targets.size).toBeGreaterThanOrEqual(1000)
  })

  it('keeps every card, its search result and chapter backlink behind its last source', () => {
    const documents = questionDocuments()
    expect(questionIndex('fr', 358)).toEqual([])
    for (const topic of topics) {
      for (const q of topic.questions) {
        const gate = readableFrom(q)
        const href = topicPath(topic.slug) + '#' + q.id
        const hasLink = (cap: number) =>
          visibleSearchDocuments(documents, cap).some((d) => d.href === href)
        expect(hasLink(gate - 1)).toBe(false)
        expect(hasLink(gate)).toBe(true)
        for (const locale of ['en', 'fr'] as const) {
          const visible = questionTopic(topic.slug, locale, gate)
          const card = visible?.cards.find((c) => c.id === q.id)
          expect(card?.answer).toMatch(/\S/)
          expect(card?.question).toBe(q.question[locale])
          const before = questionTopic(topic.slug, locale, gate - 1)
          expect(before?.cards.find((c) => c.id === q.id)).toBeUndefined()
          if (q.sources) {
            expect(gate).toBe(Math.max(...q.sources.map((ref) => ref.chapter)))
            expect(chapterQuestions(gate - 1, locale).some((c) => c.href === href)).toBe(false)
            expect(chapterQuestions(gate, locale).some((c) => c.href === href)).toBe(true)
          }
        }
      }
    }
    expect(JSON.stringify(questionTopic('hisoka', 'fr', 404))).not.toMatch(/bonolenov|faux hisoka/i)
    expect(JSON.stringify(questionTopic('morena', 'en', 406))).not.toContain('Borksen')
    expect(JSON.stringify(questionTopic('experiences', 'fr', 409))).not.toContain('/tour/morena')
  })

  it.each(['unknown', 'fourth-prince', 'morena'])(
    'does not disclose an unavailable topic %s',
    (slug) => {
      const event = {
        url: new URL(SITE_URL + '/fr/questions/' + slug),
        params: { slug },
        cookies: { get: () => '359' },
        setHeaders: vi.fn(),
      }
      expect(() => topicLoad(event as never)).toThrow(expect.objectContaining({ status: 404 }))
    },
  )

  it('links each localized topic exactly once and keeps future previews out of partial exports', async () => {
    const xml = await (await sitemap({} as never)).text()
    const locs = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1])
    for (const locale of ['en', 'fr'] as const) {
      const base = SITE_URL + (locale === 'fr' ? '/fr' : '') + '/questions'
      expect(discoveryGuides[locale]).toContain('(' + base + ')')
      const full = fullDiscoveryDocument(locale)
      expect(fullDiscoveryDocument(locale, 359)).not.toContain(base + '/')
      for (const item of topics) {
        const target = base + '/' + item.slug
        expect(locs.filter((url) => url === target)).toHaveLength(1)
        expect(full.includes('(' + target + ')')).toBe(true)
        for (const entry of item.questions)
          expect(full.includes('(' + target + '#' + entry.id + ')')).toBe(true)
      }
    }
  })

  it('ranks the matching internal answer first for all four forms of each question', async () => {
    const interpret = vi.fn(async () => null)
    const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret })
    const misses: string[] = []
    for (const topic of topics)
      for (const item of topic.questions) {
        const href = topicPath(topic.slug) + '#' + item.id
        for (const locale of ['fr', 'en'] as const)
          for (const query of [item.query[locale], item.question[locale]]) {
            const result = await search({ query, locale, semantic: true, cap: undefined })
            const hit = result.results[0]
            if (hit?.href !== href || hit.title !== item.question[locale]) misses.push(query)
          }
      }
    expect(misses).toEqual([])
    expect(interpret).not.toHaveBeenCalled()
  }, 30000)
})
