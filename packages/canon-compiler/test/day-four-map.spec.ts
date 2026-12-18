import type { PrismaClient } from '@prisma/client'
import { expect, it, vi } from 'vitest'
import { loadCatalogue } from '../src/catalogue'
import { rebaseIdentityHistory } from '../src/map/identity'

const catalogue = loadCatalogue()
const character = (id: string) => catalogue.characters.find((c) => c.id === id)!
const route = (id: string) => character(id).mapTrajectory!
const leg = (id: string, start: string) => route(id).find((l) => l.fromChapterId === start)

it('keeps the conference, footage, panorama and Zoldyck check in order', () => {
  expect(leg('mizaistom-nana', 'ch-380.1')?.location).toBe('tier-3-central-police-station')
  expect(route('mizuri')[0]?.fromChapterId).toBe('ch-380.4')
  expect(route('tsudonke')[0]).toMatchObject({
    fromChapterId: 'ch-380.2',
    location: 'tier-5-cha-r-family-office',
    untilChapterId: 'ch-380.2',
  })
  expect(leg('mizaistom-nana', 'ch-380.3')?.location).toBe('tier-3-political-ward')
  expect(leg('feitan-portor', 'ch-380.3')?.location).toBe('tier-5-hangar-entrance')
  for (const id of ['mizuri', 'mizaistom-nana'])
    expect(leg(id, 'ch-380.4')?.location).toBe('tier-3-observation-deck')
  expect(leg('prince-fugetsu', 'ch-380.4')?.certainty).toBe('PROBABLE')
  expect(leg('prince-fugetsu', 'ch-374.4')?.untilChapterId).toBe('ch-377')
})

it('records the chapter 380 portraits separately from a speaking debut', () => {
  for (const id of ['cashew', 'feitan-portor', 'tsudonke']) {
    const rows = character(id).mangaAppearances?.filter((row) => row.chapter === 380)
    expect(rows?.map((row) => row.status)).toEqual([id === 'tsudonke' ? 'debut' : 'pictured'])
  }
})

it('does not backdate the transferred mind or the probable return when rebasing Balsamilco', async () => {
  const occupancy = vi.fn()
  const state = vi.fn()
  const prisma = {
    body: { update: vi.fn() },
    consciousness: { update: vi.fn() },
    bodyOccupancy: { updateMany: occupancy },
    bodyState: { updateMany: state },
    $transaction: vi.fn(),
  } as unknown as PrismaClient
  const event = { id: 'boarding', chapter: { number: 358 }, sequence: 1 }
  await rebaseIdentityHistory({
    prisma,
    identity: { bodyId: 'body', consciousnessId: 'balsamilco', firstEvent: event },
    event,
  })
  expect(occupancy).toHaveBeenCalledWith({
    where: {
      bodyId: 'body',
      consciousnessId: 'balsamilco',
      occupancyType: 'ORIGINAL',
      certainty: 'CONFIRMED',
    },
    data: { fromEventId: 'boarding' },
  })
  expect(state).toHaveBeenCalledWith({
    where: { bodyId: 'body', state: 'ALIVE' },
    data: { fromEventId: 'boarding' },
  })
})
