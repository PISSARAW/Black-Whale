function labelPosition({ x, y, el, anchor }, { width, height }, occupied) {
  const w = el.offsetWidth,
    h = el.offsetHeight,
    xx = (x * width) / 100,
    yy = (y * height) / 100
  const polarity = anchor === 'up' ? -1 : 1
  const offsets = Array.from({ length: 6 }, (_, i) => i * 9)
  let best
  for (const dy of offsets) {
    for (const side of [polarity, -polarity]) {
      for (const dx of [0, -14, 14, -28, 28, -42, 42]) {
        const left = Math.max(3, Math.min(width - w - 3, xx - w / 2 + dx))
        const rawTop = side < 0 ? yy - h - 9 - dy : yy + 9 + dy
        const top = Math.max(3, Math.min(height - h - 3, rawTop))
        const overlap = occupied.reduce(
          (sum, r) =>
            sum +
            Math.max(0, Math.min(left + w + 3, r.x + r.w) - Math.max(left - 3, r.x)) *
              Math.max(0, Math.min(top + h + 3, r.y + r.h) - Math.max(top - 3, r.y)),
          0,
        )
        const score =
          overlap * 50 +
          Math.abs(dx) +
          dy * 1.1 +
          (side === polarity ? 0 : 12) +
          Math.abs(top - rawTop) * 4
        if (!best || score < best.score) best = { x: left, y: top, w, h, score }
      }
    }
  }
  return best
}
export function placeLabels(map, labels) {
  const width = map.clientWidth
  const height = map.clientHeight
  if (!width || !height) return
  const occupied = labels.map(({ x, y }) => ({
    x: (x * width) / 100 - 7,
    y: (y * height) / 100 - 7,
    w: 14,
    h: 14,
  }))
  for (const label of labels) {
    const { el } = label
    const best = labelPosition(label, { width, height }, occupied)
    el.style.left = best.x + 'px'
    el.style.top = best.y + 'px'
    occupied.push(best)
  }
}
