import { sectionOf } from './sections'
import type { SearchResult } from './types'
import type { Locale } from '$lib/i18n/config'

const types = {
  character: ['Character', 'Personnage'],
  place: ['Place', 'Lieu'],
  ability: ['Nen ability', 'Capacité de Nen'],
  faction: ['Faction', 'Faction'],
  film: ['Film', 'Film'],
  game: ['Game', 'Jeu'],
  page: ['Tool', 'Outil'],
  chapter: ['Chapter', 'Chapitre'],
  event: ['Event', 'Événement'],
  all: ['Result', 'Résultat'],
}

// The deck and title alone do not distinguish these spaces on the ship plan.
const landmarks = new Map([
  ['place:tier-2-vip-witness-protection-area', ['Deck plan', 'Plan du pont']],
  ['place:tier-2-ministry-of-justice-witness-protection', ['VIP suite', 'Suite VIP']],
  ['place:tier-1-royal-approach', ['Corridor outside the hall', 'Couloir devant la salle']],
  ['place:tier-1-banquet-hall-vestibule', ['Double-door entrance', 'Sas à doubles portes']],
])

export function landmarkLabel(item: SearchResult, locale: Locale) {
  if (item.id.startsWith('place:earth:sector-'))
    return locale === 'fr' ? 'Secteur d’expédition' : 'Expedition sector'
  return landmarks.get(item.id)?.[locale === 'fr' ? 1 : 0]
}

export function resultMeta(item: SearchResult, locale: Locale) {
  const section = sectionOf(item)
  const fr = locale === 'fr'
  const labels = [types[section][fr ? 1 : 0]]
  const edition = item.href.match(/^\/([a-z-]+)\/black-whale\//)?.[1]
  if (edition) labels.push(edition.toUpperCase())
  if (item.deck) labels.push((fr ? 'Pont ' : 'Tier ') + item.deck)
  const landmark = landmarkLabel(item, locale)
  if (landmark) labels.push(landmark)
  if (item.area) labels.push(item.area)
  if (item.chapter !== null && section !== 'chapter') labels.push('Ch. ' + item.chapter)
  return labels.join(' · ')
}
