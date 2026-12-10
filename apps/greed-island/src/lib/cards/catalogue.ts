import specifiedSource from '../../../../../docs/greed-island-cartes/imposees.md?raw'
import spellSource from '../../../../../docs/greed-island-cartes/sorts.md?raw'
import freeSource from '../../../../../docs/greed-island-cartes/libres.md?raw'

export type Category = 'specified' | 'spell' | 'free' | 'master'
export type Card = {
  id: string
  name: string
  aliases: string
  category: Category
  rank: string
  limit: number
  effect: string
  detail: string
  spellClass?: string
}

export const categories: Record<Category, string> = {
  specified: 'Poches imposées',
  spell: 'Sorts',
  free: 'Cartes libres',
  master: 'Maîtres du jeu',
}

function parseCard(row: string[], category: Category): Card {
  const [number, label, stats, first, second = '', third = ''] = row
  const [name, ...aliases] = label.split(' · ')
  const [rank, cap] = stats.split(' · ')
  const parsed = Number.parseInt(cap, 10)
  const spell = category === 'spell'
  return {
    id: number.split(' / ')[0],
    name,
    aliases: [...aliases, ...(number.includes(' / ') ? [number.split(' / ')[1]] : [])].join(' · '),
    category,
    rank,
    limit: Number.isFinite(parsed) ? parsed : Infinity,
    effect: spell ? second : category === 'master' ? second : first,
    detail: spell ? third : category === 'master' ? stats : second,
    spellClass: spell ? first : undefined,
  }
}

function readTable(source: string, category: Category) {
  return source.split('\n').flatMap((line) => {
    const cells = line
      .split('|')
      .slice(1, -1)
      .map((cell) => cell.trim())
    const pattern = category === 'master' ? /^-\d{3}$/ : /^\d{3,5}(?: \/ \d{3,5})?$/
    if (!pattern.test(cells[0] ?? '') || cells.length < 4) return []
    return [parseCard(cells, category)]
  })
}

export const catalogue = [
  ...readTable(specifiedSource, 'specified'),
  ...readTable(spellSource, 'spell'),
  ...readTable(freeSource, 'free'),
  ...readTable(freeSource, 'master'),
]

export const cardsByNumber = new Map(catalogue.map((card) => [card.id, card]))
export const spells = catalogue.filter((card) => card.category === 'spell')
export const imposed = catalogue.filter((card) => card.category === 'specified')

export function titleOf(id: string) {
  return cardsByNumber.get(id)?.name ?? id
}

export function acceptsRecycle(card: Card) {
  return ['H', 'G', 'F', 'E', 'D', 'C'].includes(card.rank) && card.category !== 'spell'
}
