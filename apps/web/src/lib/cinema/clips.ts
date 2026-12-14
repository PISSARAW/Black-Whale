import type { Film } from './catalog'

export const clips: readonly Film[] = [
  {
    slug: 'greed-island',
    collection: 'games',
    format: 'clip',
    cast: [],
    copy: {
      en: {
        title: 'Greed Island — Gameplay Trailer',
        genre: 'Gameplay',
        synopsis:
          'Explore Greed Island from Soufrabi to Aiai, meet its creatures and put your cards to work in a duel.',
      },
      fr: {
        title: 'Greed Island — Bande-annonce du jeu',
        genre: 'Jeux et démonstrations',
        synopsis:
          'De Soufrabi à Aiai, découvrez les créatures de Greed Island et jouez vos cartes en duel.',
      },
    },
  },
  {
    slug: 'laplace-devil',
    collection: 'games',
    format: 'clip',
    cast: [],
    copy: {
      en: {
        title: 'Laplace Devil — Three Attacks, One Sidestep',
        genre: 'Gameplay',
        synopsis:
          'In this Tour scenario, three attacks land in a vision of the next ten seconds. Watch what changes when the player steps aside.',
      },
      fr: {
        title: 'Démon de Laplace — Trois attaques, un pas de côté',
        genre: 'Jeux et démonstrations',
        synopsis:
          'Dans ce scénario de Tour, trois attaques touchent leur cible dans une vision des dix prochaines secondes. Observez ce qui change après un pas de côté.',
      },
    },
  },
  {
    slug: 'kakin-princes',
    collection: 'archives',
    format: 'clip',
    cast: [],
    copy: {
      en: {
        title: 'The 14 Princes of Kakin in 3D',
        genre: 'Documentaries and reconstructions',
        synopsis:
          'Visit the royal quarters of the Black Whale and meet the fourteen princes and their guardian spirit beasts.',
      },
      fr: {
        title: 'Les 14 princes de Kakin en 3D',
        genre: 'Documentaires et reconstitutions',
        synopsis:
          'Visitez les quartiers royaux du Black Whale à la rencontre des quatorze princes et de leurs bêtes de Nen.',
      },
    },
  },
  {
    slug: 'hisoka-chrollo-2d',
    collection: 'games',
    format: 'clip',
    cast: [
      { id: 'hisoka', name: 'Hisoka' },
      { id: 'chrollo-lucilfer', name: 'Chrollo Lucilfer' },
    ],
    copy: {
      en: {
        title: 'Hisoka vs Chrollo — The 2D Game',
        genre: 'Gameplay',
        synopsis:
          'A playable recreation of the Heavens Arena duel shows how the fight translates to a side view.',
      },
      fr: {
        title: 'Hisoka contre Chrollo — Le jeu en 2D',
        genre: 'Jeux et démonstrations',
        synopsis:
          'Une reconstitution jouable du duel à la Tour Céleste montre le combat en vue de côté.',
      },
    },
  },
  {
    slug: 'nightmare-feast',
    collection: 'shorts',
    format: 'clip',
    cast: [{ id: 'chrollo-lucilfer', name: 'Chrollo Lucilfer' }],
    copy: {
      en: {
        title: 'Chrollo’s Nightmare Feast',
        genre: 'Short animations',
        synopsis:
          'An original Clash sequence pairs Chrollo’s Indoor Fish with the marks of Sun and Moon.',
      },
      fr: {
        title: 'Le festin cauchemardesque de Chrollo',
        genre: 'Courts métrages',
        synopsis:
          'Cette séquence originale de Clash associe les poissons de Chrollo aux marques de Sun and Moon.',
      },
    },
  },
  {
    slug: 'franklin',
    collection: 'shorts',
    format: 'clip',
    cast: [{ id: 'franklin-bordeau', name: 'Franklin Bordeau' }],
    copy: {
      en: {
        title: 'Franklin Aboard the Black Whale',
        genre: 'Short animations',
        synopsis: 'Franklin takes the stage in a ten-second finishing move from the fighting game.',
      },
      fr: {
        title: 'Franklin à bord du Black Whale',
        genre: 'Courts métrages',
        synopsis: 'Franklin entre en scène pour une animation de fin de combat de dix secondes.',
      },
    },
  },
  {
    slug: 'hisoka-chrollo-short',
    collection: 'shorts',
    format: 'clip',
    cast: [
      { id: 'hisoka', name: 'Hisoka' },
      { id: 'chrollo-lucilfer', name: 'Chrollo Lucilfer' },
    ],
    copy: {
      en: {
        title: 'Hisoka vs Chrollo — First Animation',
        genre: 'Short animations',
        synopsis: 'An early 37-second animation of the confrontation at Heavens Arena.',
      },
      fr: {
        title: 'Hisoka contre Chrollo — Première animation',
        genre: 'Courts métrages',
        synopsis: 'Une première version animée de 37 secondes du face-à-face à la Tour Céleste.',
      },
    },
  },
  {
    slug: 'morena-and-me',
    collection: 'shorts',
    format: 'clip',
    cast: [{ id: 'morena-prudo', name: 'Morena Prudo' }],
    copy: {
      en: {
        title: 'Morena Prudo & Me',
        genre: 'Short animations',
        synopsis:
          'A job interview aboard the Black Whale takes an unexpected turn when Morena deals the cards.',
      },
      fr: {
        title: 'Morena Prudo et moi',
        genre: 'Courts métrages',
        synopsis:
          'À bord du Black Whale, un entretien d’embauche prend une drôle de tournure quand Morena distribue les cartes.',
      },
    },
  },
  {
    slug: 'chrollo-teleportation',
    collection: 'games',
    format: 'clip',
    cast: [{ id: 'chrollo-lucilfer', name: 'Chrollo Lucilfer' }],
    copy: {
      en: {
        title: 'Chrollo’s Teleportation',
        genre: 'Gameplay',
        synopsis:
          'Use Chrollo’s ability to arrive in a random corner of the Black Whale and explore from there.',
      },
      fr: {
        title: 'La téléportation de Chrollo',
        genre: 'Jeux et démonstrations',
        synopsis:
          'Utilisez le pouvoir de Chrollo pour apparaître au hasard dans le Black Whale et explorer le navire.',
      },
    },
  },
  {
    slug: 'morena-lovely-ghostwriter',
    collection: 'games',
    format: 'clip',
    cast: [{ id: 'morena-prudo', name: 'Morena Prudo' }],
    copy: {
      en: {
        title: 'Morena’s Game — Lovely Ghostwriter',
        genre: 'Gameplay',
        synopsis:
          'Can Neon’s prediction help you survive a game with Morena? A fan scenario brings both abilities to the same table.',
      },
      fr: {
        title: 'Le jeu de Morena — Lovely Ghostwriter',
        genre: 'Jeux et démonstrations',
        synopsis:
          'La prédiction de Neon peut-elle vous aider à survivre au jeu de Morena ? Un scénario de fans réunit les deux pouvoirs à la même table.',
      },
    },
  },
  {
    slug: 'bungee-gum',
    collection: 'nen',
    format: 'clip',
    cast: [{ id: 'hisoka', name: 'Hisoka' }],
    copy: {
      en: {
        title: 'Hisoka’s Bungee Gum',
        genre: 'Nen techniques',
        synopsis: 'See how Hisoka combines elasticity and adhesion in a single Nen ability.',
      },
      fr: {
        title: 'Le Bungee Gum d’Hisoka',
        genre: 'Techniques de Nen',
        synopsis:
          'Observez comment Hisoka combine élasticité et adhérence dans une même technique de Nen.',
      },
    },
  },
  {
    slug: 'dowsing-chain',
    collection: 'nen',
    format: 'clip',
    cast: [{ id: 'kurapika', name: 'Kurapika' }],
    copy: {
      en: {
        title: 'Kurapika’s Dowsing Chain',
        genre: 'Nen techniques',
        synopsis: 'A demonstration of the chain Kurapika uses to locate targets and detect lies.',
      },
      fr: {
        title: 'La chaîne de divination de Kurapika',
        genre: 'Techniques de Nen',
        synopsis:
          'Une démonstration de la chaîne que Kurapika utilise pour repérer ses cibles et détecter les mensonges.',
      },
    },
  },
  {
    slug: 'zetsu',
    collection: 'nen',
    format: 'clip',
    cast: [],
    copy: {
      en: {
        title: 'Zetsu Inside the Black Whale',
        genre: 'Nen techniques',
        synopsis:
          'This simulation aboard the Black Whale shows what happens when the user suppresses their aura.',
      },
      fr: {
        title: 'Le Zetsu à bord du Black Whale',
        genre: 'Techniques de Nen',
        synopsis:
          'Cette simulation à bord du Black Whale illustre ce qui se passe quand un utilisateur dissimule son aura.',
      },
    },
  },
  {
    slug: 'indoor-fish',
    collection: 'nen',
    format: 'clip',
    cast: [{ id: 'chrollo-lucilfer', name: 'Chrollo Lucilfer' }],
    copy: {
      en: {
        title: 'Chrollo’s Indoor Fish',
        genre: 'Nen techniques',
        synopsis:
          'A brief visualisation of the skeletal fish Chrollo summons inside a sealed room.',
      },
      fr: {
        title: 'Les Indoor Fish de Chrollo',
        genre: 'Techniques de Nen',
        synopsis:
          'Une courte animation des poissons squelettiques que Chrollo invoque dans une pièce close.',
      },
    },
  },
  {
    slug: 'nen-basics',
    collection: 'nen',
    format: 'clip',
    cast: [],
    copy: {
      en: {
        title: 'Six Nen Techniques',
        genre: 'Nen techniques',
        synopsis: 'Compare Ten, Zetsu, Ren, Gyo, Kyo and In in just over a minute.',
      },
      fr: {
        title: 'Six techniques de Nen',
        genre: 'Techniques de Nen',
        synopsis:
          'Comparez le Ten, le Zetsu, le Ren, le Gyo, le Kyo et le In en un peu plus d’une minute.',
      },
    },
  },
  {
    slug: 'live-reconstruction',
    collection: 'archives',
    format: 'clip',
    cast: [],
    copy: {
      en: {
        title: 'Succession War — Live Reconstruction',
        genre: 'Documentaries and reconstructions',
        synopsis:
          'Follow the succession contest through a reconstruction of events aboard the Black Whale.',
      },
      fr: {
        title: 'Guerre de succession — Reconstitution en direct',
        genre: 'Documentaires et reconstitutions',
        synopsis:
          'Suivez la chronologie de la guerre de succession à travers une reconstitution des événements à bord du Black Whale.',
      },
    },
  },
]
