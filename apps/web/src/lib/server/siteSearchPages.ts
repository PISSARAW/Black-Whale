import { tools } from '$lib/guide/tools'
import { MORENA_MODE_CHAPTER } from '$lib/tour/modePaths'
import type { SearchDocument } from './siteSearchRanking'

const PAGES = [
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
  ['/cinema', 'Cinema · Films and trailers', 'Cinéma · Films et bandes-annonces'],
  ['/timeline/parallel', 'Parallel storylines', 'Intrigues parallèles'],
  ['/fighting/pvp', 'Clash · Private duel', 'Clash · Duel privé'],
  ['/guide', 'Visitor guide', 'Guide de visite'],
  ['/knowledge', 'Who knows what', 'Qui sait quoi'],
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
  ['/investigation', 'Investigation cases', 'Enquêtes et indices'],
  ['/hunt', 'Hunt game', 'Jeu de traque'],
  ['/hunt/editor', 'Hunt scenario editor', 'Éditeur de traque'],
  ['/infiltration', 'Infiltration game', 'Jeu d’infiltration'],
  ['/strategy', 'Turn-based strategy', 'Stratégie au tour par tour'],
  ['/arena', 'Combat arena', 'Arène de combat'],
  ['/arena/pvp', 'Multiplayer combat', 'Combat multijoueur'],
  ['/fighting', 'Clash · Arcade fighting', 'Clash · Combat arcade'],
  ['/tour/sources', 'Ship reconstruction sources', 'Sources de reconstruction du navire'],
  ['/tour/modes', 'Tour game modes', 'Modes de jeu de la visite'],
  ['/tour/morena', 'Morena negotiation game', 'Jeu de négociation de Morena'],
  ['/about', 'About and methodology', 'À propos et méthode'],
] as const

const aliases: Record<string, string[]> = {
  '/clash': ['Clash', 'Guide Clash', 'Clash roster'],
  '/': ['Black Whale', 'Search engine', 'Moteur de recherche'],
  '/theories/arena': ['Compare fan theories', 'Comparer les théories'],
  '/theories/community': ['Theory creators', 'Créateurs de théories', 'YouTube'],
  '/reconstruction': ['Living reconstruction', 'Reconstruction vivante'],
  '/nen-archive': ['Nen scanner', 'Scanner du Nen'],
  '/simulations': ['Simulations', 'Alternative scenarios'],
}

export function searchPages(): SearchDocument[] {
  const descriptions = new Map(tools.map((tool) => [tool.path, tool.en[1] + ' ' + tool.fr[1]]))
  return PAGES.map(([href, titleEn, titleFr]) => ({
    id: `page:${href}`,
    kind: 'page',
    title: titleEn,
    aliases: aliases[href],
    titleEn,
    titleFr,
    href,
    chapter: href === '/tour/morena' ? MORENA_MODE_CHAPTER : null,
    text: [titleEn, titleFr, descriptions.get(href)].filter(Boolean).join(' '),
    excerpt: '',
    category: 'none',
    dated: true,
  }))
}
