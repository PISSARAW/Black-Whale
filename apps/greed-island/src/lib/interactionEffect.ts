import type { CardId } from './island'

export type IslandInteraction = { kind: 'card-collected'; card: CardId } | { kind: 'seal-opened' }

export type IslandCue = IslandInteraction['kind'] | 'nen-song' | 'mermaid-song'
export type IslandEffect = IslandInteraction & { startsAt: number | null }

// Seconds relative to the first audible attack of each cue.
export const collectionTiming = { rise: 0.052, burst: 0.11, end: 0.43 }
export const sealTiming = { release: 0.24, clear: 0.66, end: 0.81 }

export function effectAge(effect: IslandEffect, now: number) {
  return effect.startsAt === null ? -1 : (now - effect.startsAt) / 1000
}

export function bridgeIsClear(open: boolean, effect: IslandEffect | undefined, now: number) {
  return open && (effect?.kind !== 'seal-opened' || effectAge(effect, now) >= sealTiming.clear)
}
