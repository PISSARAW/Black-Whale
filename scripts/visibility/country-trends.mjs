import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

function flatten(report) {
  return report.groups.flatMap(({ country, provider, queries }) =>
    queries.map((q) => ({ ...q, country, provider })),
  )
}
function identity(row) {
  return JSON.stringify([row.country, row.provider, row.id, row.query])
}
function change(old, current) {
  if (!old) return 'baseline'
  if (!old.marketEchoed || !current.marketEchoed) return 'unverified'
  if (old.status === 'ranked' && current.status === 'ranked') {
    if (old.tourRank === current.tourRank) return 'stable'
    return old.tourRank > current.tourRank ? 'up' : 'down'
  }
  return crossing(old, current)
}
function crossing(old, current) {
  if (old.status === 'not-found' && current.status === 'not-found') return 'absent'
  // A shorter results page alone cannot establish that a listing was lost or gained.
  if (old.status === 'not-found' && current.tourRank <= old.depth) return 'entered'
  if (current.status === 'not-found' && old.tourRank <= current.depth) return 'left'
  return 'unknown'
}

export function trends(previous, current) {
  if (previous.date > current.date) throw Error('Pass the earlier snapshot first')
  const before = new Map(flatten(previous).map((row) => [identity(row), row]))
  const results = flatten(current).map((row) => {
    const old = before.get(identity(row))
    const status = change(old, row)
    const delta = ['up', 'down', 'stable'].includes(status) ? old.tourRank - row.tourRank : null
    return {
      country: row.country,
      provider: row.provider,
      id: row.id,
      query: row.query,
      status,
      delta,
      previous: old?.tourRank ?? null,
      current: row.tourRank ?? null,
      url: row.tourUrl ?? null,
    }
  })
  return { from: previous.date, to: current.date, results }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
  console.log(JSON.stringify(trends(read(process.argv[2]), read(process.argv[3])), null, 2))
}
