import { day, hour } from '../effects/state'
import { action, choice, wait, type QuestStep } from './steps'
const necklace = { proof: { id: '084', form: 'equipped' } } as const
export const routesFrom026: Record<string, QuestStep[]> = {
  '026': [
    choice(
      '42',
      'Tu as déjà porté un bloc, rempli un récipient et récolté des fruits devant le chef d’équipe. Tu n’as jamais réparé sa charrette.',
      {
        correct: 'Noter le bloc, l’eau et la récolte',
        decoys: [
          'Noter la réparation, le bloc et l’eau',
          'Demander aux nains de construire une nouvelle charrette',
        ],
      },
    ),
    wait('42', 'Dors une nuit pour laisser travailler les sept nains.', 8 * hour),
    action('42', 'Les trois postes appris sont prêts.', { label: 'Vérifier les tâches au réveil' }),
  ],
  '028': [
    choice(
      '72',
      'Lise souhaite que la méfiance de Milo envers elle passe du niveau 6 au niveau 2. Tu es l’opérateur extérieur au duo.',
      {
        correct: 'Régler Milo → Lise sur 2',
        decoys: ['Régler Lise → Milo sur 2', 'Régler Milo → toi sur 2'],
      },
    ),
    action('72', 'Les deux figurants confirment la direction du changement.', {
      label: 'Rendre la télécommande d’essai',
    }),
  ],
  '029': [
    choice(
      '39',
      'Le registre indique un produit vendu, mais absent aujourd’hui : « Lanterne de voyage ». La perle témoin est une pièce d’exposition.',
      {
        correct: 'Réserver une Lanterne de voyage',
        decoys: ['Réserver la perle témoin', 'Réserver un objet sans nom'],
      },
    ),
    action('52', 'La lanterne réservée coûte 500 J. Le bon garantit sa disponibilité.', {
      label: 'Payer la lanterne et prendre le reçu',
      rules: { cost: 500 },
    }),
    action('39', 'Le comptoir compare le reçu avec la réservation.', {
      label: 'Rapporter le reçu',
    }),
  ],
  '030': [
    action(
      '61',
      'Le marchand d’une reconstitution te présente un Coussin à faveurs. Tu peux examiner la carte au contact du Collier du Paladin.',
      { label: 'Toucher la carte avec le collier équipé', rules: necklace },
    ),
    choice('61', 'La carte change au contact du collier. C’était une contrefaçon.', {
      correct: 'Demander la remise du véritable 030',
      decoys: ['Accepter le faux 030', 'Déclencher une faveur en découpant la carte'],
    }),
  ],
  '031': [
    choice(
      '67',
      'Le gardien a deux souvenirs de son proche. Le seul détail commun est la lanterne que le proche allumait à l’aube.',
      {
        correct: 'Demander à quelle heure il allumait sa lanterne',
        decoys: ['Demander le prix actuel d’une lampe', 'Demander au gardien de répondre lui-même'],
      },
    ),
    wait('67', 'La réponse apparaît le lendemain de l’envoi.', day),
    choice('67', 'Deux plis arrivent. Seul l’un mentionne l’aube et la lanterne.', {
      correct: 'Remettre au gardien la réponse sur la lanterne',
      decoys: ['Remettre le relevé du prix des lampes'],
    }),
  ],
  '032': [
    choice(
      '38',
      'Le messager recherché finit sa formule par « à la terrasse ». Le second poste reconnaît sa voix.',
      { correct: 'Imiter le messager de la terrasse', decoys: ['Imiter le colporteur du port'] },
    ),
    choice('13', 'Au poste d’arrivée, un verre d’eau est servi avant la prise de parole.', {
      correct: 'Prononcer la formule avant de boire',
      decoys: ['Boire puis prononcer la formule'],
    }),
  ],
  '033': [
    choice(
      '36',
      'Le volontaire montre le résultat du biscuit d’essai. Sur deux notices, l’une prévoit un retour au bout de 24 h et l’autre un changement permanent.',
      {
        correct: 'Rendre la boîte identifiée avec la notice de 24 h',
        decoys: ['Rendre la boîte avec la notice permanente'],
      },
    ),
    action('36', 'Le comptoir vérifie l’étiquette au registre.', {
      label: 'Recevoir la boîte scellée',
    }),
  ],
  '034': [
    choice(
      '12',
      'Le témoin a vu ta première rencontre à Antokiba et l’objet que tu as présenté au comptoir.',
      {
        correct: 'Demander où tu as rencontré le témoin et quel objet tu as montré',
        decoys: [
          'Demander où le témoin habite et ce qu’il a acheté',
          'Demander au témoin de deviner ton prochain voyage',
        ],
      },
    ),
    action(
      '39',
      'Les réponses concernent bien le rédacteur. Compare-les aux entrées correspondantes du carnet.',
      { label: 'Faire vérifier les deux réponses' },
    ),
  ],
  '035': [
    choice(
      '81',
      'Une petite panthère et un grand lapin ont le même volume et la même démarche. L’autre animal marche à reculons.',
      {
        correct: 'Suivre la panthère puis le grand lapin',
        decoys: ['Suivre les deux animaux de même hauteur', 'Suivre la démarche inversée'],
      },
    ),
    action('81', 'Le chat s’arrête au dernier repère.', {
      label: 'Poser la nourriture et attendre qu’il approche',
    }),
  ],
  '036': [
    choice('52', 'L’établi contient une lampe fendue et deux ustensiles qui fonctionnent.', {
      correct: 'Enfermer la lampe fendue dans l’atelier',
      decoys: ['Enfermer une bassine intacte', 'Laisser la porte de l’atelier ouverte'],
    }),
    wait('52', 'La porte doit rester fermée pendant 24 h.', day),
    action('52', 'La lampe a le même numéro et s’allume de nouveau.', {
      label: 'Tester la lampe restaurée',
    }),
  ],
  '037': [
    choice(
      '33',
      'Le panneau du relais indique un lancer sur la marque centrale et une réception juste après le rebond.',
      {
        correct: 'Viser le centre puis réceptionner après le rebond',
        decoys: ['Lancer hors du terrain et courir', 'Réceptionner avant le lancer'],
      },
    ),
    choice('33', 'Les gradins donnent le dernier ordre : bas, milieu, haut.', {
      correct: 'Suivre le parcours bas → milieu → haut',
      decoys: ['Suivre haut → bas → milieu'],
    }),
  ],
  '038': [
    choice(
      '38',
      'Sur le croquis du peintre, la coupe est au premier plan, le tabouret au milieu et la lanterne derrière.',
      {
        correct: 'Placer coupe, tabouret puis lanterne depuis le repère du peintre',
        decoys: ['Placer la lanterne devant la coupe', 'Aligner les trois objets sur le même plan'],
      },
    ),
    action('38', 'Les accessoires se retrouvent à la profondeur du croquis.', {
      label: 'Faire valider le cadrage',
    }),
  ],
  '039': [
    choice(
      '12',
      'Le budget permet deux mesures. La citerne est vide et la route qui y mène est bloquée. Le comptoir est déjà ouvert.',
      {
        correct: 'Promettre le point d’eau et un chemin sûr',
        decoys: [
          'Promettre de rouvrir le comptoir et ignorer la citerne',
          'Promettre les trois mesures au même prix',
        ],
      },
    ),
    action(
      '39',
      'Le passage au point d’eau est rétabli. Le registre de livraison peut faire foi.',
      { label: 'Déposer la preuve de la première mesure' },
    ),
  ],
  '040': [
    choice(
      '54',
      'Le quai transmet trois coups : grave, aigu, grave, avec une pause avant le dernier.',
      {
        correct: 'Jouer grave, aigu, pause, grave',
        decoys: ['Jouer aigu, grave, grave sans pause', 'Frapper les trois postes à la fois'],
      },
    ),
    action('54', 'Le dernier poste renvoie le signal complet.', {
      label: 'Présenter le motif au musicien',
    }),
  ],
  '041': [
    action(
      '54',
      'La première escale du courrier est Antokiba. Le passager doit rester à portée d’Accompagnement.',
      { label: 'Prendre le courrier et le manifeste' },
    ),
    choice(
      '12',
      'Le passager doit arriver avec toi à Masadora. Retour ne cible que des villes déjà visitées. Le port se rejoint à pied depuis Rubicuta.',
      {
        correct: 'Prévoir Accompagnement vers Masadora puis Retour vers Rubicuta',
        decoys: [
          'Employer Retour pour emmener le passager',
          'Expédier le passager sans destination visitée',
        ],
      },
    ),
    action(
      '18',
      'Depuis Antokiba, lance Accompagnement vers Masadora avec un joueur rencontré à portée. Le poste vérifiera son arrivée.',
      {
        label: 'Faire viser le manifeste de l’escale',
        rules: { proof: { journey: 'accompanied' } },
      },
    ),
    action('54', 'Lance Retour seul vers Rubicuta, puis rallie le bureau du port à pied.', {
      label: 'Remettre le courrier et le manifeste',
      rules: { proof: { journey: 'return' } },
    }),
  ],
  '042': [
    choice(
      '35',
      'Le premier témoin a vu la caisse posée, le second a entendu le choc, le troisième a ramassé le flacon fendu.',
      {
        correct: 'Ordonner caisse, choc, flacon fendu',
        decoys: ['Ordonner flacon, caisse, choc', 'Conclure que la caisse a été volée'],
      },
    ),
    choice(
      '35',
      'Le choc et le flacon fendu sont les deux faits qui se recoupent à la lecture des témoignages.',
      {
        correct: 'Conclure à la rupture du flacon après le choc',
        decoys: ['Ajouter le nom d’un coupable absent des témoignages'],
      },
    ),
  ],
  '044': [
    choice(
      '73',
      'Le partenaire ouvre sur une menace calme. La scène indique une réponse basse près de l’escalier, puis la remise de la lettre.',
      {
        correct: 'Rejoindre l’escalier, répondre bas et tendre la lettre',
        decoys: ['Crier au seuil et cacher la lettre'],
      },
    ),
    choice(
      '73',
      'À la reprise, la menace est devenue une demande pressante. La lettre reste le seul accessoire.',
      {
        correct: 'Accélérer la réponse sans changer l’accessoire',
        decoys: ['Rejouer au même rythme avec un autre objet'],
      },
    ),
  ],
  '045': [
    choice(
      '39',
      'Le stock contient deux lampes. Trois commandes demandent deux lampes au total et un sac. Le budget permet d’acheter le sac.',
      {
        correct: 'Réserver les lampes du stock et acheter le sac',
        decoys: [
          'Racheter deux lampes sans prendre le sac',
          'Livrer les lampes avant de lire les commandes',
        ],
      },
    ),
    action('35', 'Le premier commerce vérifie ses quantités au reçu.', {
      label: 'Déposer la première livraison',
    }),
    action('36', 'Le second commerce confirme sa réception et ton solde reste positif.', {
      label: 'Clôturer et faire viser les commandes',
    }),
  ],
  '047': [
    action('47', 'La jeune fille dort. Prends la relève à la lampe sans la réveiller.', {
      label: 'Régler la lampe au minimum',
    }),
    choice(
      '42',
      'Le poste attend le message avant la relève. Le chemin du camp passe près du lit et le sentier des tentes reste silencieux.',
      {
        correct: 'Porter le message par le sentier des tentes',
        decoys: ['Traverser le camp en faisant sonner la cloche'],
      },
    ),
    action('47', 'Le message est arrivé et la jeune fille a dormi jusqu’à la relève.', {
      label: 'Rendre la lampe à la relève',
    }),
  ],
  '048': [
    choice('72', 'Le figurant préfère la menthe, tolère le thym et évite la lavande.', {
      correct: 'Identifier le bouquet de menthe',
      decoys: ['Choisir la lavande', 'Mélanger toutes les plantes'],
    }),
    action(
      '81',
      'La jeune fille se tient à côté de lui. Son parfum lui rappelle le bouquet qu’il avait préféré.',
      { label: 'Observer son retour au calme' },
    ),
  ],
  '049': [
    choice(
      '65',
      'La sirène vivait dans une eau calme et fraîche, à l’abri du soleil. Le bassin peut être alimenté avec l’échantillon du commerce.',
      {
        correct: 'Remplir le bassin à l’ombre avec l’eau fraîche',
        decoys: [
          'Remplir un bassin exposé au soleil',
          'Laisser le bassin à sec pour mieux entendre',
        ],
      },
    ),
    action(
      '65',
      'Elle s’installe dans le bassin. Un repère de respiration signale que le milieu convient, même si elle ne chante pas.',
      { label: 'Vérifier le bassin puis approcher la sirène' },
    ),
  ],
  '050': [
    choice(
      '45',
      'Les empreintes profondes et les petites portent toutes deux un ergot intérieur. Une autre série porte un ergot extérieur.',
      {
        correct: 'Associer les deux générations à ergot intérieur',
        decoys: ['Associer deux empreintes de même taille', 'Suivre la série à ergot extérieur'],
      },
    ),
    action('45', 'La piste la plus fraîche mène au nid. L’éleveur attend ton relevé.', {
      label: 'Consigner les deux générations',
    }),
  ],
  '051': [
    action(
      '49',
      'Le dragon reçoit un bol au signal « eau » et un bloc au signal « pierre ». Entraîne-le aux deux associations.',
      { label: 'Présenter les deux objets et leurs signaux' },
    ),
    choice('49', 'Les objets ont changé de place. Le dragon demande « eau ».', {
      correct: 'Présenter le bol malgré le changement de place',
      decoys: ['Présenter l’objet qui occupait l’ancienne place du bol'],
    }),
    choice('49', 'Le dragon demande maintenant « pierre ».', {
      correct: 'Présenter le bloc et attendre sa réponse',
      decoys: ['Présenter de nouveau le bol'],
    }),
  ],
  '052': [
    action(
      '70',
      'Goreinu signale deux zones où les criquets pullulent. Sur l’une, les éclats se déplacent à chaque saut.',
      { label: 'Demander la direction de la berge' },
    ),
    choice(
      '71',
      'Les éclats mobiles se trouvent près des roseaux. Les reflets restent fixes du côté des galets.',
      {
        correct: 'Approcher à pas lents des roseaux et capturer un criquet',
        decoys: ['Bondir vers les galets', 'Ramasser les galets brillants'],
      },
    ),
  ],
}
