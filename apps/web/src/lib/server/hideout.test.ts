import { expect, it } from 'vitest'
import { assessSite } from '$lib/war/hideout'
import { hideoutClues } from './hideout'

it('withholds the investigation and later evidence until their reveal', async () => {
  expect(await hideoutClues(393, 'fr')).toEqual([])
  const early = await hideoutClues(398, 'fr')
  expect(early.map((c) => c.chapter)).toEqual([394, 398])
  expect(assessSite('room', early).status).toBe('excluded')
  const clues = await hideoutClues(408, 'fr')
  expect(JSON.stringify(clues)).not.toMatch(/Borksen|Morena|Voconte/)
  expect(assessSite('station', await hideoutClues(399, 'fr')).status).toBe('possible')
  expect(assessSite('station', clues).status).toBe('excluded')
  expect(assessSite('tier2', clues).status).toBe('possible')
})
it('distinguishes confirmed tier, inferred centre and verified Nen crossings', async () => {
  const clues = await hideoutClues(409, 'fr')
  expect(clues.find((c) => c.title.includes('Voconte'))?.detail).toContain(
    'Tassi, Hinrigh, Nobunaga',
  )
  expect(assessSite('centre', clues).status).toBe('suggested')
  expect(assessSite('outer', clues).status).toBe('possible')
  expect(assessSite('station', clues).status).toBe('excluded')
  expect(
    assessSite(
      'tier2',
      clues.filter((c) => !c.title.includes('Morena')),
    ).status,
  ).toBe('possible')
  expect(
    assessSite(
      'centre',
      clues.filter((c) => !c.suggests),
    ).status,
  ).toBe('possible')
  expect(assessSite('room', []).status).toBe('possible')
  expect((await hideoutClues(409, 'en')).map((c) => c.excludes)).toEqual(
    clues.map((c) => c.excludes),
  )
})
