import { exact } from './timeScale'
import type { Mark } from './voyageScale'

function frameSource(mark: Mark) {
  const art = mark.scene.event.art
  return art?.room ?? art?.cast[0]?.src
}

export function highlights(marks: Mark[], width: number) {
  if (width < 100) return []
  const result: { mark: Mark; src: string; center: number; face: boolean }[] = []
  const margin = 26
  for (const scale of ['landmark', 'major']) {
    for (const mark of marks) {
      const art = mark.scene.event.art
      if (art?.scale !== scale) continue
      const src = frameSource(mark)
      if (!src || result.some((h) => h.src === src)) continue
      const center = Math.max(margin, Math.min(width - margin, (mark.position * width) / 100))
      if (result.some((h) => Math.abs(h.center - center) < 60)) continue
      result.push({ mark, src, center, face: !art.room })
    }
  }
  return result.sort((a, b) => a.center - b.center)
}

// A grouped marker is spatial, not temporal. Match only stated instants,
// never two estimates, a day without a time, or identical chapter positions.
export function synchronous(marks: Mark[]) {
  const times = new Map<number, Mark[]>()
  for (const mark of marks) {
    const time = exact(mark.scene.event) ? mark.scene.event.occurredAtHours : null
    if (time == null) continue
    const list = times.get(time) ?? []
    list.push(mark)
    times.set(time, list)
  }
  const peers = new Map<string, Mark[]>()
  for (const list of times.values()) {
    if (list.length > 1) for (const mark of list) peers.set(mark.scene.event.id, list)
  }
  return peers
}
