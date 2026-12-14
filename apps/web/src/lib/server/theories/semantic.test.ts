import { afterEach, expect, it, vi } from 'vitest'
import { analyzeTheory } from './lab'
import { actions, load } from '../../../routes/theories/lab/+page.server'

const config = { url: 'http://model.test', model: 'test' }
const text = 'Au chapitre 370, Belerainte aurait croisé Loberry à l’intérieur de la chambre 1014'
type Item = { part: number; text: string; choices: { id: number; statement: string }[] }

function mockModel(reply: (items: Item[]) => unknown) {
  const mock = vi.fn(async (_url: string, init: RequestInit) => {
    const request = JSON.parse(String(init.body))
    const items = JSON.parse(request.messages[1].content)
    const result = reply(items)
    return Response.json({
      message: { content: typeof result === 'string' ? result : JSON.stringify(result) },
    })
  })
  vi.stubGlobal('fetch', mock)
  return mock
}
afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

it('only sends eligible fragments, verifies each suggestion and preserves the original score', async () => {
  const mock = mockModel((items) => {
    expect(items).toHaveLength(1)
    const ids = items[0].choices
      .filter(
        (c) =>
          c.statement.includes('same room') || c.statement.startsWith('Belerainte was in room'),
      )
      .map((c) => c.id)
    return { ids }
  })
  const input = 'Benjamin declared martial law. ' + text
  const result = await analyzeTheory(input, 420, config)
  expect(mock).toHaveBeenCalledOnce()
  expect(JSON.stringify(mock.mock.calls)).not.toContain('Benjamin')
  expect(result).toMatchObject({ score: null, covered: 1, review: { status: 'ready' } })
  const proposals = result!.review!.proposals
  expect(proposals).toHaveLength(2)
  for (const row of proposals) {
    expect(row.part).toBe(1)
    expect(row.examples[0]).toMatchObject({ effect: 'support', chapter: 370 })
    expect(row.examples[0].href).toContain('/events/ch-370-')
  }
  const accepted = await analyzeTheory(proposals.map((p) => p.fr).join('. '), 420)
  expect(accepted!.score).toBe(60)
  expect(mock).toHaveBeenCalledOnce()
})

it('finds objections using the canonical observations rather than the model', async () => {
  mockModel((items) => ({
    ids: [items[0].choices.find((c) => c.statement.includes('activated'))!.id],
  }))
  const result = await analyzeTheory("Chapter 416 saw Camilla unleash Cat's Name", 416, config)
  expect(result!.review!.proposals[0].examples[0]).toMatchObject({
    effect: 'objection',
    chapter: 416,
    links: [{ href: '/abilities/cats-name' }],
  })
  expect(result!.score).toBeNull()
})

it.each([
  'not JSON',
  '{"ids":[0],"score":100,"href":"fake"}',
  '{"ids":[99]}',
  '{"ids":[-1]}',
  '{"ids":[0,0]}',
  '{"ids":["0"]}',
  '{"ids":[0.5]}',
  '{"ids":[0,1,2,3,4,5,6,7,8]}',
])('fails closed on %s', async (raw) => {
  mockModel(() => raw)
  const result = await analyzeTheory(text, 420, config)
  expect(result).toMatchObject({ review: { status: 'unavailable', proposals: [] }, score: null })
  expect(JSON.stringify(result)).not.toContain('fake')
})

it('withholds future premises, uncertain identities and denials', async () => {
  const mock = mockModel(() => ({ ids: [0] }))
  for (const input of [
    text,
    'PersonneInconnue se cache en 1014',
    'Si Kurapika disparaît en 1014, alors il est en danger',
    'Kurapika ne se cache pas en 1014',
    'Kurapika was in room 1014',
  ]) {
    expect((await analyzeTheory(input, 369, config))!.review!.proposals).toEqual([])
  }
  expect(mock).not.toHaveBeenCalled()
})

it('keeps standard analysis on a failed model call', async () => {
  const mock = mockModel(() => {
    throw new Error('timeout')
  })
  const plain = await analyzeTheory(text, 420)
  expect(mock).not.toHaveBeenCalled()
  const result = await analyzeTheory(text, 420, config)
  expect(result!.points).toEqual(plain!.points)
  expect(result!.review?.status).toBe('unavailable')
})

function event(semantic: string) {
  const url = new URL('https://example.org/theories/lab')
  const request = new Request(url, {
    method: 'POST',
    body: new URLSearchParams({ chapter: '420', theory: text, semantic }),
  })
  return {
    request,
    url,
    cookies: { get: () => '370' },
    setHeaders: vi.fn(),
    getClientAddress: () => 'semantic-test',
  }
}

it('uses server configuration only after opt-in and never exposes credentials', async () => {
  vi.stubEnv('OLLAMA_URL', config.url)
  vi.stubEnv('OLLAMA_MODEL', config.model)
  vi.stubEnv('OLLAMA_TOKEN', 'secret-token')
  const mock = mockModel(() => ({ ids: [0] }))
  const data = await load(event('') as unknown as Parameters<typeof load>[0])
  expect(data).toEqual({ max: 370, chapter: 370, aiAvailable: true })
  const post = actions.default
  await post(event('no') as unknown as Parameters<typeof post>[0])
  expect(mock).not.toHaveBeenCalled()
  const result = await post(event('yes') as unknown as Parameters<typeof post>[0])
  expect(mock).toHaveBeenCalledOnce()
  expect(result).toMatchObject({ result: { chapter: 370, review: { status: 'ready' } } })
  expect(JSON.stringify(result)).not.toContain('secret-token')
})

it('preserves the original if the expanded draft would exceed eight statements', async () => {
  mockModel(() => ({ ids: [0, 1] }))
  const result = await analyzeTheory('Benjamin is infected. '.repeat(7) + text, 420, config)
  expect(result?.review).toEqual({ status: 'empty', proposals: [] })
})
it('continues normal verification when assistance is unavailable', async () => {
  const result = await analyzeTheory('Benjamin is infected', 420, null)
  expect(result).toMatchObject({ score: 60, review: { status: 'unavailable', proposals: [] } })
})
