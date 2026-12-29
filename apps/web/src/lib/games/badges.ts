import type { GameId } from './library'
import { MORENA_MODE_CHAPTER } from '$lib/tour/modePaths'

// The investigation landing page exists before the first case becomes playable.
export function achievementsVisible(game: GameId, limit: number | null) {
  if (limit === null) return true
  if (game === 'investigation') return limit >= 370
  return game !== 'morena' || limit >= MORENA_MODE_CHAPTER
}
export type Metric = Record<string, number | null>
export type Stamp = { badge: string; game: GameId; earned: string }
export type BadgeBook = {
  awards: Stamp[]
  totals: Partial<Record<GameId, { seconds: number; days: number }>>
}
export type Distribution = {
  counts: Record<string, number>
  players: Partial<Record<GameId, number>>
}
type Milestone = readonly [string, number, string, string]
const play: Milestone[] = [
  ['minutes', 1, 'Jouer une minute', 'Play for one minute'],
  ['minutes', 10, 'Jouer dix minutes', 'Play for ten minutes'],
  ['minutes', 60, 'Cumuler une heure de jeu', 'Play for an hour in total'],
  ['days', 2, 'Jouer deux jours distincts', 'Play on two different days'],
  ['days', 5, 'Jouer cinq jours distincts', 'Play on five different days'],
]
const goals: Record<GameId, Milestone[]> = {
  clash: [
    ['clashWins', 1, 'Remporter un duel', 'Win a duel'],
    ['combo', 5, 'Enchaîner 5 coups', 'Land a 5-hit combo'],
    ['fighters', 3, 'Combattre avec 3 personnages', 'Fight as 3 different characters'],
    ['damage', 50, 'Infliger 50 dégâts en un combo', 'Deal 50 damage in one combo'],
    ['clashWins', 10, 'Remporter 10 duels', 'Win 10 duels'],
  ],
  arena: [
    ['bouts', 1, 'Terminer un combat', 'Finish a fight'],
    ['arenaWins', 3, 'Gagner 3 combats', 'Win 3 fights'],
    ['mastery', 3, 'Pratiquer 3 techniques de Nen', 'Practice 3 Nen techniques'],
    ['grades', 1, 'Obtenir une note de défi', 'Earn a challenge grade'],
    ['arenaWins', 10, 'Gagner 10 combats', 'Win 10 fights'],
  ],
  hunt: [
    ['attempts', 1, 'Terminer une traque', 'Finish a hunt'],
    ['contracts', 1, 'Réussir un contrat', 'Complete a contract'],
    ['abilities', 3, 'Essayer les 3 techniques de traque', 'Try all 3 hunting techniques'],
    ['contracts', 2, 'Réussir 2 contrats différents', 'Complete 2 different contracts'],
    ['hunts', 5, 'Réussir 5 traques', 'Complete 5 successful hunts'],
  ],
  infiltration: [
    ['rooms', 3, 'Repérer 3 pièces', 'Scout 3 rooms'],
    [
      'missions',
      1,
      'Réussir une extraction hors entraînement',
      'Escape a mission outside training',
    ],
    ['procedures', 1, 'Apprendre une procédure', 'Learn a procedure'],
    ['sources', 1, 'Recruter une source', 'Recruit a source'],
    ['missions', 2, 'Réussir 2 missions différentes', 'Complete 2 different missions'],
  ],
  island: [
    ['contests', 1, 'Gagner un concours', 'Win a contest'],
    ['spells', 3, 'Réunir 3 sorts différents', 'Collect 3 different spells'],
    ['gain', 1, 'Essayer la commande Gain', 'Try the Gain command'],
    ['sword', 1, 'Obtenir l’épée du tournoi', 'Obtain the tournament sword'],
    ['pack', 1, 'Acheter un paquet de sorts', 'Buy a spell pack'],
  ],
  strategy: [
    ['played', 1, 'Terminer un scénario', 'Complete a scenario'],
    ['scenarios', 1, 'Remporter un scénario', 'Win a scenario'],
    ['factions', 2, 'Diriger deux factions différentes', 'Lead two different factions'],
    ['points', 5, 'Cumuler 5 points de victoire', 'Earn 5 victory points'],
    ['scenarios', 2, 'Gagner 2 scénarios', 'Win 2 scenarios'],
  ],
  investigation: [
    ['opened', 1, 'Ouvrir un dossier', 'Open a case'],
    ['evidence', 1, 'Recueillir un indice', 'Find a clue'],
    ['cases', 1, 'Résoudre une affaire', 'Solve a case'],
    ['interview', 1, 'Interroger un témoin', 'Question a witness'],
    ['evidence', 5, 'Recueillir cinq indices', 'Collect five clues'],
  ],
  morena: [
    ['questions', 1, 'Découvrir une question', 'Discover a question'],
    ['hands', 1, 'Terminer une main', 'Finish a hand'],
    ['questions', 4, 'Découvrir 4 questions', 'Discover 4 questions'],
    ['lab', 1, 'Débloquer le laboratoire', 'Unlock the lab'],
    ['hands', 5, 'Terminer 5 mains', 'Finish 5 hands'],
  ],
  meteor: [
    ['locations', 2, 'Visiter 2 lieux', 'Visit 2 locations'],
    ['forest', 1, 'Explorer la forêt', 'Explore the forest'],
    ['church', 1, 'Entrer dans l’église', 'Enter the church'],
    ['locations', 6, 'Visiter 6 lieux', 'Visit 6 locations'],
    ['locations', 12, 'Explorer les 12 lieux', 'Explore all 12 locations'],
  ],
  free: [
    ['cabins', 2, 'Explorer deux salles', 'Explore two rooms'],
    ['decks', 2, 'Changer de pont', 'Visit two decks'],
    ['cabins', 5, 'Parcourir cinq salles', 'Visit five rooms'],
    ['decks', 3, 'Explorer trois ponts', 'Explore three decks'],
    ['cabins', 10, 'Visiter dix salles', 'Visit ten rooms'],
  ],
  reconstruction: [
    ['events', 2, 'Comparer deux événements', 'Compare two events'],
    ['scene', 1, 'Ouvrir une scène en 3D', 'Open a 3D scene'],
    ['follow', 1, 'Suivre un personnage', 'Follow a character'],
    ['changes', 1, 'Isoler les changements', 'Filter for changes'],
    ['events', 10, 'Examiner dix événements', 'Examine ten events'],
  ],
}
export const badges = (Object.keys(goals) as GameId[]).flatMap((game) =>
  [...goals[game], ...play].map(([metric, target, fr, en], index) => ({
    game,
    metric,
    target,
    fr,
    en,
    key: game + '.' + metric + '.' + target,
    ordinal: index + 1,
    timed: metric === 'minutes' || metric === 'days',
  })),
)
export type Badge = (typeof badges)[number]
const byKey = new Map(badges.map((b) => [b.key, b]))
export function badgeFor(key: string) {
  return byKey.get(key)
}
export function timeValue(badge: Badge, row?: { seconds: number; days: number }) {
  return badge.metric === 'minutes' ? Math.floor((row?.seconds ?? 0) / 60) : (row?.days ?? 0)
}
export function completion(badge: Badge, counts?: Distribution) {
  const players = counts?.players[badge.game]
  if (!players) return null
  return Math.round((1000 * (counts?.counts[badge.key] ?? 0)) / players) / 10
}
export function safeValue(value: unknown) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? value : 0
}
