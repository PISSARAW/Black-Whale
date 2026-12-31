import type { InfiltrationState, Witness } from './state'
const witnessActions = new Set([
  'secret-window',
  'surveillance-paper-dolls',
  'bloody-mary',
  'body-and-soul',
])
export function needsWitness(id: string) {
  return witnessActions.has(id)
}
export function selectableWitnesses(game: InfiltrationState) {
  const id = game.hatsu.id
  if (!needsWitness(id) && id !== 'skill-hunter' && id !== 'stealth-dolphin') return []
  return game.witnesses.filter((w) => w.spaceId === game.player.spaceId)
}
export function currentAcquisition(state: InfiltrationState) {
  const progress = state.social?.acquisition
  if (
    !progress ||
    progress.witnessId !== state.hatsu.targetWitnessId ||
    progress.abilityId !== state.social?.borrowSelection
  )
    return
  if (state.hatsu.id === 'skill-hunter' && state.clock - progress.started >= 3600) return
  return progress
}

export function targetedWitness(state: InfiltrationState): Witness | undefined {
  return state.witnesses.find((witness) => witness.id === state.hatsu.targetWitnessId)
}
