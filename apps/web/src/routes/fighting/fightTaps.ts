import type { FightInput, FightSide } from '@black-whale/clash/types'

const taps = ['jump', 'burst', 'kameo', 'context'] as const
/** Keep short presses across render-only frames without prolonging direction or guard. */
export function createFightTaps() {
  const pending = { player: new Set<keyof FightInput>(), opponent: new Set<keyof FightInput>() }
  function change(
    side: FightSide,
    input: FightInput,
    { key, active }: { key: keyof FightInput; active: boolean },
  ) {
    if (active && taps.some((tap) => tap === key)) pending[side].add(key)
    return { ...input, [key]: active }
  }
  function sample(side: FightSide, input: FightInput, tick: boolean) {
    const held = pending[side]
    if (!tick) {
      for (const key of taps) if (input[key]) held.add(key)
      return input
    }
    if (!held.size) return input
    const result = { ...input }
    for (const key of held) result[key] = true
    held.clear()
    return result
  }
  return {
    change,
    sample,
    clear() {
      pending.player.clear()
      pending.opponent.clear()
    },
  }
}
