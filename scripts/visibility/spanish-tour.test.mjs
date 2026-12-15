import test from 'node:test'
import assert from 'node:assert/strict'
import { campaign } from './theories.mjs'
import { collect } from './collect.mjs'
import { countryReport, countryMarkdown } from './arabic-countries.mjs'
import { site } from './catalog.mjs'

test('Spanish panels keep their own budgets and country-specific tour ranks', async () => {
  for (const mode of ['spanish-tour', 'spanish-variants']) {
    const items = await campaign(mode)
    assert.equal(new Set(items.map((i) => i.query)).size, 12)
    assert.ok(items.every((i) => i.locale === 'es'))
  }
  assert.equal((await campaign('spanish-countries')).length, 252)
  const items = await campaign('spanish-countries:ES,MX')
  const state = await collect({
    items,
    env: {
      VISIBILITY_PROVIDERS: 'google,bing',
      VISIBILITY_MAX_REQUESTS: '48',
      SERPAPI_KEY: 'test',
    },
    fetcher: async (url) => {
      const p = new URL(url).searchParams
      if (p.has('gl')) assert.equal(p.get('hl'), 'es')
      else assert.match(p.get('mkt'), /^es-(MX|ES)$/)
      return Response.json({
        search_metadata: { status: 'Success' },
        search_parameters: Object.fromEntries(p),
        organic_results: ['/ar/tour', '/es/black-whale/tour/faq'].map((path, i) => ({
          link: site + path,
          position: i + 1,
        })),
      })
    },
  })
  const report = countryReport(state)
  assert.equal(report.groups.length, 4)
  for (const group of report.groups) {
    assert.equal(group.top3, 12)
    assert.equal(group.first, 0)
    assert.equal(group.siteFirst, 12)
  }
  assert.match(countryMarkdown(report), /México/)
})
