import type { InfiltrationState, WitnessId } from './state'

export interface HatsuIntelEntry {
  witnessId: WitnessId
  spaceId: string
  reporting: boolean | null
}

/** Intelligence from the active manifestation, even when the target is off-screen. */
export function hatsuIntel(state: InfiltrationState): HatsuIntelEntry[] {
  const effect = state.hatsu.effect
  if (!effect || (effect.expiresAt !== undefined && effect.expiresAt <= state.clock)) return []
  switch (effect.kind) {
    case 'attached-owl':
    case 'blood-tracker':
      return state.witnesses
        .filter((witness) => witness.id === effect.witnessId)
        .map((witness) => ({
          witnessId: witness.id,
          spaceId: witness.spaceId,
          reporting: effect.kind === 'attached-owl' ? witness.belief.reported : null,
        }))
    case 'paper-network':
      return state.witnesses
        .filter((witness) => witness.spaceId === effect.spaceId)
        .map((witness) => ({
          witnessId: witness.id,
          spaceId: witness.spaceId,
          reporting: null,
        }))
    default:
      return []
  }
}
