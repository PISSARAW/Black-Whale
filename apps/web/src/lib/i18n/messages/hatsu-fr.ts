import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import type { HatsuId } from '$lib/nen/hatsuProfiles.gen'

/**
 * The French rendering of the Hatsu registry.
 *
 * `hatsuRegistry.ts` stays the English source of truth — the audit tests count
 * and measure its entries — and this file overlays the French text on top of it,
 * keyed by the same ids.
 *
 * Naming follows what the French edition actually does with these techniques:
 *
 *  - A name the original writes in Latin script or as a katakana loanword is
 *    left alone (Bungee Gum, Emperor Time, Skill Hunter, Silent Majority…).
 *    The French edition prints those untranslated; `Lovely Ghostwriter` keeps
 *    its name and only carries a French gloss, and `Emperor Time` is quoted in
 *    English by French sources.
 *  - A name that is an English *translation* of a Japanese descriptive title
 *    gets its French equivalent. Kurapika's chains follow the renderings French
 *    sources use: chaîne du jugement, chaîne sacrée, chaîne-prison, chaîne de
 *    divination.
 *  - A name this archive coined as a description of an unnamed ability — the
 *    guardian beasts, `Aura Manipulation`, `Vehicle Transformation` — is
 *    translated as the description it is.
 *
 * Owner fields carry proper nouns and stay as they are, except the ones that are
 * descriptions rather than names (`Unknown Assassin`, `… Guardian Beast`).
 */
export interface HatsuTextOverride {
  name: string
  action: string
  instruction: string
  rule: string
  cost: string
  /**
   * Only where the owner's canonical name is a *description* rather than a
   * proper noun, and so has something to translate. A name is a name in both
   * languages: the eighty-one entries that used to repeat one here said
   * "Hisoka" where `data/characters/characters.json` says "Hisoka Morrow",
   * which made the French page disagree with the English one about who owns
   * what. The compiler now supplies the canonical name to both.
   */
  owner?: string
}

/**
 * Keyed by `HatsuId`, so it is exhaustive or it does not compile. Run
 * `pnpm --filter @black-whale/canon-compiler compile:hatsu:dev --skeleton`
 * to print the entries a new ability is missing.
 */
