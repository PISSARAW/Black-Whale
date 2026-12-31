import { foldSearch, searchWords } from '@black-whale/archive/search/text'
import { groups, nameOf, type Evidence, type Witness } from './types'
const ignored = new Set(
  (
    'compare comparer comparaison versus vs sait sais savait savent connait connaissent su vu appris apprend temoins sujet information informations fait faits secret secrets chapitre chap chapitres ch lecteur son sa cette aux leur lui cet quels qui fin concernant propos par depuis jusqu il au en ce entre comment pour selon qu revelation revelations seulement seul ' +
    'know knows did does knew what about has his her their fact facts have this by through chapter scene learned heard seen told in at learn reader only'
  ).split(' '),
)
export function question(text: string) {
  const clean = foldSearch(text)
  const match = clean.match(/(?:^| )(?:chapter|chapitre|chap|ch) *(\d{1,3})(?: |$)/)
  const words = searchWords(clean.replace(match?.[0] ?? '', ' ')).filter((w) => !ignored.has(w))
  return {
    words,
    at: match ? Number(match[1]) : undefined,
    secret: /\bsecrets?\b/.test(clean),
    reader: /\b(?:lecteur|reader)\b/.test(clean),
  }
}
function searchable(e: Evidence) {
  return foldSearch(
    [
      e.actor?.name,
      e.informant?.name,
      e.storyLabel,
      e.label,
      e.fact,
      e.chapter,
      ...(groups[e.actor?.group ?? 'reader'] ?? []),
    ].join(' '),
  )
}
export function lookup(text: string, entries: Evidence[], people: Witness[]) {
  const query = question(text)
  const subject = foldSearch(text).split(
    /\b(?:about|sur|concernant|a propos de|que sait il de)\b/,
  )[0]
  const terms = new Set(subject.split(' '))
  const names = people.filter((w) =>
    query.words.some((word) => terms.has(word) && foldSearch(nameOf(w)).split(' ').includes(word)),
  )
  const remaining = query.words.filter(
    (word) => !names.some((w) => foldSearch(nameOf(w)).split(' ').includes(word)),
  )
  const matches = (e: Evidence) => {
    if (query.at !== undefined && e.revealed > query.at) return false
    if (query.reader && e.actor) return false
    if (query.secret && !e.secret) return false
    if (names.length && !names.some((w) => w.id === e.actor?.id)) return false
    const words = searchable(e)
    return remaining.every((w) => words.includes(w))
  }
  return { ...query, names, remaining, hits: entries.filter(matches) }
}
