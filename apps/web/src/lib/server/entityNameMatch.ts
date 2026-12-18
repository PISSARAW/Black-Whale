import { spellingDistance, titleDistance } from '$lib/search/spelling'

// These words describe a role or a search category, even when they occur
// in a localized title such as “Assassin inconnu”.
const generic = new Set(
  'unknown inconnu assassin user utilisateur announcer annonceur prince princess princesse queen reine salle salles lieu lieux room rooms place places chambre chambres nen faction factions ability abilities pouvoir pouvoirs capacite capacites groupe groupes'.split(
    ' ',
  ),
)

// At equal edit distance, a complete name beats a word in a longer label.
// A word match lets 'Mizaistom' find 'Mizaistom Nana' without a curated alias.
export function nameScore(
  titles: string[],
  input: { query: string; terms: string[]; suggest: boolean },
  ceiling: number,
) {
  const { query: name, terms } = input
  const compare = input.suggest ? titleDistance : spellingDistance
  if (titles.includes(name)) return 0
  if (generic.has(name)) return Infinity
  let best = Infinity
  for (const title of titles) {
    const words = title.split(' ')
    if (terms.every((term) => words.includes(term))) return 1
    const limit = Math.floor(Math.min(best, ceiling) / 2)
    const full = compare(name, title, limit)
    best = Math.min(best, full * 2)
    if (terms.length === 1 && words.length > 1) {
      for (const word of words) {
        best = Math.min(best, spellingDistance(name, word, limit) * 2 + 3)
      }
    }
  }
  return best
}
