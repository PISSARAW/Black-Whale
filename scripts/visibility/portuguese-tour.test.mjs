import test from 'node:test'
import assert from 'node:assert/strict'
import { campaign } from './theories.mjs'
import { collect } from './collect.mjs'
import { countryReport, countryMarkdown } from './arabic-countries.mjs'
import { site } from './catalog.mjs'

test('Portuguese panels keep their own budgets and country-specific tour ranks', async () => {
  for (const mode of ['portuguese-tour', 'portuguese-variants']) {
    const items = await campaign(mode)
    assert.equal(new Set(items.map((i) => i.query)).size, 12)
    assert.ok(items.every((i) => i.locale === 'pt'))
  }
  assert.equal((await campaign('portuguese-countries')).length, 108)
  const items = await campaign('portuguese-countries:BR,PT')
  const state = await collect({
    items,
    env: {
      VISIBILITY_PROVIDERS: 'google,bing',
      VISIBILITY_MAX_REQUESTS: '48',
      SERPAPI_KEY: 'test',
    },
    fetcher: async (url) => {
      const p = new URL(url).searchParams
      if (p.has('gl')) assert.equal(p.get('hl'), 'pt')
      else assert.match(p.get('mkt'), /^pt-(BR|PT)$/)
      return Response.json({
        search_metadata: { status: 'Success' },
        search_parameters: Object.fromEntries(p),
        organic_results: ['/ar/tour', '/pt-br/black-whale/tour/faq'].map((path, i) => ({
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
  assert.match(countryMarkdown(report), /Brasil/)
})
