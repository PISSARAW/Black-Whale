export const parallelCopy = {
  en: {
    title: 'Parallel storylines',
    intro: 'Follow the three storylines in chapter order. Crossings link two connected scenes.',
    empty: (chapter: number) => `Choose a chapter from ${chapter} onward to see the first events.`,
    show: 'Show timeline',
    aligned: 'Events revealed in the same chapter',
    crossing: 'Documented crossing',
    crossings: 'Crossings',
    recap: 'Read the recap',
  },
  fr: {
    title: 'Intrigues parallèles',
    intro:
      'Suivez les trois intrigues dans l’ordre des chapitres. Les croisements relient deux scènes de l’archive.',
    empty: (chapter: number) =>
      `Choisissez un chapitre à partir du ${chapter} pour voir les premiers événements.`,
    show: 'Afficher la chronologie',
    aligned: 'Événements révélés dans le même chapitre',
    crossing: 'Croisement documenté',
    crossings: 'Croisements',
    recap: 'Lire le récapitulatif',
  },
} as const
