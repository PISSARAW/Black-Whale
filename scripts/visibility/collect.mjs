import { comparison, competitionReport } from './arabic-guides.mjs'
import { countryReport, countryMarkdown } from './arabic-countries.mjs'
import { appendFileSync, mkdirSync, renameSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { setTimeout as wait } from 'node:timers/promises'
import { panel, audit } from './catalog.mjs'
import { campaign } from './theories.mjs'
import { score } from './score.mjs'
import { credentials, requestFor, parseResponse, countryResult } from './providers.mjs'

export function plan(env, items = panel) {
  const providers = [...new Set((env.VISIBILITY_PROVIDERS ?? '').split(',').map((p) => p.trim()))]
  for (const name of providers) {
    if (!credentials.has(name)) throw Error('Select google, bing, openai or perplexity')
    if (!env[credentials.get(name)]?.trim()) throw Error('Missing ' + credentials.get(name))
  }
  if (
    items[0]?.topic?.endsWith('-countries') &&
    providers.some((p) => !['google', 'bing'].includes(p))
  )
    throw Error('Country rankings require google or bing')
  const size = env.VISIBILITY_SAMPLE === 'true' ? Math.min(2, items.length) : items.length
  const cap = Number(env.VISIBILITY_MAX_REQUESTS)
  if (!Number.isSafeInteger(cap) || cap < providers.length * size)
    throw Error('Insufficient request cap. Required ' + providers.length * size)
  return { providers, items: items.slice(0, size) }
}

// Never serialise a request, response body or transport error. SerpApi uses a query credential.
async function measure(request, provider, { fetcher, target, country, compare }) {
  try {
    const res = await fetcher(request.url, {
      ...request.init,
      signal: AbortSignal.timeout(60000),
      redirect: 'error',
    })
    if (!res.ok) return { error: 'HTTP ' + res.status }
    try {
      const data = await res.json()
      const result = country
        ? countryResult(provider, data, country)
        : parseResponse(provider, data, target)
      if (compare && result.kind === 'search') return { ...result, competition: comparison(data) }
      return result
    } catch {
      return { error: 'invalid-or-incomplete-response' }
    }
  } catch {
    return { error: 'transport-error' }
  }
}

function measurementOptions(item, fetcher) {
  return {
    fetcher,
    compare: item.topic?.startsWith('ar-guides-'),
    country: item.topic?.endsWith('-countries')
      ? { country: item.country, locale: item.locale }
      : undefined,
    target: item.topic === 'creators' || item.topic === 'theories' ? item.target : undefined,
  }
}
async function worker(provider, context, options) {
  const { items, rows, failures, date } = context
  let consecutive = 0
  const key = options.env[credentials.get(provider)].trim()
  for (const item of items) {
    const request = requestFor(provider, item, key)
    const result = await measure(request, provider, measurementOptions(item, options.fetcher))
    if (result.error) {
      failures.push({ id: item.id, provider, error: result.error })
      consecutive++
    } else {
      consecutive = 0
      rows.push({ date, id: item.id, service: request.service, ...result })
    }
    options.checkpoint?.(context)
    if (
      consecutive >= 3 ||
      ['HTTP 400', 'HTTP 401', 'HTTP 402', 'HTTP 403', 'HTTP 429'].includes(result.error)
    )
      break
    if (options.delay) await wait(options.delay)
  }
}

export async function collect(options) {
  const { providers, items } = plan(options.env, options.items)
  const context = {
    date: new Date().toISOString().slice(0, 10),
    providers,
    items,
    rows: [],
    failures: [],
  }
  await Promise.all(providers.map((p) => worker(p, context, options)))
  return context
}

export function report({ date, providers, items, rows, failures }) {
  const planned = providers.length * items.length
  return {
    date,
    providers,
    planned,
    observed: rows.length,
    failed: failures.length,
    skipped: planned - rows.length - failures.length,
    groups: score(rows, items),
  }
}

export function markdown(summary) {
  const totals = new Map()
  for (const group of summary.groups) {
    const name = group.service + ' · ' + group.locale
    const counts = totals.get(name) ?? {
      kind: group.kind,
      observed: 0,
      first: 0,
      top10: 0,
      linked: 0,
    }
    for (const key of ['observed', 'first', 'top10', 'linked']) counts[key] += group[key] ?? 0
    totals.set(name, counts)
  }
  return [
    '## Black Whale · ' + summary.date,
    '',
    summary.observed +
      ' of ' +
      summary.planned +
      ' measured, ' +
      summary.failed +
      ' failed, ' +
      summary.skipped +
      ' skipped.',
    '',
    '| Service | Measured | First | Top 10 | Answers citing the site |',
    '| --- | ---: | ---: | ---: | ---: |',
    ...[...totals].map(([name, g]) =>
      g.kind === 'search'
        ? '| ' + name + ' | ' + g.observed + ' | ' + g.first + ' | ' + g.top10 + ' | — |'
        : '| ' + name + ' | ' + g.observed + ' | — | — | ' + g.linked + ' |',
    ),
    '',
    'Citations await editorial review. See the measurement artifact for individual URLs and errors.',
    '',
  ].join('\n')
}

async function main() {
  if (audit().length) throw Error('Fix the chapter audit before collecting')
  const directory = 'visibility-results'
  mkdirSync(directory, { recursive: true })
  const save = (name, data) => {
    const path = directory + '/' + name + '.json'
    writeFileSync(path + '.tmp', JSON.stringify(data, null, 2) + '\n')
    renameSync(path + '.tmp', path)
  }
  function checkpoint(state) {
    save('observations', state.rows)
    save('failures', state.failures)
  }
  const items = await campaign(
    process.env.VISIBILITY_PANEL,
    fetch,
    process.env.VISIBILITY_COUNTRIES,
  )
  const state = await collect({ items, env: process.env, fetcher: fetch, delay: 1000, checkpoint })
  const summary = report(state)
  save('summary', summary)
  if (process.env.VISIBILITY_PANEL === 'arabic-guides')
    save('competition', competitionReport(state.rows))
  save('panel', state.items)
  const countries = state.items[0]?.topic?.endsWith('-countries') ? countryReport(state) : null
  if (countries) save(state.items[0].topic, countries)
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      countries ? countryMarkdown(countries) : markdown(summary),
    )
  const { groups: _groups, ...totals } = summary
  console.log(JSON.stringify(totals))
  if (summary.observed !== summary.planned) process.exitCode = 1
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) await main()
