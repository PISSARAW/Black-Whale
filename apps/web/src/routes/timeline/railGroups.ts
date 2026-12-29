import { VOYAGE_DURATION_DAYS, TERRITORIAL_WATERS_DAYS } from '$lib/voyageTime'
import type { Mark, Zoom } from './voyageScale'
import { sceneDay } from './navigation'

function alongside(first: Mark, mark: Mark, level: Zoom) {
  return level !== 0 || sceneDay(mark.scene.event) === sceneDay(first.scene.event)
}

// A compact day cell barely fits one two-digit count and a cursor.
function groupSpacing(pixels: number, level: Zoom) {
  return level === 0 && pixels >= 160 && pixels < 440 ? 36 : 23
}

export function railGroups(marks: Mark[], width: number, level: Zoom) {
  const groups: Mark[][] = []
  const pixels = width || 840
  const gap = groupSpacing(pixels, level)
  for (const mark of marks) {
    const group = groups.at(-1)
    const first = group?.[0]
    const near = first && (mark.position - first.position) * pixels < 100 * gap
    if (group && near && (pixels < 160 || alongside(first, mark, level))) group.push(mark)
    else groups.push([mark])
  }
  return groups.map((group) => ({
    marks: group,
    position: (group[0]!.position + group.at(-1)!.position) / 2,
    landmark: group.some((m) => m.landmark),
    estimated: group.every((m) => m.estimated),
  }))
}

export function visibleLabel(index: number, count: number, width: number) {
  if (count === VOYAGE_DURATION_DAYS) {
    const day = index + 1
    if (width < 400) return [1, TERRITORIAL_WATERS_DAYS, 42, VOYAGE_DURATION_DAYS].includes(day)
    return day === 1 || day % 7 === 0
  }
  const max = Math.max(3, Math.floor(width / 30))
  const every = Math.ceil(count / max)
  return index % every === 0
}

export function railLabels(cells: { extra: boolean }[], width: number, level: Zoom) {
  const count = cells.length - Number(!!cells.at(-1)?.extra)
  const stride = Math.ceil(count / Math.max(3, Math.floor(width / 30)))
  return cells.map((cell, i) => {
    if (cell.extra) return true
    if (level === 0 && count !== VOYAGE_DURATION_DAYS && count - 1 - i < stride)
      return i === count - 1
    return visibleLabel(i, count, width)
  })
}
