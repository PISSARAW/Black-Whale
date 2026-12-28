import { guide, point } from '../define.server'
import type { Entry, Trip } from '../types'

// The source chapter identifies a scene. The resolver can still hold its pin back.
export function scene(site: number, chapter: number, en: string, fr: string): Entry {
  return { ...guide(point(site, chapter), en, fr), sourceChapter: chapter }
}
function expand(key: string, e: Entry): Entry[] {
  const trio = ['gon', 'leorio', 'kurapika'].includes(key)
  if (trio && e.site === 22)
    return [
      e,
      scene(23, 5, 'A Kiriko guides the three to Zaban.', 'Un Kiriko conduit le trio à Zaban.'),
    ]
  if (e.site === 26 && (trio || key === 'killua' || key === 'hisoka' || key === 'arc-exam')) {
    const eggs = scene(
      28,
      12,
      'The airship takes the candidates to the mountain for the egg test.',
      'Le dirigeable conduit les candidats au mont pour l’épreuve des œufs.',
    )
    if (key === 'arc-exam') return [e]
    return [
      e,
      scene(
        27,
        11,
        'The second phase begins with the cooking test.',
        'La deuxième phase commence par l’épreuve de cuisine.',
      ),
      eggs,
    ]
  }
  if (key === 'arc-exam' && e.site === 27)
    return [
      e,
      scene(
        28,
        12,
        'Follow the candidates to the egg test.',
        'Suis les candidats jusqu’à l’épreuve des œufs.',
      ),
    ]
  if (key === 'netero' && e.site === 31)
    return [
      scene(
        27,
        12,
        'Netero intervenes after Menchi’s verdict.',
        'Netero intervient après la décision de Menchi.',
      ),
      scene(28, 12, 'Netero oversees the new test.', 'Netero supervise la nouvelle épreuve.'),
      e,
    ]
  return [e]
}
export function audited(trip: Trip): Trip {
  return { ...trip, entries: trip.entries.flatMap((e) => expand(trip.key, e)) }
}
