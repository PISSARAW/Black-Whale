import type { Frame, synchronizedPositions } from './synchronizedPositions'

export interface ShipMoment {
  anchor: string
  step?: { id: string; title: string; titleEn: string }
}

const synthetic = (id: string) => id.startsWith('scene:') || id.startsWith('phase:')

// SQL events supply the world snapshot. Independent scenes and phases only
// change the position cursor, within the same spoiler-filtered chapter.
type Sync = ReturnType<typeof synchronizedPositions>

export function shipMoments({ timeline, frames }: Sync, allowed?: ReadonlySet<string>) {
  const chapters = new Map<number, string[]>()
  for (const { chapter, eventId } of timeline.moments) {
    if (chapter > timeline.revealedThroughChapter) continue
    if (!synthetic(eventId) && allowed && !allowed.has(eventId)) continue
    const ids = chapters.get(chapter) ?? []
    ids.push(eventId)
    chapters.set(chapter, ids)
  }
  return [...chapters.values()].flatMap((ids) => chapterMoments(ids, frames, allowed))
}

function chapterMoments(ids: string[], frames: Sync['frames'], allowed?: ReadonlySet<string>) {
  const result: ShipMoment[] = []
  const canonical = ids.filter((id) => !synthetic(id))
  const modeled = canonical.filter((id) => frames.get(id)?.scenes.length)
  const anchors = new Set(modeled.length ? modeled : canonical.slice(0, 1))
  if (!anchors.size) return result
  let previous: string | undefined
  for (const [i, id] of ids.entries()) {
    if (anchors.has(id)) {
      previous = id
      result.push({ anchor: id })
      continue
    }
    if (!synthetic(id)) continue
    const fallback = previous ?? ids.slice(i + 1).find((key) => anchors.has(key))
    const item = intermediate(frames.get(id)!, { anchors, fallback, allowed })
    if (item) result.push(item)
  }
  return result
}

function intermediate(
  frame: Frame,
  {
    anchors,
    fallback,
    allowed,
  }: { anchors: Set<string>; fallback?: string; allowed?: ReadonlySet<string> },
): ShipMoment | undefined {
  const id = frame.moment.eventId
  const scene = frame.scenes[0]
  if (!scene || (scene.event && allowed && !allowed.has(scene.event))) return
  const anchor = scene.event && anchors.has(scene.event) ? scene.event : fallback
  if (!anchor) return
  const phase = id.startsWith('phase:')
  return {
    anchor,
    step: {
      id,
      title: phase ? frame.steps[0]!.detail : scene.title,
      titleEn: phase ? 'Intermediate movement · ' + scene.ref : scene.ref,
    },
  }
}
