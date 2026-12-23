import { bw138To153 } from './atoms/bw138To153'
import type { Revision } from './registry'
import type { AtomicHypothesis, Index } from './atoms/model'
import { bw001To013 } from './atoms/bw001To013'
import { bw014To026 } from './atoms/bw014To026'
import { bw027To039 } from './atoms/bw027To039'
import { bw040To052 } from './atoms/bw040To052'
import { bw053To065 } from './atoms/bw053To065'
import { bw066To078 } from './atoms/bw066To078'
import { bw079To091 } from './atoms/bw079To091'
import { bw092To104 } from './atoms/bw092To104'
import { bw105To117 } from './atoms/bw105To117'
import { bw118To131 } from './atoms/bw118To131'
import { bw132To137 } from './atoms/bw132To137'

// These are editorial tests, including competing explanations. Adding them to
// Revision.hypotheses would incorrectly require all alternatives for scoring.
const index: Index = {
  ...bw001To013,
  ...bw014To026,
  ...bw027To039,
  ...bw040To052,
  ...bw053To065,
  ...bw066To078,
  ...bw079To091,
  ...bw092To104,
  ...bw105To117,
  ...bw118To131,
  ...bw132To137,
  ...bw138To153,
}
type Entry = { id: string; current: Revision; previous: Revision[] }

function reviewed({ id, current }: Entry, chapter: number): AtomicHypothesis[] {
  if (!Object.hasOwn(index, id)) return []
  const { url, parentId, points } = index[id]
  if (current.sources[0].url !== url || !current.hypotheses.some((h) => h.id === parentId))
    return []
  return points
    .map((p) => ({
      ...p,
      parentId,
      id: id + '-1-' + parentId + '-' + p.id,
      since: Math.max(current.chapter, p.since ?? current.chapter),
    }))
    .filter((p) => p.since <= chapter)
}

export function atomicHypothesesAt(entry: Entry, chapter: number): AtomicHypothesis[] {
  if (!Number.isSafeInteger(chapter) || chapter < entry.current.chapter || entry.previous.length)
    return []
  // This original edition already separates the fourth prince from the universal claim.
  if (entry.id === 'beyond-no-royal-child')
    return entry.current.hypotheses.map(({ id, claim, test }) => ({
      id: entry.id + '-1-' + id,
      parentId: id,
      claim,
      test,
      since: entry.current.chapter,
    }))
  return reviewed(entry, chapter)
}
