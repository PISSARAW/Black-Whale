import type { Messages } from '../types'

export const messagesTourHatsuReportsRoomBrightened = {
  roomBrightened: (room, levied) =>
    levied
      ? `${levied} prélevés sur vous, et ${room} en est éclairée`
      : `${room} est éclairée · vous n'aviez rien engagé, et cela vous est rendu quand même`,

  haloRaised: (levied, halo) =>
    `La pièce est déjà claire, alors cela va sur vous : ${levied} prélevés, ${halo} portés`,

  reeled: (pulled, eaten) =>
    eaten
      ? `${eaten} vous ${eaten === 1 ? 'a atteint et a' : 'ont atteint et ont'} été avalé${eaten === 1 ? '' : 's'}${pulled ? ` · ${pulled} encore en chemin` : ''}`
      : `${pulled} chose${pulled === 1 ? '' : 's'} traînée${pulled === 1 ? '' : 's'} vers vous`,

  smokeLoosed: (room) =>
    `Toutes ses bouches s'ouvrent · ${room} commence à se remplir, une couleur à la fois`,

  smokeLifted: (room, filled) => `La bête quitte ${room} · elle en était à ${filled} parts`,

  smokeSpread: (room, filled, full) =>
    full
      ? `${room} est pleine · les bouches se ferment`
      : `${room} prend une part de plus · ${filled} dedans à présent`,

  flockLoosed: (rooms, beasts) =>
    `${beasts} d'entre elles, sur ${rooms} pièces · elles ne restent pas dans les pièces`,

  flockCalledIn: (rooms) => `Rappelées de ${rooms} pièces · le vaisseau se tait`,

  isolationLifted: (room) => `La bête s'écarte de la porte · ${room} vous laisse sortir`,

  crushedOne: (solid, left) =>
    left
      ? `${solid} passe sous ses pattes · ${left} restant${left === 1 ? '' : 's'} dans la pièce`
      : `${solid} passe sous ses pattes · plus rien debout`,

  deduced: (what, strength) =>
    `Condition lue — ${what} · ${strength} nommées, et plus fort à chacune`,

  nothingToDeduce: 'Plus rien à lire : chaque emprise a été nommée',

  armourWorn: (packed) =>
    `L'emballage est en place · ${packed} dégâts engagés, sans soigner les blessures`,

  armourHolding: (packed) =>
    packed
      ? `L'emballage garde ${packed} coup${packed === 1 ? '' : 's'} · rien ne revient avant que le soleil ne se lève dessus`
      : "L'emballage ne garde encore rien · allez au-devant de ce que l'aura a dressé contre vous",

  selfInjured: (damage, total, packed) =>
    `${damage} dégâts subis · ${total} blessures conservées${packed ? " · ajoutées à l'emballage" : ''}`,

  sunRisen: (metres, solids) =>
    `Le soleil s'est levé là où vous êtes · ${metres} m de rayon, et ${solids} élément${solids === 1 ? '' : 's'} carbonisé${solids === 1 ? '' : 's'} sans égard pour à qui ils étaient`,

  jailSelfRefused: () =>
    "Chain Jail s'est refusée · Judgment Chain est ce qui garantit le serment sur vous-même, pas ce qui l'exécute",

  fishLoosed: (room) => `Les poissons sont dans ${room} · rien ne se verra tant que vous y êtes`,

  fishFed: (room, solid) => `${solid} n'était plus là quand vous avez regardé ${room} en repartant`,

  guardsPosted: (room) => `Gardes sur ${room} · un intrus est mis dehors, pas blessé`,

  expelled: (room, back) => `Mis dehors de ${room}, renvoyé dans ${back}`,

  unrecognised: (room, face) =>
    `Les gardes de ${room} vous regardent en face et voient ${face} · le masque tient`,

  cardBlue: (room) => `Bleu : ${room} est admise, et avertie`,

  cardYellow: (room) => `Jaune : ${room} vous retient où vous êtes`,

  cardRed: (room) => `Rouge : ${room} est congédiée et close derrière vous`,

  vowDeclared: (subject, rules) => `La règle est posée sur ${subject} : ${rules.join(' · ')}`,

  vowBroken: (subject) => `La règle sur ${subject} est brisée · la chaîne prend l'aura pour cela`,

  pactTaken: (room) => `Les termes sont pris : atteindre ${room}`,

  pactMet: (room, released) =>
    released
      ? `${room} atteinte · le contrat se referme et lâche ${released} emprise${released === 1 ? '' : 's'}`
      : `${room} atteinte · le contrat se referme sans rien devoir`,

  baitSet: (room) => `Ce que vous vouliez se dresse dans ${room}`,

  trapped: (room) => `Vous l'avez pris · ${room} ne vous laisse plus ressortir`,

  heldFast: (room) => `${room} ne vous laisse pas partir`,

  snakesLoosed: (rooms) =>
    `Quatre serpents, ${rooms} pièces à portée · il faut entrer dans l'une d'elles`,

  snakesFed: (room) => `La malédiction a trouvé sa victime dans ${room}`,

  snakesRebound: "Congédiée sans victime · la malédiction revient sur qui l'a posée",

  puppeted: (solid) => `L'antenne est plantée · ${solid} est maintenant sous contrôle`,

  puppetReleased: (solid) => `L'antenne est retirée · ${solid} n'est plus contrôlé`,

  autopilotStarted: 'Pilote automatique activé · le corps avance seul pour accomplir la tâche',

  wormSet: (room) => `Une extrémité du tunnel dans ${room} · désignez l'autre`,

  wormOpen: (a, b) =>
    `Vous prenez le rôle de Fugetsu · la porte d’aller relie ${a} à ${b}, Kacho vous accompagne`,

  wormCrossed: (room, crossings) =>
    `Ressorti dans ${room} · Kacho ouvre maintenant la porte de retour (${crossings}/1 aller)`,

  wormSpent: 'Retour accompli · Kacho referme la porte et Magical Worm disparaît',

  wormRefused: {
    outside: 'Magical Worm doit partir depuis une pièce du Black Whale',
    sameRoom: 'La destination doit être différente du point de départ',
    unvisited: 'Fugetsu ne peut viser qu’un lieu déjà visité',
    active: 'Un trajet Magical Worm est déjà ouvert',
  },

  doublePosted: (room) => `Le double se tient dans ${room}, auprès de qui reste`,

  doubleSpent: (room) => `Le double a pris le coup à votre place, et a quitté ${room}`,

  doubleModeChanged: (watch) => `Le double change de garde · ${watch}`,

  owlModeChanged: (flight) => `Le hibou est lâché autrement · ${flight}`,

  owlFlown: (room) => `Le hibou a pris une porte · il est dans ${room} désormais`,

  owlExpired: (rooms) =>
    `Le hibou s'est dématérialisé · ses dix dernières secondes, sur ${rooms} pièce${rooms === 1 ? '' : 's'}, passent dans le coin`,

  noSolid: 'Rien de solide dans le réticule',

  boundFast: (solid) => `${solid} est tenu ferme · seule la couture le rend`,

  solidPaired: (solid) => `${solid} est saisi · saisissez un second volume pour les joindre`,

  gumSet: (solid, metres) =>
    `Gomme sur ${solid} à ${metres.toFixed(1)} m · relancez pour l'attirer, ou saisissez un second volume pour les rapprocher`,

  gumReeled: (solid, metres) =>
    `${solid} a traversé ${metres.toFixed(1)} m d'un coup sec · le fil a lâché où il s'est arrêté`,

  gumTaut: (solid) =>
    `Le fil se tend sur ${solid} · une cloison sépare, et la gomme ne traîne pas un meuble à travers l'acier`,

  gumPulled: (solid, other) => `${solid} a claqué jusqu'à ${other}`,

  gumTrapSet: (room) =>
    `Gomme tendue en travers de ${room} · rien ne la montre hors du Gyo, et elle y reste`,

  gumRebound: (room) =>
    `${room} vous a renvoyé d'où vous veniez · la gomme a cédé, puis elle a repris`,

  gumPropulsion: 'La gomme vous tire · vous parcourez le vaisseau plus vite que vos jambes',

  gumHealed: (healed) =>
    `La gomme referme ce qui était ouvert · ${healed} coup${healed === 1 ? '' : 's'} sorti${healed === 1 ? '' : 's'} de l'armure`,

  forged: (solid) =>
    `${solid} porte une autre surface · ce qu'il est, et ce qu'il arrête, n'ont pas changé`,

  maskRefused: (solid) =>
    `${solid} est courbe · le masque prend une surface plane, et de taille limitée`,

  signForged: (room, as) =>
    `La porte de ${room} affiche ${as} · seule la plaque a changé, la fiche sait encore`,

  signRestored: (room) => `La plaque de ${room} porte de nouveau son propre numéro`,

  wrapped: (solid) =>
    `${solid} plié dans le tissu · il quitte la salle avec vous, et rien n'y est abîmé`,

  unwrapped: (solid, room) =>
    `${solid} ressort du tissu dans ${room}, à sa taille et là où vous l'ouvrez`,

  copiesFaded: (solids) =>
    `${solids} copie${solids === 1 ? '' : 's'} disparue${solids === 1 ? '' : 's'} · un jour était tout ce qu'elles avaient, et rien ne reste où elles se tenaient`,

  nothingInTheCloth: 'Le tissu est vide · rien n’y est plié',

  inTheCloth: (solid) =>
    `${solid} est plié dans le tissu · tout en ressort indemne, c'est la règle`,

  pushed: (solid, metres) =>
    metres
      ? `${solid} poussé de ${metres} m · c'est une chose, elle se déplace comme telle`
      : `${solid} bute contre le mur de sa pièce et n'ira pas plus loin`,

  stamped: (solid, puppets) =>
    `人 sur ${solid} · ${puppets}/20 pantins · reclique dessus pour le verrouiller`,

  stampLocked: (solid, locked, locks) =>
    locked
      ? `${solid} verrouillé · ${locks} pantin${locks === 1 ? '' : 's'} entendra le prochain ordre`
      : `${solid} déverrouillé · il n'entend plus rien jusqu'à ce qu'on le reverrouille`,

  ordered: (room, puppets) =>
    `« Allez en ${room} » · assez simple pour que les ${puppets} pantin${puppets === 1 ? '' : 's'} verrouillé${puppets === 1 ? '' : 's'} le suive${puppets === 1 ? '' : 'nt'}`,

  noLock: (stamped) =>
    stamped
      ? `Aucun des ${stamped} pantins n'est verrouillé · l'ordre n'est adressé à personne`
      : `Rien n'est marqué · l'ordre n'est adressé à personne`,

  copyOutOfReach: 'Approchez-vous pour toucher l’original de la main gauche.',

  copyNeedsBookmark: 'Marquez la page de Gallery Fake pour libérer les deux mains.',

  copyNoSpace: 'Il manque de la place à votre droite pour la copie.',

  copied: (solid, hours) =>
    `Une copie de ${solid} se dresse à côté · ${hours} h avant qu'elle ne parte, et elle est froide car aucune planche ne la soutient`,

  crushed: (solid) => `${solid} est aplati sous la masse`,

  volley: (solid, hits) => `${solid} repoussé · rafale ${hits} sur 3`,

  shattered: (solid) => `${solid} ne tient plus debout`,

  woundUp: (turns, who) =>
    who
      ? `${who} fait tourner son bras · ${turns} rotation${turns > 1 ? 's' : ''}`
      : `${turns} rotation${turns > 1 ? 's' : ''} enroulée${turns > 1 ? 's' : ''} dans le prochain coup`,

  swept: (room, solids, broken) =>
    broken
      ? `${room} balayée · ${solids} solide${solids === 1 ? '' : 's'} dans l'arc, ${broken} à terre`
      : `${room} balayée · ${solids} solide${solids === 1 ? '' : 's'} dans l'arc, tous debout`,

  nothingThere: (room) => `L'arc traverse ${room} et n'y trouve rien debout`,

  noPacket: 'Rien à lever · Pain Packer et Rising Sun vont ensemble, l’une paie l’autre',

  noInjury: "Rien à empaqueter · subissez d'abord une blessure physique avant d'enfiler l'armure",

  fingersIntact:
    'Pas sans les doigts · la restriction n’est pas le prix de cette capacité, elle est la capacité — voir Restrictions & serments',

  limbArmed: (tool) =>
    `Votre bras est un ${tool} · lequel répond ne se choisit pas, et il est tiré à chaque fois`,

  limbHuman: 'L’outil se résorbe dans le corps · le bras redevient un bras',

  notWound: (solid) =>
    `Le bras n'a rien dedans · enroulez d'abord, et tout part d'un coup dans ${solid}`,

  launched: (solid, metres) =>
    metres ? `${solid} projeté à ${metres} m` : `${solid} n'avait nulle part où aller`,

  struck: (solid) => `Le bâton s'abat sur ${solid} et le fait pivoter`,

  lashed: (solid, hits) =>
    hits > 1
      ? `La chaîne claque sur ${solid} · ${hits} fois maintenant`
      : `La chaîne claque sur ${solid} et revient`,

  bound: (solid) => `Le serpent tient ${solid} · plus rien d'autre ne le bouge`,

  released: (solid) => `${solid} est relâché`,

  armsFull: (solids) =>
    `Les deux serpents sont sortis · ils tiennent ${solids}, et vous n'avez que deux bras`,

  punchRefused: (room) =>
    `Rien que de l'air vous relie à ${room}. Le coup passe par la matière — un pont, une cloison, le battant d'une porte close — et ne traverse pas un vide. Reposez-vous sur quelque chose qui la touche.`,

  punchThroughDoor: (solid, room) =>
    `L'aura entre dans la porte close de ${room} et le poing ressort du battant, sous ${solid}`,

  cameUpUnder: (solid, other) =>
    `L'aura a couru depuis ${solid} le long du sol et a resurgi sous ${other}`,

  cameUpEmpty: (room) => `L'aura a couru le long du sol et a jailli du pont dans ${room}`,

  stitched: (solid) => `${solid} est revenu tel que le plan le donne`,

  nothingToStitch: (solid) => `Rien n'avait été fait à ${solid}`,

  animated: (solid) => `${solid} s'est éveillé, et n'en est pas moins solide`,

  shredStuck: (solid) => `Le confetti se fiche dans ${solid} · toutes les volées y convergeront`,

  shredCut: (solid, left) => `${solid} est taillé à ${left} % de lui-même`,

  hammered: (solid) => `Le bras était un marteau · ${solid} est enfoncé dans le pont`,

  bored: (solid) => `Le bras était une perceuse · un trou traverse ${solid}, et il se franchit`,

  halved: (solid, apart) =>
    apart
      ? `Le bras était une hache · ${solid} est en deux morceaux, côte à côte`
      : `Le bras était une hache · ${solid} est en deux morceaux, sans place où poser le second`,

  grown: (solid) => `${solid} a grossi hors de toute proportion`,

  growthRefused: (solid) => `${solid} bouge à peine · du Nen l'habite déjà`,

  marked: (solid, sun) => `${sun ? 'Soleil' : 'Lune'} sur ${solid}`,

  detonated: (solid, other) =>
    `${solid} et ${other} se sont rejoints, il ne reste ni l'un ni l'autre`,

  swapped: (solid, other) => `${solid} et ${other} ont échangé leur apparence, et rien d'autre`,

  cargoTaken: (solid) => `${solid} est chargé · désignez le relais de sortie`,

  cargoLanded: (solid, room) => `${solid} se dresse dans ${room}`,
} satisfies Partial<Messages['tour']['hatsu']['reports']>
