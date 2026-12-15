import { afterEach, it, expect, vi } from 'vitest'
import { recommend } from './guide.server'
afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})
it('uses the GenOS playground and reads the completed job on the server', async () => {
  vi.stubEnv('GENOS_URL', 'https://genos.example')
  vi.stubEnv('GENOS_TOKEN', 'test')
  vi.stubEnv('GENOS_MODEL', 'ollama://local')
  const status = {
    status: 'completed',
    result_json: JSON.stringify({ outputs: [{ text: '{"lesson":2}' }] }),
  }
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ id: 'model-test' }))
    .mockResolvedValueOnce(new Response('event: status\ndata: ' + JSON.stringify(status) + '\n\n'))
  vi.stubGlobal('fetch', fetcher)
  expect(await recommend('Gyo')).toEqual({ index: 2, source: 'GenOS' })
  expect(fetcher.mock.calls.map((c) => c[0])).toEqual([
    'https://genos.example/api/prompts/playground',
    'https://genos.example/api/prompts/jobs/model-test/stream',
  ])
})
