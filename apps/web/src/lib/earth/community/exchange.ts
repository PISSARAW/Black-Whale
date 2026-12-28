import type { Atlas } from '../types'
import { edition, type Note } from './model'
import { merge } from './book'
export const maxBytes = 512 * 1024
export function pack(a: Atlas, notes: Note[]) {
  return JSON.stringify({
    edition: edition(a),
    proposals: merge(a, notes).filter((n) => n.kind !== 'annotation'),
  })
}
export function unpack(a: Atlas, raw: string) {
  if (new Blob([raw]).size > maxBytes) throw Error('Size')
  const data = JSON.parse(raw)
  if (data.edition !== edition(a)) throw Error('Edition')
  const list = merge(a, data.proposals)
  if (!list.length || list.some((n) => n.kind === 'annotation')) throw Error('Not a proposal')
  return list
}
