// Pair each observation with what that particular witness can establish at
// this point in the chapter. Keep a shared note where only the group is shown.
type Pair = [fr: string, en: string]
export const perspectives: Record<string, Record<string, Pair>> = {
  'nen-lessons.1': {
    furykov: [
      'Furykov peut déjà rapporter à Benjamin dans quelles conditions Kurapika emploiera la force.',
      'Furykov can already report to Benjamin when Kurapika will use force.',
    ],
    belerainte: [
      'Pour son rapport à Marayam, Belerainte a une première règle à retenir. Franchir la ligne peut coûter sa place à un élève.',
      'Belerainte has a first rule to report to Marayam. Crossing the line can cost a student their place.',
    ],
    longhi: [
      'Les deux semaines promises par Kurapika sont aussi le délai dont Longhi dispose pour négocier.',
      'The two weeks Kurapika promises are also Longhi’s window to negotiate.',
    ],
    myuhan: [
      'Kurapika promet de former même les plus lents en deux semaines. Pour Myuhan, c’est une question de survie.',
      'Kurapika promises to teach even the slowest learners in two weeks. For Myuhan, that deadline is a matter of survival.',
    ],
    yuri: [
      'Yuri est venue sans formation au combat. Une fois la ligne franchie, Kurapika peut agir sans sommation.',
      'Yuri has no combat training. Beyond the line, Kurapika may act without warning.',
    ],
  },
  'nen-lessons.2': {
    barrigen: [
      'Belerainte, qui représente Marayam avec Barrigen, vient de se déclarer. Barrigen garde la main baissée.',
      'Belerainte, Marayam’s other delegate, has just spoken up. Barrigen keeps his hand down.',
    ],
    loberry: [
      'Ni Loberry ni Yuri ne lèvent la main pour la délégation de Kacho.',
      'Neither Loberry nor Yuri raises a hand for Kacho’s delegation.',
    ],
    tenftory: [
      'Parmi les hommes que Tenftory doit surveiller, seul Furykov se déclare.',
      'Of the men Tenftory is watching, only Furykov speaks up.',
    ],
    longhi: [
      'Longhi laisse passer la question de Kurapika sans lever la main.',
      'Longhi lets Kurapika’s question pass without raising a hand.',
    ],
  },
  'silent-majority.0': {
    barrigen: [
      'Barrigen est parmi les élèves auxquels Loberry tente de montrer quelque chose.',
      'Barrigen is among the students Loberry is trying to show something to.',
    ],
    yuri: [
      'Yuri peut suivre le doigt de sa collègue. Elle ne distingue rien au bout.',
      'Yuri can follow her colleague’s pointing finger. She sees nothing there.',
    ],
    belerainte: [
      'Même avec sa maîtrise du Nen, Belerainte ne voit pas ce que Loberry lui montre.',
      'Even with his Nen training, Belerainte cannot see what Loberry points to.',
    ],
  },
  'silent-majority.1': {
    kurapika: [
      'Kurapika peut situer la cible de l’attaque. La position de l’utilisateur lui échappe.',
      'Kurapika can locate the target of the attack. He still cannot locate the user.',
    ],
    loberry: [
      'Loberry a vu la poupée avant que les gardes remarquent le blanc autour du cou de Barrigen.',
      'Loberry saw the doll before the guards noticed the white shape around Barrigen’s neck.',
    ],
    belerainte: [
      'C’est Barrigen, l’autre envoyé de Marayam, qui est pris pour cible.',
      'The target is Barrigen, Marayam’s other envoy.',
    ],
  },
  'silent-majority.2': {
    loberry: [
      'Loberry peut décrire la poupée. Elle n’a toujours personne à désigner comme responsable.',
      'Loberry can describe the doll. She still cannot point to whoever is responsible.',
    ],
    barrigen: [
      'Les quatre créatures frappent Barrigen ensemble. Une seule aurait mis quarante-quatre secondes.',
      'All four creatures attack Barrigen at once. One alone would have taken forty-four seconds.',
    ],
    belerainte: [
      'Des deux délégués envoyés par Marayam, seul Belerainte reste debout.',
      'Of the two delegates Marayam sent, only Belerainte is still standing.',
    ],
  },
  'silent-majority.3': {
    kurapika: [
      'Kurapika a deux témoignages à confronter. Yuri et Loberry regardaient dans la même direction.',
      'Kurapika has two accounts to compare. Yuri and Loberry were looking the same way.',
    ],
  },
  'silent-majority.4': {
    belerainte: [
      'Seul représentant de Marayam encore en cours, Belerainte doit examiner l’aura des autres élèves.',
      'Now Marayam’s sole delegate in class, Belerainte has to examine the other students’ aura.',
    ],
    loberry: [
      'Loberry a vu quelque chose que deux utilisateurs déclarés du Nen n’ont pas vu.',
      'Loberry saw something that two admitted Nen users could not see.',
    ],
    yuri: [
      'Yuri a un exemple tout proche des limites de la vue. Loberry et elle n’ont pas vu la même chose.',
      'Yuri has a firsthand example of the limits of sight. She and Loberry saw different things.',
    ],
    longhi: [
      'Longhi n’a pas levé la main au premier cours. Le contrôle de l’aura revient aux deux volontaires.',
      'Longhi kept her hand down in the first lesson. The two volunteers will check the students’ aura.',
    ],
  },
  'silent-majority.6': {
    belerainte: [
      'Belerainte s’est déjà déclaré utilisateur du Nen devant ces mêmes délégués qui en réclament la preuve.',
      'Belerainte has already declared his Nen training to the very delegates demanding proof.',
    ],
    danjin: [
      'Danjin a perdu Myuhan, l’autre envoyé de Tserriednich. Le délai imposé par leur prince court toujours.',
      'Danjin has lost Myuhan, Tserriednich’s other envoy. Their prince’s deadline still stands.',
    ],
  },
  'silent-majority.7': {
    belerainte: [
      'Chargé de contrôler l’aura des élèves, Belerainte peut aussi constater l’effet du prêt sur la graine.',
      'Tasked with checking the students’ aura, Belerainte can also see the effect of the loan on the seed.',
    ],
    maor: [
      'Maor peut rapporter à Tubeppa que la graine a germé dans les mains d’une élève de Kacho.',
      'Maor can report to Tubeppa that the seed sprouted in the hands of one of Kacho’s students.',
    ],
  },
  'camilla.1': {
    'prince-camilla': [
      'Camilla revient à la vie grâce à la force vitale de celui qui vient de la tuer.',
      'Camilla returns to life on the life force of the man who just killed her.',
    ],
    musse: [
      'En tuant la princesse, Musse a lui-même déclenché la capacité qui le prend pour cible.',
      'By killing the prince, Musse himself triggered the ability that targets him.',
    ],
  },
  'camilla.2': {
    'prince-camilla': [
      'Camilla a franchi la porte de Benjamin. C’est à présent elle qui tient l’arme.',
      'Camilla has made it through Benjamin’s door. She is now the one holding the gun.',
    ],
    furykov: [
      'Furykov peut intervenir dans le salon. Les premiers tirs ont eu lieu dehors.',
      'Furykov can intervene in the lounge. The first shots were fired outside.',
    ],
  },
  'luini.1': {
    luini: [
      'La cible de Luini est l’escorte qui accompagne la Brigade à l’entrepôt.',
      'Luini’s target is the escort accompanying the Troupe to the warehouse.',
    ],
    'nobunaga-hazama': [
      'Nobunaga a trouvé le poste vide. Il a maintenant une piste à l’entrée de l’entrepôt.',
      'Nobunaga found the post empty. He now has a lead at the warehouse entrance.',
    ],
  },
  'luini.2': {
    'nobunaga-hazama': [
      'Depuis le sol, Nobunaga peut voir où débouche le passage. Son point de départ reste inconnu.',
      'From below, Nobunaga can see where the passage opens. Its starting point remains unknown.',
    ],
  },
  'melody.0': {
    'prince-kacho': [
      'Kacho a la durée du solo pour gagner le couloir avec sa sœur.',
      'Kacho has the length of the solo to reach the corridor with her sister.',
    ],
    'prince-fugetsu': [
      'Fugetsu quitte le public avec Kacho. Melody reste derrière elles, sur scène.',
      'Fugetsu leaves the audience with Kacho. Melody stays behind on stage.',
    ],
  },
  'melody.2': {
    'prince-fugetsu': [
      'De l’autre côté de la porte, Fugetsu a perdu de vue sa sœur et la capsule.',
      'Beyond the door, Fugetsu has lost sight of her sister and the pod.',
    ],
  },
  'theta.0': {
    theta: [
      'Theta a deux repères pour son exercice, la pendule et la bête du prince.',
      'Theta has two things to watch during the exercise, the clock and the prince’s beast.',
    ],
    'prince-tserriednich': [
      'Les yeux fermés, Tserriednich ne peut plus suivre les gestes de Theta du regard.',
      'With his eyes shut, Tserriednich can no longer watch Theta’s movements.',
    ],
  },
  'theta.2': {
    theta: [
      'Theta vient de voir le prince tomber. Les gardes le découvrent debout.',
      'Theta just saw the prince fall. The guards find him standing.',
    ],
    'prince-tserriednich': [
      'Lorsque Salkov entre, Tserriednich ne porte aucune blessure visible.',
      'When Salkov enters, Tserriednich has no visible injury.',
    ],
  },
  'room-3101.1': {
    tassi: [
      'Tassi a franchi une seule porte. Ses compagnons restés dans le couloir ne le voient déjà plus.',
      'Tassi has crossed a single threshold. Those still in the corridor have already lost sight of him.',
    ],
  },
  'room-3101.2': {
    tassi: [
      'C’est Terebellum qui déplace le corps de Tassi à partir de la porte.',
      'From the doorway on, it is Terebellum who moves Tassi’s body.',
    ],
  },
  'heil-ly.0': {
    'hinrigh-biganduffno': [
      'En entrant par la salle de bains, Hinrigh évite le seuil qui a piégé Tassi.',
      'By entering through the bathroom, Hinrigh avoids the threshold that trapped Tassi.',
    ],
    'nobunaga-hazama': [
      'Nobunaga atteint l’intérieur de la 3101 sans emprunter la porte du couloir.',
      'Nobunaga gets inside 3101 without using the corridor door.',
    ],
  },
  'heil-ly.1': {
    'nobunaga-hazama': [
      'Nobunaga attend la confirmation du signal avant de rejoindre Hinrigh.',
      'Nobunaga waits for confirmation of the signal before following Hinrigh.',
    ],
    'phinks-magcub': [
      'Phinks peut suivre le signal à distance, sans voir ce qui attend Hinrigh.',
      'Phinks can follow the signal remotely without seeing what awaits Hinrigh.',
    ],
    'feitan-portor': [
      'Feitan reste avec Phinks du côté de la 3101 quand Nobunaga passe à son tour.',
      'Feitan stays with Phinks on the 3101 side when Nobunaga follows.',
    ],
  },
  'heil-ly.2': {
    'nobunaga-hazama': [
      'En entaillant le mur, Nobunaga se donne un moyen de reconnaître la pièce.',
      'By cutting into the wall, Nobunaga gives himself a way to recognise the room.',
    ],
    'hinrigh-biganduffno': [
      'Hinrigh a retrouvé Nobunaga. Le signal de l’émetteur ne leur dit pas quelle porte choisir.',
      'Hinrigh is back with Nobunaga. The transmitter signal cannot tell them which door to take.',
    ],
  },
  'heil-ly.3': {
    'hinrigh-biganduffno': [
      'Hinrigh est aussi témoin de la disparition des marques laissées par son compagnon.',
      'Hinrigh also witnesses the disappearance of his companion’s marks.',
    ],
  },
  'longhi.1': {
    longhi: [
      'Longhi vient de révéler à Kurapika la capacité qu’elle avait tue lors du premier cours.',
      'Longhi has just disclosed to Kurapika the ability she kept quiet about in the first lesson.',
    ],
    kurapika: [
      'Kurapika peut maintenant mesurer ce qu’une signature engagerait au-delà de sa parole.',
      'Kurapika can now weigh what signing would bind him to beyond his word.',
    ],
  },
  'longhi.2': {
    longhi: [
      'Longhi connaît sa propre filiation. Celle du prince qu’elle recherche reste à établir.',
      'Longhi knows her own parentage. She has yet to establish that of the prince she seeks.',
    ],
    kurapika: [
      'Kurapika dispose du récit de Longhi. Aucun nom de prince ne vient encore le confirmer.',
      'Kurapika has Longhi’s account. No prince has yet been identified to corroborate it.',
    ],
  },
  'hisoka.0': {
    hisoka: [
      'On peut suivre Hisoka de la table aux machines sans le perdre de vue.',
      'Hisoka can be followed from the table to the machines without losing sight of him.',
    ],
  },
  'hisoka.2': {
    'bonolenov-ndongo': [
      'Bonolenov peut retraverser le casino sans y montrer une seconde fois le visage d’Hisoka.',
      'Bonolenov can cross the casino again without showing Hisoka’s face a second time.',
    ],
  },
  'morena.0': {
    borksen: [
      'Borksen a eu la carte entre les mains au moment de la vérification. C’est ce geste que Morena met en cause.',
      'Borksen handled the card during the check. That is the moment Morena questions.',
    ],
  },
  'morena.1': {
    'morena-prudo': [
      'Morena obtient un « oui ». La règle de la partie empêche d’y lire un consentement libre.',
      'Morena gets a yes. The rules of the game prevent her from taking it as a free choice.',
    ],
  },
  'morena.2': {
    borksen: [
      'Une fois debout, Borksen se retourne vers Morena pour lui demander une visite.',
      'Once on her feet, Borksen turns back to Morena to ask for a tour.',
    ],
    'morena-prudo': [
      'La demande adressée à Morena vient d’une nouvelle recrue de niveau zéro.',
      'The request Morena receives comes from a new level-zero recruit.',
    ],
  },
  'casino.0': {
    'prince-tserriednich': [
      'Les blessures évoquent une arme tranchante. Tserriednich ne trouve aucune trace de riposte.',
      'The wounds suggest a sharp weapon. Tserriednich finds no sign of return fire.',
    ],
  },
  'casino.1': {
    hisoka: [
      'Hisoka passe derrière le prince avant le tir. Seul Tserriednich a accès à sa prémonition.',
      'Hisoka moves behind the prince before the shot. Only Tserriednich has access to his premonition.',
    ],
  },
  'casino.2': {
    'prince-tserriednich': [
      'Le prince a changé le cours de sa vision. L’escalier lui permet de sortir du casino.',
      'The prince has changed the outcome of his vision. The stairs lead him out of the casino.',
    ],
  },
}