export const hatsuFr: Record<HatsuId, HatsuTextOverride> = {
  'bohemian-rhapsody': {
    name: 'Bohemian Rhapsody',
    action: 'Choisir le prochain hôte de la lignée',
    instruction:
      'Après la mort de Benjamin, choisissez un parent de sang pour recevoir son Nen et sa Bête gardienne, au prix de son retrait de la guerre de succession.',
    rule: 'La transmission ne peut avoir lieu qu’après la mort de Benjamin et vers un membre de sa famille de sang.',
    cost: 'Mort de Benjamin · hôte parent de sang · perte d’éligibilité',
  },
  'stand-by-me': {
    name: 'Stand By Me',
    action: 'Prêter Stand By Me',
    instruction:
      'Choisissez un soldat allié pour lui prêter temporairement la capacité ; son effet et ses autres conditions ne sont pas encore révélés.',
    rule: 'Yushohi peut prêter Stand By Me à un autre soldat. Le chapitre 414 n’en révèle pas davantage.',
    cost: 'Transfert temporaire · autres conditions non révélées',
  },
  'combo-master': {
    name: 'Combo Master',
    action: 'Ouvrir le portable',
    instruction:
      'Restez dans la pièce de la capacité à lire : le portable compte le temps passé à côté d’elle et affiche les jours restants. SELECT puis WEAPON, ARMOR ou TOOL pour fabriquer contre ce qu’il a décodé — et ne bougez pas, la fabrication repart de zéro si vous sortez.',
    rule: 'Le déchiffrage avance par co-présence cumulée et survit aux interruptions ; la fabrication prend à peu près autant de temps et se remet à zéro si l’on sort. Aucun autre hatsu tant que l’un des deux tourne.',
    cost: 'Jours de co-présence · aucun autre hatsu pendant ce temps',
  },
  'bungee-gum': {
    name: 'Bungee Gum',
    action: 'Attacher le premier filament',
    instruction:
      'Reliez les personnages de la carte à portée d’émission ; recliquez une cible reliée pour rétracter tous les filaments vers le premier point d’ancrage.',
    rule: 'La force élastique croît avec la tension, les fils émis rompent au-delà de dix mètres et cinq secondes d’immobilité isolent les cibles reliées.',
    cost: 'Aura continue · portée et tension croissante',
  },
  'texture-surprise': {
    name: 'Texture Surprise',
    action: 'Choisir une surface à falsifier',
    instruction:
      'Cliquez plusieurs fois sur une surface plane de la page pour faire défiler des textures truquées de papier, de métal, de peau et de camouflage, sans changer sa fonction.',
    rule: 'La couche d’aura ne change que l’apparence ; la surface d’origine et son comportement restent détectables au toucher.',
    cost: 'Peu d’aura · surface plane et limitée',
  },
  'emperor-time': {
    name: 'Emperor Time',
    action: 'Agir à pleine efficacité',
    instruction:
      'Activez les yeux écarlates pour atteindre la pleine efficacité au niveau déjà maîtrisé dans chaque catégorie de Nen. Chaque seconde active coûte une heure de vie.',
    rule: 'Tant que Stealth Dolphin tient une capacité chargée, Emperor Time reste actif et continue à consommer la durée de vie.',
    cost: '1 seconde = 1 heure de vie',
  },
  'steal-chain': {
    name: 'Steal Chain',
    action: 'Drainer le Hatsu d’une cible',
    instruction:
      'Enfoncez la seringue dans un personnage de la carte pour drainer son aura, le maintenir en Zetsu et conserver l’un de ses Hatsu répertoriés.',
    rule: 'La cible est forcée dans un état d’aura épuisée, tandis que le pouvoir volé devient disponible pour Kurapika.',
    cost: 'Contact, drainage maintenu et un pouvoir capturé',
  },
  'chain-jail': {
    name: 'Chaîne-prison',
    action: 'Choisir une Araignée',
    instruction:
      'Entravez un membre de la Brigade fantôme en Zetsu forcé ; sélectionner quelqu’un d’autre viole le vœu fatal et met immédiatement fin au Hatsu.',
    rule: 'L’entrave absolue n’est utilisable que contre les Araignées et supprime totalement leur aura et leurs mouvements.',
    cost: 'La vie de Kurapika si elle sert contre une non-Araignée',
  },
  'dowsing-chain': {
    name: 'Chaîne de divination',
    action: 'Sonder une cible',
    instruction:
      'Déplacez le pendule pour repérer les commandes proches, puis cliquez un texte ou une section pour tester son signal, entre incertitude et tromperie.',
    rule: 'La chaîne combine les indices disponibles, l’intuition et la concentration ; elle n’accorde aucune omniscience infaillible.',
    cost: 'Concentration soutenue et informations de contexte',
  },
  'benjamin-aura': {
    name: 'Manipulation d’aura',
    action: 'Renforcer par le Ren',
    instruction:
      'Cliquez plusieurs fois une cible pour empiler jusqu’à cinq couches de Ren ; la cinquième déborde le manteau d’aura sur tout ce qui l’entoure.',
    rule: 'L’aura immense de Benjamin renforce la puissance physique et la défense proportionnellement à l’aura engagée.',
    cost: 'Aura croissante à chaque couche de renfort',
  },
  erigeron: {
    name: 'Erigeron',
    action: 'Accélérer la croissance',
    instruction:
      'Cliquez des cibles pour accélérer leur croissance ; la vie ordinaire de la page germe vite, tandis que le Nen des personnages ne progresse que par petits paliers.',
    rule: 'La croissance est spectaculaire sur les plantes mais volontairement faible sur les utilisateurs de Nen inexpérimentés.',
    cost: 'Paumes près de la cible vivante · traitement répété',
  },
  'kurton-vehicle-transformation': {
    name: 'Transformation en véhicule',
    action: 'Embarquer un passager',
    instruction:
      'Embarquez jusqu’à cinq passagers de la page, puis recliquez l’un d’eux pour lancer tout le convoi sur leur aura commune.',
    rule: 'Kurton devient un véhicule dont la capacité est de cinq places et dont le carburant est fourni en symbiose par ses passagers.',
    cost: 'Aura partagée des passagers · limite de cinq places',
  },
  'little-eye': {
    name: 'Little Eye',
    action: 'Piloter l’insecte',
    instruction:
      'Posez la sphère sur un hôte, puis pilotez l’insecte de pièce en pièce ; visez la pièce où il est pour le rappeler. R change ses ordres (Piloté, Reconnaissance, Filmer) : en reconnaissance il prend une porte tout seul, et en mode Filmer viser sa pièce l’enregistre au lieu de le rappeler.',
    rule: 'L’objet possédé est un insecte volant enveloppé d’une aura bleue de Nen qui peut être contrôlé à distance pour filmer.',
    cost: 'Très peu d’aura · hôte insecte volant',
  },
  'cross-game': {
    name: 'Cross Game',
    action: 'Présenter la carte bleue',
    instruction:
      'Cliquez une cible via l’admission bleue, le contrôle jaune, l’entrave jaune inversée — qui se dissipe — puis le renvoi rouge.',
    rule: 'L’entrave ne s’active qu’après un avertissement ignoré, empêche le mouvement mais pas la parole, et peut être réappliquée.',
    cost: 'Effets de cartes brefs et réutilisables',
  },
  'beyond-sacrificial-curse': {
    name: 'Malédiction sacrificielle',
    action: 'Marquer la victime visée',
    instruction:
      'Choisissez la victime lointaine ; le sacrifié est choisi avec elle parmi les siens, puis dissimulé — utilisez le Gyo pour trouver la marque avant de la dépenser.',
    rule: 'La marque dormante s’éveille chez son porteur dès la naissance et ne tue la cible présélectionnée qu’à la mort de ce sacrifié.',
    cost: 'Enfant sacrifié préparé · mort · Nen post-mortem',
  },
  'benjamin-baton': {
    name: 'Benjamin Baton',
    action: 'Identifier un soldat éligible',
    instruction:
      'Sélectionnez sur la carte des soldats loyaux décédés pour éveiller les étoiles de la paume et activer leurs Hatsu répertoriés depuis le panneau d’héritage.',
    rule: 'Seuls les diplômés loyaux et décédés de l’académie militaire transmettent leurs pouvoirs ; les pouvoirs actifs restent la propriété de Benjamin.',
    cost: 'La mort et une loyauté militaire jurée',
  },
  'air-blow': {
    name: 'Air Blow',
    action: 'Tirer le souffle de la paume',
    instruction:
      'Cliquez un élément à n’importe quelle distance pour lui retirer les protections qu’une autre technique y a posées ; rien n’est déplacé, rien n’est touché.',
    rule: 'L’attaque d’émission héritée frappe sans contact direct ; ses conditions complètes restent inconnues.',
    cost: 'Aura émise inconnue',
  },
  'secret-window': {
    name: 'Secret Window',
    action: 'Attacher la chouette',
    instruction:
      'Attachez une chouette à un personnage de la carte pour garder un flux en direct et révéler les déplacements ou la mort consignés au chapitre suivant. Appuyez sur R pour choisir le hibou envoyé : libre dans le vaisseau, sur votre épaule, ou lâché sans visée.',
    rule: 'La chouette écoute à travers les cloisons, suit sa cible au toucher et conserve les images antérieures pour un examen ultérieur.',
    cost: 'Une chouette de surveillance attachée',
  },
  culdcept: {
    name: 'Culdcept',
    action: 'Acquérir un pouvoir de Nen',
    instruction:
      'Cliquez un utilisateur de Nen, maintenez le rectangle d’aura pendant sa charge, puis activez le pouvoir acquis depuis sa carte Culdcept.',
    rule: 'Culdcept acquiert le Hatsu d’un autre utilisateur sous forme de carte ; la flèche invincible de Halkenburg le transperce et fait échouer l’acquisition.',
    cost: 'Mains jointes · rectangle d’aura chargé',
  },
  'parallel-future': {
    name: 'Laplace Devil',
    action: 'Activer Laplace Devil',
    instruction:
      'Parcourez la vision détachée de dix secondes, revenez au point d’activation puis divergez de la rémanence prédite.',
    rule: 'La Bête fixe l’illusion dans un rayon de 36 mètres ; les personnes situées dehors à l’activation ne sont pas affectées, et sortir du champ ou rompre le Zetsu met fin à l’effet.',
    cost: 'Zetsu complet · aura stockée · vision de dix secondes',
  },
  'grimmel-the-dissonance': {
    name: 'Grimmel the Dissonance',
    action: 'Rassembler la volonté collective',
    instruction:
      'Matérialisez l’arc, puis frappez un personnage ; un porteur marqué est désigné et les deux corps visibles échangent leur position et leur point de vue.',
    rule: 'L’aura collective forme une armure invincible et une flèche qui perce toutes les défenses avant d’échanger deux âmes.',
    cost: 'Partisans unis · un porteur risque son âme',
  },
  'without-you': {
    name: 'Without You',
    action: 'Commander la jumelle',
    instruction:
      'La gardienne mémorise cinq interactions, intercepte un événement mortel détecté et peut rejouer la trace mémorisée qu’elle protège. Appuyez sur R pour changer de mode (Suivre, Balade, Éclaireur).',
    rule: 'Le double post-mortem de Kacho reste auprès de sa jumelle survivante, indiscernable d’elle et tout entier dévoué à sa protection.',
    cost: 'La mort d’une jumelle · persistance post-mortem',
  },
  'magical-worm': {
    name: 'Magical Worm',
    action: 'Ouvrir la porte d’aller',
    instruction:
      'Depuis votre pièce actuelle, choisissez une destination déjà visitée et entrez dans la porte d’aller. Vous prenez le rôle de Fugetsu ; Kacho vous accompagne et ouvre la porte de retour après votre sortie.',
    rule: 'Fugetsu contrôle l’aller, Kacho contrôle le retour et le tunnel dimensionnel ne fonctionne normalement qu’une fois par nuit.',
    cost: 'Un aller-retour symbiotique par nuit · épuisement',
  },
  'cats-name': {
    name: 'Le nom du chat',
    action: 'Désigner le tueur direct',
    instruction:
      'Cliquez le tueur direct pour simuler la mort de Camilla ; le chat post-mortem écrase ce coupable, absorbe sa vie et restaure la page.',
    rule: 'Seule une mort directe déclenche la contre-attaque ; une atteinte non mortelle ou le refus de tuer contourne le pouvoir.',
    cost: 'La mort de Camilla · un tueur direct identifiable',
  },
  'great-haiku': {
    name: 'Great Hiker',
    action: 'Choisir le premier vers',
    instruction:
      'Sélectionnez trois fragments de texte de la page : un mot de lumière purifie ce qu’il nomme, un mot de feu le brûle, et un poème sans ni l’un ni l’autre ne fait rien.',
    rule: 'Le résultat est d’autant plus puissant que les trois vers choisis forment un poème convaincant.',
    cost: 'Trois vers · la qualité détermine la puissance',
  },
  'magical-esthetician-cookie': {
    name: 'Magical Esthetician Cookie',
    action: 'Choisir une section à restaurer',
    instruction:
      'Cliquez une section fatiguée pour la restaurer, tandis que Cookie ramène les filtres de chapitre, la profondeur de carte et l’avancement des événements à un état reposé.',
    rule: 'Cookie soulage l’épuisement et comprime des heures de repos en un court soin.',
    cost: 'Un seul soin à la fois',
  },
  'biscuit-body-transformation': {
    name: 'Transformation corporelle',
    action: 'Transformer un corps de la page',
    instruction:
      'Cliquez n’importe quelle carte pour alterner entre une forme compacte, incapable d’exposer les commandes imbriquées, et une forme complète qui les rétablit.',
    rule: 'Le corps visible change radicalement alors que l’identité qu’il abrite reste la même.',
    cost: 'Transformation maintenue',
  },
  'battle-cantabile-prologue': {
    name: 'Battle Cantabile : Prologue',
    action: 'Lancer le rythme',
    instruction:
      'Jouez le morceau au-dessus d’un élément pour invoquer sa tenue de guerrier et sa lance : il gagne en portée sur ses voisins et se couvre contre tout le reste.',
    rule: 'L’air qui traverse les orifices du corps devient une musique de combat dont le rythme porte la technique.',
    cost: 'Mouvement et rythme continus',
  },
  'battle-cantabile-jupiter': {
    name: 'Battle Cantabile : Jupiter',
    action: 'Choisir le point d’impact',
    instruction:
      'Invoquez Jupiter au-dessus d’une cible ; une fois la danse achevée, la planète la poursuit, et seule la sortie de portée de la musique permet d’y échapper.',
    rule: 'La planète invoquée écrase la cible désignée sous une masse écrasante.',
    cost: 'Un seul impact massif',
  },
  'battle-cantabile-metamorphosen': {
    name: 'Battle Cantabile : Metamorphosen',
    action: 'Choisir une forme à copier',
    instruction:
      'Passez du temps sur un modèle pour acheter du temps sous sa forme, puis transformez un autre élément ; la forme retombe d’elle-même à la fin de ce temps.',
    rule: 'La musique de combat change l’apparence de Bonolenov en une identité ou un objet choisis.',
    cost: 'Un modèle plus une cible',
  },
  'skill-hunter': {
    name: 'Skill Hunter',
    action: 'Ouvrir le livre et voler une commande',
    instruction:
      'Cliquez un bouton ou un lien pour le voler dans le livre flottant ; la commande d’origine est scellée tandis que sa copie reste utilisable.',
    rule: 'Un pouvoir volé est rangé dans le livre et ne peut plus servir à son propriétaire tant qu’il y est conservé.',
    cost: 'La commande visée doit être exposée',
  },
  'double-face': {
    name: 'Double Face',
    action: 'Marquer la première section',
    instruction:
      'Marquez jusqu’à deux sections ; toutes deux restent épinglées et visibles pendant que vous parcourez le reste de la page.',
    rule: 'Le marque-page garde un pouvoir volé actif pendant que Skill Hunter s’ouvre sur une autre page.',
    cost: 'Deux pages simultanées au maximum',
  },
  'indoor-fish': {
    name: 'Indoor Fish',
    action: 'Lâcher les poissons en intérieur',
    instruction:
      'Cliquez le texte de la page pour laisser les poissons dévorer ses mots, tandis que la mise en page reste étrangement intacte jusqu’au Zetsu.',
    rule: 'Les Indoor Fish ne mangent la chair qu’à l’intérieur d’une pièce close ; les victimes ne sentent rien et restent en vie jusqu’à la fin du pouvoir.',
    cost: 'Page close et active',
  },
  'fun-fun-cloth': {
    name: 'Fun Fun Cloth',
    action: 'Envelopper et réduire une section',
    instruction:
      'Cliquez n’importe quelle section pour la replier en un ballot tenant dans la paume ; recliquez le ballot pour la laisser ressortir en taille réelle, intacte.',
    rule: 'Tout ce que le tissu enveloppe est réduit et rangé sans dommage.',
    cost: 'Les cibles rangées restent prisonnières',
  },
  'chrollo-teleportation': {
    name: 'Téléportation',
    action: 'Choisir la première cible',
    instruction:
      'Cliquez un élément pour le déplacer ailleurs sur la page ; vous ne choisissez pas où il atterrit et son avis n’est pas demandé.',
    rule: 'La technique volée déplace de force ses cibles sans exiger de trajet visible.',
    cost: 'Deux destinations valides',
  },
  'sun-and-moon': {
    name: 'Le Soleil et la Lune',
    action: 'Poser la marque du Soleil',
    instruction:
      'Marquez le Soleil, maintenez le contact pour le charger, puis marquez la Lune ; la paire n’explose qu’au contact des deux marques, et une charge complète emporte les voisins.',
    rule: 'Les marques opposées explosent au contact et persistent par le Nen post-mortem.',
    cost: 'Une marque de Soleil et une marque de Lune',
  },
  'order-stamp': {
    name: 'Order Stamp',
    action: 'Tamponner les pantins de la page',
    instruction:
      'Tamponnez jusqu’à 20 blocs inertes pourvus d’une tête ; recliquez sur un bloc marqué pour le verrouiller en rouge, et dès qu’un pantin est verrouillé le clic suivant ailleurs devient l’ordre que les verrouillés exécutent.',
    rule: 'Le tampon contrôle des pantins en tant qu’objets, jamais des êtres que son utilisateur considère vivants.',
    cost: 'Uniquement des corps inanimés de la page',
  },
  'convert-hands': {
    name: 'Convert Hands',
    action: 'Marquer la première identité',
    instruction:
      'Sélectionnez deux éléments pour échanger leur identité visible tout en conservant leurs destinations et leur comportement d’origine.',
    rule: 'Les marques de la main gauche et de la main droite échangent les apparences sans échanger la personne qui se trouve dessous.',
    cost: 'Deux identités marquées',
  },
  'love-dial-6700': {
    name: 'Love Dial 6700',
    action: 'Prendre un relevé d’affinité',
    instruction:
      'Composez depuis une zone pour savoir seulement si le partenaire idéal est à portée ; le combiné refuse ensuite jusqu’à ce que vous bougiez, et il n’a que six appels par jour.',
    rule: 'L’outil de divination en forme de téléphone guide son utilisateur vers la personne désirée à travers des relevés de compatibilité changeants.',
    cost: 'Les relevés répétés affinent la direction',
  },
  'lovely-ghostwriter': {
    name: 'Lovely Ghostwriter',
    action: 'Choisir un sujet de prophétie',
    instruction:
      'Sélectionnez un sujet porteur d’un nom, d’une date et d’un type ; le premier quatrain est toujours son passé, et les liens annoncés deviennent des routes.',
    rule: 'L’écriture automatique angélique prédit l’avenir immédiat de la cible en vers énigmatiques, tout en lui cachant sa propre prophétie.',
    cost: 'Informations sur la cible et support écrit',
  },
  'gallery-fake': {
    name: 'Gallery Fake',
    action: 'Copier un objet visible',
    instruction:
      'Cliquez un élément de la page pour poser à côté un double inerte d’apparence parfaite : la copie ne répond à rien de ce que fait l’original.',
    rule: 'Gallery Fake crée des copies exactes, privées des qualités vivantes et des pouvoirs de l’original.',
    cost: 'Les copies disparaissent au bout de vingt-quatre heures',
  },
  'black-voice': {
    name: 'Black Voice',
    action: 'Planter une antenne',
    instruction:
      'Plantez les deux antennes dans des boutons ou des liens, puis cliquez n’importe où ; l’ordre part dans l’une des deux et ne dit jamais laquelle.',
    rule: 'L’antenne accorde un contrôle total à distance jusqu’à son retrait ou la destruction de la cible.',
    cost: 'Une antenne et un contrôleur',
  },
  'double-machine-gun': {
    name: 'Double Machine Gun',
    action: 'Ouvrir le feu',
    instruction:
      'Chaque clic arrose la cible et tout ce qui se tient à côté d’elle ; les constructions de Nen n’arrêtent pas les balles.',
    rule: 'Les bouts de doigts sectionnés émettent une salve puissante et soutenue dont la force récompense l’engagement.',
    cost: 'Aura émise en continu',
  },
  'hanzo-skill-4': {
    name: 'Technique n° 4 de Hanzo',
    action: 'Projeter le double',
    instruction:
      'Envoyez le double hors d’une section et il traverse tout ; toucher le corps endormi qu’il a laissé derrière lui le ramène aussitôt.',
    rule: 'Hanzo contrôle un double capable de traverser les murs et de maîtriser une personne. Déranger son corps endormi interrompt la projection.',
    cost: 'Un corps inconscient et immobile',
  },
  'biohazard-hinrigh': {
    name: 'Biohazard',
    action: 'Animer un objet',
    instruction:
      'Cliquez un objet non vivant pour l’animer quelques secondes plus tard en lui gardant sa fonction ; dix petits corps par jour, deux grands, et l’aura est épuisée.',
    rule: 'Les machines et les objets touchés deviennent des animaux vivants sans perdre leurs propriétés pratiques.',
    cost: 'Contact direct avec un objet',
  },
  'illumi-needle-people': {
    name: 'Hommes-aiguilles',
    action: 'Enfoncer une aiguille de contrôle',
    instruction:
      'Percez un élément avec une aiguille et un ordre ; il exécute cet ordre jusqu’à s’y consumer, et survit estropié.',
    rule: 'Les aiguilles écrasent l’autonomie et font des gens des pantins jetables, jusqu’à l’épuisement ou la mort.',
    cost: 'Une aiguille par pantin',
  },
  'surveillance-paper-dolls': {
    name: 'Poupées de papier espionnes',
    action: 'Déployer un observateur de papier',
    instruction:
      'Attachez des poupées de papier à des sections ; elles comptent et rapportent chaque changement du DOM survenant à l’intérieur de leur cible.',
    rule: 'De minuscules figurines de papier écoutent à distance et relaient l’activité à leur utilisateur.',
    cost: 'Un observateur de papier par zone',
  },
  'dance-of-the-serpents-bite': {
    name: 'Danse de la morsure du serpent',
    action: 'Commencer la danse de papier',
    instruction:
      'Le premier confetti se fiche exactement à l’endroit cliqué ; toutes les salves suivantes convergent vers cette même plaie, où que vous visiez.',
    rule: 'Un éventail dirige des confettis de papier tranchants, capables de suivre et d’entailler une cible choisie.',
    cost: 'Essaim de papier maintenu',
  },
  'leorio-remote-punch': {
    name: 'Coup de poing à distance',
    action: 'Choisir un impact à distance',
    instruction:
      'Frappez un élément et l’aura court le long de sa surface pour ressortir sous un autre élément de cette même surface ; frappez encore pour un autre poing.',
    rule: 'L’aura voyage à travers une surface et reproduit le coup de poing en un point distant.',
    cost: 'Une surface continue et de l’aura émise',
  },
  'luini-spatial-teleportation': {
    name: 'Téléportation spatiale',
    action: 'Ouvrir la pièce cachée',
    instruction:
      'Envoyez des sections dans la pièce cachée, qui ne s’ouvre que depuis une section n’ayant qu’une seule sortie ; desceller cette section la consume définitivement.',
    rule: 'Luini traverse les murs vers un espace privé relié, mais doit respecter les points d’entrée qu’il a marqués.',
    cost: 'Frontière préparée et itinéraire de retour',
  },
  'nen-stitches': {
    name: 'Suture au fil de Nen',
    action: 'Choisir le premier bord déchiré',
    instruction:
      'Cousez deux sections ensemble — plus le fil est court, plus la couture est solide — ou cousez une section à elle-même pour lui remettre ce qui lui a été retiré.',
    rule: 'Des fils d’aura rattachent les chairs sectionnées avec une vitesse et une précision exceptionnelles.',
    cost: 'Longueur du fil et précision',
  },
  'melody-enchanting-music': {
    name: 'Musique envoûtante',
    action: 'Jouer la première note',
    instruction:
      'Jouez trois notes et toutes les autres sections cessent de remarquer quoi que ce soit pendant trois minutes, quel que soit leur nombre à l’écoute.',
    rule: 'La musique porte l’aura directement jusqu’aux auditeurs, les apaise et façonne leur état émotionnel.',
    cost: 'Interprétation continue et audition',
  },
  contagion: {
    name: 'Contagion',
    action: 'Créer un membre de niveau un',
    instruction:
      'Infectez un membre au niveau 0, puis dirigez-le sur des cibles : une cible ordinaire vaut 1, un personnage 10, un titre 50, un pouvoir en coûte 20 et le Membre Zéro en vaut 100.',
    rule: 'Les membres gagnent des niveaux par le meurtre et débloquent des pouvoirs à certains seuils, tandis que l’infection ne se transmet que par le baiser de Morena.',
    cost: 'Appartenance, cibles et niveaux croissants',
  },
  'ripper-cyclotron': {
    name: 'Ripper Cyclotron',
    action: 'Choisir une cible et armer le bras',
    instruction:
      'Enroulez le bras sur une cible, puis frappez-en une autre ; en dessous de quatre tours il ne se passe rien, au-delà de sept les passants sont emportés aussi.',
    rule: 'Chaque tour complet du bras augmente l’aura concentrée dans le coup suivant.',
    cost: 'Temps d’armement visible',
  },
  'pain-packer': {
    name: 'Pain Packer',
    action: 'Empaqueter un coup',
    instruction:
      'Cliquez sur ce qui fonctionne encore pour encaisser le coup : l’emballage scelle ses commandes et les garde, et rien ne revient avant que Rising Sun ne l’ouvre.',
    rule: 'L’armure empaquette les dégâts que Feitan a déjà subis au lieu de les soigner ; plus elle en garde, plus la forme libérée a à dépenser.',
    cost: 'Les dégâts déjà subis · rien n’est rendu avant l’ouverture',
  },
  'rising-sun': {
    name: 'Rising Sun',
    action: 'Libérer la chaleur gardée',
    instruction:
      'Cliquez là où le soleil doit se lever : son rayon vaut ce que Pain Packer avait empaqueté, et tout ce qu’il attrape est rouvert.',
    rule: 'La chaleur est proportionnelle aux dégâts gardés et ne distingue personne : ce qui se tient près de la cible brûle avec elle.',
    cost: 'Tous les coups empaquetés, dépensés d’un coup',
  },
  'rihan-predator': {
    name: 'Prédateur',
    action: 'Commencer l’analyse d’une cible',
    instruction:
      'Consultez trois fois un même Hatsu répertorié par vous-même ; Prédateur le contre ensuite partout où il est porté, au prix de tout votre Nen pendant quarante-huit heures.',
    rule: 'Prédateur devient plus fort et plus spécialisé à mesure que Rihan déduit correctement les conditions d’un pouvoir ennemi.',
    cost: 'Analyse juste · faible face à l’inconnu',
  },
  'saiyu-priest-staff': {
    name: 'Bâton du moine',
    action: 'Planter le bâton',
    instruction:
      'Plantez le bâton et allongez-le : chaque poussée atteint un corps de plus le long de la rangée.',
    rule: 'Le bâton invoqué s’allonge et frappe avec force à courte et moyenne portée.',
    cost: 'Un seul bâton contrôlé',
  },
  'saiyu-three-monkeys': {
    name: 'Les Trois Singes',
    action: 'Sceller la vue',
    instruction:
      'Chaque clic scelle la vue, puis l’ouïe, puis la parole sur tout le site ; le quatrième libère les trois sens.',
    rule: 'Trois singes de Nen privent la cible de la vue, de l’ouïe et de la parole lorsque leurs attaques portent.',
    cost: 'Trois frappes sensorielles réussies',
  },
  blinky: {
    name: 'Blinky',
    action: 'Nommer quelque chose à aspirer',
    instruction:
      'Nommez et aspirez du contenu non vivant ; le Nen refuse d’entrer, ce qui révèle les pièges, et une cible vivante se voit plutôt extraire les effets étrangers qu’elle porte.',
    rule: 'Blinky aspire toute matière non vivante que Shizuku nomme, sauf les constructions de Nen et ce qu’elle considère vivant.',
    cost: 'Cible déclarée non vivante',
  },
  'silent-majority': {
    name: 'Silent Majority',
    owner: 'Assassin inconnu',
    action: 'Constituer le champ de dix cibles',
    instruction:
      'Marquez dix cibles de la page pour y dissimuler l’utilisateur ; quatre serpents drainent ensuite la victime suivante, les autres restant suspects.',
    rule: 'La malédiction exige une portée de dix personnes, tue par quatre serpents et se retourne contre son porteur si elle est levée sans victime.',
    cost: 'Dix cibles proches · une victime obligatoire',
  },
  'theta-aura-projectile': {
    name: 'Projectile d’aura',
    action: 'Choisir un élève en Zetsu',
    instruction:
      'Sélectionnez une cible pour sceller son action en Zetsu ; rester parfaitement immobile trois secondes la rétablit après le tir contrôlé.',
    rule: 'Theta tire un projectile d’aura contrôlé pour vérifier si un élève parvient à maintenir un Zetsu complet sous pression.',
    cost: 'Trois secondes de concentration sans faille',
  },
  'snake-arm': {
    name: 'Bras-serpent',
    action: 'Choisir quelque chose à immobiliser',
    instruction:
      'Enroulez le bras trois fois pour le serrer — la cible est bloquée dès le deuxième tour — et un quatrième contact relâche tout d’un coup.',
    rule: 'Gel transforme partiellement son bras en serpent, capable d’immobiliser instantanément une cible du niveau des Zodiaques.',
    cost: 'Transformation partielle maintenue',
  },
  'bird-manipulation': {
    name: 'Manipulation des oiseaux',
    action: 'Confier un message à la volée',
    instruction:
      'Affectez des oiseaux à des éléments de la page ; chaque pigeon rapporte un message lisible dans le panneau de livraison de la volée.',
    rule: 'Des centaines d’oiseaux contrôlés peuvent livrer des documents avec précision sur une vaste zone.',
    cost: 'Un oiseau contrôlé par message',
  },
  'transport-portals': {
    name: 'Portails de transport',
    action: 'Charger la cargaison au relais un',
    instruction:
      'Chargez des sections et faites-les avancer par trois étapes de relais visibles jusqu’à un stockage de transport récupérable, sans téléportation.',
    rule: 'Le pouvoir transporte une cargaison limitée entre les relais de l’expédition, mais ne peut explicitement pas la téléporter.',
    cost: 'Faible capacité · transport par étapes',
  },
  'yomotsu-hegui': {
    name: 'Yomotsu Hegui',
    action: 'Choisir la cible de toute une vie',
    instruction:
      'Nommez la cible, conservez un objet qui lui est lié, puis accomplissez cinq rites sur cet objet ; la distance décide du délai et le cinquième achève l’utilisateur.',
    rule: 'Des années de fixation, un objet lié, des cendres, la proximité et le suicide donnent leur force à une malédiction post-mortem visant une seule cible.',
    cost: 'Longue préparation · objet lié · la vie de l’utilisateur',
  },
  'holy-chain': {
    name: 'Chaîne sacrée',
    action: 'Choisir quelque chose de blessé',
    instruction:
      'Refermez une plaie en deux passages ; un contenu intact ne donne rien sur quoi la croix puisse travailler.',
    rule: 'La chaîne du pouce, terminée par une croix, accélère la guérison naturelle et atteint sa pleine efficacité pendant Emperor Time.',
    cost: 'Aura de renforcement · plus forte sous Emperor Time',
  },
  'judgment-chain': {
    name: 'Chaîne du jugement',
    action: 'Choisir le sujet du contrat',
    instruction:
      'Plantez l’enjeu dans un sujet et déclarez-lui jusqu’à deux règles ; toucher autre chose constitue la violation.',
    rule: 'La chaîne implantée ne perce le cœur que lorsque la règle déclarée est violée en connaissance de cause.',
    cost: 'Emperor Time · règle explicite · sanction mortelle',
  },
  'stealth-dolphin': {
    name: 'Stealth Dolphin',
    action: 'Analyser un pouvoir volé',
    instruction:
      'Faites exposer ce que Steal Chain a déjà pris, puis prêtez-le à un destinataire ; le prêt est consommé en un seul usage et éveille l’aura d’un non-utilisateur.',
    rule: 'Le dauphin n’existe que pendant Emperor Time, explique le pouvoir capturé et ouvre les nœuds d’aura d’un non-utilisateur quand le prêt est consommé.',
    cost: 'Emperor Time reste actif jusqu’à l’usage du pouvoir chargé',
  },
  'moonlight-act': {
    name: 'Moonlight Act',
    action: 'Choisir le premier signataire',
    instruction:
      'Expliquez les termes, la durée, la récompense et la sanction, puis recueillez deux signatures volontaires. Le pacte montré récompense son respect par un usage de Moonlight Act et punit sa violation par une semaine de Zetsu.',
    rule: 'Seul un accord volontaire aux termes explicites peut être récompensé ou puni par le contrat de manipulation.',
    cost: 'Consentement mutuel · durée et sanction déclarées',
  },
  'body-and-soul': {
    name: 'Body and Soul',
    action: 'Interroger et frapper une cible',
    instruction:
      'Posez la question une fois et frappez ; continuez de frapper la même cible et sa propre voix développe la réponse qu’elle a déjà donnée.',
    rule: 'La voix émise par le corps répond sincèrement à la question, même quand la cible consciente ment ou se tait.',
    cost: 'Un coup direct après une question claire',
  },
  'bloody-mary': {
    name: 'Bloody Mary',
    action: 'Libérer la première goutte de sang',
    instruction:
      'Libérez une goutte et laissez-la faire : elle rapporte ses trouvailles d’elle-même au fil des minutes suivantes, puis sèche en les emportant avec elle.',
    rule: 'Seul le sang de Zakuro peut être manipulé ; les gouttelettes autonomes pourvues d’un œil expirent au bout de trente à quarante minutes environ.',
    cost: 'Plaie ouverte · réserve de sang emportée · temps de recherche limité',
  },
  lsdf: {
    name: 'Bataille d’esprits : LSDF',
    action: 'Établir la juridiction de la planque',
    instruction:
      'Désignez la planque, puis postez un garde numéroté sur tout intrus qui s’y trouve : il ne peut rien faire, et rien ne peut lui être fait.',
    rule: 'Les gardes invincibles n’agissent que dans la planque de Morena, après que Yokotani a identifié les intrus illégitimes ; ils expulsent mais ne blessent pas.',
    cost: 'Morena présente · planque uniquement · infraction déclarée',
  },
  'damage-sweet-home': {
    name: 'Damage : Sweet Home',
    action: 'Absorber à droite, transférer à gauche',
    instruction:
      'Au moment du coup, touchez avec la main droite l’objet ou la personne qui subit les dégâts et avec la gauche leur destinataire. Si Terebellum est directement blessé, seule la main gauche est nécessaire.',
    rule: 'Les dégâts sont transférés, jamais effacés. Si la main droite les absorbe tandis que la gauche ne touche rien, la main gauche les subit.',
    cost: 'Contacts simultanés au moment des dégâts',
  },
  'voconte-hideout-doors': {
    name: 'Door',
    action: 'Relier les huisseries',
    instruction:
      'Franchissez le seuil dans son sens de déclenchement : la personne est transportée, y compris un entrant involontaire. Le seuil de retour change son orientation.',
    rule: 'Les armes lancées et les constructions de Nen montrées ne sont pas transportées. Les conditions complètes d’installation et de sélection restent inconnues.',
    cost: 'Huisseries préparées ; coût canonique complet inconnu',
  },
  'padaille-weapon-transformation': {
    name: 'Je viens te chercher',
    action: 'Frapper avec ce que le bras est devenu',
    instruction:
      'Frappez une cible et voyez ce qu’est devenu le bras : un marteau l’enfonce dans le sol, une perceuse y perce un trou, une hache la coupe en deux.',
    rule: 'Le bras prend l’une des trois formes au hasard — Padaille change son propre corps en outils qu’il connaît plutôt que d’invoquer un équipement, mais il ne choisit pas laquelle répond.',
    cost: 'Membre transformé · aucun mot à dire sur la forme',
  },
  'camilla-guardian-coercion': {
    name: 'Coercition de la bête gardienne de Camilla',
    action: 'Sonder la première condition inconnue',
    instruction:
      'Réalisez trois contacts à condition inconnue sur une même cible ; le troisième contact capture son contrôle et permet de la commander à distance.',
    rule: 'La manipulation totale de la bête est confirmée, mais ses conditions réelles d’activation restent volontairement inconnues.',
    cost: 'Conditions inconnues · représentées par trois contacts non résolus',
  },
  'zhanglei-guardian-coins': {
    name: 'Pièces de la bête gardienne',
    action: 'Frapper une pièce de valeur un',
    instruction:
      'Revenez sur le même détenteur pour multiplier la pièce par dix et finir par l’éveiller ; donner la pièce à quelqu’un d’autre la remet à 1 et efface ce qui était accumulé.',
    rule: 'Une pièce est produite chaque jour, accumule du Nen au fil du temps et retombe à la valeur un dès que son propriétaire change.',
    cost: 'Longue accumulation · le transfert remet la valeur à zéro',
  },
  'tserriednich-guardian-lie-marks': {
    name: 'Transformation aux trois mensonges',
    action: 'Détecter le premier mensonge',
    instruction:
      'La bête juge chaque réponse et ne marque que celles qu’elle lit comme des mensonges : une entaille, puis un avertissement infecté, puis quelque chose qui n’est plus soi.',
    rule: 'Chaque mensonge aggrave la malédiction, et le troisième transforme le menteur en quelque chose qui n’est plus humain.',
    cost: 'Trois mensonges dits en présence de Tserriednich',
  },
  'tubeppa-guardian-synthesis': {
    name: 'Synthèse pharmaceutique collaborative',
    action: 'Choisir le partenaire de recherche',
    instruction:
      'Choisissez deux composants qui collaborent : deux porteurs d’itinéraires donnent un raccourci, deux porteurs de matière donnent une révélation, et une paire mal assortie donne un lot inerte.',
    rule: 'La bête productrice de substances exige un partenaire coopérant et peut créer de nombreux effets dont les limites restent inconnues.',
    cost: 'Alliance active · deux composants coopérants',
  },
  'tyson-guardian-eye-wogs': {
    name: 'Têtards-yeux',
    action: 'Attacher un têtard-œil à un lecteur',
    instruction:
      'Attachez un têtard-œil à un lecteur : il prélève une commande et rend du bonheur en proportion de ce qui a été lu ; demander deux fois brise le seul tabou.',
    rule: 'La profondeur de l’engagement dans le Livre de Tyson détermine le bonheur rendu, tandis que violer son unique tabou attire la punition.',
    cost: 'Exposition au Livre · prélèvement d’aura continu',
  },
  'luzurus-guardian-desire-trap': {
    name: 'Piège à désir',
    action: 'Lire le désir de la cible',
    instruction:
      'Lisez une cible et la bête matérialise son désir en appât ; la coercition ne commence qu’une fois l’appât accepté.',
    rule: 'La bête matérialise ce que sa victime désire et n’applique sa manipulation pseudo-coercitive qu’après acceptation de l’appât.',
    cost: 'Désir connu · appât satisfait volontairement',
  },
  'salesale-guardian-smoke': {
    name: 'Fumée d’aura diffuse',
    action: 'Libérer le premier nuage de fumée',
    instruction:
      'Exposez les sections voisines de façon répétée ; les commandes converties rejoignent un panneau qui s’étend et oriente les visiteurs vers Salé-salé.',
    rule: 'Une fumée coercitive de faible intensité gagne des sympathies au fil des heures, crée des émetteurs secondaires et échoue contre qui retient son souffle.',
    cost: 'Exposition prolongée · fumée d’aura respirable',
  },
  'momoze-guardian-solicitation': {
    name: '« Tu es libre ? »',
    action: 'Demander « Tu es libre ? »',
    instruction:
      'Interrogez une cible et retouchez-la pour répondre oui ; toute cible restée sans réponse continue d’être harcelée, et un seul corps peut être occupé à la fois.',
    rule: 'Seule une réponse affirmative laisse l’araignée entrer dans l’oreille et manipuler la victime avec sa propre aura.',
    cost: 'Sollicitation répétée · oui explicite · lourde fatigue de l’hôte',
  },
  'marayam-guardian-isolation': {
    name: 'Isolement de la salle 1013',
    action: 'Isoler la pièce protégée',
    instruction:
      'Isolez la pièce réelle, puis regardez quiconque, à l’extérieur, tente de l’atteindre et arrive dans une copie vide à la place.',
    rule: 'Les occupants peuvent quitter la pièce réelle, mais les personnes extérieures et les anciens occupants n’atteignent qu’un double spatial vide.',
    cost: 'Pièce protégée · frontière perceptive à sens unique',
  },
}

