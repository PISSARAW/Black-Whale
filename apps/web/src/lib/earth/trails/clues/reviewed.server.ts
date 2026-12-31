import { extract, type Line } from './extract'
import type { Entry } from '../types'
import { earlier, guide, point } from '../define.server'

// Publication requires a reviewed subject, location and localized description.
// Never promote runtime review results directly into a route.
export function account(
  line: Line,
  { actor, site, note }: { actor: string; site: number; note: [string, string] },
): Entry {
  const clue = extract(line)
  if (!clue || clue.actor !== actor || clue.site !== site)
    throw Error('Check Earth evidence ' + line.id)
  const entry = earlier(point(site, line.chapter), {
    age: clue.age,
    yearsEarlier: clue.yearsEarlier,
  })
  return { ...guide(entry, ...note), clue }
}
