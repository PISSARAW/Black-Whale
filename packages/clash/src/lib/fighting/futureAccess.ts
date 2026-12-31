import { voluntaryNenAvailable } from './nenAccess'
import type { ArcadeFighter } from './types'

export function futureNenAvailable(fighter: ArcadeFighter): boolean {
  return voluntaryNenAvailable(fighter, { allowVoluntaryZetsu: true, requireReserve: true })
}

export function futureMoveResources(fighter: ArcadeFighter, moveId: string): boolean | null {
  if (fighter.id !== 'tserriednich' || !moveId.startsWith('tserriednich:')) return null
  if (!['tserriednich:neutralSpecial', 'tserriednich:finisher'].includes(moveId)) return null
  return futureNenAvailable(fighter)
}