/** The one-line signature the effect layer prints under the active technique. */
export const hatsuManifestationFr: Record<HatsuInteractionKind, string> = {
  'postmortem-host-succession': 'Manteau d’hôte de la lignée Bohemian',
  'ability-lending': 'Sceau de transfert Stand By Me',
  decipher: 'Portable conjuré et ses menus',
  elastic: 'Filament de gomme élastique',
  disguise: 'Feuille de texture truquée',
  scarlet: 'Yeux écarlates',
  'chain-rule': 'Chaîne-seringue de l’index',
  'chain-bind': 'Chaîne d’entrave du majeur',
  dowsing: 'Pendule de divination',
  enhance: 'Manteau de Ren royal',
  growth: 'Pousse d’erigeron',
  vehicle: 'Coque transformée à cinq places',
  scout: 'Insecte volant (Aura bleue)',
  tribunal: 'Carton de pénalité Cross Game',
  curse: 'Tache de naissance sacrificielle',
  inherit: 'Paume à quatre étoiles',
  blast: 'Choc de paume comprimé',
  surveillance: 'Chouette Secret Window',
  capture: 'Carte d’acquisition Culdcept',
  future: 'Cadre du futur parallèle',
  arrow: 'Flèche d’âme de Grimmel',
  guardian: 'Double post-mortem de Kacho',
  portal: 'Porte Magical Worm',
  resurrection: 'Bête de représailles féline',
  poetry: 'Vers de haïku matérialisé',
  restoration: 'Aura de massage de Cookie',
  transformation: 'Sceau du vrai corps de Biscuit',
  rhythm: 'Rythme de combat du Prologue',
  impact: 'Sphère écrasante de Jupiter',
  mimicry: 'Masque de guerre Metamorphosen',
  theft: 'Livre du secret du bandit',
  bookmark: 'Marque-page Double Face',
  devour: 'Morsure d’Indoor Fish',
  pocket: 'Ballot de Fun Fun Cloth',
  teleport: 'Croix de déplacement de Chrollo',
  polarity: 'Marques du Soleil et de la Lune',
  command: 'Sceau à pantins Order Stamp',
  'identity-swap': 'Paumes de Convert Hands',
  divination: 'Combiné Love Dial',
  prophecy: 'Plume du ghostwriter',
  clone: 'Double Gallery Fake',
  puppet: 'Antenne Black Voice',
  barrage: 'Salve d’aura des doigts sectionnés',
  projection: 'Double astral de Hanzo',
  animate: 'Animal-machine Biohazard',
  needle: 'Épingle d’homme-aiguille',
  'paper-spy': 'Poupée de papier espionne',
  shred: 'Confettis de papier du serpent',
  'remote-strike': 'Poing surgissant de la surface',
  spatial: 'Trappe de la pièce cachée de Luini',
  stitch: 'Sutures d’aura de Machi',
  melody: 'Partition d’aura de Melody',
  infection: 'Marque de niveau de Contagion',
  windup: 'Rotation du bras du Cyclotron',
  predator: 'Bête de contre-attaque Prédateur',
  staff: 'Bâton de moine extensible',
  senses: 'Trois singes des sens',
  vacuum: 'Bouche aspirante de Blinky',
  snakes: 'Serpents de Silent Majority',
  'training-shot': 'Tir d’aura faible de Theta',
  serpent: 'Bras-serpent transformé de Gel',
  flock: 'Volée de livraison de Cluck',
  relay: 'Relais de transport de Tokarine',
  'postmortem-curse': 'Malédiction de cendres Yomotsu Hegui',
  healing: 'Croix de la chaîne sacrée',
  'heart-vow': 'Lame du jugement au cœur',
  'ability-loan': 'Stealth Dolphin',
  contract: 'Sceau du contrat Moonlight',
  'truth-punch': 'Voix sincère du corps',
  'blood-search': 'Gouttelettes de sang à œil',
  'legal-defense': 'Gardes numérotés du LSDF',
  'damage-transfer': 'Ligne de transfert Sweet Home',
  'door-network': 'Porte de planque de Voconte',
  'weapon-body': 'Corps-arme de Padaille',
  'coercive-beast': 'Méduse coercitive de Camilla',
  'coin-growth': 'Pièce de Nen de Zhang Lei',
  'lie-marks': 'Plaie faciale des trois mensonges',
  'drug-synthesis': 'Fiole de synthèse de Tubeppa',
  'aura-levy': 'Têtard-œil de Tyson',
  'desire-trap': 'Appât à désir de Luzurus',
  'diffusive-smoke': 'Fumée d’aura de Salé-salé',
  solicitation: 'Souris solliciteuse de Momoze',
  'room-isolation': 'Pièce dupliquée de Marayam',
  'pain-armour': 'Emballage de Pain Packer',
  'sun-flare': 'Sphère de Rising Sun',
}
