import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { panel, site } from './catalog.mjs'

export function validUrl(value) {
  if (typeof value !== 'string' || !URL.canParse(value)) return false
  const url = new URL(value)
  return (
    url.origin === site &&
    !url.username &&
    !url.password &&
    !/^\/(?:fr\/)?greed-island(?:\/|$)/.test(url.pathname)
  )
}
function validateIdentity(row, targets) {
  if (
    !targets.has(row.id) ||
    !row.service?.trim() ||
    !/^\d{4}-\d\d-\d\d$/.test(row.date) ||
    new Date(row.date).toISOString().slice(0, 10) !== row.date
  )
    throw Error('Invalid observation identity')
}

function validateSearchResult(row) {
  if (row.rank === null && row.url === null) return
  if (!Number.isSafeInteger(row.rank) || row.rank < 1 || !row.url)
    throw Error('Expected a positive rank and URL, or two nulls')
}

function validateCitation(row) {
  if (row.supported === null && row.url) return
  if (typeof row.supported !== 'boolean' || (row.supported && !row.url))
    throw Error('Expected a reviewed citation or explicit absence')
}

function validate(row, targets) {
  validateIdentity(row, targets)
  if (!['search', 'ai'].includes(row.kind)) throw Error('Expected search or ai')
  if (row.url !== null && !validUrl(row.url)) throw Error('Invalid Black Whale link')
  if (row.kind === 'search') validateSearchResult(row)
  else validateCitation(row)
}

function targetCount(items, target, kind) {
  return items.filter(
    (t) =>
      t.locale === target.locale &&
      t.topic === target.topic &&
      (kind !== 'search' || t.country === target.country),
  ).length
}
function recordObservation(group, row) {
  group.observed++
  if (row.kind === 'search') {
    if (row.rank === 1) group.first++
    if (row.rank !== null && row.rank <= 10) group.top10++
  } else {
    if (row.url) group.linked++
    if (row.supported) group.supported++
    if (row.supported === null) group.pendingReview++
  }
}

export function score(rows, items = panel) {
  const targets = new Map(items.map((item) => [item.id, item]))
  const groups = new Map()
  const seen = new Set()
  for (const row of rows) {
    validate(row, targets)
    const target = targets.get(row.id)
    const { topic, locale } = target
    const key = { date: row.date, service: row.service.trim(), kind: row.kind, topic, locale }
    const groupId = JSON.stringify(key)
    const sample = JSON.stringify([groupId, row.id])
    if (seen.has(sample)) throw Error('Duplicate observation ' + row.id)
    seen.add(sample)
    if (topic?.endsWith('-countries') && !row.marketEchoed) continue
    const group = groups.get(groupId) ?? {
      ...key,
      targets: targetCount(items, target, row.kind),
      observed: 0,
      ...(row.kind === 'search'
        ? { first: 0, top10: 0 }
        : { linked: 0, supported: 0, pendingReview: 0 }),
    }
    recordObservation(group, row)
    groups.set(groupId, group)
  }
  return [...groups.values()].sort((a, b) => a.date.localeCompare(b.date))
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rows = JSON.parse(readFileSync(process.argv[2], 'utf8'))
  const items = process.argv[3] ? JSON.parse(readFileSync(process.argv[3], 'utf8')) : panel
  console.log(JSON.stringify(score(rows, items), null, 2))
}
