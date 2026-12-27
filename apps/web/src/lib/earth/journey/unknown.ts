import type { Sector } from './guide.server'
// The expedition affiliation does not imply a compass bearing.
export function unlocated(fr: boolean): Sector[] {
  return [
    {
      id: 'ai',
      chapter: 344,
      scene: 'springs',
      name: 'Ai · Minbo',
      note: fr
        ? 'Recherche de l’eau des trois origines. Direction inconnue. Les bassins illustrent une hypothèse.'
        : 'Search for the water of three origins. Bearing unknown. Pools are speculative.',
    },
    {
      id: 'zobae',
      chapter: 344,
      scene: 'ore',
      name: 'Zobae · Kukan’yu',
      note: fr
        ? 'Recherche du Metallion. Une déviation précède la contamination. Le lieu de récolte de la plante et celui de l’exposition sont distincts.'
        : 'Search for Metallion. Exposure followed a detour. The harvesting and exposure sites are distinct.',
    },
  ]
}
