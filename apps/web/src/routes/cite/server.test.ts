import { sceneCount } from '$lib/server/voyageFixture'
import { describe, expect, it, vi } from 'vitest'
import { citationCases } from '$lib/server/citationCases'
import { sceneIndex, sceneCsv } from '$lib/server/sceneIndex'
import { citation, licenceUrl, catalogueUrl } from '$lib/reading/citation'
import { absoluteUrl } from '$lib/seo/config'
import { questionTopic, topics } from '$lib/server/voyageQuestions'
import { voyageChapter } from '$lib/server/voyage'
import { discoveryGuides, fullDiscoveryDocument } from '$lib/server/discovery-documents'
import { GET as sitemap } from '../sitemap.xml/+server'
import { GET } from './scenes.csv/+server'
import { load } from './+page.server'

describe.each(['fr', 'en'] as const)('citing the voyage in %s', (locale) => {
  const prefix = locale === 'fr' ? '/fr' : ''
  const event = (limit?: number) => ({
    url: new URL(absoluteUrl(prefix + '/cite')),
    cookies: { get: () => limit?.toString() },
    setHeaders: vi.fn(),
  })

  it('gates each brief and its heading on the last piece of evidence', async () => {
    const items = citationCases(locale)
    expect(new Set(items.map((item) => item.id)).size).toBe(10)
    for (const item of items) {
      const gate = Math.max(...item.chapters)
      const earlier = citationCases(locale, gate - 1)
      expect(earlier.some((i) => i.id === item.id)).toBe(false)
      expect(citationCases(locale, gate)).toContainEqual(item)
      for (const link of item.links) {
        const topic = questionTopic(item.id, locale, gate)!
        const card = topic.cards.find((c) => topic.path + '#' + c.id === link.href)!
        expect(card.question).toBe(link.label)
        expect(card.chapters.length).toBeGreaterThan(0)
        expect(card.chapters.every((n) => item.chapters.includes(n))).toBe(true)
      }
    }
    expect(await load(event(358) as never)).toMatchObject({ cases: [], count: 0 })
    expect(JSON.stringify(await load(event(404) as never))).not.toMatch(/Bonolenov|Borksen/)
  })

  it('keeps canonical question anchors in all formats and distinguishes fan resources', () => {
    for (const { slug } of topics) {
      const topic = questionTopic(slug, locale)!
      for (const card of topic.cards) {
        const path = prefix + topic.path + '#' + card.id
        const values = citation({ path, title: card.question, chapters: card.chapters }, locale)
        for (const text of Object.values(values)) {
          expect(text).toContain(absoluteUrl(path))
          expect(text.includes('Yoshihiro Togashi')).toBe(!card.resource)
          if (!card.resource) expect(text).toContain(card.chapters.join(', '))
        }
      }
    }
  })

  it('links every export row to the corresponding chapter scene', async () => {
    const rows = await sceneIndex(locale)
    expect(rows).toHaveLength(sceneCount)
    expect(new Set(rows.map((r) => r.url)).size).toBe(sceneCount)
    for (const n of new Set(rows.map((r) => r.chapter))) {
      const chapter = await voyageChapter(String(n), { locale })
      expect(rows.filter((r) => r.chapter === n).map((row) => row.label)).toEqual(
        chapter!.scenes.map((scene) => scene.text),
      )
    }
    for (const row of rows)
      expect(row.url).toBe(absoluteUrl(prefix + '/chapters/' + row.chapter + '#scene-' + row.scene))
    const csv = sceneCsv([{ ...rows[0], label: ' =SUM("a","b")' }])
    expect(csv).toContain(`"' =SUM(""a"",""b"")"`)
    expect(csv).toContain(catalogueUrl)
    expect(csv).toContain(licenceUrl)
  })

  it('isolates downloads across reading limits and keeps later revelations out', async () => {
    for (const cap of [392, undefined, 0, 369]) {
      const response = await GET(event(cap) as never)
      expect(response.headers.get('cache-control')).toBe('private, no-store')
      expect(response.headers.get('vary')).toBe('Cookie')
      expect(response.headers.get('content-language')).toBe(locale)
      const csv = await response.text()
      const lines = csv.trim().split('\r\n').slice(1)
      if (cap === undefined) expect(lines).toHaveLength(sceneCount)
      else {
        expect(csv).not.toContain('Borksen')
        expect(lines.filter((line) => line.startsWith('"392"')).join(' ')).not.toContain(
          'Bonolenov',
        )
        expect(lines.every((line) => Number(line.split('"')[1]) <= cap)).toBe(true)
        if (cap === 0) expect(lines).toHaveLength(0)
        else expect(csv).toContain('/chapters/' + cap + '#scene-1')
      }
    }
  })

  it('publishes the citation guide and identifies the downloadable dataset', async () => {
    const url = absoluteUrl(prefix + '/cite')
    const xml = await (await sitemap({} as never)).text()
    expect(xml).toContain('<loc>' + url + '/links</loc>')
    expect(fullDiscoveryDocument(locale)).toContain('(' + url + '/links)')
    expect(xml.split('<loc>' + url + '</loc>')).toHaveLength(2)
    expect(discoveryGuides[locale]).toContain('(' + url + ')')
    expect(fullDiscoveryDocument(locale).includes('(' + url + '/scenes.csv)')).toBe(true)
  })
})
