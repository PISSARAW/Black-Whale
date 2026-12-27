import { expect, it, vi } from 'vitest'
import type { PrismaClient } from '@prisma/client'
import { grimmelSwap, halkenburgTransfer } from '../src/identity/run'
import { CHAPTER_417 } from '../src/scenes/chapter-417'

const person = (id: string) => ({
  id,
  slug: id,
  originalBody: { id: 'body-' + id },
  originalConsciousness: { id: 'mind-' + id },
})
const event = (id: string) => ({ id, title: id })
function database() {
  const occupancy = vi.fn(),
    mind = vi.fn(),
    body = vi.fn()
  const prisma = {
    bodyOccupancy: {
      findFirst: async () => ({ id: 'original' }),
      update: vi.fn(),
      upsert: occupancy,
    },
    consciousnessState: { upsert: mind },
    bodyState: { updateMany: vi.fn(), upsert: body },
    presence: { findMany: async () => [], upsert: vi.fn() },
  } as unknown as PrismaClient
  return { prisma, occupancy, mind, body }
}
it('ends both sides of the first swap without inventing the identity of the waking mind', async () => {
  const { prisma, occupancy, mind, body } = database()
  await grimmelSwap({
    prisma,
    pair: { sumidori: person('sumidori'), shikaku: person('shikaku') },
    strike: event('strike'),
    bodyDeath: event('death'),
  })
  for (const [args] of [...occupancy.mock.calls.slice(0, 2), ...mind.mock.calls]) {
    expect(args.create.untilEventId).toBe('death')
    expect(args.update.untilEventId).toBe('death')
  }
  expect(occupancy.mock.calls[2]![0].create).toMatchObject({
    bodyId: 'body-sumidori',
    occupancyType: 'UNKNOWN',
    consciousnessId: null,
  })
  expect(body.mock.calls[0]![0].create).toMatchObject({ bodyId: 'body-shikaku', state: 'DEAD' })
})
it('stops confirmed possession at the check and keeps the new host unknown', async () => {
  const { prisma, occupancy, mind } = database()
  await halkenburgTransfer({
    prisma,
    pair: { halkenburg: person('halkenburg'), balsamilco: person('balsamilco') },
    scene: {
      strike: event('strike'),
      death: event('death'),
      check: event('check'),
      hospitalId: 'hospital',
      unknownId: 'unknown',
      ordinals: new Map(),
    },
  })
  expect(occupancy.mock.calls[0]![0].update.untilEventId).toBe('check')
  expect(occupancy.mock.calls[1]![0].create).toMatchObject({
    certainty: 'PROBABLE',
    fromEventId: 'check',
    consciousnessId: 'mind-balsamilco',
  })
  expect(mind.mock.calls.map(([args]) => args.update.untilEventId)).toEqual([
    'check',
    'check',
    null,
  ])
  expect(mind.mock.calls[2]![0].create.state).toBe('UNKNOWN')
  const held = CHAPTER_417.scenes.find((s) => s.event.startsWith('Balsamilco and Coventoba'))
  expect(held?.participants?.map(([id]) => id)).toEqual(['balsamilco-might', 'coventoba'])
})
