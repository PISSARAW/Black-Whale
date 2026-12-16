import type { ChallengeObjective } from './types'

type ObjectiveLabels = Record<'win' | 'accuracy' | 'aura' | 'blocks' | 'use', string>

export function arenaObjective(objective: ChallengeObjective, labels: ObjectiveLabels): string {
  if (objective.kind === 'win') return labels.win
  if (objective.kind === 'accuracy')
    return `${labels.accuracy} ≥ ${Math.round(objective.minimum * 100)}%`
  if (objective.kind === 'aura') return `${labels.aura} ≥ ${objective.minimum}`
  if (objective.kind === 'blocks') return `${labels.blocks} × ${objective.count}`
  return `${labels.use} ${objective.action} × ${objective.count}`
}
