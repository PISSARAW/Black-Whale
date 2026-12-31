import type { ArcadeFighter } from './types'

export const WEAPONS: Readonly<Partial<Record<ArcadeFighter['id'], string>>> = {
  kurapika: 'chains',
  hisoka: 'cards',
  feitan: 'umbrella',
  saiyu: 'staff',
  shizuku: 'blinky',
  illumi: 'needles',
  kalluto: 'paper',
  hinrigh: 'knives',
}

export function shuObject(fighter: ArcadeFighter): string {
  if (fighter.historicalWeapon) return fighter.historicalWeapon
  return WEAPONS[fighter.id] ?? 'stone'
}
