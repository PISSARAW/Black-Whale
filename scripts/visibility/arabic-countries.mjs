import { portugueseMarkets, portugueseTour } from './portuguese-tour.mjs'
import { spanishMarkets, spanishTour } from './spanish-tour.mjs'
import { arabicTour } from './arabic-tour.mjs'

export const markets = {
  SA: 'السعودية',
  EG: 'مصر',
  AE: 'الإمارات',
  DZ: 'الجزائر',
  MA: 'المغرب',
  IQ: 'العراق',
  JO: 'الأردن',
  TN: 'تونس',
  KW: 'الكويت',
  QA: 'قطر',
  BH: 'البحرين',
  OM: 'عُمان',
  LB: 'لبنان',
  PS: 'فلسطين',
  SY: 'سوريا',
  YE: 'اليمن',
  LY: 'ليبيا',
  SD: 'السودان',
  MR: 'موريتانيا',
  SO: 'الصومال',
  DJ: 'جيبوتي',
  KM: 'جزر القمر',
}

const editions = {
  ar: { markets, queries: arabicTour, name: 'Arabic' },
  es: { markets: spanishMarkets, queries: spanishTour, name: 'Spanish' },
  pt: { markets: portugueseMarkets, queries: portugueseTour, name: 'Portuguese' },
}
export function countryPanel(selection, locale = 'ar') {
  const { markets: marketsForLocale, queries, name } = editions[locale]
  const topic = name.toLowerCase() + '-countries'
  const codes =
    selection === undefined
      ? Object.keys(marketsForLocale)
      : selection.split(',').map((s) => s.trim().toUpperCase())
  if (
    codes.some((code) => !Object.hasOwn(marketsForLocale, code)) ||
    new Set(codes).size !== codes.length
  )
    throw Error('Unknown or duplicate ' + name + ' market')
  // Interleave markets so a two-request sample compares the same query.
  return queries.flatMap((item) =>
    codes.map((country) => ({
      ...item,
      country,
      topic,
      id: item.id + '-' + country.toLowerCase(),
    })),
  )
}

const count = (rows, predicate) => rows.filter(predicate).length

function result(item, provider, lookup) {
  const key = provider + ' ' + item.country + ' ' + item.id
  const row = lookup.rows.get(key)
  const error = lookup.errors.get(provider + ' ' + item.id)
  const base = { id: item.id, query: item.query }
  if (!row) return { ...base, status: error ? 'failed' : 'skipped', error }
  return {
    ...base,
    status: !row.marketEchoed ? 'unverified' : row.tourRank === null ? 'not-found' : 'ranked',
    siteRank: row.rank,
    siteUrl: row.url,
    tourRank: row.tourRank,
    tourUrl: row.tourUrl,
    depth: row.depth,
    marketEchoed: row.marketEchoed,
  }
}

function summarize(rows) {
  const ranked = rows.filter((r) => r.status === 'ranked')
  return {
    planned: rows.length,
    measured: count(rows, (r) => r.marketEchoed),
    failed: count(rows, (r) => r.status === 'failed'),
    skipped: count(rows, (r) => r.status === 'skipped'),
    notFound: count(rows, (r) => r.status === 'not-found'),
    first: count(ranked, (r) => r.tourRank === 1),
    top3: count(ranked, (r) => r.tourRank <= 3),
    top10: count(ranked, (r) => r.tourRank <= 10),
    siteFirst: count(rows, (r) => r.marketEchoed && r.siteRank === 1),
    unconfirmed: count(rows, (r) => r.marketEchoed === false),
  }
}

export function countryReport(state) {
  const lookup = {
    rows: new Map(state.rows.map((r) => [r.service + ' ' + r.id, r])),
    errors: new Map(state.failures.map((f) => [f.provider + ' ' + f.id, f.error])),
  }
  const countries = [...new Set(state.items.map((i) => i.country))]
  const groups = state.providers.flatMap((provider) =>
    countries.map((country) => {
      const queries = state.items
        .filter((i) => i.country === country)
        .map((i) => result(i, provider, lookup))
      return {
        provider,
        country,
        name: editions[state.items[0].locale ?? 'ar'].markets[country],
        ...summarize(queries),
        queries,
      }
    }),
  )
  return { date: state.date, groups }
}

export function countryMarkdown(report) {
  const language =
    Object.values(editions).find(
      (e) => report.groups[0]?.name === e.markets[report.groups[0]?.country],
    )?.name ?? 'Arabic'
  const lines = report.groups.map((g) =>
    [
      g.provider,
      g.country + ' · ' + g.name,
      g.measured + '/' + g.planned,
      g.siteFirst,
      g.first,
      g.top3,
      g.top10,
      g.notFound,
      g.failed,
      g.skipped,
      g.unconfirmed,
    ].join(' | '),
  )
  return [
    '## ' + language + ' 3D tour · ' + report.date,
    '',
    '| Engine | Requested market | Market echoed | Site #1 | Tour #1 | Tour top 3 | Tour top 10 | Tour missing | Failed | Skipped | Market not echoed |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...lines.map((line) => '| ' + line + ' |'),
    '',
    language !== 'Arabic'
      ? language +
        ' tour ranks cover the walk and its guides. See ' +
        language.toLowerCase() +
        '-countries.json for details.'
      : 'Tour ranks cover the Arabic walk and its guides. Missing means absent from the returned results. See arabic-countries.json for URLs, depth and individual ranks.',
    '',
  ].join('\n')
}
