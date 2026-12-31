import { describe, it, expect } from 'vitest'
import { abilityModules } from '../src/index.js'
import { cases } from './canonCases.js'
import { engine, cursor, fixture } from './catalogueScene.js'
describe('one canonical action per Hatsu', () => {
  it('covers exactly the catalogue once', () => {
    expect(cases.map(([id]) => id).sort()).toEqual(abilityModules.map((m) => m.manifest.id).sort())
  })
  const scenarios = cases.map(([abilityId, actionId, kind, target, parameters]) => ({
    abilityId,
    actionId,
    kind,
    target,
    parameters,
  }))
  it.each(scenarios)(
    '$abilityId / $actionId produces $kind',
    async ({ abilityId, actionId, kind, target, parameters }) => {
      const actorId = abilityModules.find((m) => m.manifest.id === abilityId)!.manifest.ownerId!
      const worldState = fixture(abilityId, actorId)
      const targets = target ? [target] : []
      const targetRefs = targets.map((id) => worldState.entities[id]!)
      const ctx = {
        abilityId,
        actionId,
        actorId,
        parameters,
        worldState,
        targets,
        targetRefs,
        cursor,
        eventId: cursor.eventId,
      }
      const result = await engine.execute(ctx)
      if (kind === 'UNREVEALED') {
        expect((await engine.plan(ctx)).status).toBe('UNKNOWN')
        expect(result.allowed).toBe(false)
        expect(result.events).toBeUndefined()
        return
      }
      expect(result.allowed, result.reason).toBe(true)
      const events = result.events?.map((e) =>
        e.type === 'EFFECT_CREATED' ? e.payload.effect.kind : e.type,
      )
      expect(events).toContain(kind)
      worldState.abilitiesByOwner[actorId] = []
      const denied = await engine.execute(ctx)
      expect(denied.allowed).toBe(false)
      expect(denied.events ?? []).toHaveLength(0)
    },
  )
})
