import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { site } from './catalog.mjs'

const domain = new URL(site).hostname
const own = (h) => h === domain || h.endsWith('.' + domain)
function sourcePage(value) {
  const url = new URL(value)
  if (url.protocol !== 'https:' || own(url.hostname) || url.username || url.password)
    throw Error('Expected an external HTTPS page')
  url.hash = ''
  for (const key of [...url.searchParams.keys()]) {
    if (/^(utm_|fbclid$|gclid$|si$)/i.test(key)) url.searchParams.delete(key)
  }
  url.searchParams.sort()
  return url
}
function destination(value) {
  const url = new URL(value)
  if (
    url.origin !== site ||
    url.username ||
    url.password ||
    !/^\/(?:ar|es|pt-br)\/(?:tour\/?$|black-whale(?:\/|$))/.test(url.pathname)
  )
    throw Error('Expected an Arabic, Portuguese or Spanish Black Whale URL')
  return url.pathname.replace(/\/$/, '')
}
function validate(entry) {
  if (!['verified', 'removed'].includes(entry.status))
    throw Error('Check the link on the referring page first')
  if (
    !/^\d{4}-\d\d-\d\d$/.test(entry.checked) ||
    new Date(entry.checked).toISOString().slice(0, 10) !== entry.checked
  )
    throw Error('Invalid review date')
}
function latestChecks(records) {
  const latest = new Map()
  for (const entry of records) {
    validate(entry)
    const page = sourcePage(entry.source)
    const path = destination(entry.target)
    const key = JSON.stringify([page.href, path])
    const previous = latest.get(key)
    if (previous && previous.checked > entry.checked) continue
    latest.set(key, {
      page: page.href,
      host: page.hostname.replace(/^www\./, ''),
      path,
      checked: entry.checked,
      status: entry.status,
    })
  }
  return [...latest.values()]
}
// Local editorial reviews only. Referral events cannot establish a backlink.
export function linkReport(records) {
  const latest = latestChecks(records)
  const active = latest.filter((r) => r.status === 'verified')
  const hosts = [...new Set(active.map((r) => r.host))].sort()
  return {
    links: active.length,
    pages: new Set(active.map((r) => r.page)).size,
    removed: latest.length - active.length,
    hosts: hosts.map((host) => ({
      host,
      links: active.filter((r) => r.host === host).map(({ path, checked }) => ({ path, checked })),
    })),
  }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const records = JSON.parse(readFileSync(process.argv[2], 'utf8'))
  console.log(JSON.stringify(linkReport(records), null, 2))
}
