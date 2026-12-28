import { catalogue } from '../catalogue.server'
import { bundle } from '../journey/bundle.server'
import { explorable } from '../exploration.server'
import { annotate } from '../survey/project.server'
import { evidence } from '../evidence.server'
import { trails } from '../trails/index.server'
export const limits = [1, 39, 119, 185, 190, 343, 344, 346, 358, 359, 360, 396, 397, 420, null]
export function world(cap: number | null, fr: boolean) {
  const base = catalogue(cap, fr)
  const journey = bundle(base, cap)
  const atlas = explorable(base, journey)
  return { atlas, journey, cap }
}
export function edition(cap: number | null, fr = true) {
  const data = world(cap, fr)
  const refs = evidence(data.atlas, data.journey, cap)
  return {
    atlas: annotate(data.atlas, cap, refs),
    refs,
    journey: { ...data.journey, trails: trails(data) },
  }
}
