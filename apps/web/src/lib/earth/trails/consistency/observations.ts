import type { Moment } from '../../history/chronicle.server'
import type { Trail, Step } from '../types'
import { project } from '../chronology'

export type Window = { start: number; end: number; stated: boolean }
export type Observation = { stop: Step; index: number; scene?: Moment; time?: Window }
function interval(scene?: Moment): Window | undefined {
  if (!scene || scene.community) return
  const { hours, until, basis } = scene
  if (
    hours == null ||
    until == null ||
    !Number.isFinite(hours) ||
    !Number.isFinite(until) ||
    hours > until
  )
    return
  return { start: hours, end: until, stated: basis === 'stated' }
}
// A chapter is a spoiler threshold. Only a linked event can supply a voyage time.
export function observations(path: Trail, history: readonly Moment[]): Observation[] {
  if (path.category !== 'person' || path.work) return []
  const visible = new Map(history.filter((m) => m.archive).map((m) => [m.id, m]))
  return project(path, 'physical').stops.map((stop) => {
    const scene = stop.event ? visible.get(stop.event) : undefined
    return { stop, index: path.stops.indexOf(stop), scene, time: interval(scene) }
  })
}
