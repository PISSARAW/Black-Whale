import { expect, it, vi } from 'vitest'
import { createReticle } from './reticle'
import type { SceneSession } from './session'

it('polls every sixth frame, retains the same target and clears it in Zetsu', () => {
  const target = { id: 'one' }
  const bindings = { aimedAt: null, aimedSolidAt: null, aimedDetailAt: null }
  const effectiveNen = { mode: 'ten' }
  const facing = vi.fn(() => ({ ...target }))
  const session = {
    host: { options: { aiming: false }, effectiveNen, bindings },
    time: { sinceAim: 0, aimedId: null, aimedSolidId: null },
    levels: {},
    picking: { facing, facingSolid: () => null, detailUnder: () => null },
  } as unknown as SceneSession
  const poll = createReticle(session)
  for (let i = 0; i < 5; i++) poll()
  expect(facing).not.toHaveBeenCalled()
  poll()
  const first = bindings.aimedAt
  expect(first).toEqual(target)
  for (let i = 0; i < 6; i++) poll()
  expect(facing).toHaveBeenCalledTimes(2)
  expect(bindings.aimedAt).toBe(first)
  effectiveNen.mode = 'zetsu'
  poll()
  expect(bindings.aimedAt).toBeNull()
  expect(facing).toHaveBeenCalledTimes(2)
})
