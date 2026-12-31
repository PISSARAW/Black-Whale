import { expect, it } from 'vitest'
import { resolveFightImpacts } from '@black-whale/clash/combatImpact'
import { createFight } from '@black-whale/clash/engine'
import { hatsuFor } from '@black-whale/clash/hatsu/registry'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
it('keeps the Hatsu registry callable when contact resolution loads first', () => {
  expect(resolveFightImpacts).toBeTypeOf('function')
  expect(createFight).toBeTypeOf('function')
  for (const fighter of FIGHTING_ROSTER)
    expect(hatsuFor(fighter.id).onFrame, fighter.id).toBeTypeOf('function')
})
