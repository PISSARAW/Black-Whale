import { test } from 'node:test'
import assert from 'node:assert/strict'
import { campaign } from './theories.mjs'
import { competitionReport } from './arabic-guides.mjs'
import { collect, plan } from './collect.mjs'

const items = await campaign('arabic-guides')
const env = {
  SERPAPI_KEY: 'fixture',
  VISIBILITY_PROVIDERS: 'google',
  VISIBILITY_MAX_REQUESTS: '500',
}
test('Arabic campaign keeps the comparison and requires a separate request budget', () => {
  assert.equal(items.length, 500)
  assert.equal(items.filter((i) => i.topic === 'ar-guides-baseline').length, 30)
  assert.equal(new Set(items.map((i) => i.id)).size, 500)
  assert.equal(new Set(items.map((i) => i.query)).size, 500)
  assert.ok(items.every((i) => i.locale === 'ar' && /\p{Script=Arabic}/u.test(i.query)))
  assert.throws(() => plan({ ...env, VISIBILITY_MAX_REQUESTS: '499' }, items))
})
test('one SERP per query, no double counting, separate third-party coverage', async () => {
  const hosts = [
    'x.com/_HxhAssociation2',
    'exploreblackwhale.com/ar/guides',
    'exploreblackwhale.com/ar/guides/nen',
    'hunterexam.online',
    'x.com/_HxhAssociation/status/123',
    'we.twstalker.com/_HxhAssociation',
    'hunter-association-hub.hunterassociation9.chatgpt.site.fake.net',
  ]
  const organic_results = hosts.map((h, i) => ({ position: i + 1, link: 'https://' + h }))
  organic_results.push({
    position: 11,
    link: 'https://hunter-association-hub.hunterassociation9.chatgpt.site/',
  })
  const fetcher = async () =>
    Response.json({ search_metadata: { status: 'Success' }, organic_results })
  const { rows } = await collect({ items: items.slice(0, 1), env, fetcher })
  assert.deepEqual(rows[0].competition, { ebw: 2, hub: null, exam: 4, social: 5, relay: 6 })
  assert.deepEqual(competitionReport(rows), [
    { service: 'google SA', observed: 1, ebw: 1, direct: 1, relay: 1, both: 1 },
  ])
})
