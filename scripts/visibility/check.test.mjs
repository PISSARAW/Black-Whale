import test from 'node:test'
import assert from 'node:assert/strict'
import { audit, chapters, gaps, latest, panel, site } from './catalog.mjs'
import { inspect } from './check.mjs'
import { score } from './score.mjs'

test('covers the voyage and flags the next untranslated release', () => {
  assert.deepEqual(audit(), [])
  assert.equal(new Set(panel.map((p) => p.id)).size, panel.length)
  assert.ok(panel.length >= 500)
  const missing = gaps({ number: latest + 1, timeline: [{ event: 'new scene' }] })
  for (const key of ['en', 'fr', 'ja', 'scene-fr-1']) assert.ok(missing.includes(key))
})
function fakeSite(skip) {
  const paths = chapters
    .flatMap((c) => ['', '/fr'].map((prefix) => site + prefix + '/chapters/' + c.number))
    .filter((p) => p !== skip)
  return async (url) => {
    if (url.endsWith('.xml')) return new Response(paths.map((p) => '<loc>' + p + '</loc>').join(''))
    if (url.endsWith('.txt')) return new Response(paths.map((p) => '[chapter](' + p + ')').join(''))
    return new Response(
      '<link rel="canonical" href="' + url + '"><script type="application/ld+json"></script>',
    )
  }
}
test('checks production responses and detects missing French links', async () => {
  assert.deepEqual(await inspect(fakeSite()), [])
  assert.equal((await inspect(fakeSite(site + '/fr/chapters/' + latest))).length, 2)
  assert.equal(
    (await inspect(async () => new Response('', { status: 503 }))).filter((e) =>
      e.includes('HTTP 503'),
    ).length,
    5,
  )
})
const sample = {
  date: '2026-12-14',
  service: 'example',
  kind: 'search',
  id: panel[0].id,
  url: panel[0].target,
  rank: 1,
}
test('separates first place, measured absence, unmeasured prompts and verified citations', () => {
  const rows = score([
    sample,
    { ...sample, id: panel[2].id, url: null, rank: null },
    { ...sample, kind: 'ai', supported: false },
    { ...sample, kind: 'ai', id: panel[2].id, supported: true },
  ])
  assert.equal(rows[0].first, 1)
  assert.equal(rows[0].observed, 2)
  assert.ok(rows[0].targets >= 10)
  assert.equal(rows[1].linked, 2)
  assert.equal(rows[1].supported, 1)
  assert.ok(!('first' in rows[1]))
  assert.deepEqual(score([]), [])
})
test('rejects duplicate measurements, unverified rankings and unrelated domains', () => {
  assert.throws(() => score([sample, sample]))
  for (const fields of [
    { rank: 0 },
    { url: site + '.example.org' },
    { url: site + '/fr/greed-island' },
    { id: 'invalid' },
    { kind: 'ai', url: null, supported: true },
  ]) {
    assert.throws(() => score([{ ...sample, ...fields }]))
  }
})
