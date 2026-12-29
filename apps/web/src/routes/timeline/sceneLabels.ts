import type { Scene } from './navigation'
export function isInactiveUse(use: Scene['event']['abilityUses'][number]) {
  return use.status === 'FAILED' || use.status === 'PREVENTED' || use.status === 'EXPLAINED'
}
