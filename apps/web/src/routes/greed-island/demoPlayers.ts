import { waypoints, type PlayableContest } from './course'
import {
  accompanimentSpellId,
  contactSpellId,
  guideSpellId,
  returnSpellId,
  type SpellId,
} from './masadora'

const demoPlayerIds = ['gon', 'antokibaRival', 'masadoraPlayer'] as const
export type DemoPlayerId = (typeof demoPlayerIds)[number]

export const demoPlayers: Record<
  DemoPlayerId,
  {
    name: string
    position: number
    prizes: Partial<Record<PlayableContest, number>>
    spells: Partial<Record<SpellId, number>>
  }
> = {
  gon: {
    name: 'Gon',
    position: waypoints.square,
    prizes: { september: 1 },
    spells: { [returnSpellId]: 1, [accompanimentSpellId]: 1 },
  },
  antokibaRival: {
    name: 'La concurrente d’Antokiba',
    position: waypoints.town,
    prizes: { january: 1 },
    spells: { [contactSpellId]: 1 },
  },
  masadoraPlayer: {
    name: 'Un joueur de Masadora',
    position: waypoints.masadora,
    prizes: { january: 2, february: 1 },
    spells: { [returnSpellId]: 2, [guideSpellId]: 1 },
  },
}

export const demoPlayerOptions = demoPlayerIds.map((id) => ({ id, ...demoPlayers[id] }))

export function restoreDemoPlayer(value: unknown): DemoPlayerId | null {
  return demoPlayerIds.find((id) => id === value) ?? null
}
