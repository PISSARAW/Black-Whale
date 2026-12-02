import { describe, expect, it } from 'vitest'
import type { BayEntity } from './bayEntities'
import { createHatsuBay, type HatsuBay } from './baySimulation'
import type { BayState, Exercise } from './catalogueTypes'
import { voyageHatsuExercises, voyageHatsuExercise } from './catalogue'
import type { Binding } from './freeBindings'
import { createFreePlay } from './freePlay'

type AuditNode = { state: BayState; facts: string[]; path: BayEntity[] }
const profiles = Object.keys(voyageHatsuExercises).filter((id) => id !== 'blinky')

function discoverRoutes(exercise: Exercise) {
  const initial = createHatsuBay(exercise)
  const rules = exercise.bindings!
  const routes = new Map<Binding, BayEntity[]>()
  const queue: AuditNode[] = [{ state: initial.world.systems, facts: [], path: [] }]
  const visited = new Set<string>()

  for (const { state, facts, path } of queue) {
    const key = JSON.stringify([state, facts])
    if (visited.has(key)) continue
    visited.add(key)
    for (const target of initial.targets) {
      const current = createFreePlay(rules, state, facts)
      const binding = current.resolve(target)
      if (!binding) continue
      const nextPath = [...path, target]
      if (!routes.has(binding)) routes.set(binding, nextPath)
      if (routes.size === rules.length) return routes
      current.apply(binding)
      const effect = binding.action.outcomes?.[0]?.effect ?? binding.action.effect
      const nextState = { ...state }
      for (const [field, value] of Object.entries(effect)) {
        if (Object.hasOwn(nextState, field)) Object.assign(nextState, { [field]: value })
      }
      queue.push({ state: nextState, facts: current.facts(), path: nextPath })
    }
  }
  return routes
}

function settle(game: HatsuBay) {
  for (let tick = 0; game.pending && tick < 1600; tick++) game.step()
  expect(game.pending).toBeUndefined()
}

describe('Catalogue target permutations', () => {
  it.each(profiles)('%s has a reachable route for every authored target reaction', (id) => {
    const exercise = voyageHatsuExercise(id)!
    const routes = discoverRoutes(exercise)
    const missing = exercise.bindings!.filter((rule) => !routes.has(rule))
    expect(missing.map(({ target, action }) => `${target} / ${action.label[1]}`)).toEqual([])

    for (const [rule, route] of routes) {
      const game = createHatsuBay(exercise, () => 0)
      for (const target of route) {
        expect(game.cast(target), `${route.join(' → ')} / ${rule.action.label[1]}`).toBe(true)
        settle(game)
      }
      expect(game.notice).toEqual(
        rule.action.outcomes?.[0]?.notice ?? rule.action.retry ?? rule.action.label,
      )
      expect(Object.values(game.world.boat).every(Number.isFinite)).toBe(true)
    }
  })
})
