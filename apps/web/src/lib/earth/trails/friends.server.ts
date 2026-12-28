import { stories } from '../history/stories'
import type { Guide } from '../journey/guide.server'
import { event, point as p, trip } from './define.server'
import type { Entry } from './types'
const boarding = event(p(115, 359), 'ch-359-ship-departs')
const extra: Record<string, Entry[]> = {
  Gon: [p(82, 188), p(84, 190), p(98, 318), p(105, 339), p(108, 339)],
  Killua: [p(82, 188), p(84, 190), p(98, 318), p(43, 324), p(105, 339)],
  Kurapika: [
    p(104, 343, 'context'),
    boarding,
    event(p(116, 366), 'ch-366-the-fourteen-suites-one-by-one'),
  ],
  Leorio: [p(104, 339), p(105, 339), boarding],
}
export function friends(places: Guide) {
  const fr = stories(places, true)
  return stories(places, false).map(({ name, stops }, i) =>
    trip(
      name.toLowerCase(),
      [name, fr[i]!.name],
      [...stops.map((s) => p(Number(s.id.slice(3)), s.ch)), ...extra[name]!],
    ),
  )
}
