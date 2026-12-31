import type { Messages } from '../types'

export const messagesTourSeoTitle = {
  seoTitle: 'Visite virtuelle — Parcourir le Black Whale',

  seoDescription:
    'Une visite à la première personne du Black Whale reconstruit : cinq ponts, toutes les salles que les plans et le manga documentent, et tous les couloirs que la reconstruction a dû inventer, signalés comme tels.',

  title: 'Parcourir le Black Whale',

  modes: {
    seoTitle: 'Jeux Black Whale — Jeux solo et multijoueur',
    seoDescription:
      'Explore les jeux du Black Whale, retrouve tes favoris et tes succès ou défie un ami en ligne dans Clash et l’Arène.',
    eyebrow: 'Expériences du Black Whale',
    title: 'Choisissez votre mode',
    intro:
      'Toutes les expériences construites autour de la visite sont réunies ici. Explorez librement, suivez le canon dans le temps ou entrez dans un scénario jouable.',
    open: 'Entrer dans le mode',
    free: {
      title: 'Visite libre',
      tag: 'Exploration',
      description: 'Explore les cinq ponts du Black Whale à la première personne.',
    },
    meteor: {
      title: 'Meteor City',
      tag: 'Visite 3D',
      description:
        'Douze lieux à parcourir à pied ou en vol, de la rue du marché à la grande décharge.',
    },
    clash: {
      title: 'Black Whale Clash',
      tag: 'Combats en temps réel · 40 personnages',
      description:
        'Choisissez parmi 40 combattants et utilisez leurs Hatsu dans des duels en temps réel, contre l’IA, en local ou en ligne.',
      play: 'Jouer à Clash',
    },
    morena: {
      title: 'Morena',
      tag: 'Jeu social',
      description:
        'À la table de Morena, chaque carte change tes chances de rejoindre les Heil-Ly.',
    },
    reconstruction: {
      title: 'Reconstruction vivante',
      tag: 'Canon',
      description:
        'Retrouve les dernières positions connues des personnages à un instant du voyage.',
    },
    infiltration: {
      title: 'Infiltration',
      tag: 'Discrétion',
      description:
        'Repère les gardes, rejoins ta cible et trouve une sortie sans te faire prendre.',
    },
    hunt: {
      title: 'Traque',
      tag: 'Poursuite',
      description: 'Suis ta cible à travers le navire et garde assez d’aura pour le combat.',
    },
    arena: {
      title: 'Arène',
      tag: 'Combat',
      description:
        'Choisis ton adversaire et la salle du Black Whale où se jouera votre duel de Nen.',
    },
    investigation: {
      title: 'Investigation',
      tag: 'Déduction',
      description: 'Examine la scène de crime et appuie ton verdict sur les indices récoltés.',
    },
    strategy: {
      title: 'Stratégie',
      tag: 'Tactique',
      description:
        'Tu as huit tours pour mener ta faction à la victoire dans la guerre de succession.',
    },
  },

  intro:
    'Parcourez le navire, choisissez un pont et examinez les lieux pour consulter leurs sources.',

  enter: 'Cliquez dans la scène, puis utilisez ZQSD ou les flèches pour marcher',

  // Tab d'abord : c'est celle qui marche en plein écran, là où Échap libère le
  // pointeur et quitte le plein écran d'une seule touche.
  engaged: 'Tab pour libérer le pointeur — Échap le libère et quitte le plein écran',

  loading: 'Construction du pont…',

  unsupported:
    'Cette visite exige WebGL, que ce navigateur ne propose pas. Les plans des ponts restent accessibles sur la carte du vaisseau.',

  deck: 'Pont',

  decks: 'Ponts',

  rooms: 'Salles',

  currentRoom: 'Vous êtes dans',

  outside: 'Entre deux ponts',

  source: 'Source',

  noSource: 'Aucune source consignée',

  scale: (metres) =>
    `${metres.toLocaleString('fr-FR')} m de coque reconstruite, de la proue à la poupe`,

  counts: (spaces, decks, interiors) =>
    `${spaces} espaces reconstruits sur ${decks} ponts, dont ${interiors} intérieurs de pièces à leur propre échelle`,

  minimap: (deckName) => `Plan — ${deckName}`,

  jumpTo: 'Rejoindre un espace',

  takeLink: (destination) => `Appuyez sur E pour rejoindre ${destination} par l'escalier`,

  takeBulkhead: (destination) => `Appuyez sur E pour franchir la cloison vers ${destination}`,

  retractable: (destination) => `Prendre la passerelle rétractable vers ${destination}`,

  retractableShort: 'passerelle rétractable',

  gangway: { extend: 'Déployer la passerelle', retract: 'Rétracter la passerelle' },

  enterInterior: (destination) => `Appuyez sur E pour entrer dans ${destination}`,

  leaveInterior: (destination) => `Appuyez sur E pour ressortir vers ${destination}`,

  insideOf: (room) => `Intérieur — ${room}`,

  atFullSize: 'Dessiné à sa propre échelle',

  controls: {
    title: 'Commandes',
    move: 'Se déplacer',
    moveKeys: 'Z Q S D ou les flèches',
    look: 'Regarder',
    lookKeys: 'Bougez la souris, ou faites glisser sur écran tactile',
    sprint: 'Courir',
    sprintKeys: 'Maj',
    use: 'Changer de pont, entrer dans une pièce',
    useKeys: 'E, sur une cage d’escalier ou n’importe où dans un intérieur',
    plan: 'Plan plein écran',
    planKeys: 'M',
    find: 'Chercher une pièce',
    findKeys: '⌘K, ou Ctrl K',
    reveal: 'Montrer les preuves',
    revealKeys: 'L',
    fullscreen: 'Plein écran, panneau compris',
    fullscreenKeys: 'V',
    release: 'Rendre le pointeur à la page',
    releaseKeys: 'Tab — le plein écran est conservé, ce qu’Échap ne fait pas',
    nen: 'Lancer le Hatsu actif',
    nenKeys: 'H relâché rapidement, ou un clic, sur la pièce ou le volume que vous regardez',
    nenSelf: 'Retourner le Hatsu actif sur soi',
    nenSelfKeys: 'H maintenu, puis 2 — où que porte le regard',
    nenSecond: 'Lancer la seconde page',
    nenSecondKeys: (name) => `H maintenu, puis 2, lance ${name}, celle que tient le marque-page`,
    nenMoon: 'Poser la lune plutôt que le soleil',
    nenMoonKeys: 'H maintenu, puis 2, marque de la lune ; H relâché rapidement marque du soleil',
    touch: 'Sur écran tactile',
    touchKeys:
      'Le manche en bas à gauche fait marcher, poussé à fond il fait courir ; glissez sur la vue pour regarder ; les boutons franchissent une porte et lancent',
  },

  /**
   * Le bouton qui fait taire la visite. La visite a sa propre voix — les pas, et
   * la salle qui leur répond — et l'intitulé dit ce que le bouton va faire,
   * non l'état dans lequel il se trouve.
   */
  sound: {
    silence: 'Couper le son de la visite',
    restore: 'Écouter la visite : les pas, et la salle qui leur répond',
    levels: 'Niveaux',
    ambient: 'Musique',
    walk: 'Le navire',
    effects: 'Techniques',
  },

  touch: {
    hint: 'Glissez pour regarder · manche pour marcher',
    move: 'Manche de marche',
    cast: 'Lancer',
    takeLink: (destination) => `Rejoindre ${destination} par l'escalier`,
    takeBulkhead: (destination) => `Franchir la cloison vers ${destination}`,
    retractable: (destination) => `Prendre la passerelle rétractable vers ${destination}`,
    enterInterior: (destination) => `Entrer dans ${destination}`,
    leaveInterior: (destination) => `Ressortir vers ${destination}`,
  },

  provenance: {
    title: 'Ce qui est canon ici',
    panel: 'Montré sur une planche',
    plan: 'Sur le plan des ponts',
    map: 'Sur le plan /ship',
    inferred: 'Reconstruit',
    panelHelp: 'Un chapitre montre cette salle ; sa forme est relevée sur cette planche.',
    planHelp: "Elle figure sur la coupe du vaisseau, qui n'en donne pas l'intérieur.",
    mapHelp:
      "Aucune page du manga ne le montre. Le plan de salle de /ship le dessine, et la visite est ce plan à hauteur d'homme.",
    inferredHelp:
      'Rien ne la montre. Elle existe pour que le pont tienne debout, et sa lumière est froide pour que ça se voie.',
    scaleHelp:
      "Les plans des ponts sont schématiques. La reconstruction les met à l'échelle pour que les pièces fassent la taille que les planches impliquent — ce n'est pas une mesure du vaisseau.",
  },

  reconstructionRole: {
    attested: 'Élément attesté',
    'metric-estimate': 'Estimation métrique',
    'functional-reconstruction': 'Reconstruction fonctionnelle',
    'connective-inference': 'Liaison inférée',
  },

  reveal: {
    toggle: 'Preuves',
    help: 'Peindre le pont selon ce que chaque surface vaut comme preuve, et montrer les cloisons et les portes que la reconstruction a déclarées.',
    blind: 'Cloison aveugle',
    blindHelp:
      'Deux pièces partagent ce mur et rien n’y passe. Le plan doit le dire, et dire pourquoi.',
    declared: 'Porte placée à la main',
    declaredHelp:
      'Toute autre ouverture du vaisseau découle de deux empreintes qui se touchent. Pas celles-ci.',
    none: 'Aucune à ce niveau.',
  },

  sourcesLink: "D'où vient chaque pièce",

  plan: {
    toggle: 'Plan',
    open: 'Plan plein écran',
    close: 'Fermer',
    crossingUp: (destination) => `Monter vers ${destination}`,
    crossingDown: (destination) => `Descendre vers ${destination}`,
    crossingAcross: (destination) => `Passer vers ${destination}`,
    legend: 'Sur le plan',
    doorway: 'Ouverture',
    up: 'Escalier montant',
    down: 'Escalier descendant',
    across: 'Porte de plain-pied',
  },

  find: {
    open: 'Chercher une pièce',
    title: 'Chercher une pièce ou un niveau',
    placeholder: 'Salle du banquet, 1004, cuisine, cellule…',
    showing: (shown, total) => `${shown} affichés sur ${total}`,
    noMatch: 'Rien de ce nom dans le vaisseau',
    asking: 'Rien de ce nom — interprétation de la question…',
    understood: (keywords) => `Compris comme : ${keywords}`,
    level: 'Niveau',
    close: 'Échap',
    hint: '↑ ↓ pour choisir · Entrée pour y aller · Échap pour fermer',
  },

  goTo: (room) => `Rejoindre ${room}`,

  aimAt: (room) => `Viser ${room}`,

  viewpoint: {
    tools: 'Options de la visite',
    copy: 'Copier ce point de vue',
    copied: 'Lien copié',
    failed: "Impossible d'accéder au presse-papiers",
  },
} satisfies Partial<Messages['tour']>
