import type { Atlas } from '../types'
import { edition, places, type Note } from './model'
import { validate } from './validate'
export function draft(a: Atlas, input: Note) {
  const n = validate(a, input)
  if (n.kind === 'annotation') throw Error('Private')
  const url = new URL('https://github.com/PISSARAW/Black-Whale/issues/new')
  url.searchParams.set('title', '[Hunter Earth] ' + n.kind + ' · ' + n.place)
  const lines = [
    places(a).get(n.place),
    edition(a),
    n.chapter ? 'Ch. ' + n.chapter : '',
    n.point ? 'XY: ' + n.point.join(', ') : '',
    ...n.text.split(/\r\n?|\n/),
  ]
  url.searchParams.set('body', lines.map((l) => '    ' + l).join('\n'))
  return url.href
}
