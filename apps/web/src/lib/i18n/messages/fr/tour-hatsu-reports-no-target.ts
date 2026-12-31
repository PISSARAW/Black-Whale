import type { Messages } from '../types'

export const messagesTourHatsuReportsNoTarget = {
  noTarget: 'Rien à portée sur quoi lancer',

  teleported: (room) => `Envoyé dans ${room} — vous n'avez pas choisi où vous tombiez`,

  doorArmed: (room) => `Premier cadre installé dans ${room} · armez-en un second pour les relier`,

  doorsPaired: (a, b) =>
    `${a} et ${b} ne font plus qu'un seuil · entrez par l'un, ressortez par l'autre`,

  doorsRearmed: (room) => `L'ancienne paire est tombée · premier cadre installé dans ${room}`,

  phasingOn: 'Les murs ont cessé d’être des murs · traversez le vaisseau',

  phasingOff: 'De retour dans la géométrie · les murs tiennent à nouveau',

  spatialOutside: 'Spatial Teleportation exige une pièce autour de vous',

  spatialAnchorBurned: (room) =>
    `${room} a déjà été descellée · elle ne pourra plus jamais servir d’ancre`,

  spatialNeedsOneDoor: (room, doors) =>
    `${room} possède ${doors} issues physiques · l’ancre en exige exactement une`,

  spatialDoorOpen: (room) =>
    `L’unique porte de ${room} est ouverte · fermez-la et éloignez-vous avant l’ancrage`,

  spatialAnchored: (room) => `${room} est scellée comme ancre · choisissez une pièce déjà visitée`,

  spatialReturnToAnchor: (room) =>
    `La destination ne peut être changée que depuis ${room} · empruntez l’ouverture de retour`,

  spatialSameRoom: 'Choisissez une pièce déjà visitée au-delà de l’ancre',

  spatialUnvisited: (room) => `${room} n’a pas été visitée · aucun passage ne peut s’y ouvrir`,

  spatialOpened: (anchor, destination) =>
    `${anchor} s’ouvre à travers l’espace privé jusque dans ${destination}`,

  spatialCrossed: (from, to) => `${from} → espace de transit privé → ${to}`,

  spatialBurned: (room) =>
    `La porte de ${room} s’est ouverte · le passage s’effondre et cette ancre est perdue à jamais`,

  eyeSent: (room) => `La sphère est posée sur un hôte dans ${room} · son flux est dans le coin`,

  eyeRecalled: (rooms) =>
    `L'insecte est revenu près de vous · ${rooms} pièce${rooms === 1 ? '' : 's'} filmée${rooms === 1 ? '' : 's'}`,

  eyeModeChanged: (order) => `L'insecte a de nouveaux ordres · ${order}`,

  eyePiloted: (room) => `Piloté jusqu'à ${room} · le flux le suit`,

  eyeFlown: (room) => `L'insecte a pris une porte · il est dans ${room} maintenant`,

  eyeFilmed: (room, seen) =>
    `${room} enregistrée · ${seen} chose${seen === 1 ? '' : 's'} s'y tient${seen === 1 ? '' : 'nent'}`,

  sealedSight: 'Vue scellée · les ponts sont toujours là et vous ne les voyez plus',

  sealedHearing: "Ouïe scellée à son tour · le vaisseau s'est tu",

  sealedSpeech: 'Parole scellée aussi · la visite ne dira plus dans quelle pièce vous êtes',

  sealedReleased: 'Les trois libérés · la vue, l’ouïe et la parole reviennent',

  dowsed: (room, metres, decks) =>
    decks
      ? `${room} · à ${metres} m, ${decks} niveau${decks > 1 ? 'x' : ''} d'écart`
      : `${room} · à ${metres} m, sur ce niveau`,

  watching: (room) => `Une poupée de papier est dans ${room} et compte chaque arrivée`,

  isolatedInside: (room) =>
    `${room} est isolée autour de vous · vous pouvez sortir, et vous ne pourrez plus rentrer`,

  isolatedOutside: (room) => `${room} est isolée · d'ici vous n'atteindrez qu'une copie vide`,

  decipherOpened: (name, days) => `SELECT · le portable lit ${name} · ${days} jours`,

  decipherAdvanced: (name, days) => `Un jour de plus près de ${name} · ${days} restants`,

  deciphered: (name, days) =>
    `La capacité de ${name} est décodée après ${days} jours · SELECT pour fabriquer contre`,

  fabricationStarted: (slot, days) =>
    `${slot} sur l'établi · ${days} jours, et chacun d'eux dans cette pièce`,

  fabricationLost: (slot, days) =>
    `Le ${slot} est perdu · ${days} jour${days === 1 ? '' : 's'} de travail, et vous êtes sorti`,

  fabricated: (slot) => `Le ${slot} sort de l'établi, taillé contre ce qui a été décodé`,

  consoleLocked: (days) =>
    days
      ? `Le portable prend tout · ${days} jours encore, et rien d'autre ne sort d'ici là`
      : 'Le portable prend tout · rien d’autre ne sort pendant qu’il travaille',

  affectedUsers: (attack, affected, unreadable) =>
    `${attack} · ${affected} utilisateur${affected === 1 ? '' : 's'} affecté${affected === 1 ? '' : 's'}${unreadable ? ` · ${unreadable} signature${unreadable === 1 ? '' : 's'} illisible${unreadable === 1 ? '' : 's'}` : ''}`,

  blastSolidRefused: (solid) =>
    `Vous tenez la paume sur ${solid} et rien ne suit. La cadence et la portée d'Air Blow ne sont pas données : le catalogue concède une émission depuis la paume gauche et dit que le fonctionnement précis reste inconnu, alors la visite ne vous dessinera pas une seconde bourrasque dont elle n'a pas le titre.`,

  stripped: (room) =>
    `Paume gauche dirigée vers ${room}. Le résultat de la technique reste inconnu.`,

  laidOpen: (spaces, decks) =>
    `Toutes les catégories à 100 % · ${spaces} pièces sur ${decks} niveaux ouvertes d'un coup`,

  eyesTurned: (who) =>
    who
      ? `Les yeux de ${who} virent à l'écarlate · sous le coup de l'émotion, et à ses frais`
      : 'Vos yeux virent à l’écarlate · toutes les catégories à 100 %, une heure de vie par seconde',

  eyesHeld: (hours: number | string) => `${hours} h de vie consommées`,

  eyesOut: (hours) =>
    hours
      ? `L'écarlate s'éteint · ${Math.floor(hours)} h de vie consommées`
      : 'Yeux écarlates éteints',

  zetsuForced: (seconds) => `Zetsu forcé · ${seconds} s`,

  inForcedZetsu: (left) => `Rien ne sort · ${left} s de Zetsu forcé, Emperor Time compris`,

  emptied: (room, structures) =>
    structures
      ? `${structures} volume${structures > 1 ? 's' : ''} aspiré${structures > 1 ? 's' : ''} hors de ${room}`
      : `${room} était déjà nue`,

  swallowed: (solid, held) => `${solid} passe dans le sac · ${held} gardé${held === 1 ? '' : 's'}`,

  coughedUp: (solid, room, held) =>
    `${solid} ressort dans ${room} · ${held} restant${held === 1 ? '' : 's'} dans le sac`,

  bagEmpty: 'Le sac est vide · visez quelque chose pour l’aspirer',

  refused: (room) =>
    `Blinky refuse ${room} · du Nen la retient, et c'est ainsi que le piège se voit`,

  dispatched: (room) => `Un oiseau revient de ${room} avec ce sur quoi la pièce repose`,

  flockGathered: (room, birds) =>
    `La volée se referme sur vous dans ${room} · ${birds} oiseaux, ${birds} fils · le Gyo les compte`,

  flockDispersed: (room) => `La volée quitte ${room} et repart`,

  flockSurveyRefused:
    'On ne fera pas regarder les oiseaux. Toutes les planches de cette capacité montrent un oiseau qui porte quelque chose à quelqu’un — aucune ne montre un oiseau qui rapporte ce qu’il a vu, et la visite ne sourcera pas une pièce sur un relevé que personne n’a dessiné.',

  nothingToSteal: (room) => `Rien ne retient ${room} : il n'y a rien à y prendre`,

  takenIntoTheBook: (room, technique) =>
    `${technique} est dans le livre · ${room} est lâchée, car son propriétaire ne peut s'en servir tant qu'elle est tenue`,

  needsTwoPages: "Une page ne fait pas deux · prenez-en une seconde avant d'en marquer une",

  bookmarked: (technique) => `${technique} maintenue vive à côté de la page ouverte`,

  acquisitionFailed: (room) => `${room} est passée sous la flèche · on n'y acquiert plus rien`,

  carded: (room, technique) =>
    `${technique} acquise en carte · ${room} la garde aussi, et la carte se dépense en la jouant`,

  notEligible: (room) => `${room} n'est pas morte · seul ce qui a été tué transmet quelque chose`,

  inherited: (room, technique) =>
    `${room} a été tuée par ${technique}, et c'est cela qu'elle transmet`,

  drained: (room, technique) =>
    `${technique} arrachée à ${room} · plus rien n'atteint cette pièce tant que le livre ne la rend pas`,

  needsEmperorTime: 'Nécessite Emperor Time',

  dolphinLoaded: 'Emperor Time reste actif jusqu’à l’utilisation de la capacité chargée.',

  bodyMended: (healed: number) => `Holy Chain soigne votre corps · ${healed}`,

  nothingToLend: 'Le livre est vide · rien à expliquer, rien à prêter',

  lent: (technique) => `${technique} expliquée et ouverte · le prochain lancer consomme le prêt`,

  pageSpent: (technique) => `${technique} est dépensée`,

  inZetsu: (room) => `${room} n'a plus d'aura à offrir · la chaîne l'a drainée`,

  owlAttached: (rooms) =>
    `Le hibou vous suit · ${rooms} pièce${rooms === 1 ? '' : 's'} déjà sur le fil, et il les garde`,

  owlRecalled: (rooms) => `Le hibou est rappelé · ${rooms} gardées quand même, comme toujours`,

  foreseen: (room) => `Dix secondes plus tard : ${room} · la vision ne se corrige pas`,

  laplaceEnded: (reason: 'range' | 'zetsu' | 'battery'): string =>
    reason === 'range'
      ? 'Laplace Devil se brise · vous avez quitté les 36 mètres autour de la Bête'
      : reason === 'battery'
        ? 'Laplace Devil se brise · la réserve de la Bête est épuisée'
        : 'Laplace Devil se brise · le Zetsu a été rompu',

  diverged: (room, went) => `La prédiction dit toujours ${room} ; vous êtes allé dans ${went}`,

  written: (room) => `La plume a écrit ${room}`,

  lineTaken: (room, lines) => `${room} retenue · vers ${lines} sur 3`,

  poemRead: (strength) =>
    strength
      ? `Les trois se lisent comme une route · ${strength} d'entre elles se touchent vraiment, et ça porte`
      : `Trois vers qui ne se rejoignent pas · ça vous portera, et mal`,

  dialSet: (room) => `Le cadran est réglé sur ${room}`,

  dialRead: (room, reading) => `${room} · relevé ${reading}`,

  dropletSent: (room, metres) =>
    `Une goutte a trouvé ${room}, à ${metres} m — là où la visite n'est jamais allée`,

  dropletsDry: 'Chaque pièce a été foulée · il ne reste rien à chercher',

  dropletExpired: (room) => `La goutte sur ${room} s'est asséchée`,

  nameTaken: (room) => `${room} porte le nom du chat · tuez-la et elle répond`,

  counterattack: (room, released) =>
    `${room} a été tuée, et a répondu · ${released} emprise${released === 1 ? '' : 's'} arrachée${released === 1 ? '' : 's'} à qui l'a fait`,

  markedVictim: (room) =>
    `${room} est marquée · le sacrifice a été choisi parmi les siens et vous est caché`,

  sacrificeFound: (room) => `Le sacrifice est dans ${room}`,

  curseFell: (victim, sacrifice) =>
    `Le sacrifice a été consommé dans ${sacrifice} · ${victim} s'en va avec lui`,

  soulsSwapped: (a, b) =>
    `${a} et ${b} se sont réveillées l'une dans l'autre · les deux murs sont restés`,

  arrowDrawn: (room) => `L'arc est bandé sur ${room} · frappez-en une seconde`,

  reinforced: (committed) =>
    `Aura engagée · ${committed} sur 6 · vous allez plus loin et plus vite`,

  boarded: 'Embarqué · chargez-en cinq, et ce sont eux le carburant',

  alighted: (room, passengers) =>
    passengers ? `Posé dans ${room} · ${passengers} déposés avec vous` : `Posé dans ${room}`,

  loaded: (solid, passengers) => `${solid} à bord · ${passengers} sur 5`,

  holdFull: 'La soute en prend cinq, et elle en a cinq',

  projected: (room) => `Le corps reste dans ${room} · le double continue sans lui`,

  returned: (room) => `De retour dans le corps, dans ${room}`,

  bodyDisturbed: (room) => `Quelque chose a atteint le corps dans ${room} · vous y êtes rappelé`,

  reshaped: (metres) => `Yeux à ${metres.toFixed(2)} m · la forme a changé, et rien dessous`,

  rested: (hours) => `${hours} heures de repos en un soin court · la fatigue est tombée`,

  mended: (room, solids) =>
    solids
      ? `${solids} réparé${solids > 1 ? 's' : ''}${room ? ` dans ${room}` : ' dans tout le vaisseau'}`
      : `Rien n'était abîmé ici`,

  dancePlayed: (bars) => `Le prologue, mesure ${bars} · la musique porte tout le reste`,

  danceNeeded: 'Pas encore de musique · jouez d’abord le prologue',

  mimicked: (solid) => `Vous êtes ${solid}, pour l'œil`,

  unmimicked: 'Votre propre forme à nouveau',

  soothed: (opened) =>
    opened ? 'Les trois se rouvrent, et la musique les tient ouverts' : 'La musique continue',

  fluteLowered: (air, room) =>
    `${air} s'arrête · la flûte redescend, ${room} redevient ce qu'elle était, et le vaisseau se referme`,

  earRefused: (room) =>
    `L'oreille se tourne vers ${room} et la visite l'arrête là. Elle entend à travers une cloison — c'est attesté — mais une pièce où vous ne vous tenez pas est une pièce que la reconstruction ne peut pas vérifier, et elle ne sourcera rien sur un sens que personne ne contrôle.`,

  tunePlayed: ({ air, room, on, solids }) => {
    if (!on) return `${air} s'achève · ${room} redevient ce qu'elle était`
    return solids
      ? `${air} dans ${room} · ${solids} chose${solids === 1 ? '' : 's'} l'ont prise et se sont mises à danser`
      : `${air} dans ${room} · la pièce l'a entendu et l'a gardé`
  },

  // Les bêtes de Nen gardiennes. Chacune dit ce que son animal a fait,
  // jamais qu'un animal est apparu : le visiteur l'a sous les yeux.
  beastRaised: (room, solids) =>
    solids
      ? `La bête est suspendue au-dessus de ${room} · ${solids} chose${solids === 1 ? '' : 's'} décollée${solids === 1 ? '' : 's'} du pont et qui tourne${solids === 1 ? '' : 'nt'}`
      : `Gardienne de Camilla dans ${room} · déclencheur inconnu`,

  beastDismissed: (room, solids) =>
    solids
      ? `La bête lâche ${room} · ${solids} chose${solids === 1 ? '' : 's'} de retour au sol`
      : `La bête lâche ${room}`,

  wheelRaised: (room, coin) =>
    `La roue tourne au-dessus de ${room} · une pièce de ${coin} à sa bouche, et qui ne vaut rien tant que personne ne la prend`,

  wheelDismissed: (room) => `La roue quitte ${room}, la pièce avec`,

  coinTaken: (value, gilded) =>
    `Prise : ${value} · vous en portez ${gilded} désormais, la prochaine pièce attendra demain`,

  liePushed: (solid, metres) =>
    metres
      ? `Premier contact · ${solid} est poussé, et marqué pour un deuxième`
      : `Premier contact · ${solid} n'avait nulle part où être poussé, et est marqué quand même`,

  lieGreened: (solid) => `Deuxième contact · le vert est dans ${solid} et y reste`,

  lieTransformed: (solid) =>
    `Troisième contact · quoi que ce soit qui se tienne là, ce n'est plus ${solid}`,

  gasLoosed: (room, solids) =>
    solids
      ? `La bête est accroupie dans ${room} · ${solids} chose${solids === 1 ? '' : 's'} dans le gaz avec elle`
      : `La bête est accroupie dans ${room} · rien à y prendre`,

  gasLifted: (room) => `La bête quitte ${room} · ce qu'elle avait déjà pris, elle le garde`,

  melted: (room, melting, gone) =>
    gone
      ? `${gone} disparu${gone === 1 ? '' : 's'} dans ${room}, ${melting} encore en train de fondre`
      : `${melting} en train de fondre dans ${room}`,
} satisfies Partial<Messages['tour']['hatsu']['reports']>
