import type { Locale } from '$lib/i18n/config'
import type { Journey } from '$lib/server/journeyCatalog'

type Place = Journey['place'] | [null, null, string, string]
const places = {
  departure: [null, null, 'Black Whale · Departure', 'Black Whale · Départ'],
  corridor: [1, 'tier-1-royal-residential-sector', 'Royal corridor', 'Couloir royal'],
  boats: [1, 'lifeboats', 'Lifeboat deck', 'Pont des canots de sauvetage'],
  tunnel: [null, null, 'Black Whale · Return', 'Black Whale · Retour à bord'],
  threshold: [3, 'room-3101', 'Room 3101', 'Chambre 3101'],
  hideout: [2, 't2-vip', 'Heil-Ly hideout', 'Cachette des Heil-Ly'],
  deck: [1, 'tier-1-exterior-main-deck', 'Exterior deck', 'Pont extérieur'],
} satisfies Record<string, Place>
export type Stop = keyof typeof places

export function stagePlace(place: Place | Stop, eventId: string, locale: Locale) {
  const [tier, location, en, fr] = typeof place === 'string' ? places[place] : place
  const query = new URLSearchParams()
  if (tier && location) {
    query.set('tier', 'tier-' + tier)
    query.set('location', location)
  }
  query.set('eventId', eventId)
  const prefix = tier ? (locale === 'fr' ? 'Pont ' : 'Tier ') + tier + ' · ' : ''
  return { map: '/ship?' + query, place: prefix + (locale === 'fr' ? fr : en) }
}
