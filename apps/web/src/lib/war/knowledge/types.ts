export type Witness = { id: string; name: string; group: string; collective?: boolean }
export type Nature = 'observed' | 'reported' | 'inferred' | 'reader'
export type Evidence = {
  id: string
  topic: string
  label: string
  story: string
  storyLabel: string
  secret: boolean
  actor: Witness | null
  informant?: Witness
  chapter: number
  revealed: number
  state: Nature
  fact: string
  eventId: string
  source: { kind: 'chapter' | 'event'; href: string; label: string }
}
export type Item = Evidence & { actor: Witness }
export type Archive = {
  actor: string
  actors: Witness[]
  unavailable: boolean
  facts: { id: string; label: string; edges: Item[] }[]
  reader: Evidence[]
}
export type Range = { since: number; chapter: number; max: number; query: string }
export type View = 'pov' | 'compare' | 'matrix'
export type Shelf = 'all' | 'secrets' | 'reader' | 'shared'
export const shelves = {
  all: ['All facts', 'Tous les faits'],
  secrets: ['Secrets', 'Secrets'],
  shared: ['Shared facts', 'Faits partagés'],
  reader: ['Reader only', 'Révélations du lecteur'],
}
export const groups: Record<string, [string, string]> = {
  woble: ['Woble’s guard', 'Garde de Woble'],
  kakin: ['Kakin royal family', 'Famille royale de Kakin'],
  hunters: ['Hunter Association', 'Association des Hunters'],
  army: ['Royal Army', 'Armée royale'],
  tserriednich: ['Fourth prince’s guard', 'Garde du 4ᵉ prince'],
  benjamin: ['First prince’s guard', 'Garde du 1ᵉʳ prince'],
  spiders: ['Phantom Troupe', 'Brigade fantôme'],
  xi: ['Xi-Yu', 'Xi-Yu'],
  heil: ['Heil-Ly', 'Heil-Ly'],
  court: ['Royal households', 'Maisons royales'],
  reader: ['Reader', 'Lecteur'],
}
export const observer = (e: Evidence) => e.actor?.id ?? 'reader'
export const nameOf = (w: Witness) => w.name.replace(/ Hui Guo Rou$/, '')
export function shortName(w: Witness, fr: boolean) {
  if (w.id === 'phantom-troupe') return fr ? 'Brigade' : 'Troupe'
  if (w.id === 'class-envoys') return fr ? 'Envoyés' : 'Envoys'
  return nameOf(w).split(' ')[0]
}
export const unique = <T>(values: T[]) => [...new Set(values)]
export const sceneTime = (e: Evidence) => '/timeline?chapter=' + e.chapter + '#event-' + e.eventId
