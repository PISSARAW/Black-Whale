import { describe, expect, it } from 'vitest'
import { theories } from './catalog'
import { fanTheory } from './fans/entry'
import { registryAt, validateRegistry } from './registry'
import type { SourceArgument } from './sourceArguments'

const text = { fr: 'Exemple', en: 'Example' }
const url = 'https://www.youtube.com/watch?v=abcdefghijk'
const argument: SourceArgument = {
  id: 'timing',
  hypothesisId: 'claim',
  stance: 'objection',
  premise: { fr: 'Le départ précède le signal.', en: 'Departure precedes the signal.' },
  reasoning: { fr: 'Le signal arrive trop tard.', en: 'The signal comes too late.' },
  sourceUrl: url,
  passage: { kind: 'transcript', startSeconds: 0, endSeconds: 12 },
  chapters: [12, 400],
}

function sample(args?: SourceArgument[]) {
  return fanTheory(
    {
      id: 'example',
      chapter: 400,
      title: text,
      summary: text,
      test: text,
      actors: ['bill'],
      source: { platform: 'YouTube', author: 'Example', published: '2026-01-01', url },
      sourceArguments: args,
    },
    text,
  )
}

describe('source arguments', () => {
  it('accepts the existing catalogue without inferring arguments from summaries', () => {
    expect(validateRegistry(theories)).toBe(theories)
    expect(sample().versions[0]).not.toHaveProperty('sourceArguments')
  })
  it('only exposes arguments on their own revision, including through search', () => {
    const row = sample()
    row.versions.push({ ...sample([argument]).versions[0], chapter: 401 })
    const rows = validateRegistry([row])
    expect(registryAt(rows, 400, 'example')[0].current.sourceArguments).toBeUndefined()
    const result = registryAt(rows, 401)[0]
    expect(result.current.sourceArguments).toEqual([argument])
    expect(result.previous[0].sourceArguments).toBeUndefined()
  })
  it('distinguishes a written source from a YouTube description', () => {
    const row = sample([{ ...argument, passage: { kind: 'description', section: 'Intro' } }])
    validateRegistry([row])
    const revision = row.versions[0]
    const link = 'https://note.com/example/n/nabc123abc123'
    revision.sources = [{ platform: 'note', author: 'Example', published: '2026-01-01', url: link }]
    revision.sourceArguments = [
      { ...argument, sourceUrl: link, passage: { kind: 'text', section: '§ 3' } },
    ]
    validateRegistry([row])
    revision.sourceArguments = [{ ...argument, sourceUrl: link }]
    expect(() => validateRegistry([row])).toThrow('Invalid revision')
  })
  it('rejects duplicate argument identifiers', () => {
    expect(() => validateRegistry([sample([argument, argument])])).toThrow('Invalid revision')
  })
  const invalid: Partial<SourceArgument>[] = [
    { id: '' },
    { hypothesisId: 'missing' },
    { sourceUrl: url + 'x' },
    { premise: { fr: ' ', en: 'Test' } },
    { reasoning: { fr: 'Test', en: '' } },
    { chapters: [401] },
    { chapters: [0] },
    { chapters: [360, 360] },
    { chapters: [360.5] },
    { passage: { kind: 'text', section: '§ 1' } },
    { passage: { kind: 'description', section: ' ' } },
    { passage: { kind: 'video', startSeconds: -1 } },
    { passage: { kind: 'video', startSeconds: 2, endSeconds: 2 } },
  ]
  it.each(invalid)('rejects invalid source data %j', (patch) => {
    expect(() => validateRegistry([sample([{ ...argument, ...patch }])])).toThrow(
      'Invalid revision',
    )
  })
})
