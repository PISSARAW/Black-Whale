import { page } from '$app/stores'
import { render } from 'svelte/server'
import type { Writable } from 'svelte/store'
import { expect, it, vi } from 'vitest'
import Detail from '../../../routes/theories/[slug]/+page.svelte'
import { load } from '../../../routes/theories/[slug]/+page.server'
import type { PageData } from '../../../routes/theories/[slug]/$types'
import { theories } from './catalog'
import { theoryPath } from './paths'
import { theoryEditions } from '../../i18n/theoryPath'

vi.mock('$app/stores', async () => ({ page: (await import('svelte/store')).writable() }))
const groupBy = vi.hoisted(() => vi.fn().mockResolvedValue([]))
vi.mock('$lib/server/db', () => ({ prisma: { theoryVote: { groupBy } } }))

async function read(id: string, prefix = '', params = '') {
  const path = theoryPath(id)
  const url = new URL(prefix + path + params, 'https://exploreblackwhale.com')
  const data = await load({
    cookies: { get: () => undefined },
    url,
    params: { slug: path.split('/').pop() },
    setHeaders: vi.fn(),
  } as unknown as Parameters<typeof load>[0])
  ;(page as unknown as Writable<unknown>).set({ url, data: { localizedContent: {}, ...data } })
  const { head, body } = render(Detail, { props: { data: data as PageData } })
  return { head, body, data, path }
}

function passageAnchors(row: Awaited<ReturnType<typeof read>>['data']['entry']['current']) {
  const expected: string[] = []
  if (row.redditReview) expected.push('reddit-passages')
  if (row.sourceArguments?.some((point) => point.passage.kind === 'text'))
    expected.push('written-passages')
  if (
    row.redditReview?.supplement?.length ||
    row.sourceArguments?.some((point) => 'startSeconds' in point.passage)
  )
    expected.push('video-passages')
  return expected
}

it('opens every canonical URL on its own theory and retains its incoming fragments', async () => {
  for (const { id } of theories) {
    const { data, body, path } = await read(id)
    const row = data.entry.current
    expect(
      data.notebook.cards.some((c) => c.path === path && c.id === id),
      id,
    ).toBe(true)
    if (!data.mysteries.length) expect(data.notebook.cards.map((c) => c.id)).toEqual([id])
    expect(body.includes('class="bw-reader'), id).toBe(true)
    expect(body.includes('href="' + path + '" aria-current="page"'), id).toBe(true)
    const anchors = [...body.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])
    const expected = [
      'reader-start',
      'assessment',
      'evidence',
      'sources',
      'whatif',
      'investigate',
      'history',
      'questions',
      'qa-theory',
      'qa-source',
      'share',
      ...data.atomicHypotheses.map((claim) => claim.id),
    ]
    if (data.atomicHypotheses.length) expected.push('independent-checks')
    if (data.editorialReview) expected.push('editorial-review')
    if (data.discussion.length) expected.push('discussion-x')
    expected.push(...passageAnchors(row))
    for (const anchor of expected) {
      expect(
        anchors.filter((a) => a === anchor),
        id + '#' + anchor,
      ).toHaveLength(1)
    }
  }
}, 60_000)

it('keeps historical scenario links and credits on the selected French document', async () => {
  const { path, body, head, data } = await read(
    'silent-majority-kurapika',
    '/fr',
    '?chapter=376&whatif=1#whatif',
  )
  expect(data.scenario).not.toBeNull()
  expect(body).toContain('Quitter le scénario')
  expect(body).toContain('/fr' + path + '?chapter=376#whatif')
  expect(body).toContain('/fr' + data.profile + '?chapter=376#' + data.entry.id)
  expect(head).toContain('/fr' + path + '/source.md?chapter=376')
  expect(data.votes).toBeNull()
  expect(body).not.toContain('Avis de la communauté')
})

it('shows votes for the current edition and links to the creator’s voting controls', async () => {
  vi.stubEnv('DATABASE_URL', 'mocked')
  try {
    groupBy.mockResolvedValueOnce([
      { support: true, _count: 8 },
      { support: false, _count: 3 },
    ])
    const { data, body } = await read('silent-majority-kurapika')
    expect(groupBy).toHaveBeenLastCalledWith(
      expect.objectContaining({ where: { edition: 'silent-majority-kurapika/1' } }),
    )
    expect(data.votes).toEqual({ yes: 8, no: 3 })
    expect(body).toContain('Community votes')
    expect(body).toContain(data.profile + '#' + data.entry.id)
  } finally {
    vi.unstubAllEnvs()
  }
})

it.each(theoryEditions)(
  'keeps the canonical reader and alternate links for $code',
  async ({ code }) => {
    const { head, body, data, path } = await read('silent-majority-kurapika', '/' + code)
    expect(head).toContain('https://exploreblackwhale.com/' + code + path)
    expect(body).toContain('id="notebook-paper"')
    expect(body).toContain(data.localizedContent?.Notebook)
    expect(body).toContain('/' + code + data.profile)
  },
)
