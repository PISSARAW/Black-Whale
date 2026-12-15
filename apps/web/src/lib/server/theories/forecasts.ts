import { capture, type Lock } from './backtest'
import { theories } from './catalog'
import type { Archive } from './history'

function validScore(score: number) {
  return Number.isFinite(score) && score > 0 && score < 100
}
function validKey(row: Lock) {
  return (
    /^[a-z0-9-]+$/.test(row.id) &&
    Number.isSafeInteger(row.version) &&
    row.version > 0 &&
    Number.isSafeInteger(row.chapter) &&
    row.chapter >= 359 &&
    /^[a-f0-9]{64}$/.test(row.signature)
  )
}
function validateValues(row: Lock, key: string) {
  if (
    !validScore(row.score) ||
    !validScore(row.adjusted) ||
    !Number.isSafeInteger(row.training) ||
    row.training < 0
  )
    throw new Error('Invalid forecast values ' + key)
}

export function ledger(files: Record<string, Lock[]>) {
  const seen = new Set<string>()
  return Object.entries(files)
    .sort(([a], [b]) => a.localeCompare(b))
    .flatMap(([path, rows]) => {
      if (!Array.isArray(rows)) throw new Error('Invalid forecast file')
      for (const row of rows) {
        const key = row.id + '/' + row.version
        if (
          !validKey(row) ||
          seen.has(key) ||
          path.match(/\/(\d+)(?:-[a-z0-9]+)*\.json$/)?.[1] !== String(row.chapter)
        )
          throw new Error('Invalid forecast key ' + key)
        validateValues(row, key)
        seen.add(key)
      }
      return rows
    })
}

export const locks = ledger(
  import.meta.glob<Lock[]>('./forecasts/*.json', { eager: true, import: 'default' }),
)
export function newForecasts(archive: Archive) {
  return capture(theories, archive, locks)
}
