import { selectedGumLink } from './bungeeNetwork'
import { hisokaAiSlots } from './hisokaAi'
import type { ArsenalAiContext } from './arsenalAiTypes'
import type { MoveSlot } from './types'

export function hisokaSlots(context: ArsenalAiContext): readonly MoveSlot[] {
  const { state, roll, gap } = context
  const link = selectedGumLink(state, 'opponent')
  if (link && link.target.kind !== 'fighter') return []
  if (!link && !state.opponent.textureSurprise && roll > 0.85 && gap > 10) return ['downSpecial']
  return hisokaAiSlots(context)
}
