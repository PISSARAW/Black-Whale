// Node >=22.18. A JSON array of source notes, or the repository's event summaries.
// Output is a review queue. Never update the atlas as a side effect of a scan.
import { readFileSync } from 'node:fs'
import { review, validLine } from '../src/lib/earth/trails/clues/extract.ts'
const [path, limit] = process.argv.slice(2)
const cap = Number(limit)
if (!Number.isSafeInteger(cap) || cap < 1)
  throw Error('Usage: node earth-clues.mjs <notes.json|events> <chapter>')
const input = JSON.parse(
  readFileSync(
    path === 'events' ? new URL('../../../data/events/events.json', import.meta.url) : path,
    'utf8',
  ),
)
if (!Array.isArray(input)) throw Error('Expected an array of notes')
const lines =
  path === 'events'
    ? input.flatMap(({ id, chapter, summary }) =>
        summary
          .split(/(?<=[.!?])\s+/)
          .map((text, i) => ({ id: id + '#' + (i + 1), chapter, text, medium: 'record' })),
      )
    : input
if (!lines.every(validLine))
  throw Error('Invalid source note. Check id, chapter, text and optional speaker.')
console.log(JSON.stringify(review(lines, cap), null, 2))
