import { expect, it } from 'vitest'
import { warView } from '$lib/server/warWindow'
import { issueLead, journalEntries, matches, tags } from './entries'
async function edition(chapter: number, since = 340, locale: 'fr' | 'en' = 'fr') {
  const panel = await warView('recap', { chapter, since, locale, room: '', query: '', actor: '' })
  if (panel.view !== 'recap') throw new Error('Missing log')
  return { panel, rows: journalEntries(panel, locale === 'fr') }
}
it('has a readable front page for every issue, including the separately sourced Cha-R scene', async () => {
  const { panel, rows } = await edition(420)
  const { issues } = panel.edition
  expect(issues).toHaveLength(81)
  for (const issue of issues) expect(issueLead(rows, issue.number)?.issue).toBe(issue.number)
  expect(issueLead(rows, 393)?.href).toContain('/chapters/393')
  expect(issueLead(rows, 412)?.journal.heading).toContain('Kurapika')
  expect(issueLead(rows, 420)?.journal.heading).toContain('Hisoka')
  expect(new Set(rows.map((r) => r.href)).size).toEqual(rows.length)
})
it('filters revelations in the entire payload before choosing a cover or building the index', async () => {
  const { panel, rows } = await edition(404)
  expect(JSON.stringify(panel)).not.toMatch(
    /lynch-exposes-the-false-hisoka|bonolenov-kills-lynch|tserriednich-encounters-hisoka/,
  )
  expect(rows.every((r) => r.issue <= 404)).toBe(true)
  const later = await edition(405, 405)
  expect(later.rows.filter((r) => r.number < 405).map((r) => r.number)).toEqual([393, 392])
  const empty = await edition(0, 0)
  expect(empty.panel.edition).toMatchObject({ reports: [], issues: [], accounts: [], files: [] })
})
it('indexes witnesses, factions, locations and chapters in both languages', async () => {
  const { rows } = await edition(420)
  const cover = issueLead(rows, 420)!
  expect(matches(rows, 'chapitre 420 Hisoka casino', true)).toContain(cover)
  expect(matches(rows, 'brigade fantome', true).length).toBeGreaterThan(0)
  expect(matches(rows, '1014 Kurapika', true).some((e) => e.number === 412)).toBe(true)
  expect(tags(cover, true).map((x) => x.id)).toEqual(
    expect.arrayContaining(['actor:hisoka', 'deck:1', 'room:tier-1-vip-casino']),
  )
  const en = await edition(420, 420, 'en')
  expect(matches(en.rows, 'tier 1 casino', false)).toContain(issueLead(en.rows, 420))
})
it('keeps the Earth chart gated and links testimony to its own scene', async () => {
  const early = await edition(358)
  expect(early.panel.edition.chart).toBeUndefined()
  const { panel } = await edition(412, 412)
  expect(panel.edition.chart?.routes).toHaveLength(2)
  const accounts = panel.edition.accounts.filter((a) => a.eventId.includes('baby-is-not-woble'))
  expect(accounts.map((a) => a.actor?.id).sort()).toEqual(['bill', 'kurapika', 'queen-oito'])
  expect(panel.edition.issues.map((i) => i.number)).toEqual([412])
})
