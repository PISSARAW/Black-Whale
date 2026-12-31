import type { HatsuStatusMessages } from '$lib/i18n/hatsuStatus'

export const messagesNeedle = {
  needle: {
    crippled: (a0: string) =>
      `${a0} a déjà survécu à un ordre · il est estropié et n’en prend plus`,
    inserted: (a0: string) =>
      `Une aiguille dans ${a0} et un ordre donné · il ne reste rien en lui qui puisse s’arrêter`,
    straining: (a0: string, a1: number) =>
      `${a0} exécute encore son ordre · ${a1}/3 avant que le corps cède`,
    burntOut: (a0: string) =>
      `${a0} a exécuté l’ordre et s’y est consumé · estropié à partir de maintenant`,
  },

  'paper-spy': {
    reported: (a0: string, a1: number) =>
      `${a0} · ${a1} changements rapportés par la poupée de papier`,
    deployed: (a0: string) => `Poupée de papier déployée à l’intérieur de ${a0}`,
  },

  shred: {
    stuck: (a0: string, a1: number, a2: number) =>
      `Un morceau s’est fiché dans ${a0} à ${a1} %, ${a2} % · toutes les salves d’ici le retrouvent`,
    tracking: ({
      anchor,
      onTarget,
      cuts,
      label,
    }: {
      anchor: string
      onTarget: boolean
      cuts: number
      label: string
    }) =>
      `La salve est revenue dans la même plaie de ${anchor} · passage ${cuts}${onTarget ? '' : ` · vous visiez ${label} et elle y est allée quand même`}`,
  },

  'remote-strike': {
    alone: (a0: string) => `${a0} est seul sur sa surface · l’aura n’a nulle part où courir dessus`,
    emerged: ({
      surface,
      destination,
      label,
      hits,
    }: {
      surface: string
      destination: string
      label: string
      hits: number
    }) =>
      `Frappé sur ${label}, l’aura a couru le long de ${surface} et ressurgi sous ${destination} · ${hits} poing${hits > 1 ? 's' : ''} sorti${hits > 1 ? 's' : ''} de cette surface`,
  },

  spatial: {
    burnt: (a0: string) => `${a0} a été descellé une fois · le passage ne s’y ouvrira plus jamais`,
    tooManyDoors: (a0: string, a1: number) =>
      `${a0} a ${a1} sorties · ce n’est pas une pièce close, et la voici consumée`,
    carried: (a0: string) =>
      `${a0} emporté à travers la pièce close jusqu’à l’espace derrière elle · il ressort n’importe où, tant que cette pièce reste fermée`,
  },

  stitch: {
    threadOut: (a0: string) =>
      `Fil sorti de ${a0} · plus le second bord est proche, plus la couture est solide`,
    reattached: (a0: number, a1: string) =>
      a0
        ? `${a0} partie${a0 > 1 ? 's' : ''} sectionnée${a0 > 1 ? 's' : ''} recousue${a0 > 1 ? 's' : ''} sur ${a1}, et de nouveau mobile aussitôt`
        : `Rien n’a été arraché à ${a1} qui puisse être recousu`,
    strong: (a0: string, a1: number, a2: string) =>
      `${a1} px de fil · assez court pour tenir ${a0} et ${a2} ensemble comme un seul corps`,
    slack: (a0: number) =>
      `${a0} px de fil · à cette longueur c’est du coton, et la couture ne tient pas`,
  },

  melody: {
    playing: (a0: number) =>
      `Note ${a0} du morceau · pour l’instant il ne fait qu’apaiser ceux qui l’entendent`,
    landed: (a0: number, a1: string) =>
      `Le morceau a porté · ${a0} section${a0 === 1 ? '' : 's'} ne remarque${a0 === 1 ? '' : 'nt'} plus rien d’autre que ${a1} pendant trois minutes`,
    ended: () => 'Le morceau est fini · ils remarquent de nouveau la pièce',
  },

  infection: {
    holdingKnife: (a0: string, a1: string | number) =>
      `C’est ${a0} qui tient le couteau désormais · niveau ${a1}`,
    kissed: (a0: string) =>
      `${a0} embrassé et intégré au groupe · niveau 0, et il y reste jusqu’à ce qu’il tue`,
    killed: ({
      killer,
      target,
      worth,
      level,
      note,
    }: {
      killer: string
      target: string
      worth: number
      level: number
      note: string
    }) => `${killer} a tué ${target} pour ${worth} · niveau ${level}${note}`,
  },

  windup: {
    winding: (a0: number) =>
      `Rotation ${a0} · ×${a0} dans le poing · frappez autre chose pour le lâcher`,
    tooFew: (a0: number, a1: string) =>
      `×${a0} dans ${a1} et il tient toujours debout · pas assez de tours, et le bras est vide à présent`,
    landed: (power: number, label: string) => `Impact sur ${label} après ${power} rotation(s).`,
  },

  predator: {
    nothingToRead: (a0: string) =>
      `${a0} n’a aucun pouvoir à décoder · Prédateur n’a rien contre quoi se développer`,
    tooMany: (a0: number, a1: string) =>
      `${a1} porte ${a0} pouvoirs · Prédateur y est désavantagé et ne se formera pas`,
    working: (a0: string, a1: number) =>
      `${a0} décodé seul · ${a1}/3 · s’entendre donner la réponse ne le rendrait que plus faible`,
    countered: (a0: string, a1: number) =>
      `Prédateur a avalé ${a0} partout où il était porté (${a1}) · et il n’y a plus le moindre Nen pendant quarante-huit heures`,
  },

  staff: {
    reached: (a0: number, a1: number, a2: string) =>
      `Le bâton est déployé jusqu’à ${a1} · depuis ${a2} il a atteint ${a0} corps de chaque côté`,
  },

  senses: {
    stage: (a0: number) =>
      [
        'Tous les sens rétablis',
        'Vue scellée',
        'Vue + ouïe scellées',
        'Vue + ouïe + parole scellées',
      ][a0],
  },

  vacuum: {
    alive: (a0: number, a1: string) =>
      a0
        ? `${a1} est vivant, il n’est donc pas avalé · ${a0} substance${a0 > 1 ? 's' : ''} étrangère${a0 > 1 ? 's' : ''} en a été extraite${a0 > 1 ? 's' : ''} à la place`
        : `${a1} refusé · Blinky considère la cible comme vivante`,
    nenTrap: (a0: string) =>
      `${a0} n’entrera pas · il est fait de Nen, et c’est ainsi qu’on sait que c’est un piège`,
    swallowed: (a0: string, a1: number) =>
      `« ${a0} » nommé à voix haute et avalé · ${a1} dans le réservoir, et seul le dernier en ressort jamais`,
  },

  snakes: {
    outOfRange: (a0: string) =>
      `${a0} est en dehors des dix · les serpents ne vont que vers quelqu’un déjà à portée`,
    building: (a0: number) =>
      `${a0}/10 à portée · l’utilisateur est l’un d’eux et ne peut pas être distingué`,
    alreadySuspect: (a0: string, a1: number) =>
      `${a0} fait déjà partie des suspects · le champ n’est qu’à ${a1}/10`,
    spent: () => 'L’un des dix a déjà été vidé · la marionnette ne désigne jamais qu’une fois',
    drained: (a0: string) =>
      `Quatre serpents sur ${a0} · onze secondes et il est vide · la malédiction est dépensée et n’a plus rien sur quoi se retourner`,
  },

  'training-shot': {
    sealed: () =>
      `Maintenez une concentration parfaite pendant 3 secondes · l’action de l’élève sur le site est scellée en Zetsu`,
    held: (a0: string) =>
      `${a0} a maintenu le Zetsu · le tir contrôlé est encaissé et son action est rétablie`,
  },

  serpent: {
    released: (a0: string) => `${a0} relâché · le bras se déroule d’un seul coup`,
    coiling: ({
      fullyBound,
      pinned,
      coils,
      label,
    }: {
      fullyBound: boolean
      pinned: boolean
      coils: number
      label: string
    }) =>
      fullyBound
        ? `${label} entièrement comprimé · plus rien ne passe entre les anneaux`
        : `Anneau ${coils}/3 autour de ${label} · ${pinned ? 'ses commandes sont bloquées' : 'il peut encore bouger'}`,
  },

  flock: {
    dispatched: (a0: number, a1: string) => `Pigeon ${a0} envoyé avec ${a1}`,
  },

  relay: {
    staged: (a0: string, a1: boolean, a2: number) =>
      `Cargaison ${a0} · étape de relais ${a2}/3${a1 ? ' · livrée dans le stockage du relais, sans téléportation' : ''}`,
  },

  healing: {
    unhurt: (a0: string) =>
      `${a0} ne porte aucune blessure · la croix ne trouve rien à refermer dessus`,
    mending: (a0: boolean, a1: string) =>
      a0
        ? `La chaîne sacrée a refermé ${a1} · il répond de nouveau`
        : `Renforcement amené dans ${a1} · la plaie est à moitié close, un passage de plus l’achève`,
  },

  'heart-vow': {
    staked: (a0: string) =>
      `L’enjeu enserre le cœur de ${a0} · retouchez-le pour déclarer une règle, touchez autre chose et la règle est rompue`,
    twoRules: (a0: string) =>
      `${a0} porte déjà deux règles · un seul enjeu n’en tiendra pas une troisième`,
    declared: (a0: number, a1: string) =>
      `Règle ${a0}/2 déclarée sur ${a1} · il reste en vie aussi longtemps qu’il les respecte`,
    broken: (a0: string, a1: string) =>
      `C’est ${a1} qui a été touché · la règle est rompue et l’enjeu a traversé le cœur de ${a0}`,
  },

  'ability-loan': {
    empty: () =>
      'Le dauphin est vide · Steal Chain doit prendre quelque chose avant qu’il y ait quoi que ce soit à prêter',
    readOut: (a0: string, a1: string) => `${a0} exposé en entier : ${a1}`,
    spent: (a0: string, a1: string, a2: boolean) =>
      `${a0} utilisé une fois par ${a1}${a2 ? ', dont les nœuds d’aura ont été forcés en s’en servant' : ''} · il est déjà retourné à son propriétaire`,
  },

  contract: {
    signed: (a0: boolean, a1: string) =>
      a0
        ? `${a1} a lu les termes et signé · une signature volontaire de plus et l’accord tient`
        : `Les deux parties ont signé · touchez l’une d’elles pour l’honorer, touchez quelqu’un d’autre et c’est une rupture`,
    honoured: () =>
      `Termes honorés · les deux signataires ont touché la récompense convenue, et tout ce qu’ils s’étaient promis est ouvert`,
    breached: (a0: string, a1: string) =>
      `${a1} n’a jamais été partie à cet accord · ${a0} a rompu, et la sanction est une semaine de Zetsu`,
    served: (a0: string) => `${a0} a purgé sa semaine et sort du Zetsu`,
  },

  'truth-punch': {
    answered: (a0: boolean, a1: number, a2: string) =>
      a0
        ? `La propre voix de ${a2} a répondu, et elle a fait court · redemandez avec un autre coup`
        : `Coup ${a1} · même question, et ${a2} a développé ce qu’il avait déjà dit`,
  },

  'blood-search': {
    guideTitle: () => 'Bloody Mary · gouttes encore humides',
    released: (a0: string) =>
      `Une goutte lâchée dans ${a0} · elle cherche d’elle-même et rend compte au fil de ses trouvailles`,
    found: (a0: string, a1: number) => `La goutte ${a1} a trouvé ${a0}`,
    dried: (a0: number) =>
      `La goutte ${a0} a séché · son aura ne lui donnait qu’une quarantaine de minutes, et ce qu’elle avait trouvé est parti avec elle`,
  },

  'legal-defense': {
    declared: (a0: string) =>
      `${a0} déclaré comme planque · le LSDF ne répond nulle part ailleurs, et seulement tant que Morena est là`,
    outside: (a0: string) =>
      `${a0} est en dehors de la planque · Yokotani n’y a aucune compétence et rien ne se produit`,
    guarded: (a0: number, a1: string) =>
      `Un garde de niveau ${a0} se tient sur ${a1} · il ne peut rien faire, et rien ne peut l’atteindre non plus`,
  },

  'damage-transfer': {
    resting: (a0: string) =>
      `Main gauche posée sur ${a0} · tous les coups encaissés désormais arrivent ici à la place`,
    noSink: (a0: string) =>
      `La main gauche a été frappée sans personne à qui transmettre · ${a0} a tout encaissé lui-même`,
    transferred: ({
      sink,
      exhausted,
      label,
      load,
    }: {
      sink: string
      exhausted: boolean
      label: string
      load: number
    }) =>
      `${label} a été frappé et ne l’a pas senti · le coup ${load} a atterri sur ${sink}${exhausted ? ', qui a pris tout ce qu’il pouvait prendre' : ''}`,
  },

  'door-network': {
    nenConstruct: (a0: string) =>
      `${a0} est une construction de Nen · il traverse le cadre de Voconte sans être déplacé du tout`,
    trapArmed: (a0: string) =>
      `${a0} armé comme cadre piégé · quiconque y entre ressort dans la planque`,
    returnArmed: (a0: string) =>
      `${a0} est le cadre de retour · la paire ne fonctionne que dans un sens par chacun d’eux`,
    notADoor: (a0: string) =>
      `${a0} n’est pas un cadre de porte · passer devant l’un d’eux ne fait absolument rien`,
    crossed: (a0: string, a1: string) => `On est entré dans ${a1} et ressorti à ${a0}`,
  },

  'weapon-body': {
    hammer: (a0: string) => `Marteau · ${a0} aplati sur place`,
    drill: (a0: unknown, a1: string) =>
      a0
        ? `Perceuse · ${a1} percé de part en part, et ce qu’il gardait fermé est ouvert`
        : `Perceuse · il n’y avait rien de fermé dans ${a1} à atteindre`,
    axe: (a0: boolean, a1: string, a2: string) =>
      a0 ? `Hache · ${a1} retiré de ${a2}` : `Hache · ${a2} n’a plus rien sur lui à trancher`,
  },

  'coercive-beast': {
    obeyed: (a0: string) => `${a0} l’a fait sans qu’on le lui demande`,
    taken: (a0: string) =>
      `${a0} l’a satisfaite trois fois et appartient entièrement à la bête · personne ne dira ce qu’il a satisfait`,
    probed: (a0: boolean, a1: string, a2: number) =>
      a0
        ? `${a1} satisfait la condition · ${a2}/3`
        : `${a1} ne satisfait pas la condition, et c’est tout ce qu’on vous en dira`,
  },

  'coin-growth': {
    awakened: (a0: string) =>
      `${a0} a gardé la même pièce assez longtemps pour en être éveillé · ce qui dormait en lui est ouvert`,
    kept: (a0: string, a1: number) =>
      `${a0} garde la pièce · valeur observée après dix jours, ${a1}`,
    transferred: (a0: unknown, a1: string, a2: string) =>
      a0
        ? `La pièce a été donnée à ${a2} · son revers a changé, sa valeur est retombée à 1, et ${a1} n’en a rien gardé`
        : `Une pièce frappée pour ${a2} à la valeur 1`,
  },

  'lie-marks': {
    truthful: (a0: string) => `${a0} a répondu droit · la bête a ramené son visage sans le marquer`,
    marked: (a0: number, a1: string) =>
      [
        `Une entaille s’est ouverte sur ${a1} pour le premier mensonge`,
        `L’entaille sur ${a1} s’est infectée au second · il a été prévenu à voix haute de ne pas en tenter un troisième`,
        `Troisième mensonge · personne ne sait ce qu’est ${a1} désormais, seulement que ce n’est plus ce qu’il était`,
      ][a0],
  },

  'drug-synthesis': {
    partner: (a0: string) =>
      `${a0} est entré dans le contrat · la bête n’apparaît pas du tout sans une seconde partie`,
    selfPartner: (a0: string) => `${a0} ne peut pas collaborer avec lui-même`,
    guideTitle: () => 'Synthèse Tubeppa · composé d’itinéraires',
    routes: (a0: string, a1: string) =>
      `Les deux partenaires ont apporté des itinéraires · ce qui est sorti de la bête est un raccourci entre ${a0} et ${a1}`,
    material: () =>
      `Les deux partenaires ont apporté de la matière · le composé a ouvert ce que chacun retenait`,
    inert: (a0: string, a1: string) =>
      `${a0} et ${a1} n’ont rien en commun sur quoi travailler · le lot est inerte`,
  },

  'aura-levy': {
    taboo: (a0: string) =>
      `${a0} est revenu se resservir · c’est le seul tabou de la doctrine, et la punition n’est pas douce`,
    guideTitle: () => 'Tyson · du bonheur en retour',
    read: (a0: string, a1: number, a2: number) =>
      `${a0} a lu ${a1} caractères du Livre · ${a2} % de bonheur en retour, et une commande prélevée au titre de la taxe`,
  },

  'desire-trap': {
    bait: (a0: string) =>
      `Le mille-pattes a lu ${a0} et a sorti ce qu’il désire en appât · c’est en prenant l’appât qu’on déclenche ceci`,
    sprung: (a0: string) =>
      `L’appât a été pris · la coercition n’a commencé qu’alors, et elle a porté le site jusqu’à ${a0}`,
  },

  'diffusive-smoke': {
    released: (a0: number) =>
      `Fumée lâchée · ${a0} personnes dans un rayon de sept mètres la respirent, et chacune en émettra à son tour d’ici deux`,
  },
} satisfies Partial<HatsuStatusMessages>
