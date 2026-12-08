import type { PrismaClient } from '@prisma/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { publishCanon } from '../src/publication.js'

const locker = vi.hoisted(() => ({
  $transaction: vi.fn(),
  $disconnect: vi.fn(),
}))
vi.mock('@prisma/client', () => ({
  PrismaClient: class {
    constructor() {
      return locker
    }
  },
}))

const transaction = {
  $queryRaw: vi.fn(),
  canonPublication: { update: vi.fn() },
}
const marker = { findUnique: vi.fn(), upsert: vi.fn() }
const prisma = { canonPublication: marker } as unknown as PrismaClient

beforeEach(() => {
  vi.resetAllMocks()
  locker.$transaction.mockImplementation((work) => work(transaction))
  transaction.$queryRaw.mockResolvedValue([{ acquired: true }])
})

describe('canon publication', () => {
  it('marks SQL unavailable while the compiler runs and commits readiness under the lock', async () => {
    const compile = vi.fn(async () => {
      expect(marker.upsert).toHaveBeenCalledWith({
        where: { id: 'canon' },
        update: { revision: 'new', publishedAt: null },
        create: { id: 'canon', revision: 'new' },
      })
      expect(transaction.canonPublication.update).not.toHaveBeenCalled()
      return { updated: 1 }
    })
    await expect(publishCanon({ prisma, revision: 'new', compile })).resolves.toEqual({
      revision: 'new',
      report: { updated: 1 },
    })
    expect(transaction.canonPublication.update).toHaveBeenCalledWith({
      where: { id: 'canon', revision: 'new', publishedAt: null },
      data: { publishedAt: expect.any(Date) },
    })
    expect(locker.$disconnect).toHaveBeenCalledOnce()
  })

  it('keeps the marker unavailable after a partial compilation and permits retry', async () => {
    const compile = vi
      .fn()
      .mockRejectedValueOnce(new Error('map failed'))
      .mockResolvedValueOnce('ok')
    await expect(publishCanon({ prisma, revision: 'new', compile })).rejects.toThrow('map failed')
    expect(transaction.canonPublication.update).not.toHaveBeenCalled()
    marker.findUnique.mockResolvedValue({ revision: 'new', publishedAt: null })
    await expect(publishCanon({ prisma, revision: 'new', compile })).resolves.toMatchObject({
      report: 'ok',
    })
    expect(transaction.canonPublication.update).toHaveBeenCalledOnce()
  })

  it('does not compile when another publisher owns the lock or the release is already ready', async () => {
    const compile = vi.fn()
    transaction.$queryRaw.mockResolvedValueOnce([{ acquired: false }])
    await expect(publishCanon({ prisma, revision: 'new', compile })).rejects.toThrow('in progress')
    marker.findUnique.mockResolvedValue({ revision: 'new', publishedAt: new Date() })
    await expect(publishCanon({ prisma, revision: 'new', compile })).resolves.toMatchObject({
      unchanged: true,
    })
    expect(compile).not.toHaveBeenCalled()
    expect(marker.upsert).not.toHaveBeenCalled()
  })
})
