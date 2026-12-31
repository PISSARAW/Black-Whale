import type { Messages } from '../types'

export const messagesArena = {
  arena: {
    seoTitle: 'Arène du Black Whale — Combat Nen à bord du navire',
    seoDescription:
      'Un mode de combat déterministe fondé sur les principes du Nen, disputé dans une pièce attestée du Black Whale plutôt que sur un terrain inventé.',
    breadcrumb: 'Arène du Black Whale',
    eyebrow: 'Arène du Black Whale · Match d’exhibition',
    title: 'Arène du Black Whale',
    intro:
      'La salle, ses tables, sa scène et ses cloisons viennent directement de la reconstruction du navire. Contrôlez le flux d’aura, utilisez le décor et ne vous engagez que lorsque l’ouverture est réelle.',
    firstTo: 'Format du duel',
    you: 'Vous',
    opponent: 'Combattant d’étage',
    aura: 'Aura',
    score: 'Score',
    distance: 'Distance',
    source: 'Pièce attestée',
    enter: 'Cliquez dans la scène pour prendre le contrôle',
    zone: { head: 'Tête', torso: 'Torse', arms: 'Bras', legs: 'Jambes' },
    mode: { ten: 'Ten', ren: 'Ren', zetsu: 'Zetsu' },
    condition: { ready: 'Prêt', staggered: 'Ébranlé', down: 'Au sol', ko: 'KO' },
    impact: {
      miss: 'Hors de portée',
      blocked: 'Bloqué',
      clean: 'Touche nette · 1 point',
      critical: 'Touche critique · 2 points',
      knockdown: 'Mise au sol · 3 points',
      ko: 'K.-O.',
    },
    controls: {
      move: 'ZQSD / flèches — se déplacer dans la pièce',
      modes: 'T / R / X — Ten, Ren, Zetsu',
      zone: '1–4 — déplacer le Ryu sur une zone',
      flow: '− / = — retenir ou pousser l’aura',
      perception: 'G / I — Gyo et In',
      defence: 'K — Ken',
      strike: 'Espace — frapper',
      ko: 'C — rassembler Ko',
    },
    keys: {
      label: 'Commandes de combat',
      strike: 'Clic · F · Espace',
      ko: 'C',
      ryu: '1–4',
      modes: 'T · R · X',
    },
    action: {
      strike: 'Frapper',
      ko: 'Rassembler Ko',
      guard: 'Garde active',
      feint: 'Feinte',
      restart: 'Recombattre',
    },
    training: 'Initiation Nen',
    auraDistribution: 'Distribution du Ryu',
    lesson: [
      {
        title: 'Déplacez votre Ryu',
        body: 'Choisissez une zone avec 1–4. Le transfert prend un instant.',
      },
      {
        title: 'Fermez la garde',
        body: 'Maintenez votre lecture puis pressez Maj au moment de l’attaque.',
      },
      {
        title: 'Provoquez une réaction',
        body: 'Pressez V pour feinter sur la zone actuellement visée.',
      },
      {
        title: 'Confirmez une touche Clash',
        body: 'Touchez avec un coup affiché dans le labo. L’impact révèle ses frames.',
      },
      {
        title: 'Enchaînez sur confirmation',
        body: 'Pressez la suite pendant la fenêtre de cancel pour obtenir un combo de 2 coups.',
      },
      {
        title: 'Bloquez vraiment',
        body: 'Fermez la garde sur un coup adverse et lisez si sa récupération est punissable.',
      },
    ],
    state: { gyo: 'Gyo', in: 'In', ken: 'Ken', ko: 'Ko en charge', concealed: 'Aura dissimulée' },
    outcome: { won: 'Match gagné', lost: 'Match perdu' },
    ui: {
      beforeFight: 'AVANT LE COMBAT',
      briefingTitle: 'Touchez votre adversaire avant qu’il ne vous touche',
      briefingGoal:
        'Le format choisi fixe la condition de victoire. Une attaque ne touche que si vous êtes assez près.',
      moveKeys: 'ZQSD',
      approach: 'Approchez',
      approachSuffix: ' jusqu’à ce que le viseur devienne doré.',
      strike: 'Frappez',
      strikeSuffix: ' en visant l’adversaire. Une touche rapporte au moins 1 point.',
      block: 'Bloquez',
      blockSuffix:
        ' quand l’alerte d’attaque apparaît. Les techniques Nen sont optionnelles pour commencer.',
      enterArena: 'Entrer dans l’arène',
      intentRead: 'INTENTION LUE',
      koRead: 'KO LU',
      auraDisturbance: 'AURA TROUBLÉE',
      scenery: 'DÉCOR',
      terrain: 'Terrain',
      challenges: 'Épreuves',
      challengesUpper: 'ÉPREUVES',
      freeCombat: 'Combat libre',
      difficulty: 'Difficulté',
      opponent: 'Adversaire',
      quickActions: 'Actions rapides',
      guard: 'Garde',
      feint: 'Feinte',
      protect: 'Protéger',
      chooseHatsu: 'Choisir un Hatsu',
      attack: 'Attaque',
      hits: 'touches',
      blocks: 'blocages',
      objective: {
        win: 'Remporter le duel',
        accuracy: 'Précision',
        aura: 'Aura restante',
        blocks: 'Blocages réussis',
        use: 'Utiliser',
      },
      terrains: {
        banquet: 'Salle du banquet',
        screening: 'Salle de projection',
        casino: 'Casino VIP',
        observation: "Pont d'observation",
      },
    },
    roadmap:
      'La salle de banquet est le premier terrain tiré du Black Whale. Le même moteur peut maintenant accueillir d’autres pièces du plan sans réinventer leur géométrie.',
  },

  tourSources: {
    seoTitle: 'Sources — D’où vient chaque pièce du Black Whale',
    seoDescription:
      'Explorez le Black Whale en 3D. Retrouvez les chapitres, les planches et les plans qui documentent chaque pièce et chaque objet, ainsi que les choix de reconstruction.',
    breadcrumb: 'Sources',
    title: 'D’où vient chaque pièce',
    intro:
      'La reconstruction affirme quelque chose du vaisseau à chaque surface qu’elle dessine : elle publie donc la preuve de chacune. Rien ici n’est un résumé — c’est tout ce sur quoi la visite est bâtie, pièce par pièce, et chaque espace que le manga ne montre pas est déclaré comme inventé.',
    counts: (spaces, sources) => `${spaces} espaces, appuyés sur ${sources} sources distinctes`,
    tally: (label, count) => `${count} ${label.toLowerCase()}`,

    nothingInvented: (solids, invented) =>
      invented === 0
        ? `Aucun des ${solids} solides que la visite dresse dans le vaisseau n’est inventé. Chaque lit, cercueil, ressort et grille est dessiné sur un plan ou montré sur une planche, et porte sa source. Ce que la reconstruction invente, c’est la circulation — les couloirs qui rendent un pont continu — et elle le dit sur le mur.`
        : `${invented} des ${solids} solides que la visite dresse dans le vaisseau ne reposent sur aucun dessin, et sont signalés comme tels.`,
    onThisPage: 'Sur cette page',
    sections: {
      chapters: 'Chapitres',
      method: 'Méthode',
      departures: 'Écarts',
      rooms: 'Pièces',
      levels: 'Niveaux',
      solids: 'Solides',
      unfurnished: 'Laissé nu',
      joins: 'Liaisons',
      walls: 'Cloisons',
    },

    chapters: {
      title: 'Les chapitres d’où le vaisseau est lu',
      help: (count) =>
        `${count} chapitres portent toute la reconstruction. Le nombre est celui des affirmations — une pièce, un niveau, un solide, un escalier — qui citent ce chapitre comme source. Choisissez-en un pour voir ce qui repose dessus.`,
      chapter: (chapter) => `Chap. ${chapter}`,
      filter: (chapter) => `Montrer ce qui repose sur le chap. ${chapter}`,
    },

    levels: {
      title: 'Les niveaux sur lesquels les pièces se dressent',
      help: (decks, interiors) =>
        `${decks} ponts et ${interiors} intérieurs dessinés à leur propre échelle. Ce sont les affirmations sur lesquelles tout le reste repose : une pièce est sur un pont parce qu’une coupe l’y met, et un intérieur est le dedans d’une pièce parce qu’un plan ou une planche le dessine.`,
    },

    unfurnished: {
      title: 'Ce que la reconstruction ne meuble pas',
      help: (count) =>
        `${count} pièces dont les murs sont attestés et le contenu non sont laissées vides. C’est la même règle que le reste de cette page, prise dans l’autre sens : les huit suites VVIP, le sol nu de la 37564, les salles que le plan du cinéplexe nomme sans dessiner un fauteuil. Un siège inventé pour les remplir affirmerait quelque chose de l’histoire, non du vaisseau.`,
      bare: (count) => `${count} ${count === 1 ? 'pièce laissée nue' : 'pièces laissées nues'}`,
    },

    method: {
      title: 'Ce que les dessins donnent vraiment',
      crossSection:
        'La coupe du ch. 349 est l’ossature. Elle empile les cinq ponts et nomme ce qui se trouve sur chacun — l’essentiel du vaisseau en dépend. Mais c’est un diagramme de voisinage, pas un relevé : elle dit ce qui jouxte quoi, jamais les dimensions, jamais l’intérieur d’une pièce.',
      apartmentPlan:
        'Le plan d’appartement princier donne les sept pièces derrière une seule porte, et le ch. 362 et les suivants montrent ces pièces meublées chez Benjamin, Tserriednich et Luzurus. Le plan des ponts dessine le même appartement comme une petite boîte : les deux dessins ne sont pas à la même échelle, et ils ne l’ont jamais été. La visite garde les deux plutôt que d’en déformer un — le pont conserve l’empreinte que le plan dessine, et l’intérieur est un niveau à part, à sa taille réelle.',
      scale:
        'Une unité des plans de ponts vaut 0,35 m, un facteur fixé par la taille des pièces et non par la coque. Lus au pied de la lettre, les plans donnent une salle de banquet de 450 m que personne ne pourrait traverser. Les 175 m auxquels la reconstruction aboutit sont une propriété de la reconstruction, pas une mesure du Black Whale.',
      doorways:
        'Les portes ne sont pas écrites. Deux espaces qui partagent une portion de mur communiquent, dérivé de la seule géométrie : une cloison déplacée de deux mètres ne peut donc pas laisser une porte en suspens — c’est une salle devenue inaccessible qui fait échouer les tests.',
    },

    departures: {
      title: 'Ce que la coupe dit et que la visite ne prend pas',
      help: 'L’ordre d’autorité met le manga au-dessus de tout, cette page comprise : là où un dessin et la reconstruction divergent, le dessin l’emporte et c’est la reconstruction qu’il faut refaire. Quatre endroits s’écartent malgré tout de la coupe du chap. 349, parce qu’un vaisseau qu’on parcourt ne peut pas tenir tout ce que ce dessin tient. C’est le seul motif recevable pour s’en écarter, et chacun est déclaré ici plutôt que laissé à découvrir.',
      drawn: 'La coupe dessine',
      kept: 'La visite tient',
      items: [
        {
          drawn:
            'Chacun des cinq ponts comme un empilement de niveaux intermédiaires. Un pont y est une tranche de coque, pas un étage.',
          kept: 'Un seul niveau parcouru par pont. Un pont a 4,5 à 6 m sous plafond et les tiers sont espacés de 27 m de navire : six ponts séparent donc un plafond du plancher au-dessus, et c’est là que sont ces niveaux intermédiaires. La visite ne les parcourt pas et ne les nie pas. Un plan par pont est ce qui fait de /ship et de la visite le même vaisseau, et cette correspondance est toute la raison d’être de la reconstruction. L’écart, lui, se compte au lieu de se choisir : le vaisseau a 41 ponts, la reconstruction en tient sept et le paquebot en porte dix au-dessus, ce qui en laisse six par bande à 4,5 m pièce. La coupe donne l’ordre de l’empilement, jamais la distance.',
        },
        {
          drawn:
            'Une superstructure au-dessus du pont 1 — la passerelle et sa cheminée, dégagées de la coque.',
          kept: 'Rien. Aucun dessin n’en donne l’intérieur, et une coque vide où l’on n’entre pas serait du décor. Le vaisseau que la visite tient s’arrête au pont des appartements.',
        },
        {
          drawn:
            'La coque en élévation : le profil de l’étrave et de la poupe, et le bulbe dans lequel le pont 5 se loge.',
          kept: 'Un contour fermé par pont, échantillonné sur les courbes des plans de ponts de /ship, qui sont dessinés vus de dessus. Le vaisseau reconstruit se resserre donc de pont en pont, mais le mur de chaque pont monte à la verticale. Une coque incurvée à travers le plancher déplacerait un mur de plusieurs mètres au seul endroit où les plans de ponts ne disent rien.',
        },
        {
          drawn: 'Une ligne de flottaison, les ponts 4 et 5 en dessous.',
          kept: 'Aucun champ : rien de la marche n’en dépend. Elle est consignée ici parce qu’elle touche à l’affirmation la plus forte du plan — sur 314 espaces, exactement deux voient dehors. Deux ponts sous l’eau, c’est la raison pour laquelle les 312 autres sont éclairés par ce que quelqu’un a allumé.',
        },
      ],
    },

    controls: {
      search: 'Chercher une pièce ou une source',
      searchPlaceholder: 'Chambre funéraire, ch. 358, couloir…',
      evidence: 'Preuve',
      groupBy: 'Regrouper par',
      bySource: 'Source',
      byDeck: 'Pont',
    },

    spaces: (count) => `${count} espace${count === 1 ? '' : 's'}`,
    walkThere: (name) => `Marcher jusqu’à ${name}`,
    insideOf: (room) => `intérieur — ${room}`,
    noMatch: 'Aucun espace ne correspond.',

    links: {
      title: 'Comment les ponts sont reliés',
      help: 'Escaliers, ascenseurs et cloisons sont les seules liaisons que le plan consigne à la main, parce que les deux espaces qu’ils relient ne partagent aucun mur d’où déduire une ouverture.',
      stair: 'Escalier',
      lift: 'Ascenseur',
      bulkhead: 'Cloison',
      door: 'Porte',
    },

    structures: {
      title: 'Ce qui se dresse dans les pièces',
      help: 'La visite ne décore pas : elle n’invente jamais la place d’une chaise. Elle ne dessine un volume que dans deux cas. Quand un plan l’y met — le plan d’appartement princier dessine les lits, les canapés, la table à manger et la cuisine, ce qui est un relevé et non de l’ameublement. Et quand ce qu’une planche montre est ce que la pièce est : la couronne de cercueils est la chambre funéraire, les ressorts sont ce sur quoi la coque porte le vaisseau, et la grille de sa façade est la cellule. Chacun est plein, et chacun porte sa propre source — qui n’est pas toujours celle de la pièce autour de lui.',
      standingIn: (room) => `dans ${room}`,
      count: (count) => `${count} volume${count === 1 ? '' : 's'}`,
    },

    seals: {
      title: 'Murs laissés aveugles à dessein',
      help: 'Puisqu’une porte découle d’un mur partagé, un mur censé rester plein doit être déclaré — et une déclaration est une affirmation sur le vaisseau : elle porte donc sa raison.',
    },

    doors: {
      title: 'Portes placées à la main',
      help: 'Une porte est placée à la main quand le plan de la pièce la dessine ailleurs qu’au milieu du mur partagé, et quand elle est l’unique entrée d’un appartement — que rien d’autre ne pourrait ouvrir. C’est aussi ainsi qu’un mur est ouvert sur toute sa longueur, pour les façades que les plans dessinent en barreaux et non en mur : une cellule est fermée par la grille qui se dresse dans l’ouverture, pas par le mur que la visite y aurait bâti.',
      walls: (count) => `${count} mur${count === 1 ? '' : 's'}`,
    },

    data: {
      title: 'Vérifiez vous-même',
      help: 'Chaque ligne de cette page est un champ du plan que la visite charge. C’est un unique fichier édité à la main, et la suite de tests échoue si un espace n’a pas de source, si un espace déduit revendique un chapitre, ou si une salle du vaisseau devient inaccessible.',
      file: 'data/ship/blueprint.json',
      walkIt: 'Parcourir le vaisseau',
    },
  },

  layout: {
    issueNumber: 'N°',
    pageLoading: 'Chargement…',
    skipToContent: 'Aller au contenu principal',
    brandHome: 'Explore Black Whale — Accueil',
    brandTagline: 'Archives de la succession',
    primaryNavigation: 'Navigation principale',
    quickFind: 'Recherche rapide',
    openQuickNavigation: 'Ouvrir la navigation rapide',
    openMenu: 'Ouvrir le menu de navigation',
    closeMenu: 'Fermer le menu de navigation',
    siteNavigation: 'Navigation du site',
    menuDossier: 'Navigation',
    menuClassified: 'CONFIDENTIEL / 05 SECTIONS',
    mainSections: 'Sections principales',
    archiveSections: 'Sections des archives',
    menuFooterExpedition: 'Expédition du Continent Noir',
    menuFooterStatus: 'État des archives : actives',
    footerTagline: 'Archives de la succession · Expédition royale de Kakin',
    footerSections: 'Sections',
    copyright: (year) => `© ${year} Archives du Black Whale`,
    disclaimer: 'Projet de fans non officiel · Hunter × Hunter est © Yoshihiro Togashi / Shueisha',
    dataCreditPrefix: 'Catalogue et cartes du navire par Ginks —',
    dataCreditRepository: 'dépôt source',
    dataCreditLicensedUnder: '— sous licence',
    chooseLanguage: 'Choisir une langue',
    spoiler: {
      label: 'Filtre à spoilers',
      summaryFull: 'Spoilers · canon complet',
      summaryLimited: (chapter) => `Spoilers · jusqu'au ch. ${chapter}`,
      intro: "Indiquez le dernier chapitre lu : l'archive masque tout ce qui vient après.",
      chapterField: 'Dernier chapitre lu',
      rangeHint: (first, last) => `Chapitres indexés ${first}–${last}`,
      apply: 'Appliquer',
      clear: 'Afficher tout le canon',
    },
  },
} satisfies Partial<Messages>
