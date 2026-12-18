import { pages392 } from './timing-pages392.mjs'
import { pages389 } from './timing-pages389.mjs'
import { pages367 } from './timing-pages367.mjs'
import { pages398 } from './timing-pages398.mjs'
import { pages359 } from './timing-pages359.mjs'
import { pages368 } from './timing-pages368.mjs'
// Estimates only. The two sides of a spread are identified by reading order.
const pages = { ...pages392, ...pages389, ...pages367, ...pages398, ...pages359, ...pages368 }
function readingTime(words, min, max) {
  return [Math.max(words / 3, min), Math.max(words / 2, max)]
}

// Keep intra-scene constraints on the same reading model as the full scene.
export function panelDuration(id, first, end) {
  let lo = 0,
    hi = 0
  for (const [, words, min, max] of pages[id][1].slice(first, end)) {
    const [a, b] = readingTime(words, min, max)
    lo += a
    hi += b
  }
  return [Math.floor(lo), Math.ceil(hi)]
}

export function attachReadings(rows) {
  for (const [id, [source, panels]] of Object.entries(pages)) {
    let lo = 0,
      hi = 0
    const offsets = []
    const lines = panels.map(([name, words, min, max]) => {
      const [a, b] = readingTime(words, min, max)
      offsets.push([lo, hi, a, b])
      lo += a
      hi += b
      return (
        'T + ' +
        Math.floor(lo) +
        '–' +
        Math.ceil(hi) +
        ' s · ' +
        name +
        ' · ' +
        (words ? '≈ ' + words + ' mots · ' : '') +
        Math.floor(a) +
        '–' +
        Math.ceil(b) +
        ' s'
      )
    })
    rows.get(id).reading = {
      source,
      offsets,
      lines,
      min: Math.floor(lo),
      max: Math.ceil(hi),
      total: Math.floor(lo) + '–' + Math.ceil(hi) + ' s',
    }
  }
}
