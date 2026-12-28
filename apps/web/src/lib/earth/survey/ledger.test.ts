import { it, expect } from 'vitest'
import { chapters, gaps, specials } from './sweep.server'
import { crosscheck } from './maps.server'
import { records } from './records.server'
import { origin } from './origin.server'
import report from '../../../../../../data/geography/SURVEY.md?raw'
it('accounts for the full reading index without counting specials twice', () => {
  const scan = gaps(chapters, 420)
  expect(chapters).toHaveLength(420)
  expect(scan.missing).toEqual([])
  expect(scan.duplicates).toEqual([])
  expect(scan.empty).toHaveLength(219)
  expect(specials.map((s) => s.chapter)).toEqual(['kurapika-1', 'kurapika-2'])
})
it('lists every open map lead with its candidate set', () => {
  const leads = crosscheck()
  expect(leads).toHaveLength(12)
  expect(leads.filter((m) => m.candidates.length)).toHaveLength(5)
  for (const m of leads) {
    expect(m.page).toBeNull()
    const cells = report
      .split('\n')
      .map((l) => l.split('|').map((v) => v.trim()))
      .find((row) => row[1] === String(m.chapter))
    expect(cells?.slice(2, 4)).toEqual([m.context, m.candidates.join(' ') || '—'])
  }
})
function counts(items: string[]) {
  return Object.fromEntries(
    [...new Set(items)].map((k) => [k, items.filter((i) => i === k).length]),
  )
}
it('tracks both independent classification totals', () => {
  const rows = Array.from(records.values())
  expect(counts(rows.map(origin))).toEqual({
    register: 165,
    special: 4,
    anime: 3,
    film: 2,
    spinOff: 3,
    game: 8,
  })
  expect(counts(rows.map((r) => r.precision))).toEqual({
    unknown: 35,
    relative: 124,
    area: 20,
    landmark: 5,
    mobile: 1,
  })
})
