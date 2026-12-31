export const messagesBohemianRhapsody = {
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
    rule: 'La mort du porteur déclenche la malédiction préparée. Son effet précis et la mort de la cible ne sont pas confirmés.',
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
    instruction: 'Visez un élément de la paume gauche pour reproduire le geste interrompu.',
    rule: 'La tentative de Vincent est interrompue. Son effet et sa portée restent inconnus.',
    cost: 'Aura émise inconnue',
  },

  'secret-window': {
    name: 'Secret Window',
    action: 'Attacher la chouette',
    instruction:
      'Attachez une chouette à un personnage de la carte pour garder un flux en direct et révéler les déplacements ou la mort consignés au chapitre suivant. Appuyez sur R pour choisir le hibou envoyé : libre dans le vaisseau, sur votre épaule, ou lâché sans visée.',
    rule: 'Un hibou écoute à travers les cloisons, un autre suit une personne après contact. La fonction du troisième reste inconnue. Le tirage et les durées sont propres au jeu.',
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
      'Sélectionnez une section et gardez Cookie active trois secondes pour simuler trente minutes de massage.',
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
}
