import test from 'node:test'
import assert from 'node:assert/strict'
import { latest, site } from './catalog.mjs'
import { inspectTheories, summary } from './audit-theories.mjs'

const source = 'https://example.org/source'
function fixture() {
  const pages = new Map()
  const locations = []
  for (const locale of ['en', 'fr']) {
    const base = site + (locale === 'fr' ? '/fr' : '')
    const root = base + '/theories/'
    const creator = {
      slug: 'alice',
      name: 'Alice',
      platform: 'YouTube',
      url: root + 'creators/alice',
    }
    const theory = {
      id: 'bw-123',
      title: 'Kurta',
      creator: creator.slug,
      url: root + 'bw-123',
      sources: [{ url: source, author: 'Alice' }],
    }
    pages.set(
      root + 'catalog.json',
      JSON.stringify({
        kind: 'fan-theories',
        chapter: latest,
        locale,
        creators: [creator],
        items: [theory],
      }),
    )
    pages.set(base + '/llms.txt', '[JSON](' + root + 'catalog.json) [RSS](' + root + 'feed.xml)')
    pages.set(root + 'feed.xml', '<item><title>Kurta</title><link>' + theory.url + '</link></item>')
    for (const { url } of [creator, theory]) {
      const isCreator = url === creator.url
      const path = url.slice(base.length)
      const image =
        base +
        '/share/' +
        (isCreator ? 'creator/alice' : 'theory/bw-123') +
        '/card.png?chapter=' +
        latest
      const schema = isCreator
        ? {
            '@type': 'CollectionPage',
            about: { name: 'Alice' },
            mainEntity: { itemListElement: [{ url: theory.url }] },
          }
        : {
            '@type': 'Article',
            citation: [{ url: source, author: { name: 'Alice', url: creator.url } }],
          }
      const alternates = ['en', 'fr', 'x-default'].map(
        (lang) =>
          '<link rel="alternate" hreflang="' +
          lang +
          '" href="' +
          site +
          (lang === 'fr' ? '/fr' : '') +
          path +
          '">',
      )
      const content = [
        '<title>Kurta</title><meta name="description" content="Alice">',
        '<link href="' + url + '" rel="canonical">',
        ...alternates,
        '<meta property="og:url" content="' + url + '">',
        '<meta property="og:image" content="' + image + '">',
        '<meta name="twitter:image" content="' + image + '">',
        '<script type="application/ld+json">' +
          JSON.stringify({ ...schema, url, inLanguage: locale }) +
          '</script>',
      ].join('')
      pages.set(url, '<head>' + content + '</head>')
      locations.push('<loc>' + url + '</loc>')
    }
  }
  pages.set(site + '/sitemap.xml', locations.join(''))
  return pages
}

function reader(pages) {
  return async (url, options) => {
    assert.equal(options.redirect, 'error')
    assert.equal(new URL(url).origin, site)
    const value = pages.get(url)
    if (value instanceof Response) return value
    return new Response(value, { status: value ? 200 : 404 })
  }
}

test('covers both locales without following source links', async () => {
  const report = await inspectTheories(reader(fixture()))
  assert.deepEqual(report.errors, [])
  assert.equal(report.passed, 4)
  assert.match(summary(report), /4 of 4/)
})
test('reports broken authors, metadata and discovery links by page', async () => {
  const pages = fixture()
  const url = site + '/fr/theories/bw-123'
  const profile = site + '/theories/creators/alice'
  pages.set(
    url,
    pages
      .get(url)
      .replace('canonical', 'other')
      .replace('hreflang="en"', '')
      .replace('Alice","url', 'Bob","url')
      .replace('twitter:image', 'other')
      .replace('</head>', '<meta content="noindex" name="robots"></head>'),
  )
  pages.set(profile, pages.get(profile).replace('itemListElement', 'missing'))
  pages.set(site + '/sitemap.xml', pages.get(site + '/sitemap.xml') + '<loc>' + url + '</loc>')
  pages.set(site + '/fr/theories/feed.xml', '<rss/>')
  pages.set(site + '/fr/llms.txt', 'missing')
  const report = await inspectTheories(reader(pages))
  for (const reason of [
    'canonical',
    'hreflang en',
    'share image',
    'noindex',
    'source attribution',
    'missing or duplicate sitemap entry',
    'missing or duplicate RSS entry',
  ]) {
    assert.ok(
      report.errors.some((e) => e.url === url && e.reason === reason),
      reason,
    )
  }
  assert.ok(report.errors.some((e) => e.url === profile && e.reason === 'creator attribution'))
  assert.ok(report.errors.some((e) => e.reason === 'missing catalog.json'))
  assert.equal(report.passed, 2)
})
test('isolates bad JSON-LD, blocked headers and unavailable pages', async () => {
  const pages = fixture()
  const url = site + '/theories/bw-123'
  pages.set(
    url,
    new Response(pages.get(url).replace('{"@type"', '{broken'), {
      headers: { 'X-Robots-Tag': 'noindex' },
    }),
  )
  pages.delete(site + '/fr/theories/bw-123')
  const report = await inspectTheories(reader(pages))
  assert.equal(report.checked, 4)
  for (const reason of ['HTTP 404', 'noindex', 'invalid JSON-LD'])
    assert.ok(report.errors.some((e) => e.reason === reason))
})
test('rejects a catalogue pointing off site before fetching pages', async () => {
  const pages = fixture()
  const url = site + '/theories/catalog.json'
  pages.set(url, pages.get(url).replace(site, 'https://example.org'))
  const report = await inspectTheories(reader(pages))
  assert.equal(report.checked, 0)
  assert.ok(report.errors.length)
})
test('flags stale entries left behind in the sitemap or feed', async () => {
  const pages = fixture()
  const map = site + '/sitemap.xml'
  const feed = site + '/theories/feed.xml'
  const orphan = site + '/theories/bw-999-orphan'
  pages.set(map, pages.get(map) + '<loc>' + orphan + '</loc>')
  pages.set(feed, pages.get(feed) + '<item><title>X</title><link>' + orphan + '</link></item>')
  const report = await inspectTheories(reader(pages))
  assert.ok(
    report.errors.some(
      (e) => e.url === orphan && e.reason === 'sitemap entry absent from catalogue',
    ),
  )
  assert.ok(report.errors.some((e) => e.url === feed && e.reason === 'unexpected RSS entry'))
})
