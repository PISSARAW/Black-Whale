import type { Messages } from '../types'

export const messagesTourMorenaHatsu = {
  hatsu: {
    title: 'L’aura que vous avez en main',
    none: 'Rien en main. Prenez une technique dans le dock Nen et rasseyez-vous — certaines ont beaucoup à dire à douze cartes.',
    useless: (name) =>
      `${name} n’a rien à faire à une table de cartes. Le dock vous donnera autre chose.`,
    sealed:
      'Une main est en cours à la table de Morena Prudo. Ici, on ne prend en main que ce qui a quelque chose à dire à douze cartes.',
    play: 'La jouer',
    spent: (used, of) => `${used} sur ${of} utilisée${used === 1 ? '' : 's'}`,
    exhausted: 'Épuisée',
    legal: 'Légal',
    fraud: 'Fraude',
    exposure: (percent) =>
      percent === 0
        ? 'La pièce ne peut pas le voir'
        : `Environ ${percent} % de chances que la pièce le voie`,
    watching: 'LSDF se tient dans cette pièce. Ce qu’elle voit, Morena l’apprend.',
    unwatched: 'Plus rien ici ne regarde.',
    buys: 'Achète',
    unbidden: 'Personne ne la joue. Elle écrit quand Morena plonge la main dans votre jeu.',
    costs: 'Coûte',
    seen: 'Elle a vu.',
    unseen: 'Personne n’a rien vu.',

    read: 'Son éventail est retourné. Vous voyez ce qu’il lui reste à demander.',
    foreseen: (card) => `Elle va prendre le ${card} au prochain tour.`,
    forged: (card) =>
      `Le ${card} dans votre main n’est pas à vous. Rien à cette table ne peut le dire — mais le baiser est un contact.`,
    shielded:
      'Le serment est prononcé. Plus rien ne peut réduire votre réponse, et donner le Oui malgré tout vous tuerait.',
    proxied: 'Ce n’est pas vous qui êtes sur cette chaise.',

    book: {
      title: 'Le livre, ouvert à deux pages',
      body: 'Double Face n’est pas un coup. Il tient vivantes deux des techniques volées par Chrollo — ces deux-là, tirées au moment de la donne — et chacune se joue sur sa propre touche et se dépense sur son propre compte.',
    },

    rewound: {
      title: 'Il y a dix secondes',
      body: (cards: number) =>
        `Vous êtes déjà passé par là, et vous êtes le seul à le savoir. Morena dépense ces secondes exactement comme elle les a dépensées la première fois — ${cards === 1 ? 'une carte' : `${cards} cartes`} qu’elle n’a pas le choix de prendre — et votre main, elle, est libre. La pièce reste bleue tant qu’elle n’a pas rattrapé.`,
    },

    ghost: {
      title: 'Le quatrain que la bête a écrit',
      body: 'Elle écrivait pendant que Morena plongeait la main dans votre jeu. Personne ne le lui a demandé, et elle n’écrira pas une seconde fois — une prophétie qui se corrige ne vaut rien. Ce qu’elle dit porte sur la branche perdante.',
      verse: {
        yes: [
          'Le petit mot rouge ne coûte rien à dire',
          'et ne se reprend pas.',
          'La main qui finit sur lui finit',
          'sur une bouche qui a déjà consenti.',
        ],
        no: [
          'Le bleu est honoré : elle l’a dit,',
          'et elle est faite des promesses qu’elle tient.',
          'Regardez alors la carte qu’elle ne prend jamais :',
          'une porte laissée ouverte l’a été exprès.',
        ],
        back: [
          'Une carte va rechercher les autres,',
          'et celle-ci était ouverte avant d’être donnée.',
          'Le vert n’est pas la sortie de la main.',
          'C’est la main, qui attend votre bras.',
        ],
        joker: [
          'Le jaune porte les deux visages',
          'et l’on ne lui dit lequel qu’au dernier instant.',
          'Demandez quelle bouche le lui dira',
          'quand tout le reste aura quitté la table.',
        ],
        x: [
          'Le violet annule la négociation',
          'et ne laisse rien de signé de part ni d’autre.',
          'C’est la branche qu’elle ne peut pas dépenser —',
          'donc c’est la branche qu’elle a préparée.',
        ],
      },
    },

    owl: {
      title: 'Ce que le hibou avait déjà filmé',
      body: 'Il était sur la cloison avant que vous vous asseyiez. Voici son éventail à l’instant où vous avez pensé à revoir la bande — grisées, les cartes qu’elle a dépensées depuis.',
    },

    leave: 'Se lever',
    leaveWarning:
      'Le canon met l’abandon sous la même sanction que la triche : la réponse est réduite à Oui ou Non. Il n’y a pas de porte de sortie qui ne passe pas par là.',

    narrowed: {
      title: 'La Manipulation',
      cheating:
        'Elle a vu. La composante manipulatrice de Contagion se referme sur votre main et lui retire les mots larges : Retour, Joker et X quittent la table. Il vous reste Oui et Non, c’est-à-dire ce qu’elle attendait depuis le début.',
      leaving:
        'Vous vous êtes levé, et se lever c’est tricher. Retour, Joker et X quittent la table. Vous êtes toujours assis là, et la réponse est désormais Oui ou Non.',
    },

    effects: {
      read: 'Lire sa main',
      foresee: 'Voir la carte qu’elle prendra',
      pass: 'Suspendre l’échange',
      recover: 'Reprendre une carte',
      forge: 'Glisser une carte',
      shield: 'Prononcer le serment',
      hide: 'Crever les yeux de la pièce',
      proxy: 'Asseoir quelqu’un d’autre',
      evict: 'Vider sa chaise',
      blind: 'Lui ôter les sens',
      rider: 'Poser la clause',
      rewind: 'Reprendre les dix secondes',
    },

    techniques: {
      dowsing: {
        buys: 'Une question par oui ou par non, pointée sur la carte qu’elle s’apprête à prendre. Chaque refus que vous donnez ensuite est un refus que vous pouvez adosser.',
        costs:
          'La chaîne est une chaîne : elle pend à votre main et ne passe pas en Zetsu. Bonne pour un tour, ruineuse sur cinq.',
      },
      future: {
        buys: 'Le dernier échange, repris. La question retourne dans son éventail et la carte qu’elle a prise revient dans votre main — et elle devra dépenser ces secondes exactement comme elle les a dépensées, quoi que vous fassiez des vôtres.',
        costs:
          'Tout le monde dans la pièce sauf vous continue de vivre la prédiction : rien de ce que vous faites pendant ces secondes n’est une chose à laquelle qui que ce soit puisse réagir. Un échange, une fois, et la pièce n’est visiblement plus elle-même tant qu’elle n’a pas rattrapé.',
      },
      divination: {
        buys: 'Un numéro composé sous la table, et une réponse qui est vraie.',
        costs:
          'C’est un appel téléphonique, et un appel est une chose sur laquelle on entre sans frapper.',
      },
      prophecy: {
        buys: 'Un quatrain tiré avant de s’asseoir, qui nomme la branche perdante.',
        costs:
          'Elle ne lit pas l’avenir de son porteur : quelqu’un d’autre doit tirer pour vous, ce qui met un tiers dans votre partie.',
      },
      surveillance: {
        buys: 'Des chouettes contre la cloison. Vous connaissez les questions avant qu’elles soient posées.',
        costs:
          'Rien à la table — tout se joue avant. Les faire entrer ici est une effraction, et LSDF gradue ses gardes sur la gravité du délit.',
      },
      scout: {
        buys: 'Un hamster sur la table. Presque pas d’aura, il survit à votre inconscience, et il ne ressemble pas à du Nen.',
        costs: 'Cela reste une bête que personne n’a invitée, dans une pièce qui a des yeux.',
      },
      'paper-spy': {
        buys: 'Une poupée collée là où elle voit sa main, et qui rapporte tout.',
        costs: 'Du papier sur un mur, dans une pièce faite pour être fouillée.',
      },
      'truth-punch': {
        buys: 'Un coup, une question, une réponse sortie du corps lui-même — même quand la bouche ment.',
        costs:
          'Frapper à la table, c’est quitter la table. Gardez-le pour le dernier échange, quand la Manipulation n’a plus rien à réduire.',
      },
      disguise: {
        buys: 'Une carte qui n’est pas à vous : la bonne texture, le bon poids, aucune aura à trouver.',
        costs:
          'Le canon la défait par le toucher, et cette partie finit par un baiser. Vous gagnez une main que vous ne pouvez pas conclure.',
      },
      melody: {
        buys: 'Un tour qui ne vous coûte aucune réponse. Trois minutes d’attention tenue, et personne n’a quitté la pièce.',
        costs:
          'Rien du tout. C’est la seule pause légale du jeu — et c’est exactement pour cela qu’elle est la seule.',
      },
      senses: {
        buys: 'Sa vue, son ouïe et sa voix. Elle ne peut plus poser la dernière question, donc aucun Oui ne peut vous être arraché.',
        costs:
          'Une partie qu’elle ne peut plus jouer est une partie abandonnée, et l’abandon est puni des deux côtés. Vous achetez une partie nulle au prix fort.',
      },
      'coin-growth': {
        buys: 'Une carte reprise au cimetière, payée d’une pièce et non d’un baiser.',
        costs:
          'Une pièce vaut ce qu’on l’a gardée : en dépenser une d’un an, c’est dépenser l’année. Rien n’est caché — c’est de l’argent honnête.',
      },
      clone: {
        buys: 'Une copie de l’enjeu, assez fidèle pour que rien à cette table ne puisse le dire.',
        costs:
          'La copie est inerte et disparaît en un jour. Elle n’est payée en fumée que demain — la partie sera close, et vous ne serez plus dans la pièce.',
      },
      growth: {
        buys: 'Quelque chose poussé sur place et posé comme enjeu.',
        costs: 'Ça pousse devant elle.',
      },
      'drug-synthesis': {
        buys: 'Un composé qui vaut une carte, synthétisé et posé sur la table.',
        costs:
          'On ne le fabrique pas seul. L’enjeu exige un allié : la table devient deux têtes contre une, et elle les voit toutes les deux.',
      },
      contract: {
        buys: 'Des termes, une durée, des pénalités, et une Manipulation pour les exécuter. La réponse cesse d’être un mot.',
        costs:
          'Rien, et cela vous lie exactement aussi fort que cela la lie. C’est ce qui le rend légal.',
      },
      'heart-vow': {
        buys: '« Je ne répondrai pas Oui. » La seule immunité véritable à la Manipulation.',
        costs:
          'Vous mourez si vous le donnez quand même. Elle a besoin du Oui et n’a que faire du cadavre : c’est donc elle qui doit céder.',
      },
      polarity: {
        buys: 'La lune, posée sur elle par contact — et le contact, c’est le baiser qu’elle va vous demander.',
        costs:
          'La marquer, ce sont des mains qui bougent au-dessus d’une table qu’elle regarde. Et cela ne rapporte rien tant qu’elle n’a pas pris sa deuxième condition.',
      },
      curse: {
        buys: 'Votre mort rendue chère : la marque emporte quelqu’un des siens avec elle.',
        costs:
          'Cela répond à une clause qu’elle n’allait jamais utiliser. Elle ne tue pas ses candidats, elle les recrute.',
      },
      scarlet: {
        buys: 'Son éventail face visible et chaque carte de la pièce comptée. Rien n’échappe à ces yeux, et rien en eux n’est une fraude.',
        costs:
          'Une heure de vie par seconde, et une négociation n’est pas courte. Elle regarde se consumer la recrue qu’elle achète, et se lève bien avant la fin de l’année.',
      },
      resurrection: {
        buys: 'Un chat dans le coin qui ne fait rien du tout — jusqu’à ce que vous mouriez, et alors il tue celle qui l’a fait.',
        costs:
          'Il ne répond qu’à un tueur direct, et elle ne tue pas ses candidats. Le lui dire est la seule part que vous pouvez jouer.',
      },
      solicitation: {
        buys: 'La bête à votre épaule demande, redemande, et un oui lui donne les commandes. Toute cette partie, la négociation en moins.',
        costs:
          'Ce qu’elle récolte n’est pas le Oui de cette table. C’est une manifestation dans une petite pièce, et elle la voit demander.',
      },
      'desire-trap': {
        buys: 'Son ouverture à elle, rejouée contre elle : ce qu’elle veut, nommé à voix haute et posé comme appât.',
        costs:
          'C’est une bête, dans une petite pièce, chez elle. Une fois sur deux elle la regarde monter.',
      },
      'lie-marks': {
        buys: 'Le bluff taxé, aux deux bouts de la table. Le seul dispositif ici sous lequel jouer honnêtement est strictement meilleur.',
        costs:
          'Cela coupe des deux côtés — et elle a répondu sans mentir depuis le début, parce que le jeu est sa restriction.',
      },
      theft: {
        buys: 'Contagion elle-même. Le pouvoir vu en action, sa propriétaire interrogée et répondant, l’empreinte touchée — en moins d’une heure, et cette partie est les trois à la fois.',
        costs:
          'Il faut mener la main jusqu’au bout et accepter le baiser pour obtenir le contact. C’est très exactement ainsi que Morena le perd.',
      },
      puppet: {
        buys: 'Quelqu’un d’autre sur la chaise, qui dit la réponse de quelqu’un d’autre.',
        costs:
          'Un pantin n’a pas de désir qu’elle puisse nommer ni rien à lui à mettre en jeu. Il ne peut pas vous faire perdre la partie et il ne peut pas la gagner : la fraude la mieux cachée est celle qui plafonne au match nul.',
      },
      command: {
        buys: 'Une tête estampillée sur la chaise, qui fait ce qu’on lui a dit de faire.',
        costs:
          'Un pantin n’a pas de désir qu’elle puisse nommer ni rien à lui à mettre en jeu. Il ne peut pas vous faire perdre la partie et il ne peut pas la gagner : la fraude la mieux cachée est celle qui plafonne au match nul.',
      },
      needle: {
        buys: 'Une tête aiguillée sur la chaise, qui joue le rôle à la lettre.',
        costs:
          'Un pantin n’a pas de désir qu’elle puisse nommer ni rien à lui à mettre en jeu. Il ne peut pas vous faire perdre la partie et il ne peut pas la gagner : la fraude la mieux cachée est celle qui plafonne au match nul.',
      },
      'identity-swap': {
        buys: 'Les mains de quelqu’un d’autre sur vos cartes, et les vôtres sur les siennes.',
        costs:
          'Un échange est un échange : ce que la partie fait, elle le fait à un corps qui n’est pas le vôtre — et la réponse appartient à qui le porte.',
      },
      guardian: {
        buys: 'Une bête sans forme propre, portant l’identité d’une morte, sa mémoire et ses manières. Elle peut s’asseoir, jouer, et dire Oui.',
        costs:
          'Celle au nom de qui elle le dit n’existe plus : l’infection n’a personne sur qui tomber. Mais si on la démasque, ce qui est sur la chaise, c’est vous.',
      },
      mimicry: {
        buys: 'Un visage et une voix empruntés à quelqu’un à qui vous avez parlé.',
        costs:
          'Cela tient aussi longtemps que le temps passé avec cette personne, pas une minute de plus — et sept questions dans une pièce close, c’est exactement ce budget qui se dépense. Chaque tour rend la chute plus probable.',
      },
      projection: {
        buys: 'Un corps sur la chaise qui n’est pas celui où vous êtes. Le baiser n’atteint rien du tout.',
        costs:
          'Le vôtre dort ailleurs dans ce vaisseau, et un mot prononcé à son oreille met fin à tout. C’est une planque pleine de gens qui pourraient aller le dire.',
      },
      teleport: {
        buys: 'Sa chaise, vidée. Elle ne s’en va pas : on la sort — et une négociation qu’elle n’a pas finie est une négociation à laquelle personne n’a à répondre.',
        costs:
          'La seule sortie de ce jeu qui ne passe pas par la Manipulation, et c’est un vol commis dans sa propre planque. Vu en train de le faire, c’est vous le tricheur, et la partie continue sans le tour de passe-passe.',
      },
      tribunal: {
        buys: 'Le carton rouge. Il expulse, il est légal, et il vient après un avertissement qu’elle ne peut pas nier avoir reçu.',
        costs:
          'Un carton rouge se mérite. Il faut deux questions posées avant d’avoir de quoi l’expulser — et l’expulser met fin à la négociation sans réponse : c’est une partie nulle, pas une victoire.',
      },
      'room-isolation': {
        buys: 'La pièce retirée du vaisseau. Quoi que vous fassiez ensuite, il ne reste rien qui puisse le rapporter.',
        costs: 'Être enfermé avec elle, c’est être enfermé avec elle.',
      },
      'door-network': {
        buys: 'Les portes décident de ce que « sortir » veut dire, et la pièce cesse d’être un endroit avec des témoins.',
        costs:
          'Ce sont ses portes. Elles ont été posées pour cette pièce, par ses gens, avant que vous n’arriviez.',
      },
    },

    aftermath: {
      title: 'Ce que ça valait',
      bound:
        'Moonlight Act tient la réponse. C’est un contrat maintenant, avec des termes et une pénalité, et il lie celle des deux qui essaiera de s’en aller.',
      moon: 'Elle a pris le baiser, et la lune est partie avec. Elle ne pourra plus toucher un porteur du soleil sans que les deux sautent.',
      stolen:
        'Vu en action, interrogée et répondant, touchée — les trois, en moins d’une heure. Contagion est dans le livre. C’est ainsi que Morena le perd.',
      'sworn-struck':
        'Vous avez donné le Oui avec la chaîne dans le cœur. Le serment ne négocie pas : il n’a jamais été une menace pour elle, c’était un prix sur vous.',
      smoke:
        'Demain la copie n’existe plus et elle aura été payée en rien. La partie sera close, et close est close.',
      taxed:
        'Chaque mensonge dit à cette table a été marqué au moment où il était dit. L’honnêteté était le meilleur coup, et elle l’était pour vous deux.',
      trapped:
        'On l’a forcée à répondre à sa propre ouverture. Personne ne lui avait encore fait ça.',
      deterred:
        'Vous tuer lui coûte quelqu’un des siens. Elle n’allait pas le faire, mais maintenant elle ne peut plus se permettre d’y avoir pensé.',
      unaffordable:
        'Elle s’est levée. Une recrue qui vaut vingt-deux niveaux ne vaut plus rien s’il ne lui reste pas de vie à dépenser, et elle a regardé le compteur tourner tout du long. Personne n’a dit Oui, et personne n’a eu à le faire.',
      'burnt-out':
        'L’année s’est épuisée alors que les cartes étaient encore sur la table. Les yeux sont restés ouverts toute la manche, et ils allaient toujours être payés.',
      'stood-in':
        'Quelqu’un était déjà assis là. La double de Kacho prend la chaise à l’instant où l’invité y meurt — indiscernable, et dévouée à une personne qui n’est plus à la table. L’infection n’a plus personne sur qui porter.',
      solicited:
        'La bête a eu son oui. Personne n’en a été infecté, personne n’a été embrassé, personne n’a eu à regarder un meurtre — ce qui est exactement ce qu’il vaut, et exactement pourquoi elle exige les trois.',
      avenged:
        'Vous êtes mort à cette table, et le chat a traversé la pièce. Le Nom du chat n’a besoin ni d’être annoncé, ni d’être cru, ni d’être lancé : il avait besoin que vous soyez mort, et c’est elle qui s’en est chargée.',
      evicted:
        'Elle a été sortie de sa propre chaise avant que la dernière carte ne tombe. Personne n’a dit Oui, donc personne n’a été recruté — et une négociation qu’elle n’a pas finie est la seule chose à laquelle le canon n’a pas de réponse.',
      proxied:
        'Ce n’était pas vous sur cette chaise. Rien de ce qui s’est passé ici ne vous est arrivé — et rien de ce qui s’est passé ici ne pouvait être une victoire.',
    },
  },
} satisfies Partial<Messages['tour']['morena']>
