import { expect, it } from 'vitest'
import { council } from '$lib/server/warPeople'
import { readDataFile } from '$lib/server/data-files'
import { readableEvent } from '@black-whale/archive/server/eventReveals'
import { readShipUrlState } from '../../../routes/ship/shipUrlState'
import {
  byQueen,
  connections,
  councilView,
  matches,
  politicalLinks,
  rankTitle,
  shortName,
} from './model'

it('partitions the 14 princes by their official household, preserving the order of succession', async () => {
  const princes = await council(420, 'fr')
  const families = byQueen(princes)
  expect(
    families.map(({ queen, children }) => [shortName(queen), children.map((child) => child.rank)]),
  ).toEqual([
    ['Unma', [1, 4]],
    ['Duazul', [2, 5, 7, 9]],
    ['Tang Zhao Li', [3]],
    ['Katrono', [6]],
    ['Swinko-swinko', [8]],
    ['Seiko', [10, 11]],
    ['Sevanti', [12, 13]],
    ['Oito', [14]],
  ])
  expect(princes.every((p) => p.note)).toBe(true)
  expect(rankTitle(families[0].queen, true)).toBe('1ʳᵉ reine')
  expect(rankTitle(princes[10], false)).toBe('11th prince')
})

it('only sends visible households, chapter notes and ties to the browser', async () => {
  expect(await council(340)).toEqual([])
  const early = await council(348, 'fr')
  expect(byQueen(early)).toEqual([])
  expect(early.map((p) => p.rank)).toEqual([1, 4])
  expect(early.every((p) => !p.note)).toBe(true)
  expect(JSON.stringify(early)).not.toMatch(/unma|duazul|woble|theta|luzurus/i)
  expect(politicalLinks(early, '')).toHaveLength(1)
  expect((await council(357)).some((p) => p.rank === 14)).toBe(false)
  const sailing = await council(358)
  expect(sailing[13].note?.chapter).toBe(358)
  expect(sailing[4].note).toBeNull()
  expect((await council(365, 'fr'))[4].note?.text).toContain('trêve')
})

it('matches a name without accents and a complete rank without matching higher ranks', async () => {
  const princes = await council(420)
  const search = (q: string) => princes.filter((p) => matches(p, q)).map((p) => p.rank)
  expect(search('sale sale')).toEqual([8])
  expect(search('01')).toEqual([1])
  expect(search('11')).toEqual([11])
  expect(search('no match')).toEqual([])
})
it('keeps a single copy of each political tie and supports institutions outside the family', async () => {
  const roster = await council(420, 'fr')
  const all = politicalLinks(roster, '')
  expect(all.map((x) => x.tie.chapter)).toEqual([348, 380, 383, 401, 411])
  expect(politicalLinks(roster, 'Benjamin').map((x) => x.tie.chapter)).toEqual([348, 411])
  expect(politicalLinks(roster, '4')[0].from?.rank).toBe(1)
  expect(politicalLinks(roster, 'justice')[0]).toMatchObject({ from: undefined, to: { rank: 11 } })
  expect(politicalLinks(await council(379), 'justice')).toEqual([])
})

it('opens the plan only when the apartments can be shown and keeps explicit register views', async () => {
  const early = await council(362)
  expect(early.every((p) => !p.room)).toBe(true)
  expect(councilView('plan', false)).toBe('succession')
  expect(councilView(null, true)).toBe('plan')
  expect(councilView('succession', true)).toBe('succession')
  expect(councilView('queens', true)).toBe('queens')
  expect(councilView('ties', false)).toBe('ties')
  const princes = await council(363)
  expect(princes.filter((p) => matches(p, '1004')).map((p) => p.rank)).toEqual([4])
  expect(princes.filter((p) => matches(p, 'Duazul')).map((p) => p.rank)).toEqual([2, 5, 7, 9])
  expect(connections(princes[1], princes, false).map((p) => p.rank)).toEqual([5, 7, 9])
  expect(connections(princes[0], princes, true).map((p) => p.rank)).toEqual([4])
  expect(connections(princes[9], princes, true)).toEqual([])
})

it('links the assigned apartments to real Ship locations at an accessible point in the voyage', async () => {
  const locations = (
    await readDataFile<{ id: string; parentLocationId: string | null }[]>(
      'locations/locations.json',
    )
  ).map((l) => ({ ...l, slug: l.id }))
  for (const chapter of [363, 368, 383, 392, 393, 420]) {
    const princes = await council(chapter)
    for (const prince of princes) {
      const room = prince.room!
      const url = new URL(room.href, 'https://example.test')
      expect(room.number).toBe(1000 + prince.rank)
      expect(readShipUrlState(url, locations)).toMatchObject({
        tier: 'tier-1',
        location: 'tier-1-royal-residential-sector-room-' + room.number,
      })
      const event = url.searchParams.get('eventId')!
      expect(readableEvent(event, chapter)).toBe(true)
      expect(Number(event.split('-')[1])).toBeLessThanOrEqual(chapter)
    }
  }
})
