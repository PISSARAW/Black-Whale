import { contracts, inZone, type ObjectiveId, type ObjectiveState } from './objectives'
import type { CombatState } from '../combat/types'
import { distance, facing } from './sceneGeometry'

export function briefing(id: ObjectiveId, fr: boolean) {
  const item = contracts[id]
  const limit = fr ? 'Échec à 5 points adverses.' : 'Lose if the rival scores 5 points.'
  return (
    item.title[fr ? 0 : 1] +
    ' · ' +
    item.seconds +
    ' s · ' +
    item.instruction[fr ? 0 : 1] +
    ' ' +
    limit
  )
}
const results = {
  defeat: ['Défaite', 'Defeat'],
  timeout: ['Temps écoulé', 'Time expired'],
  breach: ['Balise perdue', 'Beacon lost'],
  points: ['L’adversaire a marqué 5 points', 'Rival scored 5 points'],
  target: ['Adversaire éliminé · objectif manqué', 'Rival eliminated · objective failed'],
  neutralized: ['Menace neutralisée', 'Threat neutralized'],
}
export function conclusion(goal: ObjectiveState, fr: boolean) {
  const key = goal.reason
  return (!key || key === 'success' ? contracts[goal.id].success : results[key])[fr ? 0 : 1]
}
export function instruction(state: CombatState, fr: boolean) {
  const goal = state.objective!
  if (goal.id === 'escape')
    return fr ? 'Sortie dorée → Traverse arrière' : 'Gold exit → Aft passage'
  if (goal.id === 'endurance') return fr ? 'Reste en jeu jusqu’à zéro' : 'Stay in until zero'
  if (goal.id === 'protection') return beacon(state, fr)
  if (goal.contactUntil < state.clock && state.opponent.bound <= 0)
    return fr ? 'Touche ou immobilise la cible' : 'Hit or restrain the target'
  return fr ? 'Reste à moins de 2,5 m' : 'Stay within 2.5 m'
}
function beacon(state: CombatState, fr: boolean) {
  const goal = state.objective!
  const from = state.player.position
  if (inZone(state, from, goal.origin)) return fr ? 'Balise couverte' : 'Beacon covered'
  const angle = state.player.facing - facing(from, goal.origin)
  const arrow = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][
    ((Math.round((angle * 4) / Math.PI) % 8) + 8) % 8
  ]
  return (
    (fr ? 'Retour à la balise ' : 'Return to beacon ') +
    arrow +
    ' ' +
    distance(from, goal.origin).toFixed(1) +
    ' m'
  )
}
