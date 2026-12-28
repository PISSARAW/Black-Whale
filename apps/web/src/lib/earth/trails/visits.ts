import type { Step, Trail } from './types'
import { project } from './chronology'

// Count only episodes visible in this edition, even in a filtered replay.
export function visits(path: Trail, current: Step) {
  const venue = current.visit?.venue
  if (!venue) return []
  const stays = new Map<string, Step[]>()
  for (const stop of project(path, 'story').stops) {
    if (stop.visit?.venue !== venue || stop.kind === 'planned' || stop.kind === 'context') continue
    const key = stop.visit.stay
    const group = stays.get(key) ?? []
    group.push(stop)
    stays.set(key, group)
  }
  return [...stays.values()]
}

export function periodLabel(step: Step, fr: boolean) {
  const age = step.period?.age
  if (age) {
    const duration = age[1] - age[0]
    return fr
      ? `De ${age[0]} à ${age[1]} ans · environ ${duration} ans`
      : `Ages ${age[0]}–${age[1]} · about ${duration} years`
  }
  const years = step.period?.yearsEarlier
  if (years) return fr ? `${years} ans auparavant` : `${years} years earlier`
  if (step.period?.beforeJourney)
    return fr ? 'Avant le parcours principal' : 'Before the main journey'
  return ''
}
