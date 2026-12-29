import { describe, expect, it, vi } from 'vitest'
import { load } from '../../../routes/theories/arena/+page.server'
import { theories } from './catalog'
import { registryAt } from './registry'
import { arena } from './arena'
import { arenaBrief } from './arenaBrief'
import { theoryArchive } from './archive'

async function compare(left: string, right: string, chapter = 420) {
  const entries = registryAt(theories, chapter)
  return arena(entries, await theoryArchive(), { chapter, left, right }).match!
}

describe('Theory Arena', () => {
  it('presents a short lead for each side while retaining its full argument', async () => {
    const { sides } = await compare('bw-006', 'bw-002')
    expect(sides.map((s) => s.brief.subtitle?.fr)).toEqual([
      'Ordre de la reine',
      'Contrôle à distance',
    ])
    for (const { brief, current } of sides) {
      expect(brief.lead.fr.length).toBeLessThan(current.summary.fr.length)
      expect(brief.lead.en).toBeTruthy()
      expect(current.summary.fr).toContain('. ')
    }
  })
  it('uses the visible summary when a caption is unavailable for this revision', () => {
    const first = 'Le suspect aurait agi dans la salle où se tient le cours.'
    const summary = {
      fr: first + ' Les témoignages sur la scène permettent de vérifier cette piste.',
      en: 'The suspect may have acted in the classroom.',
    }
    expect(arenaBrief('bw-006-2-claim-order', summary)).toEqual({
      lead: { fr: first, en: summary.en },
    })
    expect(arenaBrief(undefined, { ...summary, fr: first }).lead.fr).toEqual(first)
  })
  it('distinguishes a denial from two lineage proposals that can coexist', async () => {
    const denial = 'beyond-no-royal-child'
    const result = await compare(denial, 'bw-012')
    expect(result.relation.rank).toBe(0)
    expect(result.relation.answers.map((p) => [p.a, p.b])).toEqual([
      [false, true],
      [false, true],
    ])
    expect(result.scenes).toHaveLength(1)
    expect(result.scenes[0].a.map((e) => e.effect)).toContain('objection')
    expect(result.scenes[0].b[0].effect).toBe('context')
    expect((await compare('bw-013', denial)).relation.answers).toHaveLength(1)
    expect((await compare('bw-012', 'bw-013')).relation.rank).toBe(3)
  }, 15000)

  it('distinguishes incompatible locations, complements and common actors', async () => {
    expect((await compare('bw-016', 'bw-064')).relation.rank).toBe(0)
    const forward = await compare('bw-066', 'bw-067')
    const reverse = await compare('bw-067', 'bw-066')
    expect(forward.relation.rank).toBe(2)
    expect(reverse.relation.complement).toEqual(forward.relation.complement)
    expect((await compare('bw-010', 'bw-011')).relation.rank).toBe(4)
  })

  it('compares by event, including one-sided evidence, and respects retrospective reveals', async () => {
    const early = await compare('bw-024', 'silent-majority-kurapika', 404)
    expect(JSON.stringify(early)).not.toContain('lynch-exposes-the-false-hisoka')
    const late = await compare('bw-024', 'silent-majority-kurapika', 405)
    expect(early.sides[0].history.every((p) => p.chapter <= 404)).toBe(true)
    expect(late.sides[0].history[0]).toMatchObject({ chapter: 405, score: 0 })
    expect(late.sides[0].assessment.verdict).toBe('refuted')
    expect(late.scenes.some((s) => s.a.length && !s.b.length)).toBe(true)
  })

  it('does not send future titles, identities or edges for hidden query parameters', async () => {
    const event = (query: string) =>
      ({
        setHeaders: vi.fn(),
        cookies: { get: () => '411' },
        url: new URL('https://example.org/theories/arena?' + query),
      }) as unknown as Parameters<typeof load>[0]
    const result = await load(event('chapter=420&a=bw-012&b=bw-013'))
    expect(result.chapter).toBe(411)
    expect(JSON.stringify(result)).not.toMatch(/bw-012|bw-013/)
    expect(result).toEqual(await load(event('chapter=411')))
    await expect(load(event('chapter=abc'))).rejects.toMatchObject({ status: 400 })
  })

  it('provides a navigable graph for each visible theory, without self-links', async () => {
    const entries = registryAt(theories, 420)
    const archive = await theoryArchive()
    expect(entries.length).toBeGreaterThanOrEqual(86)
    for (const { id } of entries) {
      const match = arena(entries, archive, { chapter: 420, left: id, right: id }).match!
      expect(match.sides[0].id).toBe(id)
      expect(match.sides[1].id).not.toBe(id)
      expect(match.links.some((link) => link.id === id)).toBe(false)
    }
    expect(arena([], archive, { chapter: 359, left: null, right: null }).match).toBeNull()
  })
})

it('offers a documented comparison and a bilingual review for every catalogue entry', async () => {
  const entries = registryAt(theories, 420)
  const archive = await theoryArchive()
  expect(entries.length).toBeGreaterThanOrEqual(155)
  let count = 0
  for (const entry of entries) {
    const match = arena(entries, archive, { chapter: 420, left: entry.id, right: null }).match!
    const side = match.sides[0]
    expect(Boolean(match.checks.length || match.prompt || match.relation.rank < 4), entry.id).toBe(
      true,
    )
    expect(side.assessment, entry.id).toEqual(
      archive.series[entry.id].filter((s) => s.chapter <= 420).at(-1)!.assessment,
    )
    expect(side.points.length, entry.id).toBeGreaterThan(0)
    for (const point of side.points) {
      count++
      expect(point.review?.references.length, point.id).toBeGreaterThan(0)
      for (const field of [
        point.claim,
        point.test,
        point.review!.reason,
        point.review!.objection,
      ]) {
        expect(field.fr.trim() && field.en.trim(), point.id).toBeTruthy()
      }
    }
  }
  expect(count).toBeGreaterThanOrEqual(384)
}, 15000)

it('keeps questions separate from evidence and respects the edition and reading limit', async () => {
  const forward = await compare('bw-100', 'bw-147')
  const reverse = await compare('bw-147', 'bw-100')
  expect(forward.prompt?.fr).toContain('casino')
  expect(reverse.prompt).toEqual(forward.prompt)
  expect(forward.relation.rank).toBeGreaterThanOrEqual(4)
  const early = await compare('bw-003', 'bw-127', 419)
  expect(early.prompt).toBeUndefined()
  for (const side of early.sides)
    for (const p of side.points) {
      expect(p.since).toBeLessThanOrEqual(419)
      expect(
        p.review?.references.every((r) => r.number === 'volume-0' || r.number <= 419) ?? true,
      ).toBe(true)
    }
})
