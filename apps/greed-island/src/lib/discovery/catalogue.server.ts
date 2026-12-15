import audit from '../../../../../docs/greed-island-cartes/audit-jouabilite.md?raw'
import { catalogue } from '../cards/catalogue'
import { questsById } from '../cards/quests/catalogue'
import { cardPath } from './pages'

export const cards = catalogue.filter((card) => card.category !== 'master')
export const publicCards = cards.map(({ id, name, aliases, category, rank }) => ({
  id,
  name,
  aliases,
  category,
  rank,
}))
export const paths = [
  '/',
  '/guide',
  '/cards',
  '/bestiaire',
  '/personnages',
  '/lieux',
  '/duo',
  ...cards.map((card) => cardPath(card.id)),
]

const observations = new Map<string, { method: string; result: string }>()
for (const line of audit.split('\n')) {
  const [, id, , method, result] = line.split('|').map((cell) => cell.trim())
  if (/^\d{3,5}$/.test(id ?? '') && method && result) observations.set(id, { method, result })
}

export function recordFor(id: string) {
  const index = cards.findIndex((card) => card.id === id)
  if (index < 0) return null
  const card = cards[index]
  const source = { specified: 'imposees', free: 'libres', spell: 'sorts', master: 'libres' }[
    card.category
  ]
  return {
    card,
    source,
    audit: observations.get(id),
    clue: questsById.get(id)?.steps[0]?.clue,
    previous: publicCards.at(index - 1)!,
    next: publicCards[(index + 1) % cards.length],
  }
}
