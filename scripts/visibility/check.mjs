import { audit, chapters, latest, panel, site } from './catalog.mjs'
import { writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export async function inspect(fetcher) {
  const errors = []
  async function read(path) {
    try {
      const response = await fetcher(site + path, {
        signal: AbortSignal.timeout(20000),
        redirect: 'error',
      })
      if (response.status !== 200) throw new Error('HTTP ' + response.status)
      return await response.text()
    } catch (error) {
      errors.push(path + ' ' + error.message)
      return ''
    }
  }
  const sitemap = await read('/sitemap.xml')
  for (const prefix of ['', '/fr']) {
    const guide = await read(prefix + '/llms-full.txt')
    for (const chapter of chapters) {
      const url = site + prefix + '/chapters/' + chapter.number
      if (!sitemap.includes('<loc>' + url + '</loc>')) errors.push('Missing sitemap entry ' + url)
      if (!guide.includes('](' + url + ')')) errors.push('Missing guide link ' + url)
    }
    const path = prefix + '/chapters/' + latest
    const html = await read(path)
    if (!html.includes('rel="canonical" href="' + site + path + '"'))
      errors.push('Wrong canonical ' + path)
    if (!html.includes('application/ld+json') || /name="robots"[^>]*noindex/i.test(html))
      errors.push('Check indexing metadata ' + path)
  }
  return errors
}

async function run() {
  const errors = audit()
  const live = process.argv.includes('--live')
  if (live) errors.push(...(await inspect(fetch)))
  const report = {
    checkedAt: new Date().toISOString(),
    latest,
    chapters: chapters.length,
    topics: new Set(panel.map((p) => p.topic)).size,
    targets: panel.length,
    live,
    errors,
  }
  console.log(JSON.stringify(report, null, 2))
  if (process.argv.includes('--export')) {
    writeFileSync('visibility-report.json', JSON.stringify(report, null, 2) + '\n')
    writeFileSync('visibility-panel.json', JSON.stringify(panel, null, 2) + '\n')
  }
  if (errors.length) process.exitCode = 1
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) await run()
