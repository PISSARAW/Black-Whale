import { stories } from '../history/stories'
import type { Guide } from '../journey/guide.server'
import { earlier, guide, tower, event, point as p, trip } from './define.server'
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
function stages(name: string, stops: { id: string; ch: number }[]): Entry[] {
  return stops.flatMap((s) => {
    const site = Number(s.id.slice(3))
    const entry = p(site, s.ch)
    if (name === 'Gon' && (site === 44 || site === 45)) return [tower(entry, 'with-killua')]
    if (name !== 'Killua' || (site !== 44 && site !== 45)) return [entry]
    const current = tower(entry, 'with-gon')
    if (site !== 44) return [current]
    return [
      current,
      tower(
        guide(
          earlier(entry, { age: [6, 8] }),
          'Killua recalls entering at six and reaching floor 200 at eight.',
          'Kirua raconte être arrivé à six ans et avoir atteint le 200e étage à huit ans.',
        ),
        'childhood',
      ),
    ]
  })
}
export function friends(places: Guide) {
  const fr = stories(places, true)
  return stories(places, false).map(({ name, stops }, i) =>
    trip(name.toLowerCase(), [name, fr[i]!.name], [...stages(name, stops), ...extra[name]!]),
  )
}
