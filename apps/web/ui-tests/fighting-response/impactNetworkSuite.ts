import { describe, expect, it } from 'vitest'
import { COMBAT_FIGHTERS, COMBAT_ROUTES } from '@black-whale/clash/combatRoutes'
import { comboImpactPlan, defenseImpactPlan } from './impactPlans'
import { runImpactNetwork } from './impactNetworkLab'
import { combatRouteContactId, combatRouteContacts } from '$lib/fighting/combatRouteContacts'

export function testNetworkImpacts(rtt: number) {
  describe('actual combo impacts across the input pipeline, authority and replay', () => {
    const nativeCombos = COMBAT_ROUTES.filter(
      (route) => !route.whiff && !route.wakeup && !route.kameo,
    )
    for (const route of nativeCombos)
      for (const side of ['player', 'opponent'] as const)
        it(`${route.id}, ${side}, RTT ${rtt}ms`, async () => {
          const result = await runImpactNetwork({
            ...comboImpactPlan(route, side),
            rtt,
            faults: true,
          })
          expect(result.failures).toEqual([])
          expect(result.hashesMatch).toBe(true)
          expect(result.replayMatches).toBe(true)
          const hits = result.contacts.filter((hit) => hit.impact?.attacker === side)
          const expected = combatRouteContacts(route)
          if (route.hits) {
            // A frame snapshot can include two bullet hits but only describes its final impact.
            expect(hits.at(-1)?.impact?.comboHits).toBe(expected.length)
            for (const hit of hits)
              expect(combatRouteContactId(hit.move)).toBe(expected[hit.impact!.comboHits! - 1])
          } else {
            expect(
              hits.map((hit) => combatRouteContactId(hit.move)),
              JSON.stringify({
                commands: result.applications,
                contacts: hits.map((hit) => ({ frame: hit.frame, move: hit.move })),
                feedback: result.final.commandFeedback,
              }),
            ).toEqual(expected)
            const ranked = expected.map((_, i) => i + 1)
            if (route.recoveryFinish) ranked[ranked.length - 1] = 1
            expect(hits.map((hit) => hit.impact?.comboHits)).toEqual(ranked)
          }
          expect(hits.every((hit) => !hit.impact?.blocked && !hit.impact?.avoided)).toBe(true)
        })
  })

  describe('confirmed guard then real punish across both seats under latency', () => {
    for (const fighter of COMBAT_FIGHTERS)
      for (const side of ['player', 'opponent'] as const)
        it(`${fighter}, ${side}, RTT ${rtt}ms`, async () => {
          const result = await runImpactNetwork({
            ...defenseImpactPlan(fighter, side),
            rtt,
            faults: true,
          })
          expect(result.failures).toEqual([])
          expect(result.hashesMatch).toBe(true)
          expect(result.replayMatches).toBe(true)
          expect(
            result.contacts.some((hit) => hit.impact?.attacker !== side && hit.impact?.blocked),
          ).toBe(true)
          expect(
            result.contacts.some(
              (hit) => hit.impact?.attacker === side && hit.impact?.punish && !hit.impact?.blocked,
            ),
          ).toBe(true)
        })
  })
}
