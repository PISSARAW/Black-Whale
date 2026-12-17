import { pages392 } from './timing-pages392.mjs'
import { pages389 } from './timing-pages389.mjs'
import { pages367 } from './timing-pages367.mjs'
import { pages398 } from './timing-pages398.mjs'
import { pages359 } from './timing-pages359.mjs'
import { pages368 } from './timing-pages368.mjs'
// Estimates only. The two sides of a spread are identified by reading order.
const pages = { ...pages392, ...pages389, ...pages367, ...pages398, ...pages359, ...pages368 }
export function attachReadings(rows) {
  for (const [id, [source, panels]] of Object.entries(pages)) {
    let lo = 0,
      hi = 0
    const offsets = []
    const lines = panels.map(([name, words, min, max]) => {
      const a = Math.max(words / 3, min),
        b = Math.max(words / 2, max)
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
