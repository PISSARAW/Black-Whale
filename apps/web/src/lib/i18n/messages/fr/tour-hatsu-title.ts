import type { Messages } from '../types'

export const messagesTourHatsuTitle = {
  title: 'Le Nen dans la visite',

  reach: "N'importe quelle pièce du vaisseau, depuis n'importe où dans le vaisseau",

  aiming: (room) => `Face à ${room}`,

  aimingNothing: "Face à rien que l'aura puisse saisir",

  castHint: 'Ou choisissez ci-dessous une pièce du vaisseau',

  keys: {
    title: 'Commandes',
    click: 'clic',
    touch: 'Les boutons dans le coin de la visite',
    actions: {
      cast: 'Lancer sur la pièce que vous visez',
      castSolid: 'Lancer sur le volume que vous visez',
      castSelf: 'Lancer sur vous, où que vous visiez',
      dowsingSweep: 'Chercher une destination avec le pendule',
      castOnSelfInstead: 'Lancer sur vous plutôt que sur ce qui est devant vous',
      sun: 'Poser le soleil',
      moon: 'Poser la lune',
      alternate: 'Alterner le soleil et la lune',
      openPage: 'Lancer la page ouverte',
      markedPage: 'Lancer la page que tient le marque-page',
      airDance: 'Jouer l’air vif',
      airBloom: 'Jouer l’air doux',
      airScatter: 'Jouer l’air aigu',
      doubleWatch: 'Changer la garde du double',
      owlFlight: 'Changer le hibou envoyé',
      insectOrders: 'Changer les ordres de l’insecte',
    },
  },

  inert: (name, carried) =>
    `${name} agit sur ce qu'une page dit, et la visite n'a que des pièces : il ne fait rien ici. ${carried} techniques répondent au vaisseau — Emperor Time, Blinky, les Portes de la planque et les autres.`,

  inertShort: 'Sans prise dans la visite',

  targets: 'Lancer sur une pièce',

  allDecks: 'Tout le vaisseau',

  holding: "Ce que l'aura retient",

  release: 'Rendre le vaisseau',

  nothingHeld: 'Rien pour l’instant',

  copy: 'Copie vide',

  copySource: "Un double vide de la pièce. Rien de ce qu'il contient n'est le vaisseau.",

  double: {
    watch: 'La garde du double',
    follow: 'À votre épaule',
    wander: 'Libre dans la pièce',
    scout: 'En éclaireur',
  },

  owl: {
    watch: 'Le vol du hibou',
    wander: 'Il parcourt le vaisseau',
    shoulder: 'Sur votre épaule',
    random: 'Lâché sans visée',
    left: (seconds) => `${seconds} s restantes`,
  },

  insect: {
    orders: 'L’insecte est',
    pilot: 'Piloté à la main',
    scout: 'En reconnaissance',
    film: 'En train de filmer',
  },

  tunes: {
    title: 'La flûte joue',
    hint: 'H relâché rapidement, ou H maintenu puis 2 ou 3 · chaque air n’est entendu que par la pièce où vous êtes',
    dance: 'L’air vif',
    bloom: 'L’air doux',
    scatter: 'L’air aigu',
  },

  hearing: {
    playing: () => 'couvert par votre propre flûte',
    alone: () => 'aucun cœur dans cette pièce hormis le vôtre',
    hearts: (count) => `${count} cœur${count === 1 ? '' : 's'}`,
    ren: () => 'l’un d’eux a l’aura levée',
    ten: () => 'l’un la tient rentrée',
    still: () => 'l’un ne vous donne que le battement',
  },

  vow: {
    self: 'soi',
    rules: (subject, ruleA, ruleB) =>
      `La chaîne est dans le cœur de ${subject} · ${ruleA} · ${ruleB}`,
    ruleA: (subject) =>
      subject === 'soi'
        ? 'tant que la règle tient, Chain Jail est sûr'
        : `ne pas entrer dans ${subject}`,
    ruleB: (subject) =>
      subject === 'soi'
        ? 'rompre le serment, c’est se transpercer le cœur'
        : `ne pas porter la main sur ${subject}`,
    dormant: 'EN SOMMEIL',
    triggered: 'DÉCLENCHÉ',
    locked: 'Le contrat est énoncé une fois, à l’activation, et jamais retouché',
  },

  pain: {
    title: 'Blessure volontaire',
    extrapolation:
      "Extrapolation jouable — le canon ne confirme jamais qu'une blessure auto-infligée alimente Pain Packer.",
    injuries: (injuries, maximum, pace) =>
      `Blessures ${injuries}/${maximum} · déplacement ${pace} %`,
    available: (damage) => `Douleur disponible à empaqueter : ${damage}`,
    packed: (damage) => `Engagée dans l'emballage : ${damage}`,
    light: 'Légère',
    medium: 'Moyenne',
    severe: 'Grave',
  },

  comboMaster: {
    title: 'Comment utiliser Combo Master',
    clock: '1 seconde réelle = 1 jour dans la visite',
    control: 'H / clic',
    touchControl: 'le bouton Hatsu',
    chooseTarget: (control) =>
      `1. Visez une personne porteuse d’une capacité, puis utilisez ${control} pour lancer le déchiffrage.`,
    deciphering: (name, elapsed, total) => `Déchiffrage de ${name} : ${elapsed}/${total} jours`,
    decipherRunning: 'Restez dans cette pièce : le compteur avance chaque seconde.',
    decipherPaused:
      'En pause : retournez dans la pièce où le déchiffrage a commencé. La progression est conservée.',
    readyToBuild: (control) =>
      `2. Décodage terminé. Ne visez plus personne, puis utilisez ${control} pour lancer le TOOL.`,
    fabricating: (elapsed, total) => `Fabrication du TOOL : ${elapsed}/${total} jours`,
    fabricationRunning: 'Restez dans cette pièce jusqu’à la fin du compteur.',
    fabricationReady: (control) => `3. TOOL terminé. Utilisez ${control} pour le récupérer.`,
    fabricationWarning:
      'Attention : sortir de la pièce ou réutiliser la capacité avant la fin détruit toute la fabrication.',
    lock: 'Aucun autre Hatsu ne peut être utilisé pendant le déchiffrage ou la fabrication.',
  },

  guides: {
    emperorTime: {
      title: 'Comment utiliser Emperor Time',
      clock: '1 seconde = 1 heure de vie',
      start: (control) => `Utilisez ${control} pour activer les yeux écarlates.`,
      active: (hours: number) => `Yeux écarlates actifs · ${hours} h de vie dépensées`,
      stop: (control) =>
        `Utilisez encore ${control} pour arrêter. Les heures déjà dépensées ne reviennent jamais.`,
      efficiency: '100 % d’efficacité au niveau déjà maîtrisé dans chaque catégorie.',
      zetsu: (seconds) => `Zetsu forcé : ${seconds} seconde${seconds === 1 ? '' : 's'}`,
      zetsuDetail: 'Aucun Hatsu ne peut être utilisé avant la fin de ce compteur.',
    },
    ripper: {
      title: 'Comment utiliser Ripper Cyclotron',
      empty: (control) =>
        `1. Visez une personne et utilisez ${control} pour charger une rotation dans le bras.`,
      charged: (turns, maximum, metres) =>
        `Charge : ${turns}/${maximum} rotations · portée ${metres} m`,
      next: (control) =>
        `Continuez avec ${control} sur une personne pour ajouter des rotations, ou visez un solide et utilisez-le une fois pour dépenser toute la charge.`,
      shatter:
        'À partir de quinze rotations, le solide frappé est détruit au lieu d’être repoussé.',
    },
    worm: {
      title: 'Comment utiliser Magical Worm',
      first: (control) =>
        `1. Depuis votre position, visez une pièce déjà visitée et utilisez ${control} pour ouvrir la porte d’aller. Vous prenez le rôle de Fugetsu.`,
      second: (room, control) =>
        `Porte d’aller ouverte depuis ${room}. Entrez-y ; Kacho vous accompagne et ouvrira ensuite le retour. ${control} reste indisponible pendant le trajet.`,
      linked: (a, b, crossings) =>
        crossings === 0
          ? `${a} → ${b} · porte d’aller ouverte`
          : `${b} → ${a} · Kacho tient la porte de retour ouverte`,
      cross:
        'À l’aller, entrez par la porte de départ. Après la sortie, revenez à la porte que Kacho ouvre.',
      spent: 'Le retour ferme le tunnel : le trajet symbiotique est terminé.',
    },
    curse: {
      title: 'Comment utiliser la malédiction sacrificielle',
      choose: (control) =>
        `1. Visez la pièce de la victime et utilisez ${control} pour la marquer.`,
      victim: (room) => `Victime marquée : ${room}`,
      hidden: '2. Le sacrifice est caché. Activez Emperor Time pour révéler sa pièce avec Gyo.',
      revealed: (room) =>
        `3. Sacrifice révélé : ${room}. Entrez dans cette pièce pour le dépenser.`,
      warning:
        'Entrer dans la pièce du sacrifice vide immédiatement la pièce de la victime marquée.',
    },
    chain: {
      title: 'Steal Chain → Stealth Dolphin',
      steal: (control) =>
        `1. Visez une personne qui porte un Hatsu jouable et utilisez ${control} pour le voler.`,
      held: (name, ability) => `Pris à ${name} : ${ability}`,
      return: (name, control) =>
        `Visez ${name} et utilisez ${control} pour rendre la capacité, ou passez à Stealth Dolphin pour la prêter.`,
      dolphinNeedsTheft: '1. Volez d’abord une capacité jouable avec Steal Chain.',
      dolphinNeedsEyes: '2. Activez Emperor Time : le Dolphin ne peut pas apparaître sans lui.',
      dolphinLoad: (ability, control) =>
        `3. ${ability} est prête. Utilisez ${control} pour la charger dans le Dolphin.`,
      dolphinReady: (ability) =>
        `4. ${ability} est chargée. Appuyez sur H pour l’utiliser une fois et la rendre.`,
    },
    book: {
      title: 'Livre et cartes',
      target: (control) =>
        `Posez d’abord l’effet d’un Hatsu sur une pièce, puis visez cette pièce et utilisez ${control}.`,
      aimed: (ability, control) =>
        `${ability} est exposé dans la pièce visée. Utilisez ${control} pour l’acquérir.`,
      stolen: (ability) =>
        `${ability} est ouvert dans Skill Hunter. Utilisez son bouton dans le livre pour le lancer ; l’original reste scellé.`,
      card: (count) =>
        `${count} carte${count === 1 ? '' : 's'} Culdcept prête${count === 1 ? '' : 's'}. Une carte disparaît après un lancement.`,
      double: (open, marked) =>
        `H lance ${open} ; H 2 lance ${marked}. Les deux pages restent actives ensemble.`,
      turn: '« Tourner le livre » échange les pages placées sous H et H 2.',
    },
    majority: {
      title: 'Comment utiliser Silent Majority',
      start: (control) =>
        `1. Visez une pièce et utilisez ${control} pour former le champ avec les dix pièces les plus proches.`,
      hungry: (rooms) =>
        `2. Quatre serpents sont lâchés dans ${rooms} pièces. Entrez dans l’une d’elles pour leur donner une victime.`,
      rebound:
        'Ne relâchez pas encore le Hatsu : sans victime, la malédiction se retourne contre vous.',
      fed: '3. Les serpents ont pris une victime. Le Hatsu peut maintenant être relâché sans retour.',
    },
    stamp: {
      title: 'Comment utiliser Order Stamp',
      start: (control) =>
        `1. Visez un solide non marqué et utilisez ${control} pour lui poser le 人.`,
      stamped: (stamped, maximum) => `${stamped}/${maximum} pantins marqués`,
      lock: (control) =>
        `2. Visez un pantin marqué et utilisez ${control} pour le verrouiller sur le prochain ordre.`,
      locked: (locked, stamped, control) =>
        `3. ${locked}/${stamped} pantins verrouillés. Visez ailleurs et utilisez ${control} pour les y envoyer.`,
      toggle:
        'Utiliser la capacité sur un pantin marqué active ou désactive la réception des ordres.',
    },
  },
} satisfies Partial<Messages['tour']['hatsu']>
