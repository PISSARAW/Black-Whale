import { ceilingOf, type TierPlan } from './blueprint'
import type { Space, Structure } from '@black-whale/scene-kit/tour/types'
import type { MangaView } from './mangaViewModel'
import { pointInPolygon, structureFootprint } from './geometry'

export interface Claim {
  chapter: number
  spaceId: string
  itemId: string
  state: 'present' | 'absent'
  reference: string
  epoch: string
}
export function claimIssues(claims: Claim[], plan: TierPlan) {
  const observed = new Map<string, Claim>()
  const issues: string[] = []
  for (const c of claims) {
    const key = JSON.stringify([c.spaceId, c.itemId, c.epoch])
    const prior = observed.get(key)
    if (prior && prior.state !== c.state)
      issues.push('sources ' + prior.chapter + ' / ' + c.chapter + ' ' + c.itemId)
    observed.set(key, c)
    const present = plan.structures.some((s) => s.id === c.itemId && s.spaceId === c.spaceId)
    if (present !== (c.state === 'present')) issues.push('geometry ' + c.chapter + ' ' + c.itemId)
  }
  return issues
}
export function references(source: string) {
  return [
    ...new Set([...source.matchAll(/\b(?:3[4-9]\d|4\d\d)(?:\.\d+)?\b/g)].map((m) => Number(m[0]))),
  ]
}
function outside(space: Space, item: Structure) {
  const outline = structureFootprint(item)
  return (
    !pointInPolygon(item.at, space.footprint) &&
    !outline.some((at) => pointInPolygon(at, space.footprint))
  )
}
export function geometryWarnings(space: Space, plan: TierPlan, views: MangaView[]) {
  const warnings: string[] = []
  for (const s of plan.structures.filter((s) => s.spaceId === space.id)) {
    if (outside(space, s)) warnings.push('footprint ' + s.id)
    if (!space.openAir && s.base + s.height > ceilingOf(space, plan.tier) + 0.05)
      warnings.push('height ' + s.id)
  }
  for (const v of views) {
    if (v.spaceId !== space.id) continue
    if (!pointInPolygon(v.at, space.footprint)) warnings.push('camera ' + v.chapter + ' ' + v.id)
    if (v.visibleSpaceIds?.some((id) => !plan.spaces.some((s) => s.id === id)))
      warnings.push('unknown volume ' + v.id)
  }
  return warnings
}
export function chapterChanges(before: Record<string, string>, after: Record<string, string>) {
  return [...new Set([...Object.keys(before), ...Object.keys(after)])].filter(
    (k) => before[k] !== after[k],
  )
}
