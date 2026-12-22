import type { Revision } from '../registry'

type Check = Pick<Revision['hypotheses'][number], 'id' | 'claim' | 'test'>
// Omit since for a check available from the publication chapter.
export type Index = Record<
  string,
  { url: string; parentId: string; points: (Check & { since?: number })[] }
>
export type AtomicHypothesis = Check & { parentId: string; since: number }
