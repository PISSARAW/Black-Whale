import { fightingHatsuAction } from '../../combat/fightingHatsu'
import { targetIssue } from '../../combat/hatsuRules'
import type { CombatAction, CombatState } from '../../combat/types'

const messages = {
  troupe: ['Ciblez un membre de la Brigade', 'Only targets Troupe members'],
  down: ['Vous devez être à terre', 'You must be down'],
  loan: ['Volez d’abord une capacité', 'Steal an ability first'],
  range: ['Hors de portée · rapprochez-vous', 'Out of range · move closer'],
  wall: ['Obstacle · dégagez la ligne de vue', 'Blocked · get a clear view'],
  hidden: ['Activez Gyo pour observer', 'Use Gyo to observe'],
  zetsu: ['Passez en Zetsu', 'Enter Zetsu'],
  observe: ['Attendez une technique adverse', 'Wait for an enemy ability'],
  warning: ['Avertissement · relancez sous 4 s', 'Warning · recast within 4 s'],
  ready: ['Prêt · relancez sous 2 s', 'Ready · recast within 2 s'],
}
export function hatsuFeedback(before: CombatState, action: CombatAction, after: CombatState) {
  const cast = action.type === 'FIGHTING_MOVE' ? fightingHatsuAction(before, action) : action
  if (cast?.type !== 'HATSU' && cast?.type !== 'PREPARE_HATSU') return null
  if (before.player === after.player) {
    const issue = targetIssue(before, cast)
    if (issue) return messages[issue]
    if (cast.type === 'PREPARE_HATSU') return preparationIssue(before, cast.hatsuId)
    return null
  }
  return success(after, cast)
}

function success(
  after: CombatState,
  cast: Extract<CombatAction, { type: 'HATSU' | 'PREPARE_HATSU' }>,
) {
  if (cast.type === 'PREPARE_HATSU') {
    if (cast.hatsuId === 'parallel-future') return messages.ready
    const n = after.player.hatsuPreparation?.observations
    return ['Analyse ' + n + '/3', 'Analysis ' + n + '/3']
  }
  if (cast.hatsuId === 'cross-game' && after.player.hatsuSequence?.id === 'cross-game')
    return messages.warning
  return null
}
function preparationIssue(state: CombatState, id: string) {
  if (id === 'parallel-future' && state.player.mode !== 'zetsu') return messages.zetsu
  if (id === 'rihan-predator' && !state.lastHatsuBySide.opponent) return messages.observe
  return null
}
