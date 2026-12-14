import type { Metric } from './analytics'

const services = [
  [
    'Recherche',
    'Google',
    'google.com',
    'google.fr',
    'google.co.uk',
    'google.ca',
    'google.co.jp',
    'google.de',
    'google.es',
    'google.com.br',
  ],
  ['Recherche', 'Bing', 'bing.com'],
  ['Recherche', 'DuckDuckGo', 'duckduckgo.com'],
  ['Recherche', 'Ecosia', 'ecosia.org'],
  ['IA', 'ChatGPT', 'chatgpt.com', 'chat.openai.com'],
  ['IA', 'Perplexity', 'perplexity.ai'],
  ['IA', 'Claude', 'claude.ai'],
  ['IA', 'Gemini', 'gemini.google.com'],
  ['IA', 'Copilot', 'copilot.microsoft.com'],
  ['IA', 'Grok', 'grok.com'],
] as const

function domain(value: string) {
  try {
    const url = new URL(value.includes('://') ? value : 'https://' + value)
    if (!['https:', 'http:'].includes(url.protocol)) return ''
    return url.hostname.replace(/^www\./, '').replace(/\.$/, '')
  } catch {
    return ''
  }
}

function counts(rows: Metric[], hosts: readonly string[]) {
  const matches = rows.filter((row) => hosts.includes(domain(row.x)))
  if (!matches.length) return null
  return matches.reduce((total, row) => total + row.y, 0)
}

export function discoveryTraffic(current: Metric[], previous: Metric[] | null) {
  return services
    .map(([channel, name, ...hosts]) => {
      const value = counts(current, hosts)
      const before = previous && counts(previous, hosts)
      return {
        channel,
        name,
        value,
        before,
        delta: value !== null && before !== null ? value - before : null,
      }
    })
    .filter((row) => row.value !== null || row.before !== null)
}
