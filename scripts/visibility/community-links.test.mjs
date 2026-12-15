import test from 'node:test'
import assert from 'node:assert/strict'
import { linkReport } from './community-links.mjs'
import { site } from './catalog.mjs'
const row = {
  source: 'https://www.youtube.com/watch?v=abc&utm_source=secret',
  target: site + '/ar/black-whale/tour',
  checked: '2026-12-01',
  status: 'verified',
}
test('counts distinct placements, preserves video IDs, and drops removed links', () => {
  const records = [
    row,
    { ...row, source: 'https://www.youtube.com/watch?v=abc#comments' },
    { ...row, source: 'https://www.youtube.com/watch?v=xyz' },
    { ...row, target: row.target + '/tier-1' },
  ]
  const report = linkReport(records)
  assert.equal(report.pages, 2)
  assert.equal(report.links, 3)
  assert.equal(report.hosts.length, 1)
  assert.ok(!JSON.stringify(report).includes('secret'))
  const result = linkReport([{ ...row, status: 'removed', checked: '2026-12-02' }, ...records])
  assert.equal(result.links, 2)
  assert.equal(result.removed, 1)
})
test('rejects self-links, unrelated destinations, visits and unconfirmed leads', () => {
  for (const bad of [
    { source: site },
    { source: 'https://foo.exploreblackwhale.com/' },
    { target: site + '/ar/tourist' },
    { target: site + '.example.org/ar/tour' },
    { status: 'visit' },
    { status: 'proposed' },
    { checked: '2026-02-31' },
  ]) {
    assert.throws(() => linkReport([{ ...row, ...bad }]))
  }
  assert.equal(linkReport([]).links, 0)
})
