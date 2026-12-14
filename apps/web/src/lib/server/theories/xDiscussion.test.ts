import { page } from '$app/stores'
import { render } from 'svelte/server'
import type { Writable } from 'svelte/store'
import { describe, expect, it, vi } from 'vitest'
import { load } from '../../../routes/theories/[slug]/+page.server'
import { load as browse } from '../../../routes/theories/+page.server'
import Detail from '../../../routes/theories/[slug]/+page.svelte'
import type { PageData } from '../../../routes/theories/[slug]/$types'
import { theoryPath } from './paths'
import { discussionFor } from './xDiscussion'

vi.mock('$app/stores', async () => ({ page: (await import('svelte/store')).writable() }))

function request(prefix: string, limit = 420) {
  const path = theoryPath('bw-128')
  const url = new URL(prefix + path + '?chapter=420', 'https://exploreblackwhale.com')
  return {
    cookies: { get: () => String(limit) },
    url,
    params: { slug: path.split('/').pop() },
    setHeaders: vi.fn(),
  } as unknown as Parameters<typeof load>[0]
}

describe('X discussions', () => {
  it.each(['', '/fr'])('renders attributed summaries and original links in %s', async (prefix) => {
    const event = request(prefix)
    const data = await load(event)
    ;(page as unknown as Writable<unknown>).set({ url: event.url, data: { localizedContent: {} } })
    const html = render(Detail, { props: { data: data as PageData } })
    expect(html.body).toContain(prefix ? 'Discussion sur X' : 'Discussion on X')
    expect(html.body).toContain('https://x.com/nrick21/status/2096980583201051064')
    expect(html.body).toContain('https://x.com/narrationetcafe/status/2096986610445267440')
    expect(html.body).toContain('https://x.com/toucktor/status/2097001727803203793')
    expect(html.body).toContain(prefix ? 'Toucktor aimerait' : 'Toucktor would like')
    expect(data.entry.current.sources.map((s) => s.platform)).toEqual(['YouTube'])
    expect(html.head).not.toContain('2097001727803203793')
  })
  it('respects chapter limits in both detail and handle search', async () => {
    await expect(load(request('', 419))).rejects.toMatchObject({ status: 404 })
    for (const limit of [419, 420]) {
      const event = request('', limit)
      event.url.searchParams.set('q', '@toucktor')
      const result = await browse(event as unknown as Parameters<typeof browse>[0])
      expect(result.entries.map((e) => [e.id, e.discussionCount])).toEqual(
        limit === 420 ? [['bw-128', 3]] : [],
      )
    }
  })
  it('does not attach posts to unrelated theories or a replaced source', () => {
    const source = 'https://www.youtube.com/watch?v=dlkH01kB15Y'
    expect(discussionFor('bw-128', 419, source)).toEqual([])
    expect(discussionFor('bw-128', 420, 'different')).toEqual([])
    expect(discussionFor('bw-122', 420, source)).toEqual([])
  })
})
