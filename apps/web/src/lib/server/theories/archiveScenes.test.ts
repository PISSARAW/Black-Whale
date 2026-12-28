import { expect, it } from 'vitest'
import { theories } from './catalog'
import { registryAt } from './registry'
import { evaluateEntries } from './evidence'
import { archiveScenes } from './fans/archiveScenes'
import { eventSource } from '../eventSources'
import { commentLink } from '../../redditComment'

it('resolves every added scene to a sourced, readable event without scoring context', async () => {
  const entries = registryAt(theories, 420)
  const rows = await evaluateEntries(entries, 420)
  expect(new Set(archiveScenes.map((s) => s.id)).size).toBe(19)
  for (const { id, eventId, reason } of archiveScenes) {
    const row = rows.find((r) => r.id === id)!
    const event = await eventSource(eventId, 420)
    expect(event.sources.some((s) => s.chapterId === 'ch-' + event.chapter)).toBe(true)
    expect(
      row.assessment.claims[0].evidence.filter((e) => e.eventId === eventId),
      id,
    ).toEqual([
      { eventId, reason, chapter: event.chapter, href: '/events/' + eventId, effect: 'context' },
    ])
    expect(row.assessment.score, id).toBeNull()
  }
  expect(
    rows.filter((r) => !r.assessment.claims.some((c) => c.evidence.length)).map((r) => r.id),
  ).toEqual([])
})
it('distinguishes the reader’s objections from the predictions', () => {
  for (const id of ['bw-080', 'bw-081', 'bw-084']) {
    const row = registryAt(theories, 420).find((x) => x.id === id)!.current
    const [point] = row.sourceArguments!
    expect(point.stance).toBe('objection')
    if (point.passage.kind !== 'text') throw Error(id)
    expect(point.passage.section).toBe('u/BigSilverr')
    expect(commentLink(point.sourceUrl, point.passage.comment)).toBe(
      'https://www.reddit.com/r/HunterXHunter/comments/1yfde2f/comment/19tssmfspo2kh/',
    )
  }
})
