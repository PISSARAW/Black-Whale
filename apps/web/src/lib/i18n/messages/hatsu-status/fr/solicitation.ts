import type { HatsuStatusMessages } from '$lib/i18n/hatsuStatus'

export const messagesSolicitation = {
  solicitation: {
    alreadyHeld: (a0: string) =>
      `${a0} est déjà occupé · un seul corps à la fois, c’est tout ce qu’elle peut porter`,
    asked: (a0: string) =>
      `« ${a0}, tu es libre ? » · retouchez-le pour dire oui, ou touchez autre chose pour refuser à sa place`,
    saidYes: (a0: number, a1: string) =>
      `${a1} a dit oui · l’araignée est dans son oreille et le corps ne lui appartient plus · ${a0} autres se font encore solliciter`,
    exhausted: (a0: string) =>
      `${a0} n’avait plus d’aura à lui donner · l’araignée est partie en vitesse et il se retrouve lui-même`,
  },

  'room-isolation': {
    realRoom: (a0: string) =>
      `${a0} est la vraie pièce · elle reste exactement telle quelle, et tous les autres sont envoyés ailleurs`,
    inside: (a0: string) =>
      `${a0} est à l’intérieur · la barrière ne regarde que vers l’extérieur, alors sortir ne coûte rien`,
    emptyCopy: (a0: string, a1: number) =>
      `${a0} a voulu rejoindre la pièce et est entré dans une copie vide · ${a1} choses qui devraient y être n’y sont pas`,
  },

  'pain-armour': {
    packed: (a0: string, a1: number, a2: number) =>
      a1
        ? `${a0} encaissé et empaqueté · ${a1} commande${a1 > 1 ? 's' : ''} scellée${a1 > 1 ? 's' : ''} à l’intérieur · ${a2} coup${a2 > 1 ? 's' : ''} gardé${a2 > 1 ? 's' : ''}, et rien n’est rendu`
        : `${a0} encaissé et empaqueté · rien n’y fonctionnait de toute façon · ${a2} coup${a2 > 1 ? 's' : ''} gardé${a2 > 1 ? 's' : ''}`,
    alreadyPacked: (a0: string) =>
      `${a0} est déjà dans l’emballage · on n’encaisse pas deux fois le même coup`,
  },

  'sun-flare': {
    risen: ({
      label,
      packed,
      caught,
      opened,
    }: {
      label: string
      packed: number
      caught: number
      opened: number
    }) =>
      `Le soleil s’est levé sur ${label} · ${packed} coup${packed > 1 ? 's' : ''} empaqueté${packed > 1 ? 's' : ''} dépensé${packed > 1 ? 's' : ''}, ${caught} élément${caught === 1 ? '' : 's'} pris dans le rayon et ${opened} rouverts`,
    nothingPacked: (a0: string) =>
      `Rien n’a été empaqueté, donc rien à dépenser sur ${a0} · encaissez d’abord les coups`,
  },

  'postmortem-curse': {
    target: (a0: string) =>
      `${a0} est la cible · trouvez maintenant quelque chose à lui, à garder et à brûler`,
    notConnected: (a0: string, a1: string) =>
      `${a1} n’a rien à voir avec ${a0} · on ne suspend pas une malédiction aux affaires d’un inconnu`,
    relic: (a0: string) =>
      `${a0} conservé comme objet lié · pensez à la cible chaque jour, et restez près d’elle`,
    wrongObject: (a0: string) => `Le rite s’accomplit sur la relique, pas sur ${a0}`,
    rite: (a0: string, a1: number, a2: number) =>
      `Rite ${a1}/5 · ${a2} px entre les cendres et ${a0}, et cette distance fait l’essentiel de la malédiction`,
    completed: (a0: string, a1: number, a2: boolean) =>
      `Cendres bues et dague utilisée · à ${a1} px, il faudra ${a2 ? 'des heures' : 'des mois'} pour achever ${a0}`,
    noAura: (a0: string) =>
      `${a0} n’a plus d’aura · celui qui a fait cela était mort depuis le début`,
  },

  tokens: {
    forgeries: ['ACCÈS OFFICIEL', 'CASIER VIERGE', 'IDENTITÉ AUTORISÉE', 'SURFACE VIDE'],
    forgeryAria: (a0: string) => `${a0} — contrefaçon Texture Surprise`,
    tribunalCards: [
      'BLEU · ADMISSION',
      'JAUNE · AVERTISSEMENT',
      'JAUNE · CONTRAINTE',
      'ROUGE · EXPULSION',
    ],
    fatalVow: 'VŒU FATAL',
    conjured: 'INVOQUÉ',
    tooBig: 'TROP GROS',
    markFound: 'MARQUE TROUVÉE',
    noTrace: 'AUCUNE TRACE',
    rested: (a0: number) => `REPOSÉ ×${a0}`,
    guardsBroken: (a0: number) => `PROTECTION ×${a0}`,
    noGuard: 'AUCUNE PROTECTION',
    light: 'LUMIÈRE',
    lightSeasonal: 'LUMIÈRE ++',
    fire: 'FEU',
    fireSeasonal: 'FEU ++',
    noInvocation: 'AUCUNE INVOCATION',
    twoOnly: 'DEUX AU PLUS',
    notSealed: 'NON CLOS',
    closing: 'RAPPROCHEMENT',
    detonation: 'DÉTONATION',
    noHead: 'AUCUNE TÊTE',
    locked: 'VERROUILLÉ',
    unlocked: 'DÉVERROUILLÉ',
    noLock: 'AUCUN VERROU',
    alive: 'VIVANT',
    refused: 'REFUSÉ',
    noCalls: 'PLUS D’APPELS',
    noOwnFuture: 'PAS SON PROPRE AVENIR',
    incomplete: 'INCOMPLET',
    recalled: 'RAPPELÉ',
    noAura: 'PLUS D’AURA',
    stuck: 'FICHÉ',
    noSurface: 'AUCUNE SURFACE',
    reset: 'CONSUMÉ',
    reattached: 'RECOUSU',
    nothingTorn: 'RIEN D’ARRACHÉ',
    notes: ['DO', 'RÉ', 'MI', 'FA', 'SOL', 'LA', 'SI'],
    levelZero: 'NIV 0',
    nothingToRead: 'RIEN À DÉCODER',
    countered: 'CONTRÉ',
    cleaned: 'NETTOYÉ',
    nenTrap: 'PIÈGE DE NEN',
    outOfRange: 'HORS DE PORTÉE',
    spent: 'DÉPENSÉ',
    unhurt: 'INDEMNE',
    stake: 'ENJEU',
    empty: 'VIDE',
    reward: 'RÉCOMPENSE',
    zetsu: 'ZETSU',
    noJurisdiction: 'AUCUNE COMPÉTENCE',
    leftHand: 'MAIN GAUCHE',
    notMoved: 'NON DÉPLACÉ',
    trapDoor: 'PORTE PIÉGÉE',
    returnDoor: 'PORTE DE RETOUR',
    intoHideout: 'VERS LA PLANQUE',
    backToRoom: 'RETOUR EN 3101',
    obeyed: 'OBÉI',
    taken: 'PRIS',
    met: (a0: number) => `SATISFAIT ${a0}/3`,
    unmet: 'NON SATISFAIT',
    trueAnswer: 'VRAI',
    route: 'ITINÉRAIRE',
    reveal: 'RÉVÉLATION',
    inert: 'INERTE',
    taboo: 'TABOU',
    trapSprung: 'PIÈGE DÉCLENCHÉ',
    tooTired: 'TROP ÉPUISÉE',
    yes: 'OUI',
    protectedRoom: 'SALLE 1013',
    emptyCopy: 'COPIE VIDE',
    notConnected: 'AUCUN LIEN',
    ren: (a0: number) => `REN ${a0}`,
    charge: (a0: string) => `CHARGE · ${a0}`,
    answered: (a0: number) => `RÉPONSES ×${a0}`,
    grow: (a0: number) => `CROISSANCE ${a0}`,
    victim: (a0: string) => `VICTIME · ${a0}`,
    predicted: (a0: string) => `PRÉDIT · ${a0}`,
    small: (a0: string) => `PETITE FORME · ${a0}`,
    trueForm: (a0: string) => `VRAIE FORME · ${a0}`,
    armed: (a0: string) => `ARMÉ · ${a0}`,
    bite: (a0: number) => `MORSURE ${a0}`,
    wrapped: (a0: string) => `ENVELOPPÉ · ${a0}`,
    released: (a0: string) => `RESSORTI · ${a0}`,
    chargeLevel: (a0: number) => `CHARGE ${a0}`,
    order: (a0: string) => `ORDRE · ${a0}`,
    pass: (a0: number) => `PASSAGE ${a0}`,
    doors: (a0: number) => `${a0} SORTIES`,
    sewn: (a0: number) => `COUSU ${a0} px`,
    slack: (a0: number) => `RELÂCHÉ ${a0} px`,
    level: (a0: string | number) => `NIV ${a0}`,
    levelGain: (a0: number, a1: number) => `+${a0} → NIV ${a1}`,
    hit: (a0: number) => `COUP ×${a0}`,
    abilities: (a0: number) => `${a0} POUVOIRS`,
    read: (a0: number) => `LECTURE ${a0}/3`,
    reach: (a0: number) => `PORTÉE ${a0}`,
    freed: (a0: string) => `LIBÉRÉ · ${a0}`,
    coil: (a0: number) => `ANNEAU ${a0}`,
    relay: (a0: number) => `RELAIS ${a0}`,
    healed: (a0: string) => `GUÉRI · ${a0}`,
    mending: (a0: number) => `SUTURE ${a0}/2`,
    heart: (a0: string) => `CŒUR · ${a0}`,
    rule: (a0: number) => `RÈGLE ${a0}`,
    spentAbility: (a0: string) => `ÉPUISÉ · ${a0}`,
    sign: (a0: number) => `SIGNATURE ${a0}/2`,
    drop: (a0: number) => `GOUTTE ${a0}`,
    hideout: (a0: string) => `PLANQUE · ${a0}`,
    guardLevel: (a0: number) => `GARDE ${a0}`,
    sink: (a0: string) => `RECEVEUR · ${a0}`,
    lie: (a0: number) => `MENSONGE ${a0}`,
    partner: (a0: string) => `PARTENAIRE · ${a0}`,
    bait: (a0: string) => `APPÂT · ${a0}`,
    inhaling: (a0: number) => `${a0} RESPIRENT`,
    target: (a0: string) => `CIBLE · ${a0}`,
    relic: (a0: string) => `RELIQUE · ${a0}`,
    rite: (a0: number) => `RITE ${a0}`,
    packedHits: (a0: number) => `EMPAQUETÉS ×${a0}`,
    nothingPacked: 'RIEN D’EMPAQUETÉ',
    carbonised: (a0: number) => `CARBONISÉS ×${a0}`,
    noDiscrimination: 'Les alliés pris dans le rayon brûlent avec la cible',
  },
} satisfies Partial<HatsuStatusMessages>
