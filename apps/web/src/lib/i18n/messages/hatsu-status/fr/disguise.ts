import type { HatsuStatusMessages } from '$lib/i18n/hatsuStatus'

export const messagesDisguise = {
  disguise: {
    forged: (a0: string, a1: string) =>
      `Les vraies informations de ${a0} sont cachées sous « ${a1} » · sa fonction d’origine subsiste dessous`,
  },

  scarlet: {
    swept: (a0: string, a1: number, a2: number) =>
      a1
        ? `${a0} à 100 % dans toutes les catégories · ${a1} élément${a1 > 1 ? 's' : ''} scellé${a1 > 1 ? 's' : ''} débloqué${a1 > 1 ? 's' : ''} · ${a2} heures de vie dépensées`
        : `${a0} fonctionnait déjà à pleine efficacité · ${a2} heures de vie dépensées pour rien`,
  },

  'chain-rule': {
    nothingToTake: (a0: string) =>
      `L’aura de ${a0} s’écoule dans la seringue, mais il n’y avait aucun pouvoir à y prendre`,
    drained: (a0: string, a1: string) =>
      `${a0} arraché à ${a1} · il est maintenu en Zetsu et ne le récupère pas avant que la chaîne le lui rende`,
  },

  'chain-bind': {
    vowViolated: (a0: string) =>
      `Vœu violé sur ${a0} · la chaîne-prison rejette une cible qui n’est pas une Araignée`,
    bound: (a0: string) => `${a0} entravé en Zetsu forcé · toutes ses actions sont scellées`,
  },

  dowsing: {
    probed: (a0: boolean, a1: string, a2: number) =>
      a0
        ? `${a1} · le pendule détecte une incertitude ou une tromperie (${a2} %)`
        : `${a1} localisé · signal stable (${a2} %)`,
  },

  enhance: {
    reinforced: (a0: boolean, a1: string, a2: number) =>
      a0
        ? `${a1} au Ren maximal · il contient plus d’aura qu’il ne peut en garder et le manteau déborde sur tout ce qui l’entoure`
        : `${a1} renforcé · puissance d’aura ${a2}/5`,
  },

  growth: {
    grown: (a0: boolean, a1: string, a2: number) =>
      a0
        ? `Croissance du Nen de ${a1} ${a2}/10 · la progression est lente chez une personne non entraînée`
        : `${a1} a germé jusqu’au stade ${a2}/10`,
  },

  vehicle: {
    launched: (a0: number, a1: number) =>
      `Véhicule lancé · ${a0} passagers brûlent ${a1} % de leur propre aura pour mouvoir la coque`,
    boarding: (a0: number) => `${a0}/5 passagers à bord · cliquez un passager pour partir`,
    alreadyAboard: (a0: string) =>
      `${a0} est déjà à bord · le véhicule attend un deuxième passager avant de partir`,
    full: (a0: string) => `${a0} refusé · la coque transformée est pleine à 5 passagers`,
  },

  scout: {
    conjured: (a0: string) =>
      `${a0} est fait d’aura · Little Eye ne peut pas prendre possession d’une créature invoquée`,
    tooBig: (a0: number, a1: string) =>
      `${a1} est ${a0}× plus gros qu’un hamster · la boule n’a rien à quoi se tenir`,
    taken: (a0: number) =>
      `Un hôte de ${a0} px² est pris · ce qu’il voit et entend nous revient, et il continue de voir l’aura tant qu’il tient`,
  },

  tribunal: {
    blue: (a0: string) => `BLEU · ${a0} est admis et répond désormais à la cour`,
    yellow: (a0: string) =>
      `JAUNE · ${a0} est sous le contrôle de la cour et a fait ce qui lui était dit · retournez la carte s’il s’arrête`,
    yellowReversed: (a0: string) =>
      `JAUNE INVERSÉ · ${a0} est enfermé et peut encore parler · la boîte ne tient pas longtemps`,
    released: (a0: string) =>
      `${a0} est sorti de la boîte · la cour peut l’y remettre autant de fois qu’il le faut`,
    red: (a0: string) => `ROUGE · ${a0} est renvoyé et ne répond plus à cette cour`,
  },

  curse: {
    victim: (a0: string) =>
      `${a0} a été désigné victime · un sacrifié parmi les siens a été choisi au même instant et marqué là où rien ne se voit`,
    noKin: (a0: string) =>
      `${a0} n’a personne des siens à bord · il n’y a personne sur qui la marque aurait été posée`,
    searched: (a0: boolean, a1: string) =>
      a0
        ? `Le Gyo sent la tache de naissance brûler tout près de ${a1} · le porteur est l’un des passagers autour`
        : `Le Gyo ne trouve rien sur ${a1} · celui qui a lancé ceci y a masqué sa propre aura`,
    spent: (a0: string) =>
      `Le sacrifié est mort · la malédiction a traversé toute la page et emporté ${a0}, et rien sur elle ne dit qui l’a lancée`,
  },

  blast: {
    fired: (_count: number, label: string) =>
      `Paume gauche dirigée vers ${label}. Résultat inconnu.`,
  },

  surveillance: {
    recorded: (a0: boolean, a1: boolean, a2: string) =>
      a0
        ? `${a2} · la chouette a enregistré une mort imminente`
        : a1
          ? `${a2} · la chouette a enregistré un changement de position`
          : `${a2} · flux en direct stable, images antérieures conservées`,
  },

  future: {
    predicted: (a0: boolean, a1: string, a2: number) =>
      a0
        ? `${a1} ajouté à la prédiction immuable de dix secondes · choisissez une autre action réelle`
        : `Prédiction terminée · ${a2} actions subsistent en rémanences`,
  },

  resurrection: {
    killed: (a0: string) => `${a0} a tué Camilla · la contre-attaque post-mortem se matérialise`,
    absorbed: (a0: string) => `Force vitale de ${a0} absorbée · Camilla entièrement ressuscitée`,
  },

  poetry: {
    line: (a0: number) => `Vers ${a0}/3 écrit · ce sont les mots choisis qui décident de l’effet`,
    light: ({
      target,
      verse,
      cleared,
      seasonal,
    }: {
      target: string
      verse: string
      cleared: number
      seasonal: boolean
    }) =>
      `« ${verse} » · le mot de lumière a purifié ${target} et lui a retiré ${cleared} chose${cleared === 1 ? '' : 's'}${seasonal ? ', et la saison a porté plus loin' : ''}`,
    fire: (a0: string, a1: string, a2: boolean) =>
      `« ${a0} » · tout ce que le poing frappe brûle, et c’est ${a1} qu’il a frappé${a2 ? ' · la saison l’a fait brûler de part en part' : ''}`,
    inert: (a0: string) =>
      `« ${a0} » · aucun mot d’invocation nulle part dedans · la bande reste une bande de papier`,
  },

  restoration: {
    restored: (done: number, label: string) =>
      done
        ? `Soin de ${label} terminé. Repos simulé de huit heures.`
        : `Cookie commence le massage de ${label}. Trente minutes simulées en trois secondes.`,
  },

  transformation: {
    toggled: ({
      active,
      disabled,
      total,
      label,
    }: {
      active: boolean
      disabled: number
      total: number
      label: string
    }) =>
      active
        ? `${label} sous sa forme inoffensive · ${disabled} de ses ${total} commandes dépassent ce que ce corps sait faire`
        : `${label} de retour dans sa vraie forme · tout est de nouveau à portée`,
  },

  rhythm: {
    armed: (a0: number, a1: string) =>
      `${a1} porte la tenue invoquée et tient la lance · sa portée couvre ${a0} voisin${a0 === 1 ? '' : 's'}, et la tenue le couvre`,
  },

  impact: {
    escaped: (a0: string) =>
      `${a0} est sorti de portée de la musique avant que la sphère se referme sur lui`,
    caught: (a0: string) => `Jupiter a rattrapé ${a0} et s’est refermée`,
    chasing: (a0: string, a1: number) => `Jupiter poursuit toujours ${a0} · passage ${a1}/4`,
    conjured: (a0: string) =>
      `Jupiter invoquée au-dessus de ${a0} · la danse est achevée, elle ne s’arrêtera plus`,
  },

  mimicry: {
    studied: (a0: number, a1: string) =>
      `${a0} secondes passées avec ${a1} · c’est exactement le temps que sa forme tiendra`,
    copied: (a0: string, a1: string, a2: number) =>
      `${a1} a pris la forme de ${a0} · ${a2} secondes de cette forme, quelle que soit la différence de taille`,
    expired: (a0: string, a1: string) =>
      `Le temps acheté avec ${a0} est écoulé et ${a1} est redevenu lui-même`,
  },

  theft: {
    needsControl: () => 'Skill Hunter exige un bouton ou un lien exposé',
    sealed: (a0: string) => `${a0} scellé dans Skill Hunter`,
  },

  bookmark: {
    alreadyHeld: (a0: string) => `${a0} est déjà la page tenue · l’autre main tient le livre`,
    twoOnly: (a0: string) =>
      `Deux pages ouvertes, c’est tout ce qu’il peut · ${a0} demanderait une troisième main`,
    pinned: (a0: boolean, a1: string, a2: string) =>
      a0
        ? `${a2} maintenu ouvert par le marque-page · le livre est libre de s’ouvrir ailleurs`
        : `Les deux pages sont ouvertes en même temps · ${a1} et ${a2} peuvent servir ensemble`,
  },

  devour: {
    notSealed: (a0: string) =>
      `${a0} n’est pas une pièce close · le poisson étouffe au milieu de toutes ces portes ouvertes`,
    eaten: (a0: string) =>
      `${a0} a été dévoré de l’intérieur · il tient toujours debout, répond toujours, et l’ignore toujours`,
    biting: (a0: string, a1: number) =>
      `${a0} en cours de dévoration · morsure ${a1}/4 · aucune douleur, aucun sang, aucune marque sur lui`,
  },

  pocket: {
    wrapped: (a0: boolean, a1: string) =>
      a0
        ? `${a1} enveloppé · il tient dans une paume à présent, et rien en lui n’est abîmé`
        : `${a1} ressorti du tissu à sa taille d’origine`,
  },

  teleport: {
    nowhere: (a0: string) =>
      `${a0} est resté où il était · il n’y a nulle part ailleurs sur cette page où le mettre`,
    moved: (a0: string, a1: string) =>
      `${a1} n’est plus là où il se tenait · il est à côté de ${a0}, et on ne lui a pas demandé son avis`,
  },

  polarity: {
    marked: (a0: boolean, a1: string) =>
      a0
        ? `Soleil et plus imprimés sur ${a1} · retouchez-le pour maintenir le contact, ou posez la Lune`
        : `Lune et moins imprimés sur ${a1} · la paire est posée mais rien ne s’est encore touché`,
    charging: (a0: number, a1: string) =>
      `Contact maintenu sur ${a1} pendant ${a0} seconde${a0 > 1 ? 's' : ''} · ${a0 >= 4 ? 'charge complète' : 'de trois à cinq pour la pleine puissance'}`,
    closing: (a0: number) =>
      `${a0} px entre les deux marques · elles ont été rapprochées et ne se sont toujours pas rencontrées`,
    detonated: (a0: boolean, a1: number, a2: number) =>
      a0
        ? `Marques à pleine charge réunies · ${a1} corps ont sauté, pas seulement les deux qui les portaient`
        : `Les marques se sont touchées à la charge ${a2} · seuls les deux porteurs ont sauté`,
  },

  command: {
    noHead: (a0: string) => `${a0} n’a pas de tête · il n’y a rien à tamponner dessus`,
    alive: (a0: string) =>
      `${a0} n’est pas un objet · le tampon le refuse, alors qu’une copie de Nen ferait l’affaire`,
    stamped: (a0: number, a1: string) =>
      `人 sur la tête de ${a1} · ${a0}/20 pantins · recliquez sur un marqué pour le verrouiller`,
    lockedToggle: (a0: string, a1: boolean, a2: number) =>
      a1
        ? `${a0} verrouillé · ${a2} pantin${a2 === 1 ? '' : 's'} à l’écoute · cliquez ailleurs pour donner l’ordre`
        : a2
          ? `${a0} déverrouillé · ${a2} pantin${a2 === 1 ? '' : 's'} encore à l’écoute`
          : `${a0} déverrouillé · plus personne n’écoute, les clics remarquent des têtes`,
    noPuppetsLocked: (a0: number) =>
      a0
        ? `Aucun des ${a0} pantins n’est verrouillé · l’ordre n’est adressé à personne`
        : `Rien n’est marqué · l’ordre n’est adressé à personne`,
    order: (a0: string, a1: number) =>
      `« Va vers ${a0} » · assez simple pour que le${a1 > 1 ? 's' : ''} ${a1} pantin${a1 > 1 ? 's' : ''} verrouillé${a1 > 1 ? 's' : ''} le suive${a1 > 1 ? 'nt' : ''}`,
  },

  'identity-swap': {
    leftHand: (a0: string) =>
      `Main gauche sur ${a0} · son apparence est prise, sa destination non · choisissez maintenant qui la portera`,
    ownFace: (a0: string) =>
      `${a0} ne peut pas porter son propre visage · touchez une seconde identité`,
    swapped: (a0: string, a1: string) =>
      `${a0} et ${a1} portent le visage de l’autre · tous deux mènent toujours exactement là où ils menaient`,
  },

  divination: {
    sameArea: () =>
      'Le cadran ne prendra pas un autre appel depuis cette zone · déplacez-vous d’abord',
    noCalls: () => 'Plus d’appels aujourd’hui · le combiné avait son quota et il est épuisé',
    guideTitle: (a0: number) => `Love Dial 6700 · appel ${a0}/4`,
    reading: (a0: string, a1: string, a2: number) =>
      `${a0} composé · le partenaire idéal est ${a1} (${a2} %) · c’est tout ce que le combiné dira`,
  },

  prophecy: {
    ownFuture: () => 'Lovely Ghostwriter ne peut pas écrire l’avenir de celui qui tient la plume',
    incomplete: (a0: string, a1: string) =>
      `${a0} n’a pas noté ${a1} · la plume ne bouge pas sur une fiche incomplète`,
    consulting: (a0: string) =>
      `La plume court encore sur la fiche de ${a0} · la transe n’est pas terminée`,
    guideTitle: () => 'Lovely Ghostwriter · chemins annoncés',
    written: (a0: string, a1: number) =>
      `Quatre quatrains écrits pour ${a0} en transe · le premier est le passé, les ${a1} routes qui suivent ne le sont pas`,
  },

  clone: {
    copyOfCopy: () => 'Une copie n’a plus rien à copier · touchez un objet original',
    noBody: (a0: string) => `${a0} n’a aucun corps visible à copier`,
    copied: (a0: boolean, a1: string) =>
      a0
        ? `${a1} copié · ce qui est sorti de la main droite est un corps, et il ne fait rien de ce que fait l’original`
        : `${a1} copié · la réplique repose à côté de l’original sans aucune de ses fonctions`,
    expired: (a0: string) =>
      `La copie de ${a0} a atteint ses vingt-quatre heures et s’en est allée`,
  },

  puppet: {
    needsControl: () => 'Black Voice a besoin d’un bouton ou d’un lien pour son antenne',
    bothPlanted: () => 'Les deux antennes sont utilisées. Sélectionnez une cible marquée.',
    planted: (label: string) => `Antenne posée sur ${label}. Cliquez à nouveau pour commander.`,
    ordered: (a0: string, a1: string | null) =>
      `L’ordre est parti dans ${a0}${a1 ? `, et pas dans ${a1}` : ''}`,
  },

  barrage: {
    fired: (a0: number, a1: string, a2: number) =>
      `${a0} balles sur ${a1} et sur ce qui se tenait à côté${a2 ? ` · ${a2} construction${a2 > 1 ? 's' : ''} de Nen transpercée${a2 > 1 ? 's' : ''} de part en part` : ''}`,
  },

  projection: {
    recalled: (a0: string) =>
      `${a0} a été touché · le double a disparu et il est de retour à l’intérieur`,
    passedThrough: (a0: string) =>
      `Le double a traversé ${a0} de part en part sans rien ouvrir au passage`,
    left: (a0: string) =>
      `Le double a laissé ${a0} derrière lui · le corps ne fait rien pendant son absence, et le toucher met fin à tout`,
  },

  animate: {
    noAura: (a0: string, a1: boolean) =>
      `${a0} refusé · il ne reste plus d’aura aujourd’hui pour ${a1 ? 'un troisième grand corps' : 'un onzième petit'}`,
    touched: (a0: string) => `${a0} touché · le changement met quelques secondes à venir`,
    alive: (a0: string, a1: boolean) =>
      `${a0} est vivant et fait toujours son travail · ${a1 ? 'un grand corps, donc' : 'petit, donc'} son aura ne tiendra pas longtemps`,
    spent: (a0: string) => `${a0} a épuisé son aura et redevient un objet`,
  },
} satisfies Partial<HatsuStatusMessages>
