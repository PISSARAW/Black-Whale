import { beforeEach, describe, expect, it, vi } from 'vitest'
import { askOllama } from '@black-whale/archive/server/ollama'
import { rateLimit } from '$lib/server/rateLimit'
import { load } from './+page.server'

vi.mock('$env/dynamic/private', () => ({ env: {} }))
vi.mock('$lib/server/answers', () => ({ answer: vi.fn(async () => null) }))
vi.mock('@black-whale/archive/server/ollama', () => ({
  ollamaConfig: () => ({ url: 'https://ollama.test', model: 'qwen2.5:1.5b' }),
  askOllama: vi.fn(),
}))
vi.mock('$lib/server/rateLimit', () => ({ rateLimit: vi.fn() }))

function event(query: string) {
  const url = new URL('https://black-whale.test/fr/results')
  url.searchParams.set('q', query)
  return {
    url,
    cookies: { get: () => undefined },
    getClientAddress: () => 'test-results',
    setHeaders: vi.fn(),
  } as unknown as Parameters<typeof load>[0]
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(rateLimit).mockReturnValue({ allowed: true, retryAfterSeconds: 0 })
  vi.mocked(askOllama).mockResolvedValue(
    '{"search":{"kind":"ability","category":"manipulator","terms":[]}}',
  )
})

describe('submitted home search', () => {
  it('interprets a natural-language request without a question mark', async () => {
    const query = 'Quels pouvoirs reposent sur la manipulation'
    const { response } = await load(event(query))

    expect(askOllama).toHaveBeenCalledWith(
      expect.objectContaining({ model: 'qwen2.5:1.5b' }),
      expect.objectContaining({ user: query }),
    )
    expect(response?.mode).toBe('ai')
    expect(response?.results.some(({ id }) => id === 'ability:black-voice')).toBe(true)
  })

  it('returns an exact match without spending the inference quota', async () => {
    const { response } = await load(event('Black Voice'))

    expect(response?.results[0]?.id).toBe('ability:black-voice')
    expect(response?.mode).toBe('literal')
    expect(askOllama).not.toHaveBeenCalled()
    expect(rateLimit).toHaveBeenCalledTimes(1)
  })

  it('falls back to the catalogue when the inference quota is reached', async () => {
    vi.mocked(rateLimit).mockImplementation((key) => ({
      allowed: !key.startsWith('site:search:'),
      retryAfterSeconds: 30,
    }))
    const { response } = await load(event('Retrouver Kurapika'))

    expect(rateLimit).toHaveBeenCalledWith('site:search:test-results', 20, 60_000)
    expect(askOllama).not.toHaveBeenCalled()
    expect(response?.mode).toBe('literal')
    expect(response?.results.some(({ id }) => id === 'character:kurapika')).toBe(true)
  })
})
