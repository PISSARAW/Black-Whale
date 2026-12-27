import type { synchronizedPositions } from './synchronizedPositions'

export interface ShipMoment {
  anchor: string
  step?: { id: string; title: string; titleEn: string }
}

const synthetic = (id: string) => id.startsWith('scene:') || id.startsWith('phase:')

// SQL events supply the world snapshot. Independent scenes and phases only
// change the position cursor, within the same spoiler-filtered chapter.
export function shipMoments(
  { timeline, frames }: ReturnType<typeof synchronizedPositions>,
  allowed?: ReadonlySet<string>,
) {
  const chapters = new Map<number, string[]>()
  for (const { chapter, eventId } of timeline.moments) {
    if (chapter > timeline.revealedThroughChapter) continue
    if (!synthetic(eventId) && allowed && !allowed.has(eventId)) continue
    const ids = chapters.get(chapter) ?? []
    ids.push(eventId)
    chapters.set(chapter, ids)
  }
  const result: ShipMoment[] = []
  for (const ids of chapters.values()) {
    const canonical = ids.filter((id) => !synthetic(id))
    const modeled = canonical.filter((id) => frames.get(id)?.scenes.length)
    const anchors = new Set(modeled.length ? modeled : canonical.slice(0, 1))
    if (!anchors.size) continue
    let previous: string | undefined
    for (const [i, id] of ids.entries()) {
      if (anchors.has(id)) {
        previous = id
        result.push({ anchor: id })
        continue
      }
      if (!synthetic(id)) continue
      const frame = frames.get(id)!
      const scene = frame.scenes[0]
      if (!scene || (scene.event && allowed && !allowed.has(scene.event))) continue
      const anchor =
        (scene.event && anchors.has(scene.event) ? scene.event : previous) ??
        ids.slice(i + 1).find((key) => anchors.has(key))
      if (!anchor) continue
      const phase = id.startsWith('phase:')
      result.push({
        anchor,
        step: {
          id,
          title: phase ? frame.steps[0]!.detail : scene.title,
          titleEn: phase ? 'Intermediate movement · ' + scene.ref : scene.ref,
        },
      })
    }
  }
  return result
}
