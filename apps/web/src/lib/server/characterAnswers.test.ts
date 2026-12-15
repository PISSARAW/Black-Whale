import { createSiteSearch } from './siteSearch'
import { loadSearchCatalog } from './siteSearchCatalog'
import { describe, it, expect, vi } from 'vitest'
import { characterAnswers, characterAnswerDocuments } from './characterAnswers'
import { characterQuestions } from '$lib/seo/characterQuestions'
import { loadAbilityVisibility } from './ability-visibility'
import { visibleSearchDocuments } from './siteSearchRanking'
import { load as profile } from '../../routes/characters/[slug]/+page.server'
import { load as registry } from '../../routes/characters/+page.server'
import { fullDiscoveryDocument } from './discovery-documents'

vi.mock('./db', () => ({
  prisma: { character: { findUnique: async () => null, findMany: async () => [] } },
}))

function event(slug: string, chapter: number, cookie = 420) {
  return {
    url: new URL('https://example.org/fr/characters/' + slug + '?chapter=' + chapter),
    params: { slug },
    cookies: { get: () => String(cookie) },
  } as never
}
describe('Character answers', () => {
  it('uses the restricted chapter for both the registry and direct dossier URLs', async () => {
    const page = await registry(event('', 420, 359))
    expect(page).toMatchObject({ answers: [] })
    const early = await profile(event('beyond-netero', 401))
    expect(early).toMatchObject({
      answers: [{ id: 'longhi', question: expect.stringContaining('selon Longhi') }],
    })
    const late = await profile(event('beyond-netero', 420, 415))
    expect(late).toMatchObject({ answers: [{ id: 'longhi' }, { id: 'furykov' }] })
  })
  it('only links abilities once they are accessible', async () => {
    const visibility = await loadAbilityVisibility()
    for (let n = 340; n <= 420; n++) {
      for (const item of characterAnswers('fr', n)) {
        if (item.ability) expect(visibility.isVisible(item.ability, n)).toBe(true)
      }
    }
    expect(characterAnswers('en', 387, 'prince-tserriednich')[0].ability).toBeNull()
    expect(characterAnswers('en', 393, 'prince-tserriednich')[0].ability).toBe('parallel-future')
  })
  it.each(['en', 'fr'] as const)(
    'keeps visible answers, search, citations and AI links aligned in %s',
    (locale) => {
      const prefix = locale === 'fr' ? '/fr' : ''
      const answers = characterAnswers(locale)
      const schema = characterQuestions(answers, locale, '/characters')
      const documents = characterAnswerDocuments()
      expect(new Set(answers.map((row) => row.id)).size).toBe(8)
      const full = fullDiscoveryDocument(locale)
      for (const [i, row] of answers.entries()) {
        const chapter = Math.max(...row.chapters)
        expect(schema[i].acceptedAnswer.text).toBe(row.answer)
        expect(schema[i].acceptedAnswer.citation.at(-1)).toContain(prefix + '/chapters/' + chapter)
        expect(full).toContain(schema[i].url)
        expect(visibleSearchDocuments(documents, chapter - 1)).not.toContainEqual(documents[i])
        expect(visibleSearchDocuments(documents, chapter)).toContainEqual(documents[i])
        expect(documents[i].href).toBe('/characters#answer-' + row.id)
      }
      expect(fullDiscoveryDocument(locale, 359)).not.toContain('/characters#answer-')
    },
  )
  it('returns each localized answer first in site search', async () => {
    const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
    for (const locale of ['en', 'fr'] as const) {
      for (const { question, id } of characterAnswers(locale)) {
        const result = await search({ query: question, locale, semantic: false, cap: undefined })
        expect(result.results[0]?.href, question).toBe('/characters#answer-' + id)
      }
    }
  })
  it('matches abbreviated questions from the discovery audit', async () => {
    const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
    for (const [query, id] of [
      ["How does Morena's Contagion work?", 'contagion'],
      ["Who are Beyond Netero's children?", 'longhi'],
      ["What is Tserriednich's Nen ability?", 'parallel-future'],
    ]) {
      const result = await search({ query, locale: 'en', semantic: false, cap: undefined })
      expect(result.results[0]?.href, query).toBe('/characters#answer-' + id)
    }
  })
})
