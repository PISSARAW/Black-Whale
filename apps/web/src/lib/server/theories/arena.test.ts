import { describe, expect, it, vi } from 'vitest'
import { load } from '../../../routes/theories/arena/+page.server'
import { theories } from './catalog'
import { registryAt } from './registry'
import { arena } from './arena'
import { theoryArchive } from './archive'

async function compare(left: string, right: string, chapter = 420) {
  const entries = registryAt(theories, chapter)
  return arena(entries, await theoryArchive(), { chapter, left, right }).match!
}

describe('Theory Arena', () => {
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
