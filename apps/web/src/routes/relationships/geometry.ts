import type { Item, Line, Point } from './model'

export function connector(from: Item, to: Item, line: Line) {
  const x = (from.x + to.x) / 2
  const y = (from.y + to.y) / 2
  if (!line.tie) {
    if (to.person?.deputy && from.x === to.x && Math.abs(from.y - to.y) < 170)
      return { d: `M${from.x} ${from.y} L${to.x} ${to.y}`, x, y }
    const fork = from.y + 78
    const trunk = to.x - 104
    return { d: `M${from.x} ${from.y} V${fork} H${trunk} V${to.y} H${to.x}`, x, y }
  }
  return curve({ from, to, line }, { x, y })
}

function curve({ from, to, line }: { from: Item; to: Item; line: Line }, { x, y }: Point) {
  // Bow cross-links away from the focused faction, even after dragging.
  const length = Math.max(1, Math.hypot(to.x - from.x, to.y - from.y))
  const crossCentre = line.secondary && Math.hypot(x, y) < 70
  const bottom = from.y > 150 && to.y > 150
  const bow = crossCentre ? 154 : line.secondary ? Math.min(42, length * 0.18) : 0
  const outward = Math.sign(x * (from.y - to.y) + y * (to.x - from.x))
  const sense = crossCentre ? Math.sign(from.x - to.x) : bottom ? -outward : outward
  const dx = ((from.y - to.y) * bow * sense) / length,
    dy = ((to.x - from.x) * bow * sense) / length
  const d = `M${from.x} ${from.y}Q${x + 2 * dx} ${y + 2 * dy} ${to.x} ${to.y}`
  const offset = line.secondary ? 0 : from.focus ? 0.035 : -0.035
  return { d, x: x + dx + (to.x - from.x) * offset, y: y + dy + (to.y - from.y) * offset }
}

export function framing(items: Point[], size: Point, tree: boolean) {
  const xs = items.map((p) => p.x),
    ys = items.map((p) => p.y)
  const width = Math.max(...xs) - Math.min(...xs) + (tree ? 232 : 174)
  const height = Math.max(...ys) - Math.min(...ys) + (tree ? 114 : 160)
  const ratio = Math.min((size.x - 18) / width, (size.y - 100) / height)
  const zoom = Math.max(0.22, Math.min(1.22, ratio))
  const x = (Math.min(...xs) + Math.max(...xs)) / 2
  const y = (Math.min(...ys) + Math.max(...ys)) / 2 + (tree ? 0 : 14)
  return { zoom, x: -x * zoom, y: -y * zoom }
}

export type Sheet = {
  offsets: Record<string, Point>
  notes: { id: string; text: string; x: number; y: number }[]
}
export function readSheet(key: string): Sheet {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (saved?.offsets && Array.isArray(saved.notes)) return saved
  } catch {
    /* Private browsing may disable storage. */
  }
  return { offsets: {}, notes: [] }
}
