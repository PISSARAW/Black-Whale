export const cinemaGuides = [
  {
    slug: 'succession-war',
    en: {
      title: 'Hunter × Hunter Succession War · Fan films in manga order',
      label: 'Watch in chapter order',
      intro:
        'Follow the voyage through fan adaptations, with a link back to the first manga chapter for each story. The order follows the chapters, including flashbacks.',
    },
    fr: {
      title: 'Hunter × Hunter · Les films de fans de la guerre de succession',
      label: 'Voir dans l’ordre du manga',
      intro:
        'Suivez la traversée à travers les adaptations de fans. Chaque récit renvoie à son premier chapitre dans le manga, retours en arrière compris.',
    },
  },
  {
    slug: 'trailers',
    en: {
      title: 'Hunter × Hunter fan trailers · Succession War and beyond',
      label: 'Fan trailers',
      intro:
        'Preview the fan films before watching. Each trailer links to its own viewing page and to YouTube when that cut is available there.',
    },
    fr: {
      title: 'Hunter × Hunter · Bandes-annonces des films de fans',
      label: 'Bandes-annonces',
      intro:
        'Découvrez les films de fans en quelques minutes. Chaque bande-annonce renvoie à sa page de lecture et à YouTube si cette version y est disponible.',
    },
  },
] as const
export const guidePath = (slug: string) => '/cinema/guides/' + slug
