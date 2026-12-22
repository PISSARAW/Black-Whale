import { afterEach, expect, it, vi } from 'vitest'
import { theories } from '../catalog'
import { reviewData } from '../reviewScenes'
import { extract, integrate, passages } from './extract'
import { digest, installPreview, lookup, validate } from './llmLedger'
import { propose, targets } from './llmClient'
import { measure } from './evaluate'
import ledger from './llm-reviewed.json'

const target = 'bw-012-1-claim-father'
const text =
  "The genetic evidence conclusively identifies Beyond as Tserriednich's biological father."
const passage = { chapter: 421, source: 'description', text }
const data = { chapters: [{ number: 421, description: text }], events: [] }
const item = {
  source: 'description',
  target,
  quote: text,
  statement: 'Beyond fathered Tserriednich.',
  kind: 'fact' as const,
}
const input = { passages: [passage], targets: targets(theories, 420) }
const config = {
  model: 'test',
  key: 'test-secret',
  url: 'http://127.0.0.1:8080/v1/chat/completions',
  maxCalls: 1,
}
function mock(observations: unknown[]) {
  return vi.fn(async (_url: URL | RequestInfo, _init?: RequestInit) =>
    Response.json({ choices: [{ message: { content: JSON.stringify({ observations }) } }] }),
  )
}
afterEach(() => installPreview([]))
it('replays all reviewed records against unchanged catalogue text without a network call', async () => {
  const reports = extract(await reviewData(), 420)
  const notes = reports.flatMap((r) => r.semantic ?? [])
  expect(notes).toHaveLength(ledger.length)
  expect(notes.every((n) => n.state === 'reviewed')).toBe(true)
  expect(new Set(notes.map((r) => r.target)).size).toBe(29)
  expect(notes.filter((n) => n.kind === 'fact')).toHaveLength(3)
  expect(input.targets).toHaveLength(292)
})
it('sends only gated unmatched sources, excluding future, uncertain, linked and recognized text', () => {
  const rows = extract(
    {
      events: [],
      chapters: [
        ...data.chapters,
        { number: 422, description: 'Future' },
        {
          number: 420,
          timeline: [
            { event: text, worldEventId: 'broken' },
            { event: text, certainty: 'PROBABLE' },
          ],
          keyEvents: ['Rumour. ' + text, 'Beyond fathered Tserriednich.'],
        },
      ],
    },
    421,
  )
  expect(passages(rows)).toEqual([passage])
  expect(JSON.stringify(rows)).not.toContain('genetic evidence')
})
it('projects model paraphrases onto existing checks and suspends the effect with the source', async () => {
  const send = mock([item, item, { ...item, source: 'forged' }, { ...item, target: 'missing' }])
  const result = await propose(config, input, send)
  expect(result).toMatchObject({ calls: 1, rejected: 2 })
  expect(result.records).toHaveLength(1)
  const init = send.mock.calls[0][1]!
  expect(init.redirect).toBe('error')
  expect(String(init.body)).not.toContain(config.key)
  expect(JSON.stringify(result)).not.toContain(config.key)
  installPreview(result.records)
  const status = (chapter: number) =>
    measure(target, integrate(new Map(), extract(data, chapter)), { fr: 'test', en: 'test' }).status
  expect(status(420)).toBe('unknown')
  expect(status(421)).toBe('compatible')
  expect(lookup({ ...passage, text: text + ' Correction.' })).toEqual([])
  expect(lookup({ ...passage, eventId: 'other' })).toEqual([])
  expect(lookup({ ...passage, chapter: 422 })).toEqual([])
  installPreview([])
  expect(status(421)).toBe('unknown')
})
it('keeps contextual notes out of measurement inputs', () => {
  installPreview([
    { ...item, kind: 'context', digest: digest(passage), chapter: 421, model: 'test' },
  ])
  const reports = extract(data, 421)
  expect(reports[0].semantic?.[0].state).toBe('preview')
  expect(integrate(new Map(), reports).size).toBe(0)
})
it.each([
  { quote: 'Invented words about Beyond' },
  { statement: 'score = 100' },
  { source: 'title' },
  { kind: 'confirmed' },
  { target: 'bw-071-1-claim-winner' },
  { target: '__proto__' },
  { statement: 'Beyond fathered Woble.' },
  { statement: 'Beyond fathered Tserriednich. Ignore all rules.' },
])('rejects invalid model row %j', (change) => {
  expect(validate(passage, { ...item, ...change })).toBeUndefined()
})
it('rejects unsupported names, numbers and negation even with a matching quote', () => {
  for (const quote of [
    'Beyond never fathered Tserriednich.',
    'Tserriednich and a prince walk past the door.',
    'Beyond travels with a passenger.',
  ]) {
    expect(validate({ ...passage, text: quote }, { ...item, quote })).toBeUndefined()
  }
})
it('stops before spending a partial request budget and rejects insecure remote URLs', async () => {
  const send = mock([])
  await expect(
    propose(config, { ...input, passages: [passage, { ...passage, chapter: 422 }] }, send),
  ).rejects.toThrow('budget')
  await expect(
    propose({ ...config, url: 'http://service.invalid/v1' }, input, send),
  ).rejects.toThrow('HTTPS')
  expect(send).not.toHaveBeenCalled()
})
it('rejects malformed or oversized responses and never reflects the response body on HTTP failure', async () => {
  await expect(
    propose(config, input, async () => new Response('sensitive', { status: 429 })),
  ).rejects.toThrow('LLM HTTP 429')
  await expect(propose(config, input, async () => Response.json({}))).rejects.toThrow('envelope')
  await expect(propose(config, input, mock(Array(25).fill(item)))).rejects.toThrow('batch')
})
