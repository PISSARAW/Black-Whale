import { intersects, type Box } from './markerLayout'

type Label = { box: Box; room?: Box; priority: number }

// Slide a caption along the long axis of its own passage only. Never move a
// room number into another room, even if the adjacent space is empty.
function slide(label: Label, occupied: Box[]) {
  const { box, room } = label
  if (!occupied.some((other) => intersects(box, other))) return 0
  if (!room || room.width < room.height * 2 || box.width <= box.height) return null
  const candidates = occupied
    .flatMap((other) => [other.x - box.width - 16 - box.x, other.x + other.width + 16 - box.x])
    .sort((a, b) => Math.abs(a) - Math.abs(b))
  for (const shift of candidates) {
    const moved = { ...box, x: box.x + shift }
    if (moved.x < room.x || moved.x + box.width > room.x + room.width) continue
    if (!occupied.some((other) => intersects(moved, other))) return shift
  }
  return null
}

export function labelOffsets(labels: Label[], reserved: Box[] = []) {
  const occupied = [...reserved]
  const shifts: (number | null)[] = []
  const order = labels.map((label, i) => ({ ...label, i })).sort((a, b) => b.priority - a.priority)
  for (const label of order) {
    const shift = slide(label, occupied)
    shifts[label.i] = shift
    if (shift !== null) occupied.push({ ...label.box, x: label.box.x + shift })
  }
  return shifts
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
  const reserved = [
    ...(ink?.querySelectorAll('.sign, [role=button] rect, .road, .waypoint') ?? []),
  ].map(bounds)
  const anchors = [...(ink?.querySelectorAll<SVGLineElement>('.landmark-line') ?? [])].map(startOf)
  const entries = texts
    .map((text) => ({ text, layout: caption(text, rooms) }))
    .filter(({ text, layout }) => !enlarged.has(text) || fitsRoom(layout, anchors))
  const shifts = labelOffsets(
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
      if (shift) text.style.translate = shift / ratio + 'px'
    }
  }
  for (const text of texts) text.style.visibility = visible.has(text) ? '' : 'hidden'
}
