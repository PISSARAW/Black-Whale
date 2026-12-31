import { FIGHT_CURRICULUM, type LessonId } from './fightLessons'
import { admitsFighters, admitsKameo, type FightReadingLimit } from './readingLimit'
import type { CombatRoute } from '@black-whale/clash/combatRoutes'
import type { SignatureCombo } from './signatureCombos'

const LESSON_CHAPTERS: Partial<Record<LessonId, number>> = {
  gum: 39,
  emperor: 83,
  bookmark: 351,
  window: 363,
  'interrupt-setup': 92,
}

export const hasRead = (limit: FightReadingLimit, chapter: number) =>
  limit.chapter === null || limit.chapter >= chapter

export function readableLessons(limit: FightReadingLimit) {
  return FIGHT_CURRICULUM.filter(
    ({ id, fighter, opponent }) =>
      admitsFighters(limit.fighters, [fighter, opponent]) &&
      hasRead(limit, LESSON_CHAPTERS[id] ?? 0),
  )
}

export function admitsRoute(route: CombatRoute, limit: FightReadingLimit) {
  const opponent =
    route.wakeup ?? route.whiff?.opponent ?? (route.fighter === 'chrollo' ? 'hisoka' : 'chrollo')
  return (
    admitsFighters(limit.fighters, [route.fighter, opponent]) &&
    (!route.kameo || admitsKameo(limit.chapter, route.kameo.id)) &&
    hasRead(limit, routeChapter(route))
  )
}

function routeChapter(route: CombatRoute) {
  if (route.kind === 'air') return 0
  if (route.fighter === 'chrollo') return 351
  if (route.fighter === 'benjamin') return 373
  return 0
}

export function admitsSignature(combo: SignatureCombo, limit: FightReadingLimit) {
  return (
    admitsFighters(limit.fighters, [combo.fighter, combo.opponent]) &&
    hasRead(limit, combo.fighter === 'chrollo' ? 351 : 0)
  )
}
