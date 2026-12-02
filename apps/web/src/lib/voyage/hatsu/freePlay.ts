import type { BayEntity } from './bayEntities'
import type { Binding } from './freeBindings'
import type { BayState } from './catalogueTypes'

const EPSILON = 0.00001

export function createFreePlay(
  rules: readonly Binding[],
  state: BayState,
  initialFacts: readonly string[] = [],
) {
  const facts = new Set(initialFacts)
  const byTarget = new Map<BayEntity, Binding[]>()
  for (const rule of rules) {
    const list = byTarget.get(rule.target) ?? []
    list.push(rule)
    byTarget.set(rule.target, list)
  }

  function stateMatches(rule: Binding) {
    return Object.entries(rule.state ?? {}).every(([key, condition]) => {
      const value = state[key as keyof BayState]
      if (typeof condition === 'number') return Math.abs(value - condition) < EPSILON
      return value >= (condition.min ?? -Infinity) && value <= (condition.max ?? Infinity)
    })
  }

  function allowed(rule: Binding) {
    return (
      stateMatches(rule) &&
      (rule.needs ?? []).every((fact) => facts.has(fact)) &&
      (rule.unless ?? []).every((fact) => !facts.has(fact))
    )
  }

  function resolve(target: BayEntity) {
    return byTarget.get(target)?.find(allowed)
  }

  function apply(rule: Binding) {
    for (const fact of rule.clears ?? []) facts.delete(fact)
    for (const fact of rule.grants ?? []) facts.add(fact)
  }

  return {
    allowed,
    resolve,
    apply,
    facts: () => Array.from(facts).sort(),
    targets: Array.from(byTarget.keys()),
    bound: (target: BayEntity) => byTarget.has(target),
  }
}
