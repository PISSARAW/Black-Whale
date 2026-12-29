import { it, expect, vi } from 'vitest'
import { concurrent } from './coalesce'
it('shares overlapping requests only when visibility matches, never after completion', async () => {
  const load = vi.fn(async (limit: number | null) => limit)
  const fetch = concurrent(load)
  expect(await Promise.all([fetch(null), fetch(null), fetch(360), fetch(360)])).toEqual([
    null,
    null,
    360,
    360,
  ])
  expect(load).toHaveBeenCalledTimes(2)
  await fetch(null)
  expect(load).toHaveBeenCalledTimes(3)
})
it('retries failed reads', async () => {
  const read = concurrent(
    vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue('online'),
  )
  await expect(read(null)).rejects.toThrow('offline')
  expect(await read(null)).toBe('online')
})
