import { lastChapter, sceneCount, voyageNumbers as voyage } from '$lib/server/voyageFixture'
import { describe, expect, it, vi } from 'vitest'
import { voyageChapter, voyageIndex } from './voyage'
import { voyageNotes } from './voyageNotes'
import { loadSearchCatalog } from './siteSearchCatalog'
import { visibleSearchDocuments } from './siteSearchRanking'
import { readDataFile } from './data-files'
import { load as loadChapter } from '../../routes/chapters/[number]/+page.server'
import { GET as sitemap } from '../../routes/sitemap.xml/+server'
import { discoveryGuides, fullDiscoveryDocument } from './discovery-documents'
import { SITE_URL } from '$lib/seo/config'
import french from '../../../../../data/reading/voyage-scenes.fr.json'

const fr = { locale: 'fr' } as const
const en = { locale: 'en' } as const

describe('Black Whale voyage dossiers', () => {
  it('covers departure through the latest chapter in both languages and keeps every scene translatable', async () => {
    const source =
      await readDataFile<{ number: number; timeline: { event: string }[] }[]>(
        'chapters/chapters.json',
      )
    const abilities = await readDataFile<{ id: string }[]>('abilities/abilities.json')
    const ids = new Set(abilities.map((a) => a.id))
    const index = await voyageIndex(fr)
    expect(lastChapter).toBeGreaterThanOrEqual(420)
    expect(sceneCount).toBeGreaterThanOrEqual(253)
    expect(index.chapters.map((c) => c.number)).toEqual(voyage)
    expect([...voyageNotes.keys()]).toEqual(voyage)
    expect(index.chapters.reduce((sum, c) => sum + c.count, 0)).toBe(sceneCount)
    expect(index.characters.length).toBeGreaterThan(150)
    for (const chapter of index.chapters) {
      const row = source.find((c) => c.number === chapter.number)!
      const note = voyageNotes.get(chapter.number)!
      expect(row.timeline.length, String(chapter.number)).toBeGreaterThan(0)
      expect(note.titleFr, String(chapter.number)).toMatch(/\S/)
      expect(note.en.trim(), String(chapter.number)).not.toBe('')
      expect(note.fr.trim(), String(chapter.number)).not.toBe('')
      expect(note.en).not.toEqual(note.fr)
      for (const scene of row.timeline) {
        const label = french[scene.event as keyof typeof french]
        expect(label, scene.event).toMatch(/\S/)
      }
      expect(note.nen.every((id) => ids.has(id))).toBe(true)
      const slug = String(chapter.number)
      const english = await voyageChapter(slug, en)
      const frenchPage = await voyageChapter(slug, fr)
      expect(english?.summary).toEqual(note.en)
      expect(frenchPage?.summary).toMatch(/\S/)
      expect(frenchPage?.summary).toEqual(note.fr)
      for (const scene of frenchPage!.scenes) expect(scene.text).toMatch(/\S/)
      expect(frenchPage?.scenes.map((s) => s.text)).toEqual(
        row.timeline.map((s) => french[s.event as keyof typeof french]),
      )
      expect(english?.scenes).toHaveLength(row.timeline.length)
      expect(english?.abilities).toHaveLength(note.nen.length)
    }
  })
  it('withholds future links, identities and undated characters even after a full read', async () => {
    expect(
      (await voyageChapter('412', fr))?.scenes.flatMap((s) => s.people.map((p) => p.id)),
    ).toContain('oito-nephew-fake-woble')
    const page = await voyageChapter('411', { ...fr, limit: 411 })
    expect(page?.next).toBeNull()
    expect(JSON.stringify(page)).not.toMatch(/nephew|neveu|fake-woble/i)
    expect((await voyageChapter('359', fr))?.previous).toBeNull()
    expect((await voyageChapter(String(lastChapter), en))?.next).toBeNull()
    expect(await voyageIndex({ ...fr, limit: 0 })).toEqual({ characters: [], chapters: [] })
    expect((await voyageIndex({ ...en, limit: 359 })).chapters.map((c) => c.number)).toEqual([359])
    expect(JSON.stringify(await voyageIndex({ ...en, limit: 411 }))).not.toContain('fake-woble')
  })
  it.each(['358', '421', '359x', '0359', '+359', '359.0', '360'])(
    'rejects invalid or over-limit slug %s',
    async (number) => {
      const event = {
        params: { number },
        cookies: { get: () => '359' },
        url: new URL(SITE_URL + '/chapters/' + number),
        setHeaders: vi.fn(),
      }
      await expect(loadChapter(event as never)).rejects.toMatchObject({ status: 404 })
    },
  )
  it('keeps revelations out of scene labels, profile URLs, event slugs and search', async () => {
    for (const locale of ['en', 'fr'] as const) {
      for (const number of [392, 393]) {
        const page = await voyageChapter(String(number), { locale, limit: number })
        expect(JSON.stringify(page)).not.toMatch(/bonolenov|false-hisoka|impost/i)
      }
      expect(JSON.stringify(await voyageChapter('368', { locale }))).not.toMatch(/tuffdy/i)
      expect(JSON.stringify(await voyageChapter('405', { locale }))).toMatch(/Bonolenov/)
    }
    const { documents } = await loadSearchCatalog()
    const ids = (cap: number) => visibleSearchDocuments(documents, cap).map((d) => d.id)
    expect(ids(404)).not.toContain('event:ch-393-bonolenov-kills-lynch')
    expect(ids(405)).toContain('event:ch-393-bonolenov-kills-lynch')
    expect(ids(371)).not.toContain('event:ch-368-momoze-is-assassinated')
    expect(ids(372)).toContain('event:ch-368-momoze-is-assassinated')
    expect(documents.find((d) => d.id === 'chapter:358')?.href).toBe('/timeline#chapter-358')
  })
  it('indexes supporting characters without inventing scene locations for them', async () => {
    const index = await voyageIndex(fr)
    const page = await voyageChapter('383', fr)
    expect((await voyageChapter('414', fr))?.credits.flashback.map((p) => p.id)).toContain('woody')
    expect((await voyageChapter('368', fr))?.credits.pictured.map((p) => p.id)).toContain(
      'prince-marayam',
    )
    expect(page?.credits.appears.map((p) => p.id)).toEqual(
      expect.arrayContaining(['gantai', 'tamazo']),
    )
    expect(page?.scenes.flatMap((s) => s.people.map((p) => p.id))).not.toContain('gantai')
    expect(index.chapters.filter((c) => c.cast.includes('gantai')).map((c) => c.number)).toEqual([
      382, 383,
    ])
    expect((await voyageChapter('391', en))?.credits.mentioned.map((p) => p.id)).toContain('hisoka')
    expect((await voyageChapter('403', en))?.credits.appears.map((p) => p.id)).toContain(
      'worio-bay',
    )
  })
  it('distinguishes recollections from positions aboard the ship', async () => {
    expect((await voyageChapter('395', fr))?.scenes.map((s) => s.flashback)).toEqual([false, true])
    for (const n of ['396', '397']) {
      const page = await voyageChapter(n, en)
      expect(page?.scenes.every((s) => s.flashback && !s.tier)).toBe(true)
      expect(page?.events).toEqual([])
    }
  })
  it('lists only the voyage in both localized sets of chapter URLs', async () => {
    const xml = await (sitemap({} as never) as Response).text()
    const locs = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1])
    for (const locale of ['fr', 'en'] as const) {
      const base = SITE_URL + (locale === 'fr' ? '/fr' : '') + '/chapters'
      expect(locs.filter((url) => url.startsWith(base))).toEqual([
        base,
        ...voyage.map((n) => base + '/' + n),
      ])
      expect(discoveryGuides[locale]).toContain('(' + base + ')')
      const full = fullDiscoveryDocument(locale)
      for (const n of voyage) expect(full.includes('(' + base + '/' + n + ')')).toBe(true)
    }
  })
})
