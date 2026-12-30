import type { Locale } from '$lib/i18n/config'

type Tool = { path: string } & Record<Locale, [string, string]>

export const tools: Tool[] = [
  {
    path: '/',
    en: [
      'Universal search',
      'Enter a name, room or question. Set your last chapter to limit spoilers in the results.',
    ],
    fr: [
      'Recherche universelle',
      'Saisis un nom, une salle ou une question. Indique ton dernier chapitre lu pour éviter les spoilers.',
    ],
  },
  {
    path: '/earth',
    en: [
      'Hunter Earth',
      'Explore the Hunter × Hunter world map in 3D and follow the Black Whale’s voyage chapter by chapter.',
    ],
    fr: [
      'Hunter Earth',
      'Explore le monde de Hunter × Hunter en 3D et suis le voyage du Black Whale chapitre par chapitre.',
    ],
  },
  {
    path: '/theories/arena',
    en: [
      'Theory Arena',
      'Compare two fan theories against shared scenes, supporting clues and objections.',
    ],
    fr: [
      'Theory Arena',
      'Compare deux théories de fans à partir des scènes, des indices et des objections qu’elles ont en commun.',
    ],
  },
  {
    path: '/theories/community',
    en: [
      'YouTube and theory creators',
      'Find a YouTube creator, browse their theories and check the original sources.',
    ],
    fr: [
      'Théories de créateurs YouTube',
      'Retrouve un créateur YouTube, ses théories et les sources originales.',
    ],
  },
  {
    path: '/abilities#compare',
    en: [
      'Compare Nen abilities',
      'Pick two abilities to compare their users, categories and manga references.',
    ],
    fr: [
      'Comparer les pouvoirs de Nen',
      'Choisis deux pouvoirs pour comparer leurs utilisateurs, leurs catégories et les chapitres cités.',
    ],
  },
  {
    path: '/clash',
    en: [
      'Black Whale Clash',
      'Browse fighter moves, aura costs and inputs for this Hunter × Hunter browser fighting game.',
    ],
    fr: [
      'Black Whale Clash',
      'Retrouve les techniques, les coûts en aura et les commandes de chaque combattant.',
    ],
  },
  {
    path: '/nen-simulator',
    en: [
      'Nen simulator',
      'Compare the startup of two attacks, then play the matchup in the 3D arena.',
    ],
    fr: [
      'Simulateur de Nen',
      'Compare le démarrage de deux attaques, puis joue le duel dans l’arène 3D.',
    ],
  },
  {
    path: '/nen-academy',
    en: [
      'Nen Academy',
      'Study Nen types, proficiency and hybrid abilities through lessons and a Hatsu studio.',
    ],
    fr: [
      'Nen Academy',
      'Étudie les affinités, la maîtrise et les capacités mixtes dans les cours et l’atelier Hatsu.',
    ],
  },
  {
    path: '/nen-archive',
    en: [
      'NenDex',
      'Inspect Nen beasts, objects and constructs in 360° and activate their techniques.',
    ],
    fr: [
      'NenDex',
      'Observe les bêtes, les objets et les constructions de Nen à 360° et active leurs techniques.',
    ],
  },
  {
    path: '/reconstruction',
    en: [
      'Reconstruction · Character movements',
      'Step through events to see how documented positions change aboard the Black Whale.',
    ],
    fr: [
      'Reconstruction des déplacements',
      'Avance d’un événement à l’autre pour suivre les déplacements documentés à bord du Black Whale.',
    ],
  },
  {
    path: '/simulations',
    en: [
      'Simulations · Alternative scenarios',
      'Start from a story event and test a different outcome in a non-canon simulation.',
    ],
    fr: [
      'Simulations alternatives',
      'Pars d’un événement du manga et teste une autre issue dans un scénario fictif.',
    ],
  },
  {
    path: '/greed-island',
    en: [
      'Greed Island',
      'Try the French demo, enter the Antokiba tournament and visit the spell shop in Masadora.',
    ],
    fr: [
      'Greed Island',
      'Essaie la démo en français, participe au tournoi d’Antokiba et visite la boutique de sorts de Masadora.',
    ],
  },
]
