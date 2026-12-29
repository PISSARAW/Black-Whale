/** Work in screen pixels. Panzoom scales the drawing but badges keep their type size. */
export type Box = Pick<DOMRect, 'x' | 'y' | 'width' | 'height'>

function intersects(a: Box, b: Box) {
  return (
    a.x < b.x + b.width + 3 &&
    b.x < a.x + a.width + 3 &&
    a.y < b.y + b.height + 3 &&
    b.y < a.y + a.height + 3
  )
}

function inside(a: Box, b: Box) {
  return (
    a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height
  )
}

// Prefer nearby free space to long callouts. Search a wider ring only in dense areas.
const offsets = [{ x: 0, y: 0 }]
for (let r = 16; r <= 192; r += 16) {
  for (let i = 0; i < 16; i++) {
    offsets.push({
      x: Math.round(r * Math.sin((i * Math.PI) / 8)),
      y: Math.round(r * Math.cos((i * Math.PI) / 8)),
    })
  }
}

export function placeBadges(badges: Box[], bounds: Box, labels: Box[]) {
  const placed: Box[] = []
  return badges.map((base) => {
    const candidates = offsets.map(({ x, y }) => ({
      x: base.x + x,
      y: base.y + y,
      width: base.width,
      height: base.height,
    }))
    const free = (box: Box) =>
      inside(box, bounds) && !placed.some((other) => intersects(other, box))
    const chosen =
      candidates.find((box) => free(box) && !labels.some((other) => intersects(other, box))) ??
      candidates.find(free) ??
      base
    placed.push(chosen)
    return { x: chosen.x - base.x, y: chosen.y - base.y }
  })
}

// Measure from the authored percentage, never the previous frame's translated
// badge. Pan/zoom and Svelte may update their transforms in different frames.
function anchor(el: HTMLElement, bounds: Box) {
  const width = el.offsetWidth
  const height = el.offsetHeight
  return {
    x: bounds.x + (bounds.width * parseFloat(el.style.left)) / 100 - width / 2,
    y: bounds.y + (bounds.height * parseFloat(el.style.top)) / 100 - height / 2,
    width,
    height,
  }
}

export function layoutMarkers(layer: HTMLElement) {
  const svg = layer.parentElement?.querySelector(':scope > svg')
  if (!svg || !layer.offsetWidth) return
  const bounds = layer.getBoundingClientRect()
  const labels: Box[] = [
    ...svg.querySelectorAll('text'),
    ...(layer.parentElement?.querySelectorAll('.map-ink [role=button] rect') ?? []),
  ]
    .filter((el) => getComputedStyle(el).visibility !== 'hidden')
    .map((el) => el.getBoundingClientRect())
    .filter((box) => box.width && box.height)
  for (const area of svg.querySelectorAll('[role=button] .zone.clickable, .level-hit')) {
    const rect = area.getBoundingClientRect()
    labels.push(new DOMRect(rect.x + rect.width / 2 - 7, rect.y + rect.height / 2 - 7, 14, 14))
  }
  const markers = [...layer.querySelectorAll<HTMLElement>('.marker-group, .object-marker')].filter(
    (el) => el.offsetWidth,
  )
  const shifts = placeBadges(
    markers.map((el) => anchor(el, bounds)),
    bounds,
    labels,
  )
  markers.forEach((el, i) => {
    const { x, y } = shifts[i]
    el.style.setProperty('--shift-x', x + 'px')
    el.style.setProperty('--shift-y', y + 'px')
    el.style.setProperty('--lead-length', Math.hypot(x, y) + 'px')
    el.style.setProperty('--lead-angle', Math.atan2(-y, -x) + 'rad')
  })
}
