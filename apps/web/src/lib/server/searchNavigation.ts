import { sectionOf } from '$lib/search/sections'
import { validNavigation } from '$lib/search/navigation'
import type { SearchDocument } from './siteSearchRanking'

interface Row {
  doc: SearchDocument
  score: number
}
function prefer(group: Row[], applies: (item: SearchDocument) => boolean) {
  const matches = group.filter(({ doc }) => applies(doc))
  return matches.length ? matches : group
}

function onDeck(doc: SearchDocument, deck: string) {
  return doc.deck === deck || doc.deck?.startsWith(deck + '-') === true
}

function nearby(group: Row[], source: SearchDocument | undefined, deck: string) {
  const level = deck || source?.deck
  if (!level) return group
  const sameDeck = prefer(group, (doc) => onDeck(doc, level))
  const area = source?.areaNames?.en
  return area ? prefer(sameDeck, (doc) => doc.areaNames?.en === area) : sameDeck
}

// Rank only already-visible, tied candidates. A navigation hint never
// changes the reader's limit, adds a result or supplies a citation.
export function navigationGroup(
  ranked: Row[],
  count: number,
  context: { nav?: string; visible: SearchDocument[]; chapterRange?: boolean },
) {
  const nav = validNavigation(context.nav)
  if (!nav || count < 2) return count
  const [key, deck, number] = nav.split('|')
  const section = key.split(':')[0]
  const source = context.visible.find((doc) => doc.id === key)
  const group = ranked.slice(0, count)
  let relevant = prefer(group, (doc) => doc === source)
  relevant = prefer(relevant, (doc) => sectionOf(doc) === section)
  relevant = nearby(relevant, source, deck)
  if (number && !context.chapterRange)
    relevant = prefer(relevant, (doc) => doc.chapter === Number(number))
  const chosen = new Set(relevant)
  ranked.splice(0, count, ...relevant, ...group.filter((row) => !chosen.has(row)))
  return relevant.length
}
