import { describe, expect, it } from 'vitest'
import { InMemoryBranchEngine } from '@black-whale/canon-engine'
import { variants } from './variantScenes.js'
import { engine, cursor } from './catalogueScene.js'
describe('each action in the catalogue, on canon and simulation branches', () => {
  it('exercises all 85 modules', () =>
    expect(new Set(variants.map((v) => v.abilityId)).size).toBe(85))
  it.each(variants)(
    '$abilityId / $actionId respects planning, ownership and branch restrictions',
    async ({ actionId, context }) => {
      for (const branchId of ['canon', 'simulation']) {
        const worldState = structuredClone(context.worldState!)
        worldState.cursor = { ...cursor, branchId }
        const ctx = { ...context, actionId, worldState, cursor: worldState.cursor }
        const plan = await engine.plan(ctx)
        const result = await engine.execute(ctx)
        expect(result.allowed).toBe(plan.status === 'AVAILABLE')
        if (!result.allowed) expect(result.events ?? []).toHaveLength(0)
        else {
          const branches = new InMemoryBranchEngine()
          branches.createBranch({
            id: branchId,
            name: branchId,
            baseState: worldState,
            rulePolicy: branchId === 'canon' ? 'STRICT_CANON' : 'RULE_COMPATIBLE',
          })
          const events = result.events ?? []
          const applied = branches.append(branchId, events)
          expect(applied.state.cursor.ordinal).toBe(events.length)
        }
        if (plan.conditions.some((c) => c.id === 'use-hypothesis') && branchId === 'canon')
          expect(result.allowed).toBe(false)
        worldState.abilitiesByOwner[ctx.actorId] = []
        const denied = await engine.execute(ctx)
        expect(denied.allowed).toBe(false)
        expect(denied.events ?? []).toHaveLength(0)
      }
    },
  )
})
