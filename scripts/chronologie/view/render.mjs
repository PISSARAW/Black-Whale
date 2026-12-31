import { readFileSync } from 'node:fs'
import { propagate } from '../constraints.mjs'
import { linkedTimes } from '../review12.mjs'
import { edges43 } from '../review43.mjs'
import { mountChronology } from './main.mjs'
import { mountProjection } from './projection.mjs'
import { mountClocks } from './clocks.mjs'
import { createFilters } from './filters.mjs'
import { createArticle } from './article.mjs'
import { createReviews } from './reviews.mjs'
import { createEvidence } from './evidence.mjs'
import { createNotes } from './notes.mjs'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')

// The exported journal must also open from file://. Inline self-contained functions
// so neither an HTTP server nor a second file is required by the reader.
const viewer = {
  propagate,
  linkedTimes,
  mountProjection,
  mountClocks,
  createFilters,
  createArticle,
  createReviews,
  createEvidence,
  createNotes,
}

function inlineViewer({ list, graph170, graph176 }) {
  const sources = Object.entries(viewer).map(([name, fn]) => name + ': ' + fn.toString())
  const entries = { data: list, graph170, graph176, edges43 }
  // position-impact.mts also reads the first declaration as a line of JSON.
  const declarations = Object.entries(entries).map(
    ([name, value]) =>
      'const ' + name + '=' + JSON.stringify(value).replaceAll('<', '\\u003c') + ';',
  )
  return [
    ...declarations,
    mountChronology.toString(),
    'Object.assign(globalThis, mountChronology({ data, graph170, graph176, edges43 }, {',
    sources.join(',\n'),
    '}))',
  ].join('\n')
}

export function renderView(catalogue) {
  return read('../view.html')
    .replace('/*STYLES*/', () => read('styles.css').trimEnd().replaceAll('\n', '\n    '))
    .replace('/*VIEWER*/', () => inlineViewer(catalogue))
}
