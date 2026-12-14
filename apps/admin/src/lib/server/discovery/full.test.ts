import { afterEach, describe, it, expect, vi } from 'vitest'
import { captions, sections, transcript } from './transcript'
import { dossierAt, nen } from './confrontation'
import { fullAnalysis, fullReview } from './longAnalysis'
import { enqueue, progress } from './jobs'
import type { TheoryCandidate } from '@black-whale/database'

const id = 'YouTube:0123456789a'
const text = 'Kurapika contrôle Silent Majority.'
const eventId = 'ch-369-silent-majority-possesses-loberry'
const actor = 'kurapika'
const config = { url: 'http://model.test', model: 'test' }
const options = { config, chapter: 370, progress: vi.fn() }
const file =
  '1\n00:00:00,000 --> 00:00:10,000\n<i>Kurapika</i>\n\n2\n00:00:10,000 --> 00:00:20,000\ncontrôle Silent Majority.'
const character = {
  id: actor,
  position: { locationId: 'room-1014', status: 'POSSIBLE', eventIds: [eventId] },
  knowledge: [],
}
const dossier = { chapter: 370, readerFacts: [{ eventId, chapter: 369 }], characters: [character] }
const base = {
  excerpt: text,
  test: 'Identifier le commanditaire',
  actors: [actor],
  evidence: [{ eventId, effect: 'support', reason: 'Indice' }],
}
const argument = {
  quote: 'Silent Majority',
  checks: [{ ref: 0, reason: 'La position est seulement possible.' }],
}

function form() {
  const data = new FormData()
  data.set('authorized', 'yes')
  data.set('content', text)
  return data
}
afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.clearAllMocks()
})

describe('Authorized sources', () => {
  it('decodes captions and covers the entire bounded input with overlaps', () => {
    expect(captions(file)).toBe(text)
    expect(captions('WEBVTT\r\n\r\n00:01.000 --> 00:02.000\r\nA')).toBe('A')
    const long = 'a'.repeat(59997) + 'end'
    const parts = sections(long)
    expect(
      parts[0] +
        parts
          .slice(1)
          .map((p) => p.slice(200))
          .join(''),
    ).toBe(long)
    expect(parts.every((p) => p.length <= 3000)).toBe(true)
    expect(() => sections(long + '!')).toThrow()
    expect(() => sections('  ')).toThrow()
  })
  it('requires consent and an authorized matching caption track', async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({
          items: [
            { id: 'fr', snippet: { videoId: id.slice(8), language: 'fr', status: 'serving' } },
          ],
        }),
      )
      .mockResolvedValueOnce(new Response(file))
    vi.stubGlobal('fetch', fetch)
    const data = form()
    data.set('mode', 'youtube')
    await expect(transcript(new FormData(), id, {})).rejects.toThrow()
    await expect(transcript(data, id, {})).rejects.toThrow()
    expect(fetch).not.toHaveBeenCalled()
    const result = await transcript(data, id, { THEORY_YOUTUBE_OAUTH_TOKEN: 'token' })
    expect(result.text).toBe(text)
    expect(fetch.mock.calls[1][0]).toContain('/captions/fr?tfmt=srt')
  })
  it('sends only an anonymous file to the configured audio endpoint', async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json({ text }))
    vi.stubGlobal('fetch', fetch)
    const data = form()
    data.set('media', new File(['audio'], 'private.mp3'))
    const url = 'https://private.test/v1/audio/transcriptions'
    expect((await transcript(data, id, { THEORY_WHISPER_URL: url })).text).toBe(text)
    const [target, init] = fetch.mock.calls[0]
    expect(target).toBe(url)
    expect(init.body.get('file').name).toBe('media.mp3')
    expect(init.redirect).toBe('error')
  })
})

describe('Actor evidence', () => {
  it('keeps knowledge separate from future or foreign reports', () => {
    const k = {
      actorId: actor,
      chapter: 369,
      revealedAtChapter: 369,
      eventId,
      textFr: 'Information rapportée',
    }
    const characters = [
      {
        ...character,
        knowledge: [k, { ...k, actorId: 'borksen' }, { ...k, revealedAtChapter: 405 }],
      },
    ]
    const refs = dossierAt({ ...dossier, characters }, [actor], 370)
    expect(refs.map((r) => r.kind)).toEqual(['Position', 'Information'])
    expect(refs[0].detail).toContain('POSSIBLE')
    expect(() => dossierAt(dossier, [actor], 369)).toThrow()
    expect(() => dossierAt(dossier, ['borksen'], 370)).toThrow()
  })
  it('discards an unknown position even with a spurious location', () => {
    const characters = [{ ...character, position: { ...character.position, status: 'UNKNOWN' } }]
    expect(dossierAt({ ...dossier, characters }, [actor], 370)).toEqual([])
  })
  it('withholds present-day ownership and future uses under a cap', () => {
    expect(nen('morena-prudo', 407)).toEqual([])
    expect(nen('morena-prudo', 408)).toMatchObject([{ chapter: 408, citations: ['contagion'] }])
    expect(nen(actor, 370)).toEqual([])
  })
})

function mockModel(args: unknown = argument) {
  const fetch = vi.fn(async (url: URL | string, init?: RequestInit) => {
    if (String(url).includes('/theories/context')) return Response.json(dossier)
    const prompt = JSON.parse(String(init?.body))
    const response = prompt.format.properties.claims ? { claims: [base] } : { arguments: [args] }
    return Response.json({ message: { content: JSON.stringify(response) } })
  })
  vi.stubGlobal('fetch', fetch)
  return fetch
}
describe('Multi-pass verification', () => {
  it('reuses dossiers, deduplicates quotes and never scores comparisons twice', async () => {
    const fetch = mockModel()
    const raw = await fullAnalysis(
      { source: 'TXT', text: text + ' ' + '.'.repeat(3100) + ' ' + text },
      options,
    )
    const draft = fullReview(raw, 370)
    expect(draft).toMatchObject({ count: 2, score: 60, covered: 1 })
    expect(draft?.claims[0].references[0].comment).toBe(argument.checks[0].reason)
    expect(fullReview(raw, 369)).toBeNull()
    expect(
      fetch.mock.calls.filter(([url]) => String(url).includes('/theories/context')),
    ).toHaveLength(1)
  })
  it.each([
    { ...argument, quote: 'invented' },
    { ...argument, checks: [{ ref: 12, reason: 'invalid' }] },
  ])('rejects invented arguments and references', async (arg) => {
    mockModel(arg)
    await expect(fullAnalysis({ source: 'TXT', text }, options)).rejects.toThrow()
  })
  it('never saves a partial result when a later block fails', async () => {
    vi.stubEnv('THEORY_OLLAMA_URL', config.url)
    vi.stubEnv('THEORY_OLLAMA_MODEL', config.model)
    mockModel()
    const data = form()
    data.set('content', text + ' ' + '.'.repeat(3300))
    const row = { key: id, state: 'pending' } as TheoryCandidate
    const save = vi.fn()
    expect(enqueue({ form: data, row, chapter: 370 }, save)).toEqual({ ok: true })
    await vi.waitFor(() => expect(progress(id)?.running).toBe(false))
    expect(save).not.toHaveBeenCalled()
  })
})
