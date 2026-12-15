import { day, minute } from '../effects/state'
import { action, choice, wait, type QuestStep } from './steps'
const lenses = { proof: { id: '021', form: 'material' } } as const
export const routesFrom001: Record<string, QuestStep[]> = {
  '001': [
    action(
      '94',
      'L’ancien décrit un animal familier. Sa patte arrière laisse un croissant à côté de trois points.',
      { label: 'Consigner l’indice de l’ancien' },
    ),
    choice(
      '93',
      'Trois pistes traversent la lisière. L’animal cherche les fourrés et s’éloigne si tu cours.',
      {
        correct: 'Suivre à pas lents les trois points et le croissant',
        decoys: ['Suivre les deux sabots', 'Courir sur la piste aux quatre points'],
      },
    ),
    action('93', 'L’animal entre sous les branches entrelacées du Jardin du dieu de la montagne.', {
      label: 'Convertir le seuil du Jardin',
    }),
  ],
  '003': [
    action(
      '69',
      'Hisoka prête deux récipients. Les deux becs coulent, mais une seule cruche se remplit en continu.',
      { label: 'Emporter les récipients' },
    ),
    action('48', 'Le premier prélèvement donne un litre de chaque côté.', {
      label: 'Placer les deux récipients sous les becs',
    }),
    wait('48', 'Laisse les becs couler une minute avant le second prélèvement.', minute),
    choice('48', 'À gauche, le niveau a cessé de monter. À droite, il a gagné un litre.', {
      correct: 'Retenir la cruche de droite',
      decoys: ['Retenir la cruche de gauche'],
    }),
    action('69', 'Rends les récipients et montre les deux relevés à Hisoka.', {
      label: 'Conclure l’échange d’essai',
    }),
  ],
  '004': [
    choice(
      '96',
      'La vapeur remonte du conduit bas. La grille d’entrée est colmatée et le trop-plein est dégagé.',
      {
        correct: 'Déboucher la grille d’entrée à la pelle',
        decoys: ['Boucher le trop-plein', 'Creuser sous le circuit froid'],
      },
    ),
    action(
      '96',
      'Le débit et la chaleur du bassin restent stables. Le bain de trente minutes par jour servira ensuite au soin.',
      { label: 'Convertir la source thermale' },
    ),
  ],
  '005': [
    action(
      '97',
      'La cavité ramène toujours gratuitement à son seuil, même si sa sortie débouche ailleurs.',
      { label: 'Poser une pierre repère et franchir la cavité' },
    ),
    choice(
      '97',
      'À la sortie, le vent souffle sur un cairn. Un passage devant lui porte le même signe que le seuil d’origine.',
      {
        correct: 'Prendre une pierre du cairn et suivre le signe du retour',
        decoys: [
          'Payer le passeur du promontoire',
          'Entrer dans l’ouverture sans signe derrière le cairn',
        ],
      },
    ),
    action('97', 'Le repère à l’entrée est toujours en place.', {
      label: 'Déposer la pierre témoin et convertir le seuil',
    }),
  ],
  '006': [
    action('48', 'Le cueilleur a vu près d’une seule source une fleur à cinq pétales violets.', {
      label: 'Reporter l’indice sur le carnet',
    }),
    choice(
      '98',
      'La coupe près des cinq pétales violets se remplit d’eau claire. Une autre coupe est décorée de quatre pétales jaunes.',
      {
        correct: 'Puiser près de la fleur violette',
        decoys: ['Puiser près du motif jaune', 'Chercher une coupe déjà remplie de vin'],
      },
    ),
    action(
      '98',
      'Le prélèvement confirme la source. Une fois puisée, l’eau met une semaine à devenir une boisson aléatoire.',
      { label: 'Convertir la source' },
    ),
  ],
  '007': [
    choice(
      '38',
      'Le tailleur demande l’échantillon marqué d’un cercle. Les deux pèsent 3 kg et portent chacun une inscription.',
      {
        correct: 'Prendre la pierre au cercle',
        decoys: ['Prendre la pierre au triangle', 'Laisser les pierres et apporter les fiches'],
      },
    ),
    action('13', 'Le tailleur attend à la terrasse. L’échantillon d’exercice est inerte.', {
      label: 'Déposer la pierre au poste de contrôle',
    }),
  ],
  '008': [
    action(
      '99',
      'À travers la berge, les lunettes révèlent un repère de niveau immergé. Les autres bassins ne portent aucun repère.',
      { label: 'Repérer l’étang avec les lunettes', rules: lenses },
    ),
    choice('99', 'Le gardien prête un poisson vivant. Le repère immergé porte trois stries.', {
      correct: 'Relâcher le poisson au repère à trois stries',
      decoys: ['Relâcher le poisson dans l’abreuvoir', 'Garder le poisson dans le seau'],
    }),
    wait('99', 'Reviens le lendemain vérifier le nombre de poissons.', day),
    choice('99', 'Le bassin strié contient maintenant deux poissons. L’abreuvoir est vide.', {
      correct: 'Montrer au gardien le second poisson',
      decoys: ['Déclarer le seau comme preuve'],
    }),
  ],
  '009': [
    action(
      '100',
      'Les fruits de la branche basse sont mûrs. Le gardien demande de repérer la branche avant de la vider.',
      { label: 'Récolter et nouer un ruban à la branche basse' },
    ),
    wait('100', 'Laisse passer la nuit avant la seconde récolte.', day),
    choice('100', 'Des fruits différents poussent à la branche que tu avais marquée.', {
      correct: 'Apporter les nouveaux fruits de la branche au ruban',
      decoys: ['Chercher une branche qui porte les fruits d’hier'],
    }),
  ],
  '010': [
    choice(
      '38',
      'Le premier avis cherche une cartographe. L’annonce de la terrasse indique qu’elle y trace ses plans au lever du jour.',
      {
        correct: 'Noter la terrasse à l’aube',
        decoys: ['Noter la terrasse après la fermeture', 'Noter le port à l’aube'],
      },
    ),
    choice(
      '13',
      'Le second avis demande un pêcheur qui vend à côté du belvédère au retour des barques, à midi.',
      {
        correct: 'Vérifier le belvédère à midi',
        decoys: ['Vérifier la place à minuit', 'Attendre la cartographe'],
      },
    ),
  ],
  '011': [
    choice(
      '39',
      'La réserve est de 500 J. Le passage rapide coûte 400 J. Le détour est gratuit. Le bateau du retour coûte 300 J et ne part que demain.',
      {
        correct: 'Prendre le détour et garder 500 J',
        decoys: ['Prendre le passage rapide et garder 100 J'],
      },
    ),
    action('12', 'La marchandise est arrivée. Le batelier peut encore être payé.', {
      label: 'Montrer les deux coûts au marchand',
    }),
  ],
  '012': [
    action(
      '18',
      'Le mot « portée » brille sur la page, avec la définition « distance à laquelle une action peut atteindre sa cible ».',
      { label: 'Mémoriser le mot et sa définition' },
    ),
    wait('16', 'Le tableau d’incident de la zone rocheuse est renouvelé le lendemain.', day),
    choice('16', 'Le projectile s’arrête avant la cible. La borne la plus proche est accessible.', {
      correct: 'Avancer jusqu’à la borne et relancer',
      decoys: ['Attendre derrière la borne éloignée', 'Mettre le projectile dans le carnet'],
    }),
  ],
  '013': [
    choice(
      '57',
      'Trois jetons bonus sont encore inutilisés. Le comptable n’accepte que deux bonus intacts.',
      {
        correct: 'Mettre deux bonus intacts en réserve',
        decoys: ['Dépenser les trois bonus', 'Jouer le dé à la place du dépôt'],
      },
    ),
    action('57', 'Le comptable vérifie le dépôt et convertit la petite chance épargnée.', {
      label: 'Présenter le livret d’essai',
    }),
  ],
  '014': [
    choice(
      '102',
      'Le dossier exige d’écarter le coursier. Il apparaît seul sur un portrait et avec les deux témoins sur une autre photo.',
      {
        correct: 'Découper le portrait individuel du coursier',
        decoys: [
          'Découper uniquement sa silhouette sur la photo de groupe',
          'Découper le portrait d’un témoin',
        ],
      },
    ),
    action('102', 'Les deux témoins restent disponibles pour le dossier.', {
      label: 'Faire vérifier la planche par le studio',
    }),
  ],
  '015': [
    choice(
      '34',
      'Le génie sépare les vœux réellement différents. Augmenter le montant d’une somme ne crée pas un nouveau vœu.',
      {
        correct: 'Choisir une boussole, visiter un seuil et retrouver un colis',
        decoys: ['Choisir 100 J, 101 J et 102 J', 'Demander trois fois le même colis'],
      },
    ),
    action('34', 'Le génie conserve son choix des trois vœux parmi les mille de l’objet obtenu.', {
      label: 'Déposer trois exemples distincts',
    }),
  ],
  '016': [
    action(
      '49',
      'Au premier essai, la cible du cyclope disparaît sous le projectile au moment du rebond.',
      { label: 'Demander au roi des fées d’observer' },
    ),
    choice('16', 'Son conseil : laisse la cible revenir en place après le premier rebond.', {
      correct: 'Attendre le retour et viser l’œil',
      decoys: ['Lancer aussitôt au sol', 'Viser le rebord sans attendre'],
    }),
  ],
  '018': [
    choice(
      '72',
      'Deux silhouettes restent fixes. La troisième change de borne, puis cligne de l’œil près du lampadaire.',
      {
        correct: 'Approcher la silhouette mobile après le clin d’œil',
        decoys: ['Courir vers la silhouette immobile', 'Saisir le lampadaire'],
      },
    ),
    action('72', 'Le diablotin reste à découvert le temps de l’interaction.', {
      label: 'Convertir la créature',
    }),
  ],
  '019': [
    action(
      '42',
      'Le gardien prête un oreiller. Le corps reste devant la tente. Tu disposes de 24 h sur l’horloge de l’île pour le rejoindre.',
      { label: 'Commencer la reconnaissance astrale' },
    ),
    choice('42', 'Dans la pièce voisine : un carré au sol et un croissant sur le linteau.', {
      correct: 'Revenir au corps et rapporter le carré et le croissant',
      decoys: [
        'Rester en projection au-delà des 24 h de l’oreiller',
        'Rapporter le cercle et le triangle',
      ],
    }),
  ],
  '020': [
    choice(
      '39',
      'Deux cadrans de comparaison indiquent la joie et la colère. Le cadran d’essai est en agitation.',
      {
        correct: 'Aligner son aiguille sur midi',
        decoys: ['Aligner son aiguille sur six heures', 'Arrêter le cadran'],
      },
    ),
    action('39', 'La seconde lecture indique le calme.', { label: 'Noter le nouveau relevé' }),
  ],
  '021': [
    choice(
      '50',
      'Le premier cran rend la couche de bois transparente. Le coffre témoin est derrière la couche de pierre.',
      {
        correct: 'Augmenter la profondeur puis passer par le côté du coffre',
        decoys: [
          'Garder le premier cran et viser droit devant',
          'Ouvrir au hasard les paquets du rayon',
        ],
      },
    ),
    choice(
      '50',
      'Le carton des boîtes ordinaires devient transparent. Un paquet de sorts reste sombre sur tous les crans.',
      {
        correct: 'Laisser le paquet de sorts fermé et signaler son opacité',
        decoys: ['Déchirer le paquet pour contrôler les lunettes'],
      },
    ),
  ],
  '022': [
    action(
      '16',
      'Un bouton à deux encoches est tombé d’une poche ventrale. D’autres objets continuent la piste.',
      { label: 'Suivre les objets tombés' },
    ),
    choice(
      '45',
      'Au croisement, Toraemon cherche l’objet avec deux encoches. Deux leurres portent une ou trois encoches.',
      {
        correct: 'Rendre le bouton à deux encoches et approcher',
        decoys: ['Rendre celui à une encoche', 'Fouiller la poche de la créature'],
      },
    ),
  ],
  '023': [
    action(
      '35',
      'L’histoire s’interrompt à la description d’une plume. Le libraire te demande de la reprendre au retour.',
      { label: 'Insérer le marque-page à la dernière phrase' },
    ),
    choice('35', 'La plume de la vitrine porte un ruban vert. Celle du comptoir est en métal.', {
      correct: 'Reprendre le récit marqué et noter le ruban vert',
      decoys: ['Rouvrir au hasard et noter le métal'],
    }),
  ],
  '024': [
    choice(
      '39',
      'Le trajet direct arrive avant midi. Le scénario saisi doit vérifier l’effet d’un arrêt au comptoir.',
      {
        correct: 'Saisir « Et si la livraison passait par le comptoir ? »',
        decoys: ['Saisir simplement « Livraison »', 'Jouer le reportage sans changer le trajet'],
      },
    ),
    choice(
      '12',
      'Le film montre que l’arrêt retarde le livreur après la fermeture du destinataire.',
      {
        correct: 'Consigner le retard causé par le détour',
        decoys: ['Consigner une hausse de prix absente du film'],
      },
    ),
  ],
  '025': [
    choice(
      '57',
      'Le casino prête un dé de démonstration. Un crâne succède à une série d’étoiles dans le relevé.',
      {
        correct: 'Annuler les gains de la série après le crâne',
        decoys: [
          'Changer de machine au cinquième gain pour annuler le risque',
          'Compter le crâne comme une nouvelle étoile',
        ],
      },
    ),
    action('57', 'Le gérant vérifie le relevé d’essai.', { label: 'Recevoir le Dé du risque' }),
  ],
}
