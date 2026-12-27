import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { compileDirectory, compileGeography } from '../src/geography/compile.js'
import { normalizeImage, type Frame } from '../src/geography/coordinates.js'
import { validateShape } from '../src/geography/geometry.js'
import { inPeriod } from '../src/geography/history.js'
import { visible, position } from '../src/geography/certainty.js'
import { searchKey } from '../src/geography/model.js'
const root = fileURLToPath(new URL('../../../data/geography/', import.meta.url))
const read = (file: string) => readFileSync(root + file, 'utf8')
function edit(name: string, change: (text: string) => string) {
  return () => compileGeography((file) => (file === name ? change(read(file)) : read(file)))
}
describe('Hunter Earth editorial import', () => {
  const db = compileDirectory(root)
  it('retains the original identifiers plus discoveries', () => {
    const ids = new Set(db.catalogue.map((p) => p.id))
    for (let n = 1; n <= 127; n++)
      expect(ids.has(('he-' + String(n).padStart(3, '0')) as `he-${number}`)).toBe(true)
    expect(db.summary).toMatchObject({
      places: 147,
      relations: 101,
      chapters: 420,
      specials: 2,
      pendingMaps: 12,
      primaryVerified: 0,
    })
    expect(db.catalogue.every((p) => p.geometry === null && p.status === 'unreviewed')).toBe(true)
    expect(db.catalogue.filter((p) => p.shipLocationId).map((p) => p.id)).toEqual(['he-115'])
  })
  it('resolves translations without losing names', () => {
    expect(db.aliases[searchKey('Yorknew City')]).toEqual(['he-047'])
    expect(db.aliases[searchKey('Nancha City')]).toEqual(['he-065'])
    expect(db.aliases[searchKey('ile de la baleine')]).toEqual(['he-014'])
    expect(db.conflicts).toEqual([])
  })
  it('builds deterministically', () => expect(compileGeography(read)).toEqual(db))
  it('rejects duplicate ids', () =>
    expect(edit('places.tsv', (s) => s.replace('he-002', 'he-001'))).toThrow(/Duplicate/))
  it('rejects a missing parent', () =>
    expect(edit('places.tsv', (s) => s.replace('inside\the-001', 'inside\the-999'))).toThrow(
      /target/,
    ))
  it('rejects cycles', () =>
    expect(
      edit('places.tsv', (s) => s.replace('continent\t-\t-', 'continent\tinside\the-005')),
    ).toThrow(/cycle/))
  it('rejects unverifiable source protocols', () =>
    expect(edit('places.tsv', (s) => s.replace('https:', 'file:'))).toThrow())
  it('rejects missing chapters', () =>
    expect(edit('01-exam.tsv', (s) => s.split('\n').slice(0, 40).join('\n'))).toThrow(/Incomplete/))
  it('rejects chapter/source disagreement', () =>
    expect(edit('01-exam.tsv', (s) => s.replace('chapters/1', 'chapters/9'))).toThrow(/mismatch/))
})
describe('geography primitives', () => {
  const frame: Frame = { kind: 'local', origin: 'he-014', unit: 'm' }
  it('checks image dimensions and extent', () => {
    expect(normalizeImage([50, 10], [100, 100])).toEqual([0.5, 0.1])
    expect(() => normalizeImage([1, 1], [0, 2])).toThrow()
    expect(() => normalizeImage([3, 1], [2, 2])).toThrow()
  })
  it('rejects invalid point and line', () => {
    expect(() => validateShape(frame, { kind: 'point', point: [NaN, 0] })).toThrow()
    expect(() =>
      validateShape(frame, {
        kind: 'line',
        points: [
          [1, 1],
          [1, 1],
        ],
      }),
    ).toThrow()
  })
  it('checks ring closure, area and extrusion', () => {
    expect(() =>
      validateShape(frame, {
        kind: 'polygon',
        points: [
          [0, 0],
          [1, 1],
          [1, 0],
        ],
      }),
    ).toThrow()
    expect(() =>
      validateShape(frame, {
        kind: 'polygon',
        points: [
          [0, 0],
          [1, 1],
          [2, 2],
          [0, 0],
        ],
      }),
    ).toThrow()
    const volume = {
      kind: 'volume' as const,
      points: [[0, 0] as const, [1, 0] as const, [1, 1] as const, [0, 0] as const],
      bottom: 0,
      top: 2,
    }
    validateShape(frame, volume)
    expect(() => validateShape(frame, { ...volume, top: 0 })).toThrow()
  })
  it('handles half-open time ranges', () => {
    expect(inPeriod({ from: 2, until: 3 }, 2)).toBe(true)
    expect(inPeriod({ from: 2, until: 3 }, 3)).toBe(false)
    expect(() => inPeriod({ from: 3, until: 2 }, 3)).toThrow()
  })
  const cursor = { chapter: 12, tick: 1 }
  const fact = {
    value: 'example',
    revealed: 10,
    evidence: { level: 'canonical' as const, panel: { edition: 'test', chapter: 12, page: 1 } },
  }
  it('requires both publication limits and evidence', () => {
    expect(visible(fact, cursor)).toBe('example')
    expect(visible(fact, { ...cursor, chapter: 11 })).toBeUndefined()
    expect(visible({ ...fact, revealed: 13 }, cursor)).toBeUndefined()
    expect(visible(fact, { ...cursor, chapter: NaN })).toBeUndefined()
    expect(() =>
      visible(
        { ...fact, evidence: { level: 'canonical', panel: { edition: '', chapter: 10, page: 0 } } },
        cursor,
      ),
    ).toThrow()
  })
  it('keeps reconstructions opt-in', () => {
    const guess = {
      value: { frame, shape: { kind: 'point' as const, point: [0, 0] as const } },
      revealed: 12,
      evidence: { level: 'hypothesis' as const, reason: 'test' },
    }
    expect(position(guess, cursor)).toBeUndefined()
    expect(position(guess, cursor, 'reconstruction')).toEqual(guess.value)
    expect(position(guess, { chapter: 11, tick: 1 }, 'reconstruction')).toBeUndefined()
  })
})
