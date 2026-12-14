export const knowledgeCopy = {
  en: {
    title: 'Knowledge graph',
    intro:
      'Trace what each character observes, learns or deduces to the scene that establishes it.',
    show: 'Show knowledge',
    story: 'Storyline',
    allStories: 'All storylines',
    observer: 'Observer',
    allObservers: 'All observers',
    source: 'Source scene',
    chapterSource: 'Open the chapter in the timeline',
    since: (chapter: number) => `Documented from chapter ${chapter}`,
    reader: 'What the reader learns',
    empty: 'No sourced information matches these filters.',
  },
  fr: {
    title: 'Graphe des connaissances',
    intro:
      'Retrouvez ce que chaque personnage observe, apprend ou déduit, et la scène qui l’établit.',
    show: 'Afficher les connaissances',
    story: 'Intrigue',
    allStories: 'Toutes les intrigues',
    observer: 'Observateur',
    allObservers: 'Tous les observateurs',
    source: 'Scène source',
    chapterSource: 'Ouvrir le chapitre dans la chronologie',
    since: (chapter: number) => `Documenté dès le chapitre ${chapter}`,
    reader: 'Ce que le lecteur apprend',
    empty: 'Aucune information sourcée ne correspond à ces filtres.',
  },
} as const
