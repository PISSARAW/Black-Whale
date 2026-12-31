import type { Messages } from '../types'

export const messagesTourMorenaSeoTitle = {
  seoTitle: 'Le jeu de Morena — La table de négociation à bord du Black Whale',

  seoDescription:
    'Asseyez-vous en face de Morena Prudo dans la planque des Heil-Ly et jouez la partie de négociation à douze cartes qu’elle impose à Borksen aux chap. 407-410 : sept questions contre cinq réponses, dont une marquée.',

  breadcrumb: 'Le jeu de Morena',

  title: 'Le jeu de Morena',

  intro:
    'Les chap. 407-410 assoient Borksen dans le bureau du chef de la planque Heil-Ly et étalent douze cartes entre elles. Sept sont des questions, et elles sont à Morena. Cinq sont des réponses, et elles sont à vous. Vous dépensez une question par tour pour savoir à quoi vous consentez ; elle retire une réponse par tour, au hasard. La dernière carte-réponse restante est la réponse que vous avez donnée.',

  source:
    'Chap. 407-410 — la partie de négociation, ses douze cartes, le baiser échangé contre une carte du cimetière, et la carte que Morena a marquée avant de distribuer.',

  seat: 'La pièce est la planque que dessinent les plans de pont. La table, et la chaise de chaque côté, sont ce que les chapitres y mettent.',

  loading: 'Mise en place de la table…',

  unsupported:
    'Cette table demande WebGL, que ce navigateur ne propose pas. Les règles ci-dessous sont tout le jeu et se lisent sans lui.',

  menu: {
    canonicalTitle: 'Rejouer la négociation canonique',
    quickRule:
      'Choisissez une question. Morena y répond, puis retire au hasard une de vos réponses. La dernière réponse restante sera la vôtre.',
    play: 'S’asseoir face à Morena',
    rules: 'Lire les règles',
    advanced: 'Options avancées',
    back: 'Revenir à la table',
    leave: 'Quitter la table',
    resumeTitle: 'Une main vous attend',
    resumeBody: 'La table est restée exactement dans l’état où vous l’avez laissée.',
    resume: 'Reprendre la main',
    abandonSave: 'Abandonner cette main',
    carrying: (name) => `${name} prendra place à cette table.`,
    incompatible: (name) =>
      `${name} est dans votre dock, mais n’a aucun coup à jouer à cette table.`,
    deck: 'La donne',
    marked: 'Telle qu’elle distribue — une carte marquée',
    markedNote:
      'Morena triche. Une de vos cinq réponses est marquée avant de vous parvenir, et y porter la main à la fin est ce qui laisse entrer la composante manipulatrice de Contagion.',
    clean: 'Une donne propre — rien de marqué',
    cleanNote:
      'Les mêmes douze cartes sans le marquage : le jeu tel qu’il serait si la restriction était tenue. Une main qu’elle n’a jamais jouée.',
    walk: 'Visiter la planque plutôt',
  },

  lab: {
    eyebrow: 'Débloqué après la négociation canonique',
    title: 'Laboratoire Nen',
    intro:
      'Rejouez la table avec une technique de Nen. Commencez par six archétypes distincts, ou ouvrez le catalogue complet lorsque vous savez quoi tester.',
    archetypes: 'Six archétypes de départ',
    catalog: (count: number) => `Les ${count} techniques de table`,
    deal: 'Conditions de la donne',
    selected: (name: string) => `Technique choisie — ${name}`,
    play: 'Lancer la partie de laboratoire',
    open: 'Ouvrir le laboratoire Nen',
  },

  table: {
    fan: 'Ses questions',
    asked: 'Posées',
    hand: 'Vos réponses',
    graveyard: 'Cimetière',
    empty: 'Rien pour l’instant',
    markedCard: 'Marquée',
  },

  round: (spent, left) =>
    `Tour ${spent + 1} — ${left} réponse${left === 1 ? '' : 's'} encore en main`,

  askTitle: 'Dépenser une question',

  askHint: 'Elle y répond, puis elle prend une de vos cartes. Vous ne choisissez pas laquelle.',

  askedLabel: 'Vous demandez',

  answerLabel: 'Elle répond',

  removedLabel: 'Morena retire —',

  analysis: {
    title: 'Analyse de la partie',
    hint: 'Piles de cartes, techniques de Nen, état de Contagion et journal complet.',
  },

  announcements: {
    started: 'La partie commence. Choisissez une question à poser à Morena.',
    turn: (question, answer, card) =>
      `Vous demandez : ${question} Morena répond : ${answer} Morena retire ${card}.`,
    offer: 'Morena propose un baiser en échange d’une carte du cimetière.',
    declined: 'Vous refusez le baiser. La main actuelle reste en jeu.',
    recovered: (card) => `Vous acceptez le baiser et récupérez ${card}.`,
    settled: (card) => `Vous jouez ${card}.`,
    narrowed: 'La Manipulation réduit désormais la réponse possible à Oui ou Non.',
    verdict: (result) => `La négociation est terminée. Réponse finale : ${result}.`,
    updated: 'L’état de la négociation a changé.',
  },

  // La table jouée à la main : ce que ferait la carte visée si on la
  // prenait. Chacun de ces gestes est un coup que le panneau propose aussi —
  // la salle est une seconde paire de mains sur la même partie.
  scarlet: {
    watching: 'Elle vous regarde la dépenser',
  },

  reach: {
    hint: 'Visez une carte et cliquez.',
    cast: (effect: string) => `L — ${effect}`,
    castSecond: (effect: string) => `⇧ L — ${effect}`,
    ask: (question: string) => `Demander — ${question}`,
    kiss: (card: string) => `L’embrasser, et reprendre le ${card}`,
    decline: 'Refuser le baiser, et jouer la main que vous avez',
    point: (card: string) => `Pointer le Joker sur ${card}`,
    reachFor: (card: string) => `Aller chercher le ${card} dans la défausse`,
    play: (card: string) => `Poser le ${card}`,
  },

  questions: {
    goal: {
      title: 'Qu’est-ce que vous voulez, au fond ?',
      short: 'But',
      morena:
        'Un monde où personne n’est le sujet de personne. Je suis née d’une maîtresse du roi et je n’ai été rien de toute ma vie. Je compte démonter le trône et distribuer ce qu’il y a dedans.',
    },
    power: {
      title: 'Qu’est-ce que vous mettriez en moi ?',
      short: 'Pouvoir',
      morena:
        'Contagion. Vingt-deux d’entre vous au maximum, et je sais où est chacun, comment il va et ce qu’il vaut. Vous montez d’un niveau par vie prise. Dix pour un utilisateur de Nen. Cinquante pour un prince.',
    },
    'if-yes': {
      title: 'Qu’est-ce qui se passe si je dis oui ?',
      short: 'Si oui',
      morena:
        'Je vous embrasse, puis vous me regardez tuer quelqu’un. Tant que ces deux choses ne sont pas faites vous êtes niveau zéro et vous n’êtes rien. Après elles vous êtes à moi, et au niveau vingt vous recevez un pouvoir que personne d’autre au monde n’a.',
    },
    'if-no': {
      title: 'Qu’est-ce qui se passe si je dis non ?',
      short: 'Si non',
      morena:
        'Vous sortez. Le jeu est ma restriction et je perdrais le pouvoir en la brisant : un non me coûte et ne vous coûte rien. C’est la moitié honnête de tout ceci, et c’est la seule.',
    },
    contract: {
      title: 'Qu’est-ce qui vous engage, vous ?',
      short: 'Contrat',
      morena:
        'Le jeu lui-même. Il finit quand l’une de nous meurt ou quand la dernière carte tombe, et d’ici là je ne peux pas vous toucher. C’est tout le contrat. Vous l’avez en main.',
    },
    origin: {
      title: 'D’où venez-vous ?',
      short: 'Origine',
      morena:
        'D’un lit illégitime, dans une famille qui avait un usage pour moi et pas de nom à me donner. Membre Zéro est un titre que j’ai inventé, parce que personne ne m’en avait donné non plus.',
    },
    price: {
      title: 'Qu’est-ce que je vaux pour vous ?',
      short: 'Prix',
      morena:
        'Vous êtes soldate, Hunter, et Spécialiste sans le savoir encore. Vous valez plus que les quatre dernières personnes assises là réunies — c’est pour ça que vous obtenez des réponses et qu’elles n’ont eu qu’un baiser.',
    },
  },

  cards: {
    yes: {
      name: 'Oui',
      rule: 'Le contrat. Contagion, et niveau zéro tant que vous n’avez pas tué.',
    },
    no: {
      name: 'Non',
      rule: 'Le refus. Elle l’honore : le jeu est sa propre restriction.',
    },
    back: {
      name: 'Retour',
      rule: 'Pas une réponse. Va chercher une carte dans le cimetière et la ressort.',
    },
    joker: {
      name: 'Joker',
      rule: 'Devient Oui ou Non, décidé à l’instant où on le pose.',
    },
    x: { name: 'X', rule: 'Annule la négociation. Aucune des deux n’obtient rien.' },
  },

  deal: {
    title: 'Elle se penche par-dessus la table',
    body: 'Un baiser, et vous reprenez la carte de votre choix dans le cimetière.',
    bodyKnown:
      'Un baiser, et vous reprenez la carte de votre choix dans le cimetière. Vous savez désormais que le baiser est l’une des trois conditions de Contagion.',
    take: 'Accepter le marché',
    refuse: 'Refuser',
    pick: 'Et reprendre',
  },

  settle: {
    title: 'Une carte restante',
    play: 'La jouer',
    joker: 'Orienter le Joker',
    jokerHint: 'Il est celui des deux que vous dites qu’il est.',
    back: 'Aller dans le cimetière',
    backHint: 'Ce que vous en sortez est la réponse que vous avez donnée.',
    backEmpty: 'Il n’y a rien à reprendre dans le cimetière.',
  },

  verdicts: {
    infected: {
      title: 'Oui',
      body: 'Vous l’avez dit, et vous l’avez dit en sachant ce que c’était. Contagion, niveau zéro — une sur vingt-deux, et elle vous sent où que vous soyez sur le vaisseau.',
    },
    refused: {
      title: 'Non',
      body: 'Elle se rassoit et vous laisse vous lever. Le jeu était sa restriction et elle la tient : la briser lui coûterait le pouvoir, et le pouvoir est tout ce qu’elle a.',
    },
    cancelled: {
      title: 'X',
      body: 'La négociation est annulée. Pas de contrat, pas d’infection, et pas de réponse — le seul résultat que la table ne peut pas lui donner.',
    },
    forced: {
      title: 'Oui — et vous ne l’avez pas dit',
      body: 'Vous avez porté la main sur la carte qu’elle avait marquée avant de distribuer. Le marquage est la triche, et la triche est ce qui laisse entrer la composante manipulatrice de Contagion : la réponse est réduite à Oui ou Non, et c’est elle qui choisit.',
    },
  },

  dossier: {
    title: 'Dossier des sept questions',
    progress: (known) =>
      `${known} réponse${known > 1 ? 's' : ''} sur 7 découverte${known > 1 ? 's' : ''}`,
    unknown: 'Réponse encore inconnue',
  },

  epilogue: {
    title: 'La troisième condition',
    body: 'Le Oui et le baiser sont acquis. Morena ouvre une autre porte et vous demande de regarder.',
    witness: 'Observer le meurtre',
    leave: 'Partir sans regarder',
    left: 'Vous partez avant le meurtre. La troisième condition reste vide.',
    recruited: 'Contagion est complète. Vous occupez désormais une place du réseau au niveau 0.',
    network: 'Réseau Contagion',
    you: 'Vous',
    level: (level) => `Niveau ${level}`,
    kills: (kills) => `${kills} meurtre${kills > 1 ? 's' : ''}`,
    record: 'Enregistrer un meurtre ultérieur',
    ordinary: 'Personne ordinaire · +1',
    nenUser: 'Utilisateur de Nen · +10',
    prince: 'Prince · +50',
    ability: 'Capacité unique débloquée au niveau 20.',
  },

  challenge: {
    invitation: 'Invitation transmise',
    streak: (wins) =>
      `Morena mène ${wins} à 0${wins > 1 ? ' — sa série vous attend' : ' — prenez la place laissée vide'}`,
    invitationBody: (rounds) =>
      `La personne avant vous a tenu ${rounds} tour${rounds > 1 ? 's' : ''} avant de finir sur Oui. Morena vous remet exactement la même partie.`,
    sameGame:
      'Même configuration et même hasard ; votre Hatsu et vos décisions restent les vôtres.',
    chain: 'Chaîne de négociation',
    morenaWins: (wins) => `Morena ${wins} — Joueurs 0`,
    morenaWinsBody: (rounds) =>
      `Vous avez tenu ${rounds} tour${rounds > 1 ? 's' : ''}. Puisque vous avez perdu, Morena vous autorise à donner votre chaise à quelqu’un d’autre.`,
    share: 'Défier quelqu’un',
    copied: 'Invitation copiée',
    shareTitle: 'Une invitation de Morena Prudo',
    shareText: (wins) =>
      `Morena a déjà battu ${wins} joueur${wins > 1 ? 's' : ''}. Essaie de briser sa série.`,
    broken: 'Chaîne rompue',
    playerWins: (wins) =>
      `Vous arrêtez Morena après ${wins} victoire${wins > 1 ? 's' : ''} consécutive${wins > 1 ? 's' : ''}`,
    playerWinsBody:
      'No ou X est resté sur la table. Cette invitation ne peut plus contaminer personne.',
    unfinished: 'Partie interrompue',
    unfinishedBody:
      'Quitter la table ne bat pas Morena et ne prolonge pas sa série. Il faut aller jusqu’à la dernière carte.',
    nonCanonical:
      'Défi communautaire non canonique : le lien transmet une invitation au jeu, jamais Contagion.',
  },
} satisfies Partial<Messages['tour']['morena']>
