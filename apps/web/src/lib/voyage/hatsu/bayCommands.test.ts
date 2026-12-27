import { it, expect } from 'vitest'
import { createHatsuBay, type HatsuBay } from './baySimulation'
import { entityNames, type BayEntity } from './bayEntities'
import { voyageHatsuExercises, voyageHatsuExercise } from './catalogue'
import type { Exercise, BayState } from './catalogueTypes'
import { createFreePlay } from './freePlay'
import type { Binding } from './freeBindings'

type Step = { rule: Binding; draw: number }
function finish(game: HatsuBay) {
  for (let tick = 0; game.pending && tick < 1600; tick++) game.step()
  if (game.pending) throw Error('Pending action did not resolve')
}
function replay(exercise: Exercise, path: Step[]) {
  let draw = 0
  const game = createHatsuBay(exercise, () => draw)
  const model = createFreePlay(exercise.bindings!, game.world.systems)
  for (const step of path) {
    draw = step.draw
    if (!game.cast(step.rule.target)) throw Error('Unreachable ' + step.rule.target)
    finish(game)
    model.apply(step.rule)
  }
  return { game, model }
}
// Continuous positions do not choose a binding. Only facts and tested
// thresholds split the possible commands into distinct states.
function stateKey(rules: readonly Binding[], state: BayState, facts: string[]) {
  const checks = rules.flatMap((rule) =>
    Object.entries(rule.state ?? {}).map(([field, limit]) => {
      const value = state[field as keyof BayState]
      return typeof limit === 'number'
        ? Math.abs(value - limit) < 1e-5
        : value >= (limit.min ?? -Infinity) && value <= (limit.max ?? Infinity)
    }),
  )
  return JSON.stringify([facts, checks])
}
function checkBusy(game: HatsuBay, rule: Binding) {
  if (!game.pending) return
  expect(game.cast(rule.target)).toBe(false)
  if (rule.exclusive) for (const target of game.targets) expect(game.cast(target)).toBe(false)
  if (game.canCancel()) {
    game.cancel()
    expect(game.notice).toEqual(rule.action.cancel)
    expect(game.pending).toBeUndefined()
  }
  game.sealNen()
  expect(game.pending).toBeUndefined()
  expect(game.emperorTime).toBe(false)
}
const targets = Object.keys(entityNames) as BayEntity[]
function expand(exercise: Exercise, path: Step[]) {
  const { game, model } = replay(exercise, path)
  const choices: Step[][] = []
  for (const target of targets) {
    const rule = model.resolve(target)
    if (!rule) {
      const before = { ...game.world.systems }
      expect(game.cast(target)).toBe(false)
      expect(game.world.systems).toEqual(before)
      continue
    }
    const next = replay(exercise, path).game
    expect(next.cast(target)).toBe(true)
    checkBusy(next, rule)
    const outcomes = rule.action.outcomes ?? [undefined]
    outcomes.forEach((_, i) => choices.push([...path, { rule, draw: (i + 0.5) / outcomes.length }]))
  }
  return choices
}
it.each(Object.keys(voyageHatsuExercises).filter((id) => id !== 'blinky'))(
  '%s checks target commands after each reachable outcome',
  (id) => {
    const exercise = voyageHatsuExercise(id)!
    const queue: Step[][] = [[]]
    const seen = new Set<string>()
    for (const path of queue) {
      const { game, model } = replay(exercise, path)
      const key = stateKey(exercise.bindings!, game.world.systems, model.facts())
      if (seen.has(key)) continue
      seen.add(key)
      queue.push(...expand(exercise, path))
    }
    expect(seen.size).toBeGreaterThan(0)
  },
)
