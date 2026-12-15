import { day } from '../effects/state'
import { action, choice, wait, type QuestStep } from './steps'

export const routesFrom054: Record<string, QuestStep[]> = {
  '054': [
    choice(
      '93',
      'Le cocon ancien est sur une tige jaune. De la même plante, une trace de nectar mène jusqu’au papillon adulte.',
      {
        correct: 'Suivre la tige jaune et capturer l’adulte',
        decoys: ['Prendre le cocon pour l’ouvrir', 'Suivre le pollen de la plante sans cocon'],
      },
    ),
    action('93', 'Le cocon est resté intact et l’adulte est dans le filet.', {
      label: 'Convertir le papillon capturé',
    }),
  ],
  '055': [
    choice(
      '101',
      'Le registre confirme un vol unique. La victime demande seulement la restitution de sa carte.',
      {
        correct: 'Rapprocher le témoignage du vol et demander la restitution',
        decoys: [
          'Escalader à une sanction sans contrôler le registre',
          'Régler une sanction sans victime identifiée',
        ],
      },
    ),
    action('101', 'Le gérant constate le grief et sa réparation.', {
      label: 'Faire viser le dossier de restitution',
    }),
  ],
  '056': [
    choice(
      '102',
      'Le client se rappelle avoir posé son sac avant que la statue soit déplacée. L’horloge du premier souvenir marque 9 h et la statue est encore en place.',
      {
        correct: 'Demander un portrait du client à 9 h',
        decoys: [
          'Demander une vue de la place à 9 h sans le client',
          'Demander son portrait après le déplacement',
        ],
      },
    ),
    action('102', 'Le studio développe le client à l’instant demandé.', {
      label: 'Comparer le portrait avec le souvenir',
    }),
  ],
  '057': [
    choice(
      '103',
      'Le refuge doit rester privé. Deux livreurs connaissent le premier et le deuxième seuil. Le troisième n’a aucun visiteur enregistré.',
      {
        correct: 'Choisir le troisième refuge et livrer jusqu’au seuil',
        decoys: [
          'Inviter le livreur à entrer dans le troisième refuge',
          'Donner l’adresse du premier à un compagnon',
        ],
      },
    ),
    action(
      '38',
      'Le dépôt peut être effectué au repère de Rubicuta sans faire entrer le livreur.',
      { label: 'Déposer le colis à l’extérieur du seuil' },
    ),
    action('103', 'Le registre confirme que personne n’est entré.', {
      label: 'Terminer l’inspection en solo',
    }),
  ],
  '058': [
    choice(
      '104',
      'Le registre indique un prêt à 10 h dans un étui blanc. L’étui de 10 h est rangé par erreur avec les retours du soir.',
      {
        correct: 'Rendre l’étui blanc au destinataire de 10 h',
        decoys: ['Projeter son contenu devant les clients', 'Rendre le premier étui venu'],
      },
    ),
    action('104', 'La restitution correspond au registre et le secret est intact.', {
      label: 'Faire viser le retour',
    }),
  ],
  '059': [
    action(
      '105',
      'Le pupitre associe « nami » à poisson, « mizu » à eau et « futatsu » à deux. L’étude charge le minuteur de prêt pour une heure de l’île.',
      { label: 'Étudier les mots de la commande' },
    ),
    choice(
      '65',
      'Le client commande « nami, futatsu ». Le minuteur a démarré dès la fin de l’étude.',
      {
        correct: 'Servir deux poissons',
        decoys: ['Servir deux récipients d’eau', 'Servir un seul poisson'],
      },
    ),
    action('105', 'Le professeur vérifie le reçu du marché.', { label: 'Rapporter le reçu' }),
  ],
  '060': [
    choice(
      '54',
      'Un habitant a perdu une clé depuis cinq semaines. Une deuxième clé a été perdue hier. La clé ancienne a une entaille sur le panneton.',
      {
        correct: 'Déclarer la clé entaillée perdue depuis cinq semaines',
        decoys: ['Déclarer la clé d’hier', 'Déclarer un objet sans le décrire'],
      },
    ),
    wait('54', 'Le service livre le lendemain du signalement.', day),
    action('54', 'Le panneton de la clé livrée porte l’entaille signalée.', {
      label: 'Comparer la livraison au signalement',
    }),
  ],
  '061': [
    action('106', 'Le monnayeur demande 500 J. Deux dossiers d’exercice sont prêts.', {
      label: 'Payer le bilan d’essai · 500 J',
      rules: { cost: 500 },
    }),
    choice(
      '106',
      'La cabine répond « aucune anomalie » pour le premier dossier et « anomalie » pour le second.',
      {
        correct: 'Orienter le second dossier vers la consultation',
        decoys: [
          'Diagnostiquer une maladie précise avec le seul voyant',
          'Envoyer le dossier normal et classer l’autre',
        ],
      },
    ),
  ],
  '062': [
    choice(
      '107',
      'Il reste deux heures avant l’échéance extérieure. Une heure au club vaut un jour dehors. Tes deux ordres peuvent être donnés en quelques minutes.',
      {
        correct: 'Donner les deux ordres immédiatement puis ressortir',
        decoys: [
          'Passer une heure au club avant le départ',
          'Attendre que la date extérieure change',
        ],
      },
    ),
    action('107', 'La dépêche reste dans le délai de l’horloge extérieure.', {
      label: 'Remettre la dépêche au seuil',
    }),
  ],
  '063': [
    choice(
      '108',
      'Une convive a demandé un bouillon et l’autre un ragoût. Toutes deux ont l’impression d’avoir mangé.',
      {
        correct: 'Servir les deux commandes puis préparer deux compléments',
        decoys: [
          'Confondre les plats et donner un seul complément',
          'Fermer le service à la première impression de satiété',
        ],
      },
    ),
    action('108', 'La satiété était illusoire. Les compléments attendent au seuil.', {
      label: 'Remettre les deux compléments à la sortie',
    }),
  ],
  '064': [
    choice(
      '72',
      'La préparatrice montre une commande au sceau à deux lunes. Deux annonces portent un soleil ou une seule lune.',
      {
        correct: 'Prendre la commande aux deux lunes',
        decoys: ['Prendre la commande du soleil', 'Prendre la commande à une lune'],
      },
    ),
    choice(
      '57',
      'Le lot de Dorias aux deux lunes est inscrit au registre. Le philtre d’origine remplit un flacon de 500 pilules.',
      {
        correct: 'Retirer le lot aux deux lunes et prendre le reçu',
        decoys: ['Retirer le lot sans sceau', 'Prélever une pilule dans un flacon anonyme'],
      },
    ),
    action(
      '72',
      'La préparatrice compare les sceaux. À Dorias, un philtre authentique permet aussi de négocier le laissez-passer 027.',
      { label: 'Présenter le reçu et recevoir le philtre' },
    ),
  ],
  '065': [
    choice(
      '36',
      'Le mannequin de démonstration a 40 ans. Le registre associe une pilule à un an et le protocole d’essai demande deux ans de moins.',
      {
        correct: 'Comparer le portrait à 38 ans',
        decoys: ['Comparer le portrait à 42 ans', 'Effacer les souvenirs du mannequin'],
      },
    ),
    action('36', 'Le volontaire reconnaît le souvenir à toutes les dates.', {
      label: 'Valider l’âge et la continuité du souvenir',
    }),
  ],
  '066': [
    choice(
      '57',
      'Le registre demande le lot de 200 pilules. Parmi trois lots, seul celui au cachet rayé contient la bonne quantité.',
      {
        correct: 'Peser et retenir le lot au cachet rayé',
        decoys: ['Retenir le lot de 100', 'Mélanger les lots'],
      },
    ),
    choice(
      '57',
      'La figurine doit perdre deux unités. Une pilule d’essai fait baisser la graduation d’une unité.',
      {
        correct: 'Préparer deux doses d’essai et vérifier la graduation',
        decoys: ['Ajouter le nombre de doses correspondant au poids total'],
      },
    ),
  ],
  '067': [
    choice(
      '38',
      'Le mannequin démarre à 165 cm. L’épreuve utilise trois doses de démonstration à 1 cm chacune.',
      {
        correct: 'Régler le repère à 168 cm',
        decoys: ['Régler le repère à 167 cm', 'Régler le repère à 195 cm'],
      },
    ),
    action('38', 'La notice conseille d’attendre 20 ans avant de prendre le vrai produit.', {
      label: 'Faire signer la mesure',
    }),
  ],
  '068': [
    choice(
      '38',
      'Deux charges doivent arriver au quai. La seconde est plus lourde et le ravitaillement se trouve au point de départ.',
      {
        correct: 'Livrer la première, se ravitailler au dépôt, puis repartir',
        decoys: [
          'Porter les deux charges sans escale',
          'Attendre un effet chronométré de la pilule d’essai',
        ],
      },
    ),
    action('54', 'Le registre du quai a enregistré les deux charges.', {
      label: 'Présenter les deux reçus',
    }),
  ],
  '069': [
    choice(
      '38',
      'L’échantillon fait pousser des poils là où il touche la surface, même sur les doigts.',
      {
        correct: 'Enfiler les gants et viser la zone marquée de la tête',
        decoys: ['Appliquer à mains nues', 'Enduire toutes les zones du mannequin'],
      },
    ),
    action('38', 'La zone témoin d’un ancien essai montre les marques du contact sans gants.', {
      label: 'Comparer les deux empreintes',
    }),
  ],
  '070': [
    choice(
      '45',
      'Le registre prévoit 1 L par jour pendant une semaine. Les étiquettes du troisième et du quatrième jour sont inversées.',
      {
        correct: 'Remettre les jours 3 et 4 dans le bon ordre',
        decoys: [
          'Mettre toutes les bouteilles au premier jour',
          'Séparer les jours selon leur goût',
        ],
      },
    ),
    choice(
      '46',
      'Le profil de démonstration montre la prise et la position des pieds pour pousser le bloc, sans soulever la charge.',
      {
        correct: 'Pousser le bloc jusqu’au repère bas',
        decoys: ['Soulever le bloc au-dessus de la paroi'],
      },
    ),
  ],
  '071': [
    choice(
      '45',
      'Trois prototypes inertes sont testés. Les capteurs intérieurs réagissent tous. Seul l’échantillon au sceau vert atteint le capteur extérieur.',
      {
        correct: 'Isoler le prototype vert et couper la diffusion',
        decoys: [
          'Continuer à pulvériser le prototype vert',
          'Chercher un antidote chez les créatures',
        ],
      },
    ),
    action(
      '45',
      'Le capteur extérieur ne reçoit plus le signal. Le registre a conservé la mesure du débordement.',
      { label: 'Consigner le débordement' },
    ),
  ],
  '072': [
    action(
      '102',
      'Le mannequin de référence doit être photographié de face, yeux à même hauteur.',
      { label: 'Prendre la photo de référence' },
    ),
    choice(
      '45',
      'Deux prises sont affichées. La première est de face. La seconde inverse l’orientation du profil.',
      {
        correct: 'Charger la première photo et comparer au profil demandé',
        decoys: ['Charger la seconde photo', 'Lancer une opération sans photo'],
      },
    ),
  ],
  '073': [
    action(
      '46',
      'Le poste d’essai a marqué la cible d’un accident. Le registre ne donne aucun moyen de choisir sa destination.',
      { label: 'Relever la trace de l’incident initial' },
    ),
    choice(
      '46',
      'La trace bifurque après le point protégé. L’impact frais se trouve au dernier repère de gauche.',
      {
        correct: 'Poser le témoin sur l’impact final à gauche',
        decoys: [
          'Poser le témoin sur la cible initiale',
          'Imposer que la prochaine déviation aille à droite',
        ],
      },
    ),
  ],
  '074': [
    action(
      '70',
      'Le pêcheur a l’horaire, l’artisane a le plan et le veilleur connaît le repère de rive.',
      { label: 'Réunir les trois témoignages' },
    ),
    choice(
      '70',
      'Le trajet est possible à l’aube par le sentier du plan, jusqu’à la borne signalée par le veilleur.',
      {
        correct: 'Attribuer l’horaire au pêcheur, le plan à l’artisane et la borne au veilleur',
        decoys: [
          'Attribuer les trois indices au veilleur',
          'Partir avant de rapprocher les trois indices',
        ],
      },
    ),
  ],
}
