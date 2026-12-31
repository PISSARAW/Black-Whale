import { validUrl } from './score.mjs'

export const credentials = new Map([
  ['google', 'SERPAPI_KEY'],
  ['bing', 'SERPAPI_KEY'],
  ['openai', 'OPENAI_API_KEY'],
  ['perplexity', 'PERPLEXITY_API_KEY'],
])

function searchRequest(engine, item, key) {
  const country = item.country ?? { pt: 'BR', es: 'ES', ar: 'SA', fr: 'FR' }[item.locale] ?? 'US'
  const region =
    engine === 'google'
      ? { gl: country.toLowerCase(), hl: item.locale }
      : { mkt: item.locale + '-' + country }
  const params = new URLSearchParams({ engine, api_key: key, q: item.query, ...region })
  return {
    url: 'https://serpapi.com/search.json?' + params,
    init: {},
    service: engine + ' ' + country,
  }
}

export function requestFor(provider, item, key) {
  if (!credentials.has(provider) || !key) throw Error('Missing configuration')
  if (provider === 'google' || provider === 'bing') return searchRequest(provider, item, key)
  const openai = provider === 'openai'
  const instructions = {
    fr: 'Hunter × Hunter, Black Whale. Recherche sur le Web et cite tes sources. ',
    pt: 'Pesquise na web e responda em português citando as fontes. ',
    es: 'Busca en la web y responde en español citando las fuentes. ',
    ar: 'ابحث على الويب وأجب بالعربية مع ذكر المصادر. ',
    en: 'Hunter × Hunter, Black Whale. Search the web and cite your sources. ',
  }
  const input = (instructions[item.locale] ?? instructions.en) + item.prompt
  const body = openai
    ? {
        model: 'gpt-5-mini',
        store: false,
        tools: [{ type: 'web_search' }],
        tool_choice: 'required',
        reasoning: { effort: 'low' },
        max_output_tokens: 2000,
        input,
      }
    : { effort: 'fast', input }
  return {
    service: openai ? 'OpenAI API gpt-5-mini' : 'Perplexity Agent fast',
    url: openai ? 'https://api.openai.com/v1/responses' : 'https://api.perplexity.ai/v1/agent',
    init: {
      method: 'POST',
      headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    },
  }
}

function checkedUrl(raw) {
  if (typeof raw !== 'string' || !URL.canParse(raw)) throw Error('Malformed URL')
  const url = new URL(raw)
  if (!['http:', 'https:'].includes(url.protocol)) throw Error('Invalid protocol')
  if (!validUrl(raw)) return null
  url.search = ''
  return url.href
}

function matches(link, target) {
  if (typeof target === 'function') return target(new URL(link).pathname)
  return !target || new URL(link).pathname === new URL(target).pathname
}

function organicRows(data) {
  const rows = data.organic_results
  if (
    data.error ||
    data.search_metadata?.status !== 'Success' ||
    !Array.isArray(rows) ||
    !rows.length
  )
    throw Error('Missing results')
  return rows
}

function organic(data, target) {
  const rows = organicRows(data)
  let rank = null,
    url = null
  for (const result of rows) {
    const link = checkedUrl(result.link)
    if (!Number.isSafeInteger(result.position) || result.position < 1)
      throw Error('Missing position')
    if (link && matches(link, target) && (rank === null || result.position < rank)) {
      rank = result.position
      url = link
    }
  }
  return { kind: 'search', rank, url, depth: rows.length }
}

function numberedSources(output, parts) {
  const sources = new Map()
  for (const block of output.filter((o) => o.type === 'search_results')) {
    for (const source of block.results) {
      const id = String(source.id)
      if (sources.has(id) && sources.get(id) !== source.url) throw Error('Ambiguous citation')
      sources.set(id, source.url)
    }
  }
  if (!sources.size) throw Error('Missing search evidence')
  const urls = []
  for (const part of parts) {
    for (const match of part.text.matchAll(/\[(\d+(?:,\s*\d+)*)\]/g)) {
      for (const id of match[1].split(/,\s*/)) urls.push(sources.get(id))
    }
  }
  return urls
}

function annotations(part) {
  if (!Array.isArray(part.annotations)) throw Error('Missing citation metadata')
  return part.annotations.filter((a) => a.type === 'url_citation').map((a) => a.url)
}

function ai(provider, data, target) {
  if (data.status !== 'completed' || data.error) throw Error('Incomplete answer')
  const messages = data.output.filter(
    (o) => o.type === 'message' && o.role === 'assistant' && o.status === 'completed',
  )
  const parts = messages
    .flatMap((m) => m.content)
    .filter((p) => p.type === 'output_text' && p.text?.trim())
  if (!parts.length) throw Error('No answer')
  const cited = parts.flatMap(annotations)
  if (provider === 'perplexity') cited.push(...numberedSources(data.output, parts))
  else if (!data.output.some((o) => o.type === 'web_search_call' && o.status === 'completed'))
    throw Error('Search not performed')
  const citations = [...new Set(cited.map(checkedUrl).filter(Boolean))]
  return {
    kind: 'ai',
    url: citations.find((link) => matches(link, target)) ?? null,
    citations,
    supported: citations.some((link) => matches(link, target)) ? null : false,
  }
}

export function parseResponse(provider, data, target) {
  return provider === 'google' || provider === 'bing'
    ? organic(data, target)
    : ai(provider, data, target)
}

// Measure the whole domain and the localized experience from the same SERP.
export function countryResult(provider, data, marketInfo) {
  const { country, locale } =
    typeof marketInfo === 'string' ? { country: marketInfo, locale: 'ar' } : marketInfo
  const google = provider === 'google'
  const expected = google ? country : locale + '-' + country
  const market = data.search_parameters?.[google ? 'gl' : 'mkt']
  if (market !== undefined && market.toLowerCase() !== expected.toLowerCase())
    throw Error('Unexpected search market')
  const site = organic(data)
  const prefix = locale === 'pt' ? '/pt-br' : '/' + locale
  const tour = organic(
    data,
    (path) =>
      path.startsWith(prefix + '/') &&
      /^\/(?:tour\/?$|black-whale\/tour(?:\/|$))/.test(path.slice(prefix.length)),
  )
  return { ...site, tourRank: tour.rank, tourUrl: tour.url, marketEchoed: market !== undefined }
}
