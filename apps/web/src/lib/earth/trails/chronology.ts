import type { Step, Trail } from './types'
export type Mode = 'story' | 'reading' | 'physical' | 'memories'

// Keep the original step objects so links always refer to the unfiltered edition.
export function project(path: Trail, mode: Mode): Trail {
  if (mode === 'reading') return path
  const past = path.stops.filter((s) => s.period?.beforeJourney)
  const ordered = [...past, ...path.stops.filter((s) => !s.period?.beforeJourney)]
  const stops =
    mode === 'memories'
      ? path.stops.filter((s) => s.kind === 'memory')
      : mode === 'physical'
        ? ordered.filter((s) => s.kind === 'stop')
        : ordered
  return { ...path, stops }
}
