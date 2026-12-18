import type { SearchDocument } from './siteSearchRanking'

function forwardClues(doc: SearchDocument, allowed: Set<string>) {
  const clues = new Set<string>()
  for (const id of [doc.parentPlace, doc.relatedId, ...(doc.adjacentPlaces ?? [])]) {
    if (id && allowed.has(id)) clues.add(id)
  }
  if (doc.deck) clues.add('deck:' + doc.deck)
  if (doc.chapter !== null && !doc.id.startsWith('chapter:')) clues.add('chapter:' + doc.chapter)
  return addParent(doc, allowed, clues)
}
function addParent(doc: SearchDocument, allowed: Set<string>, clues: Set<string>) {
  if (doc.id.startsWith('page:') && doc.href.split('/').length > 2) {
    const parent = 'page:/' + doc.href.split('/')[1]
    if (allowed.has(parent)) clues.add(parent)
  }
  return clues
}

// Build this only after spoiler filtering. Reverse relations (a member of a
// faction, an event in a chapter) must never expose an unreadable source.
export function choiceLinks(group: SearchDocument[], visible: SearchDocument[]) {
  const links = new Map<string, Set<string>>()
  const allowed = new Set(visible.map((doc) => doc.id))
  for (const doc of group) {
    const clues = forwardClues(doc, allowed)
    links.set(doc.id, clues)
  }
  for (const doc of visible) {
    if (doc.relatedId) links.get(doc.relatedId)?.add(doc.id)
    if (doc.kind === 'event') links.get('chapter:' + doc.chapter)?.add(doc.id)
  }
  return Object.fromEntries([...links].map(([key, ids]) => [key, [...ids]]))
}
