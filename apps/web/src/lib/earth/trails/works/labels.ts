import type { Step, Work } from '../types'
export type Shelf = Work | 'manga'
export function labels(fr: boolean): Record<Shelf, string> {
  return {
    manga: fr ? 'Manga principal' : 'Main manga',
    'volume-zero': fr ? 'Volume 0 · Souvenirs de Kurapika' : 'Volume 0 · Kurapika’s Memories',
    'hisoka-past': fr ? 'Récit de Sui Ishida · Le passé d’Hisoka' : 'Sui Ishida · Hisoka’s Past',
    'phantom-rouge': fr ? 'Film · Phantom Rouge' : 'Film · Phantom Rouge',
    'last-mission': fr ? 'Film · The Last Mission' : 'Film · The Last Mission',
    'anime-1999': fr ? 'Anime 1999 · Examen Hunter' : '1999 anime · Hunter Exam',
  }
}
export function reference(s: Step) {
  return s.reference ?? 'Ch. ' + s.ch
}
