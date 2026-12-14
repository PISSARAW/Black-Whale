import { afterEach, describe, it, expect, vi } from 'vitest'
import { analyze, analysisConfig, review } from './analysis'
import { searchArchive, horizon, latest } from './archive'
import { automatic, present } from './drafts'
import { getPrisma } from '../db'

vi.mock('../db', () => ({ getPrisma: vi.fn() }))
const config = { url: 'http://model.test', model: 'test' }
const text = 'Kurapika contrôle Silent Majority devant Loberry.'
const eventId = 'ch-369-silent-majority-possesses-loberry'
const proof = { eventId, effect: 'support', reason: 'Hypothèse à vérifier.' }
const base = {
  excerpt: text,
  test: 'Identifier le commanditaire.',
  actors: ['kurapika'],
  evidence: [proof],
}
function model(claims: unknown[]) {
  const fetch = vi.fn(async () =>
    Response.json({ message: { content: JSON.stringify({ claims, score: 100 }) } }),
  )
  vi.stubGlobal('fetch', fetch)
}
afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe('Grounded theory drafts', () => {
  it('uses the reading horizon and only credited events', () => {
    expect(horizon('0')).toBe(0)
    expect(horizon('abc')).toBe(0)
    expect(horizon('9999')).toBe(latest)
    expect(searchArchive(text, 368).facts.some((f) => f.id === eventId)).toBe(false)
    expect(searchArchive('Lynch Hisoka Bonolenov', 404).facts.map((f) => f.id)).not.toContain(
      'ch-392-lynch-exposes-the-false-hisoka',
    )
    expect(searchArchive('Lynch Hisoka Bonolenov', 405).facts.map((f) => f.id)).toContain(
      'ch-392-lynch-exposes-the-false-hisoka',
    )
  })
  it('recomputes scores once per scene and hides spoilers', async () => {
    model([base, { ...base, excerpt: 'Kurapika contrôle Silent Majority' }])
    const saved = await analyze(config, text, 370)
    expect(review(saved, 369)).toBeNull()
    const result = review(saved, 370)
    expect(result).toMatchObject({ score: 60, covered: 2 })
    expect(result?.claims[0].people[0].name).toBe('Kurapika')
    expect(result?.claims[0].evidence[0].href).toBe('/events/' + eventId)
    const changed = JSON.parse(saved)
    changed.archive.facts[0].summary = 'edited'
    expect(review(JSON.stringify(changed), 370)).toBeNull()
  })
  it('withholds scores on vague titles and context-only citations', async () => {
    model([])
    expect(review(await analyze(config, text, 370), 370)?.score).toBeNull()
    model([{ ...base, evidence: [{ ...proof, effect: 'context' }] }])
    expect(review(await analyze(config, text, 370), 370)?.score).toBeNull()
  })
  it.each([
    { actors: ['invented'] },
    { excerpt: 'Unrelated' },
    { evidence: [proof, proof] },
    { evidence: [{ ...proof, effect: 'confirm' }] },
    { evidence: [{ ...proof, eventId: 'ch-376-silent-majority-kills-myuhan' }] },
  ])('refuses ungrounded output %j', async (change) => {
    model([{ ...base, ...change }])
    await expect(analyze(config, text, 370)).rejects.toThrow()
  })
  it('uses isolated configuration, opt-in and a bounded private queue', async () => {
    expect(analysisConfig({ OLLAMA_URL: 'http://other', OLLAMA_MODEL: 'other' })).toBeNull()
    const env = { THEORY_OLLAMA_URL: config.url, THEORY_OLLAMA_MODEL: 'test' }
    expect(await automatic(env)).toBe('')
    const row = {
      key: 'YouTube:x',
      state: 'pending',
      createdAt: new Date(),
      title: text,
      author: 'PRIVATE_AUTHOR',
      analysis: null,
    }
    const theoryCandidate = {
      findMany: vi.fn().mockResolvedValue([row]),
      updateMany: vi.fn().mockResolvedValue({ count: 1 }),
    }
    vi.mocked(getPrisma).mockResolvedValue({ theoryCandidate } as unknown as Awaited<
      ReturnType<typeof getPrisma>
    >)
    model([base])
    expect(await automatic({ ...env, THEORY_AI_AUTO: 'true' })).toBe('IA 1/1')
    expect(theoryCandidate.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        take: 5,
        where: expect.objectContaining({ platform: { in: ['YouTube', 'Reddit'] }, analysis: null }),
      }),
    )
    expect(JSON.stringify(vi.mocked(fetch).mock.calls)).not.toContain('PRIVATE_AUTHOR')
    const saved = theoryCandidate.updateMany.mock.calls[0][0].data.analysis
    const item = present({ ...row, analysis: saved } as Parameters<typeof present>[0], 369)
    expect(item.draft).toBeNull()
    expect(item).not.toHaveProperty('analysis')
  })
})
