import type { Messages } from '../types'

export const messagesCommon = {
  common: {
    search: 'Rechercher',
    clearSearch: 'Effacer la recherche',
    resetFilters: 'Réinitialiser les filtres',
    resetSearch: 'Réinitialiser la recherche',
    all: 'Tous',
    unknown: 'Inconnu',
    home: 'Accueil',
    close: 'Fermer',
    open: 'Ouvrir',
    chapterShort: (number) => `Chap. ${number}`,
    events: (count) => (count === 1 ? 'événement' : 'événements'),
    records: (count) => (count === 1 ? 'fiche' : 'fiches'),
    results: (visible, total) => `${visible} résultat${visible === 1 ? '' : 's'} sur ${total}`,
    intlLocale: 'fr-FR',
  },

  error: {
    backHome: 'Retour aux archives',
    reference: (status) => `Référence ${status}`,
    reportReference: (reference) => `Citez ${reference} si vous le signalez.`,
    notFound: {
      title: 'Cette page ne figure pas aux archives',
      body: 'L’adresse ne correspond à rien de catalogué. Elle a pu être renommée, ou n’avoir jamais existé.',
    },
    rateLimited: {
      title: 'Trop de requêtes',
      body: 'Les archives limitent les écritures pour éviter qu’un seul visiteur ne sature le service. Patientez un instant puis réessayez.',
    },
    server: {
      title: 'Les archives n’ont pas pu répondre',
      body: 'La panne est de notre côté, pas du vôtre. La requête n’a pas été enregistrée : réessayer est sans risque.',
    },
    generic: {
      title: 'Une erreur est survenue',
      body: 'La requête n’a pas pu aboutir.',
    },
  },

  seo: {
    siteTitle: 'Explore Black Whale — Moteur de recherche Hunter × Hunter',
    siteDescription:
      'Explore Black Whale est un moteur de recherche sur la guerre de succession de Hunter × Hunter avec une base de connaissances, une carte, des jeux et des films de fans.',
  },

  nav: {
    explore: 'Explorer',
    timeline: 'Chronologie',
    characters: 'Personnages',
    tour: 'Tour',
    clash: 'Clash',
    knowledge: 'Savoirs',
    abilityArchive: 'Archive des pouvoirs',
    nenArchive: 'NenDex',
    comparePerspectives: 'Comparer les points de vue',
    factionNetwork: 'Réseau des factions',
    simulations: 'Simulations',
    virtualTour: 'Visite virtuelle',
    tourModes: 'Jeux Black Whale',
    backToTour: 'Retour à la visite',
    shipSources: 'Sources du vaisseau',
    arena: 'Arène du Black Whale',
    reconstruction: 'Reconstruction vivante',
  },

  reconstruction: {
    seoTitle: 'Reconstruction vivante — Suivre la chronologie du Black Whale',
    seoDescription:
      'Parcourez le Black Whale reconstruit tandis que les présences canoniques connues évoluent au fil de la chronologie du manga.',
    breadcrumb: 'Reconstruction vivante',
    title: 'Reconstruction vivante',
    eyebrow: 'Atlas spatio-temporel canonique',
    intro:
      'Choisissez un moment du voyage, lisez sa géographie d’un regard, puis entrez dans la scène reconstruite.',
    viewLabel: 'Vue de la reconstruction',
    overview: 'Vue du navire',
    scene: 'Entrer dans la scène',
    timeline: 'Chronologie du voyage',
    searchEvents: 'Trouver un événement',
    searchPlaceholder: 'Chapitre, événement ou conséquence…',
    currentState: 'État reconstruit du Black Whale',
    loadErrorEyebrow: 'Reconstruction indisponible',
    loadErrorTitle: 'Les données temporelles n’ont pas pu être chargées',
    loadErrorBody:
      'La chronologie reste masquée pour éviter de présenter un navire vide comme une information canonique.',
    retry: 'Réessayer',
    technicalDetails: 'Détails techniques',
    sources: 'Sources et méthode',
    evidenceLevels: {
      attested: 'Attesté',
      derived: 'Dérivé',
      inferred: 'Inféré',
    },
    evidence: {
      chapter: (chapter) => `Chapitre ${chapter}`,
      time: (basis) =>
        basis === 'stated'
          ? 'Heure indiquée par la source'
          : basis === 'derived'
            ? 'Heure déduite de la source'
            : 'Heure reconstruite',
      timeSource: (source) =>
        source === 'community'
          ? 'Chronologie communautaire'
          : source === 'manga'
            ? 'Chronologie du manga'
            : 'Chronologie secondaire',
      source: (chapter, page) =>
        chapter
          ? `Chapitre ${chapter}${page ? ` · page ${page}` : ''}`
          : 'Source pas encore résolue',
    },
    perspective: 'Point de vue',
    canonicalPerspective: 'Canon objectif',
    loadingPerspective: 'Reconstruction du savoir du personnage…',
    perspectiveUnavailable: 'Ce point de vue ne peut pas être reconstruit pour cet événement.',
    perspectiveSummary: (visible, facts, beliefs) =>
      `${visible} corps visible${visible === 1 ? '' : 's'} · ${facts} fait${facts === 1 ? '' : 's'} connu${facts === 1 ? '' : 's'} · ${beliefs} croyance${beliefs === 1 ? '' : 's'}`,
    event: 'Événement sélectionné',
    shipState: 'État connu du navire',
    exact: 'Pièce exacte',
    approximate: 'Zone ou pont',
    unlocated: 'Non localisés',
    showUnlocated: (count) =>
      `Afficher ${count} présence${count === 1 ? '' : 's'} non localisée${count === 1 ? '' : 's'}`,
    methodNote:
      'La carte montre les connaissances attestées, pas une omniscience inventée. Une position absente signifie inconnue, pas hors du navire.',
    legendActive: 'Dans cet événement',
    legendKnown: 'Confirmé',
    legendProbable: 'Probable',
    legendLastKnown: 'Dernière position',
    filters: 'Filtres de la carte',
    allPresences: 'Toutes les présences',
    changesOnly: 'Changements seuls',
    certaintyFilter: 'Filtrer par certitude',
    allCertainties: 'Toutes les certitudes',
    arrived: 'Arrivée',
    departed: 'Départ',
    changes: 'Depuis l’événement précédent',
    noChanges: 'Aucun changement spatial consigné.',
    changeLabels: {
      arrived: 'Localisé ici pour la première fois',
      moved: 'Déplacé',
      departed: 'N’est plus localisé',
      unchanged: 'Inchangé',
    },
    followCharacter: (name) => `Suivre ${name} au fil du voyage`,
    following: 'Personnage suivi',
    followCount: (count) =>
      `${count} point${count === 1 ? '' : 's'} de bascule consigné${count === 1 ? '' : 's'}`,
    previousTrace: 'Trace précédente',
    nextTrace: 'Trace suivante',
    hatsuLens: 'Lentille de Nen',
    hatsuApplied: 'Effet appliqué à cette reconstruction.',
    noHatsu: 'Aucune technique ne lit la reconstruction.',
    chooseHatsu: 'Choisir un Hatsu',
    hatsuReadings: {
      future: (count) =>
        `${count} changement${count === 1 ? '' : 's'} spatial${count === 1 ? '' : 'ux'} sépare${count === 1 ? '' : 'nt'} cet état du précédent.`,
      trace: (name, change) =>
        `${name} · ${change === 'unchanged' ? 'aucune rupture spatiale à cet événement' : change}`,
      chooseTarget: 'Choisissez un passager sur la coupe pour lire sa trace temporelle.',
      characterTarget: 'Cette technique exige un corps. Choisissez un passager sur la coupe.',
      sceneTarget:
        'Choisissez un passager ou un élément reconstruit pour appliquer la technique localement.',
    },
    previous: 'Événement précédent',
    next: 'Événement suivant',
    play: 'Lire la chronologie',
    pause: 'Mettre la chronologie en pause',
    chooseScene: 'Choisir une scène',
    sceneLabel: (chapter, title, index) => `${index}. Chap. ${chapter} — ${title}`,
    characters: 'Personnages',
    noCharacters: 'Aucun personnage nommé n’est consigné pour cette scène.',
    watchCharacter: (name) => `Regarder ${name}`,
    unknownPosition: 'La position exacte de ce personnage est inconnue dans cette scène.',
    unknownCharacter: 'Personnage inconnu',
    roles: {
      ACTIVE: 'actif',
      PASSIVE: 'présent',
      OBSERVER: 'témoin',
      VICTIM: 'victime',
      UNKNOWN: 'présent',
    },
    visible: (count) =>
      `${count} présence${count === 1 ? '' : 's'} connue${count === 1 ? '' : 's'}`,
    empty: 'Aucun événement du voyage n’est disponible avec cette limite de spoilers.',
    v3: {
      actionTypes: {
        MOVE_ENTITY: 'Déplacer une entité',
        SHARE_KNOWLEDGE: 'Partager une information',
        ACTIVATE_HATSU: 'Activer un Hatsu',
      },
      seoTitle: 'Reconstruction V3 — Black Whale',
      seoDescription: 'Construisez, rejouez et expliquez une branche causale du Black Whale.',
      canonicalBack: 'Reconstruction canonique',
      eyebrow: 'Laboratoire causal · V3',
      title: 'Et si une décision avait changé ?',
      intro:
        'Composez une branche compatible avec les règles, exécutez ses Hatsu réels et mesurez précisément où elle quitte le canon.',
      divergencePoint: 'Point de divergence',
      spoilerNote: 'Le filtre spoiler s’applique aussi à la simulation.',
      titleLabel: 'Titre',
      defaultTitle: 'Nouvelle branche contrefactuelle',
      canonicalEvent: 'Événement canonique',
      eventNumber: (index) => `Événement canonique ${index}`,
      chapter: 'Chap.',
      policy: 'Politique',
      policies: { compatible: 'Compatible avec les règles', strict: 'Canon strict' },
      decisions: 'Décisions',
      decisionsIntro: 'Chaque décision peut dépendre d’un fait causal vérifiable.',
      type: 'Type',
      actor: 'Acteur',
      destination: 'Destination',
      target: 'Cible',
      factId: 'Identifiant du fait',
      reliability: 'Fiabilité',
      reliabilities: {
        trusted: 'Fiable',
        unverified: 'Non vérifiée',
        deceptive: 'Trompeuse',
        unknown: 'Inconnue',
      },
      hatsuAction: 'Action moteur',
      causalPrecondition: 'Ajouter une précondition causale',
      condition: 'Condition',
      conditions: {
        entityAt: 'Présence',
        knowsFact: 'Connaissance',
        abilityAvailable: 'Hatsu disponible',
        eventOccurred: 'Événement survenu',
      },
      subject: 'Sujet',
      defaultActor: 'acteur par défaut',
      expectedValue: 'Valeur attendue',
      addDecision: 'Ajouter la décision',
      removeDecision: 'Supprimer',
      running: 'Simulation…',
      run: 'Exécuter la branche',
      copied: 'Lien copié',
      share: 'Partager le scénario',
      report: 'Rapport de divergence',
      fidelity: 'Fidélité',
      branch: 'Branche',
      firstDivergence: 'Premier écart',
      none: 'aucun',
      differences: 'Différences canon / branche',
      noDifferences: 'Aucune différence sur les axes comparés.',
      reportSummary: (subjects, axes) =>
        subjects === 0
          ? 'La branche rejoint l’état canonique sur les axes comparés.'
          : `${subjects} sujet${subjects === 1 ? '' : 's'} diverge${subjects === 1 ? '' : 'nt'} sur ${axes} axe${axes === 1 ? '' : 's'}.`,
      decisiveHatsu: 'Hatsu décisifs',
      unappliedDecisions: 'Décisions non appliquées',
      assumptions: 'Hypothèses et replay déterministe',
      scene: {
        title: 'Scène interactive',
        hint: 'Armez le Hatsu puis visez avec le réticule.',
        arm: 'Armer le Hatsu',
        unavailable: 'Animation indisponible',
        move: 'Se déplacer',
        cast: 'Lancer',
        silence: 'Couper le son',
        restore: 'Rétablir le son',
        loading: 'Chargement de la scène…',
        unsupported: 'WebGL est requis pour la scène interactive.',
        rebound: 'Le contrecoup force le Zetsu.',
        vow: (spaceId) => `Le pacte interdit de quitter ${spaceId}.`,
      },
      errors: {
        requiredFields: 'Événement, Hatsu et acteur requis.',
        unknownFork: 'Point de divergence inconnu ou masqué.',
        rateLimited: (seconds) => `Trop de simulations. Réessayez dans ${seconds} s.`,
        invalidScenario: 'Scénario invalide',
        actionsUnavailable: 'Actions du Hatsu indisponibles.',
        invalidShared: 'Le scénario partagé est invalide ou a été altéré.',
        characterAndDestination: 'Choisissez un personnage et une destination.',
        knowledgeFields: 'L’émetteur, le destinataire et le fait sont requis.',
        hatsuFields: 'Le Hatsu, son action, l’acteur et la cible sont requis.',
        simulationFailed: 'La simulation a échoué.',
      },
    },
  },
} satisfies Partial<Messages>
