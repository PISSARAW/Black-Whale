import {
  aiai,
  antokiba,
  dorias,
  masadora,
  rubicuta,
  shiso,
} from '@black-whale/island-kit/geography'

export const roamingRivals = [
  {
    id: 'nara',
    name: 'Nara',
    city: 'start',
    inventory: ['1006', '1006', '1003', '1027', '607', '15979', '21987', '23665'],
  },
  {
    id: 'soren',
    name: 'Soren',
    city: 'start',
    inventory: ['1006', '1006', '607', '15980', '21983', '23670'],
  },
]

export const rivalStops = [
  { id: 'start', name: 'Shiso', point: shiso },
  { id: '12', name: 'Antokiba', point: antokiba },
  { id: '18', name: 'Masadora', point: masadora },
  { id: '13', name: 'Rubicuta', point: rubicuta },
  { id: '21', name: 'Dorias', point: dorias },
  { id: '23', name: 'Aiai', point: aiai },
]

const phases = ['rest', 'walk', 'trade', 'duel'] as const
export type RivalLife = {
  stop: number
  round: number
  phase: (typeof phases)[number]
  since: number
  until: number
  action?: string
}

export function roamingRival(id: string) {
  return roamingRivals.some((rival) => rival.id === id)
}

export function restoreRivalLife(input: unknown): RivalLife | undefined {
  if (!input || typeof input !== 'object') return
  const { stop, round, phase, since, until, action } = input as Partial<RivalLife>
  if (typeof stop !== 'number' || !Number.isInteger(stop) || !rivalStops[stop]) return
  if (typeof round !== 'number' || !Number.isSafeInteger(round) || round < 0) return
  const restorePhase = () => {
    if (typeof phase !== 'string' || !phases.includes(phase)) return
    const restoreSchedule = () => {
      if (
        typeof since !== 'number' ||
        typeof until !== 'number' ||
        !Number.isSafeInteger(since) ||
        !Number.isSafeInteger(until) ||
        until < since
      )
        return
      return {
        stop,
        round,
        phase,
        since,
        until,
        action: typeof action === 'string' ? action : undefined,
      }
    }
    return restoreSchedule()
  }
  return restorePhase()
}
