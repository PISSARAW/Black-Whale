import { expect, it } from 'vitest'
import { coverage } from './coverage'
import { citationIndex } from './eventSources'

it.each(['en', 'fr'] as const)(
  'uses the localized source records for each chapter (%s)',
  async (locale) => {
    const report = await coverage(undefined, locale)
    const sources = await citationIndex(locale)
    expect(report.series).toHaveLength(report.expected)
    let cumulative = 0
    for (const row of report.series) {
      cumulative += row.citations.length
      expect(row.cumulative).toBe(cumulative)
      const entries = sources.find((group) => group.chapter === row.number)?.entries ?? []
      expect(row.citations).toEqual(entries.map(({ path, title }) => ({ href: path, title })))
    }
    expect(cumulative).toBe(report.linked)
    const final = report.series.find((row) => row.number === 420)
    expect(final?.chapter).toEqual({
      href: '/chapters/420',
      title: locale === 'fr' ? 'Chapitre 420 · Rencontre' : 'Chapter 420 · Encounter',
    })
  },
)

it('preserves aggregate counts without revealing a later event name or slug', async () => {
  const filtered = await coverage(393, 'fr')
  const later = await coverage(405, 'fr')
  expect(filtered.series.at(-1)?.number).toBe(393)
  expect(filtered.series.at(-1)?.cumulative).toBe(filtered.linked)
  expect(JSON.stringify(filtered)).not.toMatch(
    /ch-393-bonolenov-kills-lynch|ch-392-lynch-exposes-the-false-hisoka|ch-394-/,
  )
  expect(filtered.series.at(-1)?.citations).toContain(null)
  expect(later.series.find((row) => row.number === 393)?.citations).toContainEqual(
    expect.objectContaining({ href: '/events/ch-393-bonolenov-kills-lynch' }),
  )
  expect((await coverage(339)).series).toEqual([])
})
