import { entityNames, type BayEntity } from './bayEntities'
import type { BayState, Exercise, Maneuver } from './catalogueTypes'

type StateCondition = number | { min?: number; max?: number }
type Conditions = Partial<Record<keyof BayState, StateCondition>>

export type TargetRule = {
  target: BayEntity
  state?: Conditions
  needs?: readonly string[]
  unless?: readonly string[]
  grants?: readonly string[]
  clears?: readonly string[]
  exclusive?: true
}

export type Binding = TargetRule & { action: Maneuver }
type Target = BayEntity | TargetRule
export type TargetLayout = readonly (Target | readonly Target[])[]

export function at(
  target: BayEntity,
  state: Conditions,
  facts: Omit<TargetRule, 'target' | 'state'> = {},
): TargetRule {
  return { target, state, ...facts }
}

export function bindExercise(exercise: Exercise, layout: TargetLayout): Binding[] {
  if (layout.length !== exercise.steps.length)
    throw new Error('Every authored effect needs a target.')
  return exercise.steps.flatMap((actions, index) => {
    const entry = layout[index]!
    const targets = Array.isArray(entry) ? entry : [entry]
    if (targets.length !== actions.length)
      throw new Error(`Invalid target count: ${actions[0]?.label[1]}`)
    return actions.map((action, slot) => {
      const rule = targets[slot] as Target
      const binding = typeof rule === 'string' ? { target: rule } : rule
      if (!Object.hasOwn(entityNames, binding.target))
        throw new Error(`Unknown target: ${binding.target}`)
      return { ...binding, action }
    })
  })
}
