import { describe, expect, it, vi } from 'vitest'

describe('Nen contracts do not depend on module initialization order', () => {
  it.each([
    ['movesets', () => import('@black-whale/clash/movesets')],
    ['hatsu/registry', () => import('@black-whale/clash/hatsu/registry')],
    ['preparationRequirements', () => import('@black-whale/clash/preparationRequirements')],
    ['outsideDuelAbility', () => import('@black-whale/clash/outsideDuelAbility')],
    ['combatRouteFight', () => import('@black-whale/clash/combatRouteFight')],
    ['combatRouteSetup', () => import('@black-whale/clash/combatRouteSetup')],
  ])('retains hooks and the passive ability after importing %s first', async (_name, loadEntry) => {
    vi.resetModules()
    await loadEntry()
    const { hatsuFor } = await import('@black-whale/clash/hatsu/registry')
    const { FIGHTING_ROSTER } = await import('@black-whale/clash/roster')
    for (const { id } of FIGHTING_ROSTER) {
      const hatsu = hatsuFor(id)
      expect(typeof hatsu.onTrigger, id).toBe('function')
      expect(typeof hatsu.onImpact, id).toBe('function')
      expect(typeof hatsu.onFrame, id).toBe('function')
    }
    expect(hatsuFor('camilla').stealableOutsideDuel?.id).toBe('camilla:catsName')
  })
})
