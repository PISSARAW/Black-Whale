import type { FightState } from '@black-whale/clash/types'

declare module '@black-whale/clash/types' {
  interface FightState {
    /** A local rehearsal is never a career result or an authoritative PvP match. */
    replayPractice?: { source: string; packet: number }
  }
}

export function canPracticeReplay(state: FightState): boolean {
  return (
    state.phase === 'fighting' &&
    !state.forecastSimulation &&
    !state.pvpSeat &&
    !state.spectatorView &&
    !state.teamMatch
  )
}

/** Clone the real simulation, including commitments and RNG; never copy the displayed vision. */
export function practiceReplay(
  state: FightState,
  source: string,
  packet: number,
): FightState | null {
  if (!canPracticeReplay(state)) return null
  const practice = structuredClone(state)
  // Rehearsals use local versus rules, so an experimental bonus must not persist.
  if (practice.player.seiyaku?.labReward) practice.player.seiyaku = undefined
  return {
    ...practice,
    mode: 'versus-local',
    training: undefined,
    replayPractice: { source, packet },
  }
}
