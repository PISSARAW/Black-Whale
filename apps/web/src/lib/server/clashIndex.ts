import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import { readFirstAppearanceChapter, type CatalogCharacterRecord } from './character-profile'
import { directoryChapter } from './readingGuide'
import type { SearchDocument } from './siteSearchRanking'

function reveal(person: CatalogCharacterRecord) {
  const first = readFirstAppearanceChapter(person)
  const named = directoryChapter(person)
  return first && named ? Math.max(first, named) : null
}
export function clashPath(person: CatalogCharacterRecord, limit: number | null) {
  const chapter = reveal(person)
  if (limit !== null && (!chapter || chapter > limit)) return
  const fighter = FIGHTING_ROSTER.find((f) => f.modelId === person.id)
  return fighter ? '/clash/' + fighter.id : undefined
}

export function clashDocuments(people: CatalogCharacterRecord[]): SearchDocument[] {
  const byId = new Map(people.map((person) => [person.id, person]))
  return FIGHTING_ROSTER.map((fighter) => {
    const person = byId.get(fighter.modelId)
    const chapter = person ? reveal(person) : null
    const title = 'Black Whale Clash · ' + fighter.name
    const href = '/clash/' + fighter.id
    return {
      id: 'page:' + href,
      kind: 'page',
      title,
      titleEn: title,
      titleFr: title,
      href,
      chapter,
      onlyUncapped: chapter === null,
      aliases: ['Clash ' + fighter.name, fighter.name + ' Clash'],
      text: 'fighter controls moves commandes combattant techniques',
      excerpt: 'Game controls and frame data',
      excerptFr: 'Commandes et temps de combat du jeu',
      category: 'none',
      dated: true,
    }
  })
}
