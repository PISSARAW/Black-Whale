import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { citation } from './citation'
import { connectAnalytics, enableAnalytics } from '../analytics/client'
import { copyCitation, formats, recordCitationVisit, recordOpening } from '../analytics/citations'

const writeText = vi.fn()
const events: Record<string, unknown>[] = []
beforeEach(() => {
  events.length = 0
  vi.stubGlobal('window', { location: { pathname: '/fr/cite' } })
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  vi.stubGlobal('localStorage', { getItem: () => null })
  enableAnalytics(true)
  connectAnalytics({ track: (build) => events.push(build({})) })
})
afterEach(() => {
  enableAnalytics(false)
  vi.unstubAllGlobals()
})

it('counts opening, selection, confirmed copy and tagged arrival separately', async () => {
  recordOpening('/fr/cite#example', true)
  recordOpening('/fr/cite#example', false)
  await copyCitation('/fr/cite#example', 'text', 'private text')
  recordCitationVisit('?utm_source=citation&utm_medium=text&q=private')
  expect(events.map((e) => e.name)).toEqual([
    'citation_open',
    'citation_format',
    'citation_copy',
    'citation_visit',
  ])
  expect(events[2].data).toMatchObject({ reference: '/fr/cite#example', format: 'text' })
  expect(JSON.stringify(events)).not.toContain('private')
})
it('never reports a refused copy or an invalid marker as successful', async () => {
  writeText.mockRejectedValueOnce(new Error('blocked'))
  await expect(copyCitation('/ship', 'wiki', 'private')).rejects.toThrow()
  recordCitationVisit('?utm_source=citation&utm_medium=private')
  recordCitationVisit('?utm_source=other&utm_medium=wiki')
  expect(events.map((e) => e.name)).toEqual(['citation_format'])
})
it('keeps canonical exports clean and tags all four interactive formats before anchors', () => {
  const ref = { title: 'Example', path: '/fr/questions/test#item', chapters: [359] }
  const links = citation(ref, 'fr', true)
  for (const key of formats) {
    expect(links[key].replaceAll('&amp;', '&')).toContain(
      '/fr/questions/test?utm_source=citation&utm_medium=' + key + '#item',
    )
    expect(citation(ref, 'fr')[key]).not.toContain('utm_')
  }
})
