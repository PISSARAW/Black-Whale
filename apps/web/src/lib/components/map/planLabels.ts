import { intersects, type Box } from './markerLayout'

type Label = { box: Box; room?: Box; priority: number }

type Shift = { x: number; y: number }

function clear(box: Box, occupied: Box[]) {
  return !occupied.some((other) => intersects(box, other))
}

// Keep the caption in its own room. Prefer short shifts, keeping a
// passage name on its centreline and leaving rotated labels in place.
function slide(label: Label, occupied: Box[]): Shift | null {
  const { box, room } = label
  if (clear(box, occupied)) return { x: 0, y: 0 }
  if (!room || box.width <= box.height) return null
  const canRise = room.height > box.height * 2
  for (let n = 8; n <= Math.max(room.width, room.height); n += 8) {
    const choices = [
      { x: n, y: 0 },
      { x: -n, y: 0 },
    ]
    if (canRise) choices.push({ x: 0, y: -n }, { x: 0, y: n })
    for (const shift of choices) {
      const moved = { ...box, x: box.x + shift.x, y: box.y + shift.y }
      if (contains(room, moved) && clear(moved, occupied)) return shift
    }
  }
  return null
}

function contains(room: Box, box: Box) {
  return (
    box.x >= room.x &&
    box.y >= room.y &&
    box.x + box.width <= room.x + room.width &&
    box.y + box.height <= room.y + room.height
  )
}

export function labelShifts(labels: Label[], reserved: Box[] = []) {
  const occupied = [...reserved]
  const shifts: (Shift | null)[] = []
  const order = labels.map((label, i) => ({ ...label, i })).sort((a, b) => b.priority - a.priority)
  for (const label of order) {
    const shift = slide(label, occupied)
    shifts[label.i] = shift
    if (!shift) continue
    // Text bounds omit the painted outline. Leave room for both halos when
    // two captions share a baseline, without expanding the room itself.
    const gap = 5
    occupied.push({
      ...label.box,
      x: label.box.x + shift.x - gap,
      y: label.box.y + shift.y,
      width: label.box.width + gap * 2,
    })
  }
  return shifts
}

export function labelOffsets(labels: Label[], reserved: Box[] = []) {
  return labelShifts(labels, reserved).map((s) => s?.x ?? null)
}

// Reserve the stroke, not the entire rectangle of a diagonal route.
export function strokeBoxes(a: { x: number; y: number }, b: { x: number; y: number }) {
  const count = Math.max(1, Math.ceil(Math.min(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) / 6))
  const dx = (b.x - a.x) / count,
    dy = (b.y - a.y) / count
  return Array.from({ length: count }, (_, i) => ({
    x: a.x + i * dx + Math.min(0, dx) - 4,
    y: a.y + i * dy + Math.min(0, dy) - 4,
    width: Math.abs(dx) + 8,
    height: Math.abs(dy) + 8,
  }))
}

function stroke(line: SVGPolylineElement) {
  const matrix = line.getScreenCTM()
  if (!matrix) return []
  const points = Array.from(line.points, (p) => p.matrixTransform(matrix))
  return points.slice(1).flatMap((point, i) => strokeBoxes(points[i], point))
}

function obstacles(deck: Element, ink: Element | null | undefined) {
  const signs = [
    ...(ink?.querySelectorAll('.sign, [role=button] rect, .waypoint, .here, .route-marker') ?? []),
  ].map(bounds)
  const paths = [...(ink?.querySelectorAll<SVGPolylineElement>('.road,.secondary') ?? [])].flatMap(
    stroke,
  )
  if (!paths.length) return signs
  const canvas = deck.closest('.ship-canvas')
  if (!canvas) return [...signs, ...paths]
  const ui = [
    ...canvas.querySelectorAll('.levels,.decks,.zoom-controls,.chart-scale,.deck-locator'),
  ]
    .map(bounds)
    .filter((b) => b.width)
  const view = bounds(canvas)
  // Limit shifts when a label is just entering the viewport.
  const border = [
    { x: view.x, y: view.y - 40, width: view.width, height: 70 },
    { x: view.x, y: view.y + view.height - 8, width: view.width, height: 45 },
    { x: view.x - 64, y: view.y, width: 66, height: view.height },
    { x: view.x + view.width - 2, y: view.y, width: 66, height: view.height },
  ]
  return [...signs, ...paths, ...ui, ...border]
}

