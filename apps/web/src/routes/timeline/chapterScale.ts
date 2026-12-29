import type { Scene } from './navigation'
import type { Mark } from './voyageScale'

// One stop per event in publication order, even when the reading list is chronological.
export function chapterScale(items: Scene[], active: Scene) {
  const chapters = new Map<number, Scene[]>()
  for (const scene of items) {
    const key = scene.chapter.number
    const entries = chapters.get(key) ?? []
    entries.push(scene)
    chapters.set(key, entries)
  }
  const marks: Mark[] = []
  const unit = 100 / Math.max(1, items.length)
  const cells = [...chapters]
    .sort(([a], [b]) => a - b)
    .map(([number, rows]) => {
      const start = marks.length * unit
      for (const scene of rows.sort((a, b) => a.event.sequence - b.event.sequence)) {
        const scale = scene.event.art?.scale
        marks.push({
          scene,
          position: (marks.length + 0.5) * unit,
          width: 0,
          estimated: false,
          landmark: scale === 'landmark' || scale === 'major',
        })
      }
      return {
        start,
        width: unit * rows.length,
        count: rows.length,
        label: String(number),
        extra: false,
      }
    })
  const current = marks.findIndex((m) => m.scene.event.id === active.event.id)
  return { marks, cells, current }
}

export function chapterLabels(cells: { start: number; width: number }[], width: number) {
  const pixels = width || 640
  const gap = 3600 / pixels
  let previous = -Infinity
  const end = cells.at(-1)
  const last = end ? end.start + end.width / 2 : 100
  return cells.map((cell, i) => {
    const x = cell.start + cell.width / 2
    if (i > 0 && x < last && (x - previous < gap || last - x < gap)) return false
    previous = x
    return true
  })
}
