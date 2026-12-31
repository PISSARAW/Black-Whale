import { expect, it, vi } from 'vitest'
import * as scenes from '../../worldScenes'
import { theories } from '../catalog'
import { replay } from '../history'
import { reviewData } from '../reviewScenes'
import { scanChapter } from '../reviewQueue'
import { compareWorld, evaluateWorld } from './audit'
import { extract, integrate } from './extract'
import { measure } from './evaluate'
import { queries } from './queries'
import { canonQueries } from './canonQueries'
import { recognize } from './recognize'
import patterns from './patterns.json'
import statements from './statements.json'

const claim = 'Beyond Netero is the biological father of Tserriednich.'
const conflicting = 'Nasubi est le père biologique de Tserriednich.'
const label = { fr: 'Contrôle', en: 'Check' }
const father = 'bw-012-1-claim-father'
const event = { chapter: 421, id: 'disclosure', sources: [{ chapterId: 'ch-421' }], summary: claim }
function inspect(...keyEvents: string[]) {
  return extract({ chapters: [{ number: 421, keyEvents }], events: [] }, 421)
}
it('recovers dated observations from actual prose without consulting P20 or P21', async () => {
  const data = await reviewData()
  const reports = extract(data, 420)
  const index = integrate(new Map(), reports)
  expect(index.get('estimatedRadiusMetres')).toContainEqual({
    chapter: 419,
    eventId: 'ch-419-tserriednich-measures-the-range-of-laplace-s-devil',
    value: 36,
  })
  expect(measure('bw-137-1-claim-rate', index, label).status).toBe('compatible')
  expect(index.get('childIn1014')?.[0].value).toBe('OitoNephew')
  expect(index.get('tserriednichFather')).toBeUndefined()
  expect(index.get('visionSeconds')?.[0].value).toBe(10)
  expect(index.get('fourSnakeBaselineSeconds')?.[0].value).toBe(11)
  expect(integrate(new Map(), extract(data, 418)).has('estimatedRadiusMetres')).toBe(false)
})
it.each([
  'Does Beyond father Tserriednich?',
  'Beyond is not the biological father of Tserriednich.',
  'Rumour. ' + claim,
  'In a vision. ' + claim,
  'Someone says “' + claim + '”',
  'Beyond is the father of Tserriednich.',
  'Tserriednich serait le fils de Beyond.',
  'Beyond meets Tserriednich.',
  claim + ' The report is false.',
  'Unknown is the biological father of Tserriednich.',
])('abstains for %s', (text) => {
  expect(inspect(text)[0].facts).toEqual([])
})
it('requires a valid source even when a timeline repeats a bad event and ignores titles', () => {
  const row = {
    number: 421,
    timeline: [
      { worldEventId: event.id, event: claim },
      { event: claim, certainty: 'PROBABLE' },
      { event: claim, certainty: 'UNKNOWN' },
    ],
  }
  for (const other of [
    { sources: [] },
    { sources: [{ chapterId: 'ch-422' }] },
    { title: 'A rumour' },
    { certainty: 'PROBABLE' },
  ]) {
    expect(extract({ chapters: [row], events: [{ ...event, ...other }] }, 421)[0].facts).toEqual([])
  }
  expect(
    extract(
      { chapters: [{ number: 421 }], events: [{ ...event, title: claim, summary: '' }] },
      421,
    )[0].facts,
  ).toEqual([])
})
it('gates delayed sources, deduplicates linked copies and suspends contradictions', () => {
  const data = {
    chapters: [
      { number: 422, description: conflicting },
      { number: 421, timeline: [{ event: claim, worldEventId: event.id }] },
    ],
    events: [event],
  }
  const reports = extract(data, 421)
  const index = integrate(new Map(), reports)
  expect(integrate(index, reports).get('tserriednichFather')).toHaveLength(1)
  expect(measure(father, index, label).status).toBe('compatible')
  expect(measure(father, integrate(new Map(), extract(data, 422)), label)).toMatchObject({
    status: 'unknown',
    measurement: { conflicts: ['tserriednichFather'] },
  })
  expect(extract(data, 420)).toEqual([])
  const delayed = {
    events: [
      {
        ...event,
        id: 'ch-368-momoze-is-assassinated',
        chapter: 368,
        sources: [{ chapterId: 'ch-368' }],
      },
    ],
    chapters: [{ number: 368 }],
  }
  expect(extract(delayed, 371)[0].facts).toEqual([])
  expect(extract(delayed, 372)[0].facts).toHaveLength(1)
})
it('joins measurements in consistent units without converting order into invented duration', () => {
  const reports = inspect(
    'The yacht separates 1 hour after departure.',
    'The detached yacht moves under its own power 3601 seconds after departure.',
    'Tserriednich sees the next ten seconds.',
  )
  const idx = integrate(new Map(), reports)
  expect(idx.get('separationSec')?.[0].value).toBe(3600)
  expect(idx.get('yachtMovementSec')?.[0].value).toBe(3601)
  expect(measure('bw-132-1-claim-window', idx, label).status).toBe('compatible')
  expect(recognize('The yacht separates sometime after departure.')).toBeUndefined()
})
function comparisonFields() {
  const fields = new Set<string>()
  for (const q of Object.values({ ...queries, ...canonQueries }))
    for (const [key, op, value] of [...q.test, ...q.when]) {
      fields.add(key)
      if (typeof value === 'string' && op !== 'is' && op !== 'not') fields.add(value)
    }
  return fields
}