// Copy DOMRect's prototype accessors to plain values before shifting a box.
function bounds(element: Element): Box {
  const { x, y, width, height } = element.getBoundingClientRect()
  return { x, y, width, height }
}

function caption(text: SVGTextElement, rooms: Box[]): Label {
  const box = bounds(text)
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2
  const room = rooms.find((r) => x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height)
  const fixed = /^(?:Route [ABC]|\d{4})$/i.test(text.textContent?.trim() ?? '')
  return { box, room, priority: fixed ? 2 : room && room.width > 2 * room.height ? 0 : 1 }
}

function sizeCaptions(texts: SVGTextElement[], ratio: number) {
  const enlarged = new Set<SVGTextElement>()
  for (const text of texts) {
    text.style.translate = ''
    const authored = Number(text.getAttribute('font-size'))
    if (!authored) continue
    const px = authored * ratio
    if (px >= 6.5 && px < 10) enlarged.add(text)
    const size = enlarged.has(text) ? 10.5 : Math.min(px, 18)
    text.style.fontSize = size === px ? '' : size / ratio + 'px'
  }
  return enlarged
}

function fitsRoom({ room, box }: Label, anchors: DOMPoint[]) {
  if (!room || room.width < box.width + 4 || room.height < box.height + 2) return false
  // At small scales the interactive callout already names this space.
  return !anchors.some(
    (p) =>
      p.x >= room.x && p.x <= room.x + room.width && p.y >= room.y && p.y <= room.y + room.height,
  )
}

function startOf(line: SVGLineElement) {
  const point = new DOMPoint(line.x1.baseVal.value, line.y1.baseVal.value)
  return point.matrixTransform(line.getScreenCTM()!)
}

function placeCaptions(texts: SVGTextElement[], deck: Element, enlarged: Set<SVGTextElement>) {
  const rooms = [...deck.querySelectorAll('.zone')]
    .map(bounds)
    .sort((a, b) => a.width * a.height - b.width * b.height)
  const ink = deck.closest('.drawing')?.querySelector('.map-ink')
  const reserved = obstacles(deck, ink)
  const anchors = [...(ink?.querySelectorAll<SVGLineElement>('.landmark-line') ?? [])].map(startOf)
  const entries = texts
    .map((text) => ({ text, layout: caption(text, rooms) }))
    .filter(({ text, layout }) => !enlarged.has(text) || fitsRoom(layout, anchors))
  const shifts = labelShifts(
    entries.map((entry) => entry.layout),
    reserved,
  )
  return entries.flatMap(({ text }, i) => (shifts[i] === null ? [] : [{ text, shift: shifts[i] }]))
}

export function labelVisibility(svg: SVGSVGElement, ratio: number) {
  const deck = svg.querySelector('g[id$="-zones"]')
  const texts = [...svg.querySelectorAll<SVGTextElement>('text')]
  const enlarged = deck ? sizeCaptions(texts, ratio) : new Set<SVGTextElement>()
  const shown = texts.filter(
    (text) =>
      text.classList.contains('level-title') ||
      Number.parseFloat(getComputedStyle(text).fontSize) * ratio >= 8.5,
  )
  const visible = new Set(shown)
  if (deck) {
    visible.clear()
    for (const { text, shift } of placeCaptions(shown, deck, enlarged)) {
      visible.add(text)
      if (shift) text.style.translate = shift.x / ratio + 'px ' + shift.y / ratio + 'px'
    }
  }
  for (const text of texts) text.style.visibility = visible.has(text) ? '' : 'hidden'
}
