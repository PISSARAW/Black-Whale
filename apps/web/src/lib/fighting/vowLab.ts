import { nenContractBreached, validateNenContract } from '@black-whale/clash/nenContract'
import { canSpeak } from '@black-whale/clash/saiyuSenses'
import {
  seiyakuNenContract,
  swearSeiyaku,
  type SeiyakuKind,
  type LabReward,
} from '@black-whale/clash/seiyaku'
import type { FightState } from '@black-whale/clash/types'

export const restrictions = {
  speed: ['Sans Ken · 10 s', 'No Ken · 10 s'],
  aggression: [
    'Recul limité à 10 images consécutives · 8 s',
    'Retreat for at most 10 consecutive frames · 8 s',
  ],
  blind: ['Sans Gyo · jusqu’à la fin de la manche', 'No Gyo · until round end'],
} satisfies Record<SeiyakuKind, string[]>

export const rewards = {
  'transfer-speed': ['Transfert de Ryu accéléré', 'Faster Ryu transfers'],
  'hatsu-power': ['Puissance du Hatsu +25 %', 'Hatsu power +25%'],
  'hatsu-discount': ['Coût du Hatsu −25 %', 'Hatsu cost −25%'],
} satisfies Record<LabReward, string[]>

export const penalties = {
  speed: ['Aura épuisée et Zetsu forcé', 'Aura depleted and forced Zetsu'],
  aggression: ['On scellé pendant 3 s', 'On sealed for 3 s'],
  blind: ['Seuil de sortie du Zetsu doublé', 'Double Zetsu recovery threshold'],
} satisfies Record<SeiyakuKind, string[]>

export interface VowChoice {
  kind: SeiyakuKind
  reward: LabReward
}

function inLab(state: FightState) {
  return (
    state.mode === 'training' &&
    state.training &&
    !state.pvpSeat &&
    !state.spectatorView &&
    !state.forecastSimulation &&
    (state.phase === 'ready' || state.phase === 'fighting')
  )
}

function validChoice(choice: VowChoice) {
  return Object.hasOwn(restrictions, choice.kind) && Object.hasOwn(rewards, choice.reward)
}

export function vowRefusal(state: FightState, choice: VowChoice) {
  if (!inLab(state)) return ['Entraînement uniquement', 'Training only']
  if (!validChoice(choice)) return ['Choix invalide', 'Invalid choice']
  const fighter = state.player
  if (!canSpeak(fighter)) return ['Parole impossible', 'Cannot speak']
  if (fighter.seiyaku && !fighter.seiyaku.breached) return ['Serment en cours', 'Vow in progress']
  const contract = { ...seiyakuNenContract(choice.kind), reward: choice.reward }
  if (validateNenContract(contract).length) return ['Contrat invalide', 'Invalid contract']
  if (nenContractBreached(contract, { fighter }) || (choice.kind === 'blind' && fighter.gyoFocus))
    return ['Relâche la technique interdite', 'Release the restricted technique']
  return null
}

export function signLabVow(state: FightState, choice: VowChoice): FightState {
  if (vowRefusal(state, choice)) return state
  const player = swearSeiyaku(state.player, choice.kind)
  return {
    ...state,
    player: { ...player, seiyaku: { ...player.seiyaku!, labReward: choice.reward } },
  }
}
