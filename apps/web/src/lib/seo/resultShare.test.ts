import { page } from '$app/stores'
import { render } from 'svelte/server'
import type { Writable } from 'svelte/store'
import { expect, it, vi } from 'vitest'
import SimulationShare from '../components/simulations/SimulationShare.svelte'
import ShareKit from '../components/ShareKit.svelte'
import { scenarios } from '../server/scenarios'
import { shareKit } from './share'
import { resultShare, sendResult, scenarioQuery } from './resultShare'

vi.mock('$app/stores', async () => ({ page: (await import('svelte/store')).writable() }))

function visit(path: string) {
  const url = new URL(path, 'https://exploreblackwhale.com')
  ;(page as unknown as Writable<unknown>).set({ url, data: { localizedContent: {} } })
}

const payload = resultShare('Défi · 2–1', '/fr/tour/morena?challenge=a%2Bb', '  A & B #1 ?  ')

it('encodes the same personal message and challenge across networks', () => {
  const x = new URL(payload.x).searchParams
  expect(x.get('text')).toBe('A & B #1 ?\nDéfi · 2–1')
  expect(x.get('url')).toBe('https://exploreblackwhale.com/fr/tour/morena?challenge=a%2Bb')
  expect(new URL(payload.whatsapp).searchParams.get('text')).toBe(payload.message)
  expect(payload.message).toBe(payload.native.text + '\n' + payload.native.url)
})

it('shares natively and respects cancellation', async () => {
  const share = vi
    .fn()
    .mockResolvedValueOnce(undefined)
    .mockRejectedValueOnce(new DOMException('cancel', 'AbortError'))
  const writeText = vi.fn()
  const device = { share, clipboard: { writeText } } as unknown as Navigator
  expect(await sendResult(payload, device, true)).toBe('shared')
  expect(share).toHaveBeenCalledWith(payload.native)
  expect(await sendResult(payload, device, true)).toBe('cancelled')
  expect(writeText).not.toHaveBeenCalled()
})

it('falls back to copying, then manual selection when permissions are missing', async () => {
  const writeText = vi.fn()
  const share = vi.fn().mockRejectedValue(new Error('blocked'))
  const device = { share, clipboard: { writeText } } as unknown as Navigator
  expect(await sendResult(payload, device, false)).toBe('copied')
  expect(share).not.toHaveBeenCalled()
  expect(await sendResult(payload, device, true)).toBe('copied')
  expect(writeText).toHaveBeenCalledWith(payload.message)
  expect(await sendResult(payload, {} as Navigator, true)).toBe('manual')
})

it('replays only validated scenario settings', async () => {
  const input = new URLSearchParams(
    'source=prince-benjamin&steps=99&response=0.25&stance=against&omit=benjamin-tserriednich-rivalry&branch=secret',
  )
  const panel = await scenarios(370, 'fr', input)
  const query = scenarioQuery(370, panel.model)
  expect(query).not.toContain('secret')
  expect(query).toContain('chapter=370')
  expect(query).toContain('steps=6')
  expect(await scenarios(370, 'fr', new URLSearchParams(query))).toEqual(panel)
})

it('keeps the active branch and unrelated query parameters out of the lab share', () => {
  visit('/fr/simulations?branch=secret&actor=private')
  const branch = {
    branch: { id: 'secret', forkCursor: { chapterNumber: 370 } },
    snapshot: {
      entities: [{ id: 'private' }],
      effects: [{ state: 'ACTIVE' }, { state: 'ENDED' }],
    },
  }
  const html = render(SimulationShare, { props: { branch } }).body
  expect(html).toContain('Simulation · Ch. 370 · Entités 1 · Effets actifs 1')
  expect(html).toContain('Partager le résultat')
  expect(html).toContain('https://exploreblackwhale.com/fr/simulations')
  expect(html).not.toMatch(/secret|private/)
})

it('pins the editorial verdict to the chapter, retaining credits and badge formats', () => {
  visit('/theories/test')
  const kit = shareKit(
    {
      kind: 'theory',
      path: '/theories/test',
      chapter: 410,
      historical: false,
      author: 'Author',
      platform: 'YouTube',
      title: 'Prediction',
    },
    'en',
  )
  const html = render(ShareKit, { props: { kit, result: 'Editorial assessment · Open' } }).body
  expect(html).toContain('https://exploreblackwhale.com/theories/test?chapter=410')
  expect(html).toContain('Author · YouTube')
  expect(html).toContain('Editorial assessment · Open')
  expect(html).toContain('Markdown')
})
