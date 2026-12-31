export function checkTimeRanges(assert, id, { parts, times }) {
  for (const [label, l, h] of [...parts, ...times]) {
    assert(label && Number.isInteger(l) && Number.isInteger(h) && 0 <= l && l <= h && h < 86400, id)
  }
}

export function checkReviewWindow(assert, id, v) {
  assert(
    v.previous[1] - v.previous[0] > 3600 &&
      v.source &&
      v.text.length > 90 &&
      v.parts.length + v.times.length,
    id,
  )
  checkTimeRanges(assert, id, v)
}
