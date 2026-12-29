import { mapLanguages } from '$lib/reading/mapLanguages'
import { tools } from '$lib/guide/tools'

export const PAGES = [
  ...tools.map(({ path, en, fr }) => [path, en[0], fr[0]] as const),
  [
    '/theories/backtest',
    'Fan theories · Prediction accuracy and calibration',
    'Théories de fans · Fiabilité et calibration des prédictions',
  ],
  ['/theories', 'Black Whale fan theories', 'Théories de fans du Black Whale'],
  ['/journeys', 'Black Whale journeys', 'Parcours du Black Whale'],
  [
    '/cite',
    'Citing the Black Whale · Research briefs and CSV',
    'Citer le Black Whale · Dossiers et CSV',
  ],
  ['/black-whale', 'Black Whale in 12 languages', 'Le Black Whale en 12 langues'],
  ['/questions', 'Black Whale questions', 'Questions sur le Black Whale'],
  ['/chapters', 'Black Whale chapter guide', 'Chapitres du Black Whale'],
  ['/archive-coverage', 'Coverage and external resources', 'Couverture et ressources externes'],
  ['/results', 'Reading assistant', 'Assistant de lecture'],
  ['/war', 'Catch up across storylines', 'Reprendre les intrigues parallèles'],
  ['/war?view=council', 'Royal council · 14 princes', 'Conseil royal · 14 princes'],
  ['/war?view=network', 'Changing alliances and rivalries', 'Alliances et rivalités par chapitre'],
  ['/war?view=cases', 'Mysteries and evidence', 'Mystères et indices'],
  ['/war?view=positions', 'Movements and rooms', 'Déplacements et chambres'],
  ['/war?view=knowledge', 'Knowledge by observer', 'Connaissances par témoin'],
  ['/cinema', 'Cinema · Films and trailers', 'Cinéma · Films et bandes-annonces', ['Cinema']],
  ['/timeline/parallel', 'Parallel storylines', 'Intrigues parallèles'],
  ['/fighting/pvp', 'Clash · Private duel', 'Clash · Duel privé'],
  ['/guide', 'Visitor guide', 'Guide de visite'],
  ['/knowledge', 'Who knows what', 'Qui sait quoi', ['Knowledge', 'Savoirs']],
  ['/recap', 'Succession War recap', 'Résumé de la guerre de succession'],
  ['/tour?world=free', 'Free tour', 'Visite libre'],
  ['/ship', 'Ship map', 'Carte du navire'],
  ['/tour', 'Virtual tour', 'Visite virtuelle'],
  ['/timeline', 'Timeline', 'Chronologie'],
  ['/characters', 'Passenger registry', 'Registre des personnages'],
  ['/abilities', 'Ability archive', 'Archive des pouvoirs'],
  ['/relationships', 'Faction network', 'Réseau des factions'],
  [
    '/scenarios',
    'Political scenarios and behavioral simulations',
    'Scénarios politiques et simulations comportementales',
  ],
  ['/reconstruction/v3', 'Counterfactual scenarios', 'Scénarios et branches alternatives'],
  ['/investigation', 'Investigation cases', 'Enquêtes et indices', ['Investigation']],
  ['/hunt', 'Hunt game', 'Jeu de traque', ['Hunt', 'Traque']],
  ['/hunt/editor', 'Hunt scenario editor', 'Éditeur de traque'],
  ['/infiltration', 'Infiltration game', 'Jeu d’infiltration', ['Infiltration']],
  ['/strategy', 'Turn-based strategy', 'Stratégie au tour par tour', ['Strategy', 'Stratégie']],
  [
    '/arena',
    'Combat arena',
    'Arène de combat',
    ['Arena', 'Arène', 'Black Whale Arena', 'Arène du Black Whale'],
  ],
  ['/arena/pvp', 'Multiplayer combat', 'Combat multijoueur'],
  ['/fighting', 'Clash · Arcade fighting', 'Clash · Combat arcade', ['Clash', 'Black Whale Clash']],
  [
    '/tour/sources',
    'Ship reconstruction sources',
    'Sources de reconstruction du navire',
    ['Ship Sources', 'Sources du vaisseau'],
  ],
  [
    '/tour/modes',
    'Black Whale Games',
    'Jeux Black Whale',
    ['Tour Modes', 'Modes de la visite', 'Jeux en ligne', 'Online games', 'Game library', 'Succès'],
  ],
  [
    '/tour/morena',
    'Morena negotiation game',
    'Jeu de négociation de Morena',
    ['Jeu de Morena', 'Morena game'],
  ],
  ['/about', 'About and methodology', 'À propos et méthode'],
] as const

export const pageIds = new Set<string>(PAGES.map(([path]) => 'page:' + path))

for (const { path } of mapLanguages) pageIds.add('page:' + path)

export function knownPage(id: string) {
  return (
    pageIds.has(id) ||
    /^page:\/clash\/[a-z0-9-]+$/.test(id) ||
    /^page:\/(?:ar|es|pt-br)\/black-whale\/tour(?:\/[a-z0-9-]+){0,2}(?:#[a-z0-9-]+)?$/.test(id)
  )
}
