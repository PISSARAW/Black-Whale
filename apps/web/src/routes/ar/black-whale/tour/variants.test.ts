import { describe, expect, it } from 'vitest'
import { createSiteSearch } from '$lib/server/siteSearch'
import { loadSearchCatalog } from '$lib/server/siteSearchCatalog'
import { arabicTourPath } from '$lib/reading/arabicTour'
import { faqPath } from '$lib/server/arabicAtlas/questions'
import { variants, shipNames } from '$lib/server/arabicAtlas/variants'
import { foldSearch } from '@black-whale/archive/search/text'
import { GET as guide } from './+server'
import { GET as answers } from './answers.json/+server'
import { GET as index } from '../../llms.txt/+server'
import { arabicName } from '$lib/i18n/tour/names'
import { arabicMessages } from '$lib/i18n/tour/arabic'
import { theShip } from '$lib/tour/blueprint'
import { findPlaces } from '$lib/tour/search'

const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
const find = (query: string, cap?: number) => search({ query, cap, locale: 'en', semantic: false })
describe('Arabic tour variants', () => {
  it('exposes six alternative phrasings with one existing answer per question', async () => {
    const event = { cookies: { get: () => undefined } } as never
    const html = await guide().text()
    const data = await (await answers(event)).json()
    const md = await (await index(event)).text()
    expect(data.answers).toHaveLength(100)
    expect(new Set(variants.map((v) => v.region)).size).toBe(6)
    for (const v of variants) {
      const path = faqPath + '#' + v.id
      expect(html).toContain('href="' + path + '">' + v.query + '</a>')
      expect(md).toContain(v.query)
      expect(data.answers.find((a: { id: string }) => a.id === v.id).alternateQuestions).toContain(
        v.query,
      )
      expect((await find(v.query, 0)).results[0]?.href).toBe(path)
    }
  })
  it.each(shipNames)('distinguishes the walk and the map for %s', async (name) => {
    expect((await find('جولة ' + name)).results[0]?.href).toBe(arabicTourPath)
    expect((await find('خريطه سفينه ' + name)).results[0]?.href).toBe('/ar/black-whale/map')
  })
  it.each([
    ['سَفِينَــه الحُوت الأسوَد ٣D', ''],
    ['جوله بلاكويـل', ''],
    ['الدور الثاني', '/tier-2'],
    ['الطابق ۵', '/tier-5'],
    ['أوضه ١٠١٤', '/suite-1014'],
    ['غُرْفَه وابل ۱۰۱۴', '/suite-1014'],
    ['المشفي المركزي', '/hospital'],
    ['غرفة ٣١٠١', '/room-3101'],
  ])('resolves %s', async (query, path) => {
    expect((await find(query)).results[0]?.href).toBe(arabicTourPath + path)
  })
  it('keeps hidden aliases out of capped search', async () => {
    for (const [query, cap, path] of [
      ['أوضه ١٠١٤', 362, 'suite-1014'],
      ['مخزن تشا آر', 383, 'warehouse'],
      ['أوضة ٣١٠١', 393, 'room-3101'],
    ] as const) {
      const target = arabicTourPath + '/' + path
      expect((await find(query, cap)).results.some((r) => r.href === target)).toBe(false)
      expect((await find(query, cap + 1)).results[0]?.href).toBe(target)
    }
  })
  it('handles dialect room names and floor numbers inside the 3D finder', () => {
    const ship = theShip()
    const words = {
      nameOf: ({ name }: { name: string }) => arabicName(name),
      sourceOf: ({ source }: { source: string }) => source,
      insideOf: arabicMessages.tour.insideOf,
    }
    for (const [text, term] of [
      ['أوضة وابل ۱۰۱۴', '1014'],
      ['المشفى الدور التالت', 'المستشفى'],
      ['مخزن الدور الخامس', 'مستودع'],
    ]) {
      const results = findPlaces(ship, words, { text })
      expect(
        results.shown.some((s) => s.label.includes(term)),
        text,
      ).toBe(true)
    }
  })
  it('keeps Latin and Japanese search keys unchanged', () => {
    expect(foldSearch('Étage 3 — Hunter × Hunter')).toBe('etage 3 hunter hunter')
    expect(foldSearch('ブラックホエール')).toBe('フラックホエール')
  })
})
