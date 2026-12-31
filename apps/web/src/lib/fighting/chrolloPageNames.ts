import type { ChrolloPage } from '@black-whale/clash/chrolloBook'
import { fighterDefinition } from '@black-whale/clash/roster'
import {
  HISTORICAL_CHROLLO_PAGES,
  historicalChrolloPage,
} from '@black-whale/clash/chrolloHistoricalPages'
import { moveById } from '@black-whale/clash/movesets'
import type { FighterId } from '@black-whale/clash/types'

export function chrolloPageName(page: ChrolloPage | null, language: 'fr' | 'en'): string {
  if (!page) return language === 'fr' ? 'aucune' : 'none'
  if (historicalChrolloPage(page)) return HISTORICAL_CHROLLO_PAGES[page]
  const move = moveById(page)
  if (move) return language === 'fr' ? move.nameFr : move.nameEn
  if (page === 'biscuit:cookie') return 'Magical Esthetician · Cookie'
  const fighter = fighterDefinition(page.split(':')[0] as FighterId)
  return `${fighter.name} · ${language === 'fr' ? fighter.specialFr : fighter.specialEn}`
}
