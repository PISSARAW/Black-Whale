import { describe, it, expect } from 'vitest'
import { theories } from './catalog'
import { theoryArchive } from './archive'
import { scanChapter, reviewBatch, reviewsAt } from './reviewQueue'
import { scenesFor, type Scene } from './reviewScenes'
import { load } from '../../../routes/theories/backtest/+page.server'

function scene(actors: string[], text = 'Waiting quietly', key = 'test'): Scene {
  return { key, title: text, text, actors, href: '/events/' + key }
}
function scan(...scenes: Scene[]) {
  return scanChapter(theories, { chapter: 421, archive: { through: 421, series: {} }, scenes })!
}

describe('Chapter review candidates', () => {
  it('runs from a real chapter with no mutation and no duplicate theory or hypothesis', async () => {
    const archive = await theoryArchive()
    const before = JSON.stringify(archive)
    const result = await reviewsAt(theories, archive, 420)
    expect(result).toMatchObject({ chapter: 420, theories: 140, hypotheses: 352 })
    const items = result!.candidates
    const atoms = items.flatMap((item) => item.atoms)
    expect(new Set(items.map((x) => x.id)).size).toBe(items.length)
    expect(new Set(atoms.map((x) => x.id)).size).toBe(result!.flagged)
    expect(
      atoms
        .find((x) => x.id === 'bw-084-1-claim-survive')
        ?.signals.some((x) => x.kind === 'anchor'),
    ).toBe(true)
    expect(items.find((x) => x.id === 'bw-041')?.signals.some((x) => x.kind === 'assessment')).toBe(
      true,
    )
    expect(await reviewBatch(theories, archive)).toContainEqual(result)
    expect(JSON.stringify(archive)).toEqual(before)
  }, 15000)

  it('ignores a single actor, generic words and chapter-wide pairs split between scenes', () => {
    expect(scan().candidates).toEqual([])
    expect(scan(scene(['hisoka'], 'Hisoka on the ship')).candidates).toEqual([])
    expect(
      scan(scene(['hisoka']), scene(['chrollo-lucilfer'], 'Waiting quietly', 'other')).candidates,
    ).toEqual([])
    const row = scan(scene(['hisoka', 'chrollo-lucilfer'])).candidates.find(
      (x) => x.id === 'bw-080',
    )
    expect(row?.atoms.find((a) => a.id === 'bw-080-1-claim-duel')?.signals).toContainEqual(
      expect.objectContaining({ kind: 'pair' }),
    )
  })

  it('distinguishes an explicit death from another actor dying in the same scene', () => {
    const flags = (text: string) =>
      scan(scene(['chrollo-lucilfer', 'hisoka'], text))
        .candidates.flatMap((row) => row.atoms)
        .find((atom) => atom.id === 'bw-080-1-claim-death')
        ?.signals.some((x) => x.kind === 'scene') ?? false
    expect(flags('Chrollo dies')).toBe(true)
    expect(flags('Hisoka dies')).toBe(false)
  })
  it('explains a new scene and keeps sibling inference distinct from direct evidence', () => {
    const row = scan(scene(['shedule'], 'Shedule explains terminology')).candidates.find(
      (x) => x.id === 'bw-001',
    )!
    expect(row.priority).toBe(2)
    expect(row.atoms.find((a) => a.id.endsWith('-knowledge'))?.signals).toEqual([
      expect.objectContaining({ kind: 'scene', terms: ['terminology'] }),
    ])
    expect(row.atoms.find((a) => a.id.endsWith('-angle'))?.signals).toEqual([
      { kind: 'related', via: 'bw-001-1-claim-knowledge', relation: 'reinforces' },
    ])
  })
  it('uses only matching sourced events, merging duplicates and preserving a timeline fallback', () => {
    const fact = {
      id: 'a',
      chapter: 421,
      title: 'A',
      summary: 'valid',
      sources: [{ chapterId: 'ch-421' }],
    }
    const rows = scenesFor(
      {
        number: 421,
        timeline: [
          { event: 'A', worldEventId: 'a' },
          { event: 'A', worldEventId: 'a' },
          { event: 'Local', worldEventId: 'b' },
        ],
      },
      [
        fact,
        { ...fact, id: 'b', chapter: 422, summary: 'hidden' },
        { ...fact, id: 'c', sources: [], summary: 'hidden' },
      ],
    )
    expect(rows.map((x) => x.href)).toEqual(['/events/a', '/chapters/421'])
    expect(JSON.stringify(rows)).not.toContain('hidden')
    expect(
      scan(
        ...scenesFor(
          { number: 421, timeline: [], description: 'Shedule explains terminology' },
          [],
        ),
      ).candidates.some((x) => x.id === 'bw-001'),
    ).toBe(true)
  })
  it('detects an isolated rating change without needing a new decision or a scene', async () => {
    const archive = await theoryArchive()
    const points = archive.series['bw-001'].filter((x) => x.chapter <= 420)
    const next = structuredClone(points.at(-1)!)
    next.chapter = 421
    next.assessment.credibility!.ratings['bw-001-1-claim-knowledge'].score++
    const result = scanChapter(theories, {
      archive: { through: 422, series: { 'bw-001': [...points, next] } },
      chapter: 421,
      scenes: [],
    })!
    expect(result.candidates.find((x) => x.id === 'bw-001')?.priority).toBe(1)
  })
  it('honours the cookie before serialization and rejects stale histories', async () => {
    const request = (cap: string) =>
      load({
        url: new URL('https://example.org/theories/backtest?chapter=420'),
        cookies: { get: () => cap },
        setHeaders: () => {},
      } as unknown as Parameters<typeof load>[0])
    expect((await request('419')).review).toBeNull()
    expect((await request('420')).review?.chapter).toBe(420)
    expect(() =>
      scanChapter(theories, { archive: { through: 420, series: {} }, chapter: 421, scenes: [] }),
    ).toThrow(/stale/)
  })
})
