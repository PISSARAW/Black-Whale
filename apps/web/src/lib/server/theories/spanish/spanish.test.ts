import { describe, expect, it } from 'vitest'
import { questions } from '../arenaQuestions'
import { readings } from '../readings'
import { editorialReviewAt } from '../editorialReviews'
import { reviewedHypothesesAt } from '../hypothesisReviews'
import { crosscheck } from '../crosschecks'
import { withFeasibility } from '../feasibility/world'
import { theories } from '../catalog'
import { registryAt } from '../registry'
import { visibleComparisons } from '../comparisons'
import { theoryRoutes } from '../paths'
import { spanishTheoryLink, spanishTheoryPath } from '../../../i18n/theoryPath'
import { matchesSpanish, theoryPresentation, spanish } from './index'
import content from './content.json'

function missingCopy(value: unknown, missing: Set<string>) {
  if (!value || typeof value !== 'object') return
  if (
    'en' in value &&
    'fr' in value &&
    typeof value.en === 'string' &&
    !Object.hasOwn(content, value.en)
  )
    missing.add(value.en)
  for (const child of Object.values(value)) missingCopy(child, missing)
}

describe('Spanish theories', () => {
  const rows = registryAt(theories, 420)
  it('covers the catalogue, all revisions and curated comparisons', () => {
    expect(rows).toHaveLength(155)
    const missing = new Set<string>()
    missingCopy(theories, missing)
    missingCopy(visibleComparisons(rows), missing)
    expect([...missing]).toEqual([])
    for (const row of rows) expect(spanish(row.current.title.en)).toMatch(/^¿.+\?$/)
  })
  it('covers the Arena prompts, scene readings, objections and editorial reviews', async () => {
    const missing = new Set<string>()
    missingCopy(readings, missing)
    for (const [, , fr, en] of questions) missingCopy({ fr, en }, missing)
    for (const row of rows) missingCopy(editorialReviewAt(row, 420), missing)
    const points = rows.flatMap((row) => reviewedHypothesesAt(row, 420, () => null))
    missingCopy(crosscheck(await withFeasibility(points, 420), 420), missing)
    expect([...missing]).toEqual([])
  }, 15000)

  it('preserves contributor handles, time codes and named Nen abilities', () => {
    const tokens = (text: string) =>
      text.match(
        /u\/[\w-]+|\b\d+:\d{2}\b|\b(?:Emperor Time|Bungee Gum|Love Dial|Silent Majority|Contagion|Without You)\b/g,
      ) ?? []
    for (const [en, es] of Object.entries(content)) {
      expect(es.trim(), en).not.toBe('')
      expect(es, en).not.toMatch(/<unk>|ZXARG|\bno no\b/)
      for (const token of tokens(en)) expect(tokens(es), en).toContain(token)
    }
  })

  it('keeps absence of proof distinct from proof of absence', () => {
    expect(
      spanish('Fugetsu distributes letters. Delivery demonstrates no spying agreement.'),
    ).toContain('no demuestra')
    expect(spanish('Separate royal household scenes document no swap agreement.')).toContain(
      'no documentan',
    )
  })

  it('keeps links in Spanish without changing chapter, anchor or comparison', () => {
    for (const path of [
      ...theoryRoutes(),
      '/theories',
      '/theories/arena',
      ...visibleComparisons(rows).map((c) => '/theories/arena/' + c.slug),
    ]) {
      expect(spanishTheoryPath('/es' + path)).toBe(true)
      expect(spanishTheoryLink(path + '?chapter=404#scene')).toBe(
        '/es' + path + '?chapter=404#scene',
      )
    }
    expect(spanishTheoryPath('/es/theories/answers.json')).toBe(false)
  })
  it('translates copies without altering sources or cached revisions', () => {
    const row = rows[0].current
    const title = row.title.en
    const url = new URL('https://example.com/es/theories')
    const translated = theoryPresentation(url, row)
    expect(translated.title.en).toBe(spanish(title))
    expect(translated.title.fr).toBe(row.title.fr)
    expect(translated.sources[0].url).toBe(row.sources[0].url)
    expect(row.title.en).toBe(title)
    expect(theoryPresentation(new URL('/theories', url), row)).toBe(row)
    expect(matchesSpanish(row, spanish(title).normalize('NFD').replace(/\p{M}/gu, ''))).toBe(true)
  })
})
