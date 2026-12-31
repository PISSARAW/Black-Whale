import { catsNameFighterVisible } from '@black-whale/clash/camillaCatScene'
import { lsdfFighterVisible } from './lsdfPresentation'
import type { FightSide, FightState } from '@black-whale/clash/types'
import { feitanSpeedBodyVisible } from '@black-whale/clash/feitanIdentity'

export function fightFigureVisible(state: FightState, side: FightSide): boolean {
  return (
    lsdfFighterVisible(state, side) &&
    catsNameFighterVisible(state, side) &&
    feitanSpeedBodyVisible(state[side])
  )
}
