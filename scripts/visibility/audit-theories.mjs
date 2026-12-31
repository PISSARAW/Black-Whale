import { writeFileSync, appendFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { setTimeout as wait } from 'node:timers/promises'
import { campaign } from './theories.mjs'
import { site, latest } from './catalog.mjs'
import { pageErrors } from './page-seo.mjs'

async function read(url, fetcher) {
  const response = await fetcher(url, { redirect: 'error', signal: AbortSignal.timeout(15000) })
  if (response.status !== 200) throw Error('HTTP ' + response.status)
  return { body: await response.text(), robots: response.headers.get('x-robots-tag') }
}

function index(text, pattern) {
  const counts = new Map()
  for (const [, url] of text.matchAll(pattern)) counts.set(url, (counts.get(url) ?? 0) + 1)
  return counts
}

function checkSitemap(items, locations, issue) {
  const targets = new Set(items.map((item) => item.target))
  if (targets.size !== items.length) issue(site + '/theories/catalog.json', 'duplicate page URL')
  for (const url of locations?.keys() ?? []) {
    if (!url.startsWith(site + '/')) continue
    const path = url.slice(site.length)
    if (/^\/(fr\/)?theories\/(creators\/[^/]+|bw-\d+[-a-z0-9]*)$/.test(path) && !targets.has(url))
      issue(url, 'sitemap entry absent from catalogue')
  }
  return targets
}

async function readFeeds(document, targets, issue) {
  const feeds = new Map()
  for (const locale of ['en', 'fr']) {
    const prefix = locale === 'fr' ? '/fr' : ''
    const guide = await document(prefix + '/llms.txt')
    const base = prefix + '/theories/'
    for (const file of ['catalog.json', 'feed.xml']) {
      if (guide !== null && !guide.includes('](' + site + base + file + ')'))
        issue(site + prefix + '/llms.txt', 'missing ' + file)
    }
    const rss = await document(base + 'feed.xml')
    if (rss !== null) {
      const entries = index(rss, /<item>\s*<title>[^<]*<\/title>\s*<link>([^<]+)<\/link>/g)
      for (const url of entries.keys()) {
        if (!url.startsWith(site + base) || !targets.has(url))
          issue(site + base + 'feed.xml', 'unexpected RSS entry')
      }
      feeds.set(locale, entries)
    }
  }
  return feeds
}

function listingErrors({ target, locale, topic }, locations, feeds) {
  const problems = []
  if (locations && locations.get(target) !== 1) problems.push('missing or duplicate sitemap entry')
  if (topic === 'theories' && feeds.has(locale) && feeds.get(locale).get(target) !== 1)
    problems.push('missing or duplicate RSS entry')
  return problems
}

export async function inspectTheories(fetcher, delay = 0) {
  const errors = []
  const report = {
    checkedAt: new Date().toISOString(),
    chapter: latest,
    expected: 0,
    checked: 0,
    passed: 0,
    errors,
  }
  const issue = (url, reason) => errors.push({ url, reason })
  const credits = new Map()
  let items
  try {
    items = await campaign('theories', async (url) => {
      try {
        const data = JSON.parse((await read(url, fetcher)).body)
        const profiles = new Map(data.creators.map((p) => [p.slug, p]))
        for (const p of data.creators) credits.set(p.url, { name: p.name, links: [] })
        for (const row of data.items) {
          const profile = profiles.get(row.creator)
          if (!profile || profile.name !== row.sources?.[0]?.author || !row.sources[0].url)
            throw Error('Missing or inconsistent source')
          credits.get(profile.url).links.push(row.url)
          credits.set(row.url, {
            name: profile.name,
            profile: profile.url,
            source: row.sources[0].url,
          })
        }
        return Response.json(data)
      } catch (e) {
        issue(url, e.message)
        throw e
      }
    })
  } catch (e) {
    if (!errors.length) issue(site + '/theories/catalog.json', e.message)
    return report
  }
  report.expected = items.length
  async function document(path) {
    try {
      return (await read(site + path, fetcher)).body
    } catch (e) {
      issue(site + path, e.message)
      return null
    }
  }
  const sitemap = await document('/sitemap.xml')
  const locations = sitemap === null ? null : index(sitemap, /<loc>([^<]+)<\/loc>/g)
  const targets = checkSitemap(items, locations, issue)
  const feeds = await readFeeds(document, targets, issue)
  const queue = items.values()
  async function worker() {
    for (const item of queue) {
      const { target } = item
      const problems = listingErrors(item, locations, feeds)
      try {
        const { body, robots } = await read(target, fetcher)
        problems.push(...pageErrors({ ...item, credit: credits.get(target) }, body, robots))
      } catch (e) {
        problems.push(e.message)
      }
      report.checked++
      if (!problems.length) report.passed++
      for (const reason of problems) issue(target, reason)
      if (delay) await wait(delay)
    }
  }
  await Promise.all([worker(), worker(), worker()])
  return report
}

export function summary(report) {
  return [
    '## Theory and creator SEO',
    report.passed +
      ' of ' +
      report.expected +
      ' pages passed, ' +
      report.errors.length +
      ' issues.',
    ...report.errors
      .slice(0, 20)
      .map((e) => '- ' + e.url + ' — ' + e.reason.replace(/[`<>\r\n]/g, ' ').slice(0, 180)),
    'Full results in theory-seo.json.',
    '',
  ].join('\n')
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const report = await inspectTheories(fetch, 300)
  writeFileSync('theory-seo.json', JSON.stringify(report, null, 2) + '\n')
  console.log(summary(report))
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary(report))
  if (report.errors.length) process.exitCode = 1
}
