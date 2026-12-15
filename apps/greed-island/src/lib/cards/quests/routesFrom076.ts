import { action, choice, type QuestStep } from './steps'
const lenses = { proof: { id: '021', form: 'material' } } as const
export const routesFrom076: Record<string, QuestStep[]> = {
  '076': [
    action(
      '57',
      'Le marchand a laissé un avis de départ pour le quai après l’escale de Dorias. La Loterie combinée au Dé du risque peut également produire ce rubis.',
      { label: 'Consigner la prochaine escale' },
    ),
    choice(
      '54',
      'L’ancien avis parle de Masadora. Le dernier avis, daté du jour, indique le comptoir du port.',
      {
        correct: 'Rejoindre le marchand au comptoir du port',
        decoys: ['Suivre l’ancien avis pour Masadora', 'Attendre le marchand une semaine à Dorias'],
      },
    ),
  ],
  '077': [
    action(
      '72',
      'Une marque derrière le panneau de l’atelier donne le code des artisans. Elle est cachée à la vue ordinaire.',
      { label: 'Lire la marque avec les lunettes', rules: lenses },
    ),
    choice(
      '72',
      'Le figurant demande les cheveux courts, garde son manteau et souhaite un portrait en pied. Trois artisans offrent coupe, teinture du manteau et cadrage.',
      {
        correct: 'Demander la coupe et le cadrage en pied, garder le manteau',
        decoys: [
          'Teindre le manteau et cadrer seulement le visage',
          'Demander aux trois artisans de modifier le manteau',
        ],
      },
    ),
    action('72', 'Le portrait final correspond à la demande du figurant.', {
      label: 'Montrer le portrait à l’artisan',
    }),
  ],
  '078': [
    action(
      '74',
      'Le dernier itinéraire du rivage peut être suivi à pied. La patrouille d’exercice attend au débarcadère.',
      { label: 'Laisser la patrouille au débarcadère' },
    ),
    choice(
      '74',
      'Trois marques se succèdent le long de la rive. La dernière est hors de portée d’un déplacement groupé.',
      {
        correct: 'Rejoindre les trois marques à pied et sans compagnon',
        decoys: [
          'Rappeler la patrouille par Accompagnement',
          'Quitter le rivage avant la dernière marque',
        ],
      },
    ),
  ],
  '079': [
    {
      kind: 'slots',
      site: '57',
      clue: 'Le Diamant arc-en-ciel est le prix de cette machine. Obtiens trois 7. Un bon jet du Dé du risque facilite le gain.',
    },
  ],
  '080': [
    choice(
      '46',
      'Le soleil atteint le repère du haut. Le rocher bas est à l’ombre et la galerie est couverte.',
      {
        correct: 'Placer la pierre d’essai sur le repère en plein soleil',
        decoys: ['Placer la pierre sous l’arche', 'Éclairer la pierre avec la lampe du camp'],
      },
    ),
    action(
      '46',
      'La pierre peut soulever une personne. La borne supérieure indique le point de retour.',
      { label: 'Atteindre la borne et revenir au sol' },
    ),
  ],
  '081': [
    action(
      '47',
      'Biscuit cherche une gemme d’un bleu unique dont la composition ne correspond à aucun minéral du registre.',
      { label: 'Inscrire les critères de Biscuit' },
    ),
    choice(
      '45',
      'La pelle dégage trois échantillons : quartz bleu, saphir et gemme bleue non classée.',
      {
        correct: 'Prélever la gemme bleue non classée',
        decoys: ['Prélever le quartz', 'Prélever le saphir'],
      },
    ),
    action('47', 'Biscuit compare l’échantillon au registre avant de rendre la gemme.', {
      label: 'Faire expertiser l’échantillon',
    }),
  ],
  '082': [
    choice(
      '52',
      'Le premier dossier indique deux vols du lanceur. La cible a commis un seul méfait. Les reçus corroborent ces actes.',
      {
        correct: 'Prédire la calamité sur le lanceur',
        decoys: [
          'Choisir automatiquement la cible désignée',
          'Juger uniquement qui vient de mentir',
        ],
      },
    ),
    action('52', 'Le bâton d’exercice confirme le résultat sur les figurants.', {
      label: 'Comparer la prédiction au résultat',
    }),
  ],
  '083': [
    {
      kind: 'contest',
      site: '33',
      clue: 'Tournoi de septembre à Antokiba. Gagne deux manches contre chaque adversaire pour recevoir l’Épée de vérité.',
    },
  ],
  '085': [
    choice(
      '67',
      'Deux coups contrôlés frappent le mannequin : un bâton ordinaire et une arme matérialisée depuis une carte.',
      {
        correct: 'Attendre l’annulation du coup de l’arme matérialisée',
        decoys: [
          'Attendre l’annulation des deux coups',
          'Attendre uniquement l’annulation du bâton ordinaire',
        ],
      },
    ),
    action(
      '67',
      'L’armure annule le bon choc. Son seuil de rupture peut varier entre 1 et 100 coups.',
      { label: 'Montrer le résultat à l’arbitre' },
    ),
  ],
  '086': [
    choice(
      '16',
      'La cible basse est proche. La cible intermédiaire est derrière une butte. La troisième est plus éloignée et en hauteur.',
      {
        correct: 'Viser bas, puis arquer au-dessus de la butte, puis relever le dernier tir',
        decoys: [
          'Garder exactement le même angle pour les trois tirs',
          'Appliquer Sortie sur un mannequin avec la pointe de la flèche',
        ],
      },
    ),
    choice(
      '16',
      'L’arc d’exercice est équipé. Dans cette expédition, son lanceur utilise Sortie sur lui-même.',
      {
        correct: 'Démontrer Sortie sur le porteur et décompter une flèche',
        decoys: [
          'Viser la sortie du mannequin à nouveau',
          'Décompter une flèche sans lancer le sort',
        ],
      },
    ),
  ],
  '087': [
    choice(
      '51',
      'Deux figurants à défendre sont de part et d’autre du centre. Le sort Dérive est lancé vers le premier, à 18 m du point central.',
      {
        correct: 'Placer le porteur au centre, à moins de 20 m de la cible',
        decoys: ['Poser le bouclier au sol loin du porteur', 'Choisir un repère à 24 m'],
      },
    ),
    choice(
      '51',
      'Le second lanceur annonce Collision, puis un sort de vol. Le bouclier couvre Collision, Dérive, 1012 et 1013.',
      {
        correct: 'Tester Collision dans le rayon puis relever que le vol traverse',
        decoys: ['Relever que le vol et Collision sont tous deux bloqués'],
      },
    ),
  ],
  '088': [
    choice(
      '16',
      'Deux adversaires d’exercice sont prêts. Un seul coup porté sur un adversaire fait tirer un effet d’attaque.',
      {
        correct: 'Toucher le premier figurant et observer le sort tiré',
        decoys: [
          'Frapper une carte posée au sol',
          'Choisir à l’avance le sort que le marteau produit',
        ],
      },
    ),
    choice(
      '16',
      'Pour le second essai, le maître pose un Collier du Paladin et une défense ordinaire.',
      {
        correct: 'Équiper le Collier du Paladin sur le second figurant',
        decoys: [
          'Compter sur une défense ordinaire',
          'Ranger la carte du marteau dans la poche du figurant',
        ],
      },
    ),
  ],
  '089': [
    choice(
      '33',
      'Le classeur d’essai montre deux cartes imposées occupées. Le Prélèvement coûte une carte imposée aléatoire du porteur.',
      {
        correct: 'Garder les deux imposées et identifier la perte après le lancer',
        decoys: ['Vider les poches imposées avant le lancer', 'Choisir la carte libre sacrifiée'],
      },
    ),
    choice(
      '33',
      'Les deux figurants sont à 18 et 19 m du centre. Depuis le bord, le second passe au-delà de 20 m.',
      {
        correct: 'Se placer au centre puis vérifier les deux prises et la carte détruite',
        decoys: ['Lancer depuis le bord et compter deux prises garanties'],
      },
    ),
  ],
  '090': [
    action(
      '57',
      'Au comptoir de Dorias, un figurant prend une coupe à gauche. Un second pose sa clé à droite. Ensuite les deux se croisent.',
      { label: 'Observer la scène du casino' },
    ),
    choice(
      '58',
      'Le gardien de la tourelle te demande la position des objets et l’ordre des gestes.',
      {
        correct: 'Replacer la coupe à gauche et la clé à droite, puis le croisement',
        decoys: [
          'Replacer la clé à gauche avant la coupe',
          'Faire se croiser les figurants avant la pose de la clé',
        ],
      },
    ),
  ],
  '091': [
    choice(
      '45',
      'La maquette ne roule pas : la roue d’entraînement est à l’envers et le réservoir est vide.',
      {
        correct: 'Remonter la roue dans le bon sens puis remplir le réservoir',
        decoys: ['Pousser la maquette sans la corriger', 'Changer uniquement la couleur des roues'],
      },
    ),
    action('45', 'Le même assemblage est prêt à taille réelle et dispose de carburant.', {
      label: 'Faire rouler le véhicule jusqu’à la borne',
    }),
  ],
  '092': [
    action(
      '54',
      'Le commis accepte de te laisser assurer sa relève pendant 24 h. Le carnet indique le courrier à réceptionner.',
      { label: 'Déchirer le billet et donner une moitié au commis' },
    ),
    choice(
      '54',
      'La relève attend une lettre adressée au commis, puis un visa au registre dans la journée.',
      {
        correct: 'Recevoir la lettre à son nom, viser le registre et lui rendre la lettre',
        decoys: ['Recevoir la lettre à ton nom', 'Reporter le visa au surlendemain'],
      },
    ),
  ],
  '093': [
    choice(
      '35',
      'Le pupitre sépare le premier voyage, une conversation à l’arrivée et une rencontre plus tardive. Le volume se construit dans l’ordre vécu.',
      {
        correct: 'Classer le voyage, la conversation, puis la rencontre',
        decoys: ['Classer la rencontre, le voyage, puis la conversation'],
      },
    ),
    action('35', 'Le libraire demande de rattacher chaque page au souvenir correspondant.', {
      label: 'Associer les entrées du carnet aux trois pages',
    }),
  ],
  '094': [
    choice(
      '79',
      'Un bandit a pris l’objet témoin. La piste qui part à gauche porte l’empreinte de sa botte fendue.',
      {
        correct: 'Suivre la botte fendue et retrouver l’objet dans son inventaire',
        decoys: ['Suivre les empreintes nues', 'Quitter la forêt sans vérifier la prise'],
      },
    ),
    choice(
      '79',
      'Sur l’inventaire d’exercice, le maître présente trois résultats du même coup de lame.',
      {
        correct: 'Identifier 1021, 1006 et 1007 comme effets possibles',
        decoys: [
          'Indiquer que la lame applique toujours Sortie',
          'Affirmer que la lame choisit toujours le même vol',
        ],
      },
    ),
  ],
  '095': [
    choice(
      '43',
      'Deux rivaux attendent le porteur du document. Le premier essaie un sort de consultation des poches imposées, le second inspecte la route.',
      {
        correct: 'Préparer le Rideau occultant avant la consultation du classeur',
        decoys: ['Compter sur une invisibilité permanente', 'Donner le document au second rival'],
      },
    ),
    action(
      '43',
      'Le sort de consultation échoue. Le registre de la traversée confirme que le document est arrivé sous protection.',
      { label: 'Faire viser le document au second seuil' },
    ),
  ],
  '096': [
    choice(
      '45',
      'Le serpent accepte une carte de rang C ou supérieur. Le paquet d’essai contient une carte C disponible, une D et une carte nécessaire à la suite.',
      {
        correct: 'Donner la carte C disponible',
        decoys: ['Donner la carte D', 'Donner la carte nécessaire à la suite'],
      },
    ),
    action(
      '45',
      'Le serpent recrache le 1015. Le témoin tient le seul classeur qui contient l’indice.',
      { label: 'Lire le classeur du témoin avec Clairvoyance' },
    ),
  ],
  '097': [
    action(
      '102',
      'Une pièce de terrasse manque. Sa jumelle est visible au studio et porte une rainure sur la face supérieure.',
      { label: 'Cadrer la pièce jumelle et relever son échelle' },
    ),
    choice(
      '38',
      'À la terrasse, l’empreinte vide a la même taille que le modèle du studio et la rainure doit rester vers le haut.',
      {
        correct: 'Développer à taille égale et poser la rainure vers le haut',
        decoys: [
          'Doubler l’échelle et retourner la pièce',
          'Développer une photo plate et la poser sur l’empreinte',
        ],
      },
    ),
  ],
  '098': [
    choice('53', 'Des traces mènent au manoir. L’échantillon d’aliment doit contenir 5 g d’or.', {
      correct: 'Suivre les pattes et préparer une ration avec 5 g d’or',
      decoys: ['Suivre les roues et ajouter 50 g d’or', 'Verser seulement de l’or dans la gamelle'],
    }),
    action('60', 'Le chien s’approche du bol au seuil et accepte la ration.', {
      label: 'Faire constater la prise de la ration par le soigneur',
    }),
  ],
  '099': [
    choice(
      '15',
      'Le panda s’occupe de la maison et sait raccommoder un tissu. Il n’a pas appris le jardinage.',
      {
        correct: 'Confier la couture au panda et prendre les postes cuisine et jardin',
        decoys: [
          'Confier le jardin au panda',
          'Attendre que le panda fasse indistinctement les trois tâches',
        ],
      },
    ),
    action('15', 'Le tissu est réparé et les postes de la maison sont prêts.', {
      label: 'Vérifier les tâches et approcher le panda',
    }),
  ],
}