it('validates vocabulary output against the real comparison fields', () => {
  const fields = comparisonFields()
  for (const [text, values] of Object.entries(statements)) {
    expect(inspect(text)[0].facts[0]?.values, text).toEqual(values)
    for (const name of Object.keys(values)) expect(fields.has(name), name).toBe(true)
  }
  for (const [pattern, key] of Object.entries(patterns.time)) {
    expect(recognize(pattern + ' 7 seconds after departure'), pattern).toHaveProperty(key)
    expect(fields.has(key), key).toBe(true)
  }
  for (const [pattern, key] of Object.entries({ ...patterns.names, ...patterns.slots })) {
    const n = key.toLowerCase().includes('room') ? '1005' : '3'
    expect(recognize(pattern.replace('@', 'Hisoka').replace('#', n)), pattern).toHaveProperty(key)
    expect(fields.has(key), key).toBe(true)
  }
})
it('runs prose through all 384 checks and the score graph, rolling back a cap on conflict', async () => {
  const source = scenes.sourceData
  const spy = vi.spyOn(scenes, 'sourceData').mockImplementation(async (scope, people) => {
    const data = await source(scope, people)
    return {
      ...data,
      chapters: [
        ...data.chapters,
        { number: 431, timeline: [{ event: claim }] },
        { number: 432, timeline: [{ event: conflicting }] },
      ],
    }
  })
  try {
    const archive = await replay(theories, [420, 431, 432])
    const before = await evaluateWorld(theories, archive, 420)
    const after = await evaluateWorld(theories, archive, 431)
    const audit = compareWorld(after, before)
    expect(audit.size).toBe(384)
    const negative = 'beyond-no-royal-child-1-fourth-prince'
    expect(audit.get(negative)).toMatchObject({ score: 35, impact: -15, changed: true })
    expect(audit.get(father)?.feasibility.status).toBe('compatible')
    const queue = scanChapter(theories, { archive, chapter: 431, world: audit, scenes: [] })!
    expect(
      queue.candidates.flatMap((r) => r.atoms).find((a) => a.id === negative)?.signals,
    ).toContainEqual({ kind: 'world' })
    expect(
      compareWorld(await evaluateWorld(theories, archive, 432), after).get(negative),
    ).toMatchObject({ score: 50, impact: 0, changed: true, feasibility: { status: 'unknown' } })
  } finally {
    spy.mockRestore()
  }
}, 15000)
it('connects each of the 285 non-geometric checks to a readable field or an existing source', async () => {
  const data = await reviewData()
  const { canonIndex } = await import('./canonIndex')
  const known = canonIndex(data, 420)
  const simulated = [
    ...Object.keys(statements),
    ...Object.keys(patterns.time).map((t) => t + ' 3 seconds after departure'),
    ...Object.keys(patterns.slots).map((t) => t.replace('#', t.includes('room') ? '1005' : '3')),
    ...Object.keys(patterns.names).map((t) => t.replace('@', 'Hisoka')),
    ...[
      'Benjamin',
      'Camilla',
      'Zhang Lei',
      'Tserriednich',
      'Tubeppa',
      'Tyson',
      'Luzurus',
      'Sale-Sale',
      'Halkenburg',
      'Kacho',
      'Fugetsu',
      'Momoze',
      'Marayam',
      'Woble',
      'Hisoka',
      'Feitan',
      'Oito',
    ].map((child) => 'Beyond fathered ' + child),
    'Kikyo is the biological mother of Feitan.',
  ]
  const fields = integrate(known, inspect(...simulated))
  const missing = new Set<string>()
  for (const q of Object.values({ ...queries, ...canonQueries }))
    for (const [key, op, value] of [...q.test, ...q.when]) {
      if (!fields.has(key)) missing.add(key)
      if (typeof value === 'string' && op !== 'is' && op !== 'not' && !fields.has(value))
        missing.add(value)
    }
  expect([...missing]).toEqual([])
})
