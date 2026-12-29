import type { NenTransit } from '@black-whale/world-model'
import type { RouteAtlas } from '$lib/shipRoutes'

export function missingPassage(atlas: RouteAtlas, pair: { from: string; to: string }, fr: boolean) {
  const end = Number(pair.to)
  const exitOnly = atlas.exitOnly === atlas.places[end].location
  if (exitOnly)
    return fr
      ? 'À cette scène, on peut quitter cette pièce mais pas y entrer.'
      : 'At this scene the room can be left but not entered.'
  if (atlas.restricted)
    return fr
      ? 'Aucune liaison documentée à votre limite de lecture.'
      : 'No connection documented within your reading limit.'
  return unknownPassage(atlas, pair, fr)
}

function unknownPassage(atlas: RouteAtlas, pair: { from: string; to: string }, fr: boolean) {
  const end = Number(pair.to)
  const hasEdge = (id: number) => atlas.edges.some(([a, b]) => a === id || b === id)
  if (!hasEdge(end))
    return fr
      ? 'Le plan ne montre aucune entrée pour cette destination.'
      : 'The plan shows no entrance to this destination.'
  if (!hasEdge(Number(pair.from)))
    return fr
      ? 'Le plan ne montre aucune sortie depuis le départ.'
      : 'The plan shows no exit from this starting point.'
  if (atlas.places[Number(pair.from)].deck !== atlas.places[end].deck)
    return fr
      ? 'Aucune liaison permanente connue ne relie ces deux secteurs. Les passerelles rétractables sont exclues.'
      : 'No known permanent link connects these areas. Retractable gangways are excluded.'
  return fr
    ? 'Aucun passage connu ne relie ces secteurs sur le plan actuel.'
    : 'No known passage connects these areas on the current plan.'
}

export type Note = Pick<NenTransit, 'abilityId' | 'chapter' | 'status' | 'kind'> & { name: string }
export function duration(seconds: number) {
  if (seconds === 0) return '0 s'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return [h && h + ' h', m && m + ' min', s && s + ' s'].filter(Boolean).join(' ')
}
export function isIsolation(note: Pick<Note, 'abilityId' | 'status'>) {
  return note.abilityId === 'marayam-guardian-isolation' && note.status === 'ACTIVATED'
}
export function describe(note: Note, fr: boolean) {
  if (note.status === 'AVAILABLE')
    return fr ? 'Capacité connue, utilisation non établie.' : 'Known ability, use unconfirmed.'
  if (isIsolation(note))
    return fr
      ? 'Chambre 1013 isolée. On peut en sortir, mais l’entrée mène à une copie vide.'
      : 'Room 1013 is isolated. Occupants can leave, but entry leads to an empty copy.'
  if (note.status === 'ACTIVATED')
    return fr
      ? 'Espace de Nen actif. Aucun trajet individuel déduit.'
      : 'Nen space active. No individual journey inferred.'
  if (note.kind === 'TELEPORTATION')
    return fr
      ? 'Téléportation attestée. Destination indéterminée.'
      : 'Teleportation attested. Destination unknown.'
  return fr
    ? 'Passage par un espace de Nen attesté pour cette scène.'
    : 'Travel through a Nen space is documented for this scene.'
}
