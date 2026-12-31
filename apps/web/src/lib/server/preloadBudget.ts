// Leave room for CSP, cookies and headers added by the reverse proxy. The page
// still imports every module. Only the optional early fetch hints are bounded.
const MAX_HINT_BYTES = 8192
const MAX_RESPONSE_BYTES = 14 * 1024
const bytes = (value: string) => new TextEncoder().encode(value).length

export function preloadBudget() {
  let remaining = MAX_HINT_BYTES
  return ({ path, type }: { path: string; type: string }) => {
    const cost = bytes(encodeURI(path)) + (type === 'font' ? 100 : 55)
    if (cost > remaining) return false
    remaining -= cost
    return true
  }
}

export function boundLinkHeader(headers: Headers) {
  const links = headers.get('link')
  if (!links) return
  let size = 0
  headers.forEach((value, key) => {
    size += bytes(key + ': ' + value + '\r\n')
  })
  if (size <= MAX_RESPONSE_BYTES) return
  // Only remove complete SvelteKit hints. Keep canonical, alternate and other links.
  const essential = links
    .split(/,\s*(?=<)/)
    .filter((link) => !/^<[^>]+>;\s*rel="(?:modulepreload|preload)";.*\bnopush$/.test(link))
  if (essential.length) headers.set('link', essential.join(', '))
  else headers.delete('link')
}
