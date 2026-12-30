import { createHash } from 'node:crypto'
import { movements } from '$lib/server/warPeople'
import type { Locale } from '$lib/i18n/config'
import type { Item } from '$lib/alerts/model'

export async function reports(chapter: number, locale: Locale): Promise<Item[]> {
  const { hits } = await movements({ chapter, since: 340, locale, query: '', actor: '', room: '' })
  const fr = locale === 'fr'
  return hits.map((stop) => {
    const { id, name, order, location, door, place } = stop
    const code = location.match(/^tier-([1-5])(?:-|$)/)?.[1]
    const deck = code ? Number(code) : undefined
    const label = door ? (fr ? 'Devant la chambre ' : 'Outside room ') + door : place
    const caution = stop.probable
      ? 'Probable'
      : stop.lastKnown
        ? fr
          ? 'Dernière position connue'
          : 'Last known position'
        : ''
    const level = deck ? (fr ? 'Pont ' : 'Deck ') + deck : ''
    const path = '/war/movements?' + new URLSearchParams({ follow: id, stop: id + '.' + order })
    return {
      kind: 'movement',
      passenger: { id, name, order, deck },
      chapter: Math.floor(stop.chapter),
      title: [name, label, caution].filter(Boolean).join(' · '),
      text: level,
      path,
      token: createHash('sha256')
        .update(JSON.stringify([id, stop.chapter, order, location, door]))
        .digest('hex')
        .slice(0, 24),
    }
  })
}
