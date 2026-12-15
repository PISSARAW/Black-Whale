import { describe, it, expect } from 'vitest'
import { catalogueVoyage, voyageLog } from './tourVoyage'
import { NO_CAST } from '$lib/tour/cast/types'
import { voyageHref, canBrowseVoyage } from '$lib/tour/voyageLog'

const url = new URL(
  'https://example.test/fr/tour?world=free&space=room&positions=model&sequence=3#visit',
)
const changed = 'ch-398-the-heil-ly-hideout-is-traced-to-tier-2'
const delayed = 'ch-392-lynch-exposes-the-false-hisoka'
function jump(id: string, cap: number | null = null) {
  return catalogueVoyage(new URL(voyageHref(url, id), url), { ...NO_CAST, spoilerLimit: cap })
}
describe('tour voyage log', () => {
  it('uses the ship clock order instead of chapter order and accepts database ids', () => {
    const first = {
      id: 'a',
      sourceId: 'scene-a',
      ordinal: 1,
      title: 'First',
      chapter: { number: 373 },
      sequence: 1,
    }
    const second = {
      ...first,
      id: 'b',
      sourceId: null,
      ordinal: 2,
      title: 'Second',
      chapter: { number: 370 },
    }
    const log = voyageLog([second, first], second, 373)
    expect(log?.stops.map((s) => s.id)).toEqual(['scene-a', 'b'])
    expect(log?.index).toBe(1)
    expect(voyageLog([second, first], first, 370)).toBeUndefined()
  })
  it('filters delayed disclosures, flashbacks and later chapters before building navigation', () => {
    const event = {
      id: 'a',
      sourceId: 'visible',
      title: 'now',
      chapter: { number: 392 },
      sequence: 1,
    }
    const log = voyageLog(
      [
        event,
        { ...event, id: 'hidden', sourceId: delayed },
        { ...event, id: 'old', isFlashback: true },
        { ...event, id: 'later', chapter: { number: 393 } },
      ],
      event,
      392,
    )
    expect(log?.stops).toHaveLength(1)
    expect(JSON.stringify(log)).not.toContain(delayed)
    expect(JSON.stringify(jump(delayed, 404))).not.toContain(delayed)
    expect(jump(delayed, 405)?.cast.eventId).toBe(delayed)
  })
  it('restores the intact wall when rewinding and retains it after the change', () => {
    const state = jump(changed)!
    const log = state.cast.voyage!
    expect(state.cast.vestiges['tier-2-heil-ly-hideout']?.[0]?.type).toBe('wall_cut')
    expect(jump(log.stops[log.index - 1].id)?.cast.vestiges).toEqual({})
    expect(jump(log.stops[log.index + 1].id)?.cast.vestiges).toEqual(state.cast.vestiges)
    expect(JSON.stringify(jump(changed, 395))).not.toContain(changed)
  })
  it('falls back to the catalogue clock without creating a cast', () => {
    const state = jump('ch-369-silent-majority-possesses-loberry', 369)!
    expect(state.cast.voyage?.catalogueOnly).toBe(true)
    expect(state.cast.members).toEqual([])
    expect(state.cast.voyage?.stops.every((s) => s.chapter <= 369)).toBe(true)
    expect(jump(changed, 358)).toBeUndefined()
    const timed = state.cast.voyage!.stops.find((s) => s.chapter === 369)!
    expect(jump(timed.id)?.hour.hours).toBe(18)
  })
  it('keeps location and reconstruction, leaves alternative and staged visits alone', () => {
    const next = new URL(voyageHref(url, 'a'), url)
    expect(next.searchParams.get('positions')).toBe('model')
    expect(next.searchParams.get('space')).toBe('room')
    expect(next.searchParams.has('sequence')).toBe(false)
    expect(next.hash).toBe('#visit')
    expect(canBrowseVoyage(next)).toBe(true)
    for (const q of ['mangaView=a', 'world=alternative', 'route=dining'])
      expect(canBrowseVoyage(new URL('?' + q, url))).toBe(false)
  })
})
