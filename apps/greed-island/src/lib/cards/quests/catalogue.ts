import { day, hour, minute } from '../effects/state'
import { action, choice, wait, type Quest, type QuestStep } from './steps'
import type { Exercise } from './exercises'

const lenses = { proof: { id: '021', form: 'material' } } as const
const necklace = { proof: { id: '084', form: 'equipped' } } as const

const routes: Record<string, QuestStep[]> = {
  '001': [
    action(
      '94',
      'L’ancien décrit un animal familier. Sa patte arrière laisse un croissant à côté de trois points.',
      'Consigner l’indice de l’ancien',
    ),
    choice(
      '93',
      'Trois pistes traversent la lisière. L’animal cherche les fourrés et s’éloigne si tu cours.',
      'Suivre à pas lents les trois points et le croissant',
      'Suivre les deux sabots',
      'Courir sur la piste aux quatre points',
    ),
    action(
      '93',
      'L’animal entre sous les branches entrelacées du Jardin du dieu de la montagne.',
      'Convertir le seuil du Jardin',
    ),
  ],
  '003': [
    action(
      '69',
      'Hisoka prête deux récipients. Les deux becs coulent, mais une seule cruche se remplit en continu.',
      'Emporter les récipients',
    ),
    action(
      '48',
      'Le premier prélèvement donne un litre de chaque côté.',
      'Placer les deux récipients sous les becs',
    ),
    wait('48', 'Laisse les becs couler une minute avant le second prélèvement.', minute),
    choice(
      '48',
      'À gauche, le niveau a cessé de monter. À droite, il a gagné un litre.',
      'Retenir la cruche de droite',
      'Retenir la cruche de gauche',
    ),
    action(
      '69',
      'Rends les récipients et montre les deux relevés à Hisoka.',
      'Conclure l’échange d’essai',
    ),
  ],
  '004': [
    choice(
      '96',
      'La vapeur remonte du conduit bas. La grille d’entrée est colmatée et le trop-plein est dégagé.',
      'Déboucher la grille d’entrée à la pelle',
      'Boucher le trop-plein',
      'Creuser sous le circuit froid',
    ),
    action(
      '96',
      'Le débit et la chaleur du bassin restent stables. Le bain de trente minutes par jour servira ensuite au soin.',
      'Convertir la source thermale',
    ),
  ],
  '005': [
    action(
      '97',
      'La cavité ramène toujours gratuitement à son seuil, même si sa sortie débouche ailleurs.',
      'Poser une pierre repère et franchir la cavité',
    ),
    choice(
      '97',
      'À la sortie, le vent souffle sur un cairn. Un passage devant lui porte le même signe que le seuil d’origine.',
      'Prendre une pierre du cairn et suivre le signe du retour',
      'Payer le passeur du promontoire',
      'Entrer dans l’ouverture sans signe derrière le cairn',
    ),
    action(
      '97',
      'Le repère à l’entrée est toujours en place.',
      'Déposer la pierre témoin et convertir le seuil',
    ),
  ],
  '006': [
    action(
      '48',
      'Le cueilleur a vu près d’une seule source une fleur à cinq pétales violets.',
      'Reporter l’indice sur le carnet',
    ),
    choice(
      '98',
      'La coupe près des cinq pétales violets se remplit d’eau claire. Une autre coupe est décorée de quatre pétales jaunes.',
      'Puiser près de la fleur violette',
      'Puiser près du motif jaune',
      'Chercher une coupe déjà remplie de vin',
    ),
    action(
      '98',
      'Le prélèvement confirme la source. Une fois puisée, l’eau met une semaine à devenir une boisson aléatoire.',
      'Convertir la source',
    ),
  ],
  '007': [
    choice(
      '38',
      'Le tailleur demande l’échantillon marqué d’un cercle. Les deux pèsent 3 kg et portent chacun une inscription.',
      'Prendre la pierre au cercle',
      'Prendre la pierre au triangle',
      'Laisser les pierres et apporter les fiches',
    ),
    action(
      '13',
      'Le tailleur attend à la terrasse. L’échantillon d’exercice est inerte.',
      'Déposer la pierre au poste de contrôle',
    ),
  ],
  '008': [
    action(
      '99',
      'À travers la berge, les lunettes révèlent un repère de niveau immergé. Les autres bassins ne portent aucun repère.',
      'Repérer l’étang avec les lunettes',
      lenses,
    ),
    choice(
      '99',
      'Le gardien prête un poisson vivant. Le repère immergé porte trois stries.',
      'Relâcher le poisson au repère à trois stries',
      'Relâcher le poisson dans l’abreuvoir',
      'Garder le poisson dans le seau',
    ),
    wait('99', 'Reviens le lendemain vérifier le nombre de poissons.', day),
    choice(
      '99',
      'Le bassin strié contient maintenant deux poissons. L’abreuvoir est vide.',
      'Montrer au gardien le second poisson',
      'Déclarer le seau comme preuve',
    ),
  ],
  '009': [
    action(
      '100',
      'Les fruits de la branche basse sont mûrs. Le gardien demande de repérer la branche avant de la vider.',
      'Récolter et nouer un ruban à la branche basse',
    ),
    wait('100', 'Laisse passer la nuit avant la seconde récolte.', day),
    choice(
      '100',
      'Des fruits différents poussent à la branche que tu avais marquée.',
      'Apporter les nouveaux fruits de la branche au ruban',
      'Chercher une branche qui porte les fruits d’hier',
    ),
  ],
  '010': [
    choice(
      '38',
      'Le premier avis cherche une cartographe. L’annonce de la terrasse indique qu’elle y trace ses plans au lever du jour.',
      'Noter la terrasse à l’aube',
      'Noter la terrasse après la fermeture',
      'Noter le port à l’aube',
    ),
    choice(
      '13',
      'Le second avis demande un pêcheur qui vend à côté du belvédère au retour des barques, à midi.',
      'Vérifier le belvédère à midi',
      'Vérifier la place à minuit',
      'Attendre la cartographe',
    ),
  ],
  '011': [
    choice(
      '39',
      'La réserve est de 500 J. Le passage rapide coûte 400 J. Le détour est gratuit. Le bateau du retour coûte 300 J et ne part que demain.',
      'Prendre le détour et garder 500 J',
      'Prendre le passage rapide et garder 100 J',
    ),
    action(
      '12',
      'La marchandise est arrivée. Le batelier peut encore être payé.',
      'Montrer les deux coûts au marchand',
    ),
  ],
  '012': [
    action(
      '18',
      'Le mot « portée » brille sur la page, avec la définition « distance à laquelle une action peut atteindre sa cible ».',
      'Mémoriser le mot et sa définition',
    ),
    wait('16', 'Le tableau d’incident de la zone rocheuse est renouvelé le lendemain.', day),
    choice(
      '16',
      'Le projectile s’arrête avant la cible. La borne la plus proche est accessible.',
      'Avancer jusqu’à la borne et relancer',
      'Attendre derrière la borne éloignée',
      'Mettre le projectile dans le carnet',
    ),
  ],
  '013': [
    choice(
      '57',
      'Trois jetons bonus sont encore inutilisés. Le comptable n’accepte que deux bonus intacts.',
      'Mettre deux bonus intacts en réserve',
      'Dépenser les trois bonus',
      'Jouer le dé à la place du dépôt',
    ),
    action(
      '57',
      'Le comptable vérifie le dépôt et convertit la petite chance épargnée.',
      'Présenter le livret d’essai',
    ),
  ],
  '014': [
    choice(
      '102',
      'Le dossier exige d’écarter le coursier. Il apparaît seul sur un portrait et avec les deux témoins sur une autre photo.',
      'Découper le portrait individuel du coursier',
      'Découper uniquement sa silhouette sur la photo de groupe',
      'Découper le portrait d’un témoin',
    ),
    action(
      '102',
      'Les deux témoins restent disponibles pour le dossier.',
      'Faire vérifier la planche par le studio',
    ),
  ],
  '015': [
    choice(
      '34',
      'Le génie sépare les vœux réellement différents. Augmenter le montant d’une somme ne crée pas un nouveau vœu.',
      'Choisir une boussole, visiter un seuil et retrouver un colis',
      'Choisir 100 J, 101 J et 102 J',
      'Demander trois fois le même colis',
    ),
    action(
      '34',
      'Le génie conserve son choix des trois vœux parmi les mille de l’objet obtenu.',
      'Déposer trois exemples distincts',
    ),
  ],
  '016': [
    action(
      '49',
      'Au premier essai, la cible du cyclope disparaît sous le projectile au moment du rebond.',
      'Demander au roi des fées d’observer',
    ),
    choice(
      '16',
      'Son conseil : laisse la cible revenir en place après le premier rebond.',
      'Attendre le retour et viser l’œil',
      'Lancer aussitôt au sol',
      'Viser le rebord sans attendre',
    ),
  ],
  '018': [
    choice(
      '72',
      'Deux silhouettes restent fixes. La troisième change de borne, puis cligne de l’œil près du lampadaire.',
      'Approcher la silhouette mobile après le clin d’œil',
      'Courir vers la silhouette immobile',
      'Saisir le lampadaire',
    ),
    action(
      '72',
      'Le diablotin reste à découvert le temps de l’interaction.',
      'Convertir la créature',
    ),
  ],
  '019': [
    action(
      '42',
      'Le gardien prête un oreiller. Le corps reste devant la tente. Tu disposes de 24 h sur l’horloge de l’île pour le rejoindre.',
      'Commencer la reconnaissance astrale',
    ),
    choice(
      '42',
      'Dans la pièce voisine : un carré au sol et un croissant sur le linteau.',
      'Revenir au corps et rapporter le carré et le croissant',
      'Rester en projection au-delà des 24 h de l’oreiller',
      'Rapporter le cercle et le triangle',
    ),
  ],
  '020': [
    choice(
      '39',
      'Deux cadrans de comparaison indiquent la joie et la colère. Le cadran d’essai est en agitation.',
      'Aligner son aiguille sur midi',
      'Aligner son aiguille sur six heures',
      'Arrêter le cadran',
    ),
    action('39', 'La seconde lecture indique le calme.', 'Noter le nouveau relevé'),
  ],
  '021': [
    choice(
      '50',
      'Le premier cran rend la couche de bois transparente. Le coffre témoin est derrière la couche de pierre.',
      'Augmenter la profondeur puis passer par le côté du coffre',
      'Garder le premier cran et viser droit devant',
      'Ouvrir au hasard les paquets du rayon',
    ),
    choice(
      '50',
      'Le carton des boîtes ordinaires devient transparent. Un paquet de sorts reste sombre sur tous les crans.',
      'Laisser le paquet de sorts fermé et signaler son opacité',
      'Déchirer le paquet pour contrôler les lunettes',
    ),
  ],
  '022': [
    action(
      '16',
      'Un bouton à deux encoches est tombé d’une poche ventrale. D’autres objets continuent la piste.',
      'Suivre les objets tombés',
    ),
    choice(
      '45',
      'Au croisement, Toraemon cherche l’objet avec deux encoches. Deux leurres portent une ou trois encoches.',
      'Rendre le bouton à deux encoches et approcher',
      'Rendre celui à une encoche',
      'Fouiller la poche de la créature',
    ),
  ],
  '023': [
    action(
      '35',
      'L’histoire s’interrompt à la description d’une plume. Le libraire te demande de la reprendre au retour.',
      'Insérer le marque-page à la dernière phrase',
    ),
    choice(
      '35',
      'La plume de la vitrine porte un ruban vert. Celle du comptoir est en métal.',
      'Reprendre le récit marqué et noter le ruban vert',
      'Rouvrir au hasard et noter le métal',
    ),
  ],
  '024': [
    choice(
      '39',
      'Le trajet direct arrive avant midi. Le scénario saisi doit vérifier l’effet d’un arrêt au comptoir.',
      'Saisir « Et si la livraison passait par le comptoir ? »',
      'Saisir simplement « Livraison »',
      'Jouer le reportage sans changer le trajet',
    ),
    choice(
      '12',
      'Le film montre que l’arrêt retarde le livreur après la fermeture du destinataire.',
      'Consigner le retard causé par le détour',
      'Consigner une hausse de prix absente du film',
    ),
  ],
  '025': [
    choice(
      '57',
      'Le casino prête un dé de démonstration. Un crâne succède à une série d’étoiles dans le relevé.',
      'Annuler les gains de la série après le crâne',
      'Changer de machine au cinquième gain pour annuler le risque',
      'Compter le crâne comme une nouvelle étoile',
    ),
    action('57', 'Le gérant vérifie le relevé d’essai.', 'Recevoir le Dé du risque'),
  ],
  '026': [
    choice(
      '42',
      'Tu as déjà porté un bloc, rempli un récipient et récolté des fruits devant le chef d’équipe. Tu n’as jamais réparé sa charrette.',
      'Noter le bloc, l’eau et la récolte',
      'Noter la réparation, le bloc et l’eau',
      'Demander aux nains de construire une nouvelle charrette',
    ),
    wait('42', 'Dors une nuit pour laisser travailler les sept nains.', 8 * hour),
    action('42', 'Les trois postes appris sont prêts.', 'Vérifier les tâches au réveil'),
  ],
  '028': [
    choice(
      '72',
      'Lise souhaite que la méfiance de Milo envers elle passe du niveau 6 au niveau 2. Tu es l’opérateur extérieur au duo.',
      'Régler Milo → Lise sur 2',
      'Régler Lise → Milo sur 2',
      'Régler Milo → toi sur 2',
    ),
    action(
      '72',
      'Les deux figurants confirment la direction du changement.',
      'Rendre la télécommande d’essai',
    ),
  ],
  '029': [
    choice(
      '39',
      'Le registre indique un produit vendu, mais absent aujourd’hui : « Lanterne de voyage ». La perle témoin est une pièce d’exposition.',
      'Réserver une Lanterne de voyage',
      'Réserver la perle témoin',
      'Réserver un objet sans nom',
    ),
    action(
      '52',
      'La lanterne réservée coûte 500 J. Le bon garantit sa disponibilité.',
      'Payer la lanterne et prendre le reçu',
      { cost: 500 },
    ),
    action('39', 'Le comptoir compare le reçu avec la réservation.', 'Rapporter le reçu'),
  ],
  '030': [
    action(
      '61',
      'Le marchand d’une reconstitution te présente un Coussin à faveurs. Tu peux examiner la carte au contact du Collier du Paladin.',
      'Toucher la carte avec le collier équipé',
      necklace,
    ),
    choice(
      '61',
      'La carte change au contact du collier. C’était une contrefaçon.',
      'Demander la remise du véritable 030',
      'Accepter le faux 030',
      'Déclencher une faveur en découpant la carte',
    ),
  ],
  '031': [
    choice(
      '67',
      'Le gardien a deux souvenirs de son proche. Le seul détail commun est la lanterne que le proche allumait à l’aube.',
      'Demander à quelle heure il allumait sa lanterne',
      'Demander le prix actuel d’une lampe',
      'Demander au gardien de répondre lui-même',
    ),
    wait('67', 'La réponse apparaît le lendemain de l’envoi.', day),
    choice(
      '67',
      'Deux plis arrivent. Seul l’un mentionne l’aube et la lanterne.',
      'Remettre au gardien la réponse sur la lanterne',
      'Remettre le relevé du prix des lampes',
    ),
  ],
  '032': [
    choice(
      '38',
      'Le messager recherché finit sa formule par « à la terrasse ». Le second poste reconnaît sa voix.',
      'Imiter le messager de la terrasse',
      'Imiter le colporteur du port',
    ),
    choice(
      '13',
      'Au poste d’arrivée, un verre d’eau est servi avant la prise de parole.',
      'Prononcer la formule avant de boire',
      'Boire puis prononcer la formule',
    ),
  ],
  '033': [
    choice(
      '36',
      'Le volontaire montre le résultat du biscuit d’essai. Sur deux notices, l’une prévoit un retour au bout de 24 h et l’autre un changement permanent.',
      'Rendre la boîte identifiée avec la notice de 24 h',
      'Rendre la boîte avec la notice permanente',
    ),
    action('36', 'Le comptoir vérifie l’étiquette au registre.', 'Recevoir la boîte scellée'),
  ],
  '034': [
    choice(
      '12',
      'Le témoin a vu ta première rencontre à Antokiba et l’objet que tu as présenté au comptoir.',
      'Demander où tu as rencontré le témoin et quel objet tu as montré',
      'Demander où le témoin habite et ce qu’il a acheté',
      'Demander au témoin de deviner ton prochain voyage',
    ),
    action(
      '39',
      'Les réponses concernent bien le rédacteur. Compare-les aux entrées correspondantes du carnet.',
      'Faire vérifier les deux réponses',
    ),
  ],
  '035': [
    choice(
      '81',
      'Une petite panthère et un grand lapin ont le même volume et la même démarche. L’autre animal marche à reculons.',
      'Suivre la panthère puis le grand lapin',
      'Suivre les deux animaux de même hauteur',
      'Suivre la démarche inversée',
    ),
    action(
      '81',
      'Le chat s’arrête au dernier repère.',
      'Poser la nourriture et attendre qu’il approche',
    ),
  ],
  '036': [
    choice(
      '52',
      'L’établi contient une lampe fendue et deux ustensiles qui fonctionnent.',
      'Enfermer la lampe fendue dans l’atelier',
      'Enfermer une bassine intacte',
      'Laisser la porte de l’atelier ouverte',
    ),
    wait('52', 'La porte doit rester fermée pendant 24 h.', day),
    action('52', 'La lampe a le même numéro et s’allume de nouveau.', 'Tester la lampe restaurée'),
  ],
  '037': [
    choice(
      '33',
      'Le panneau du relais indique un lancer sur la marque centrale et une réception juste après le rebond.',
      'Viser le centre puis réceptionner après le rebond',
      'Lancer hors du terrain et courir',
      'Réceptionner avant le lancer',
    ),
    choice(
      '33',
      'Les gradins donnent le dernier ordre : bas, milieu, haut.',
      'Suivre le parcours bas → milieu → haut',
      'Suivre haut → bas → milieu',
    ),
  ],
  '038': [
    choice(
      '38',
      'Sur le croquis du peintre, la coupe est au premier plan, le tabouret au milieu et la lanterne derrière.',
      'Placer coupe, tabouret puis lanterne depuis le repère du peintre',
      'Placer la lanterne devant la coupe',
      'Aligner les trois objets sur le même plan',
    ),
    action(
      '38',
      'Les accessoires se retrouvent à la profondeur du croquis.',
      'Faire valider le cadrage',
    ),
  ],
  '039': [
    choice(
      '12',
      'Le budget permet deux mesures. La citerne est vide et la route qui y mène est bloquée. Le comptoir est déjà ouvert.',
      'Promettre le point d’eau et un chemin sûr',
      'Promettre de rouvrir le comptoir et ignorer la citerne',
      'Promettre les trois mesures au même prix',
    ),
    action(
      '39',
      'Le passage au point d’eau est rétabli. Le registre de livraison peut faire foi.',
      'Déposer la preuve de la première mesure',
    ),
  ],
  '040': [
    choice(
      '54',
      'Le quai transmet trois coups : grave, aigu, grave, avec une pause avant le dernier.',
      'Jouer grave, aigu, pause, grave',
      'Jouer aigu, grave, grave sans pause',
      'Frapper les trois postes à la fois',
    ),
    action('54', 'Le dernier poste renvoie le signal complet.', 'Présenter le motif au musicien'),
  ],
  '041': [
    action(
      '54',
      'La première escale du courrier est Antokiba. Le passager doit rester à portée d’Accompagnement.',
      'Prendre le courrier et le manifeste',
    ),
    choice(
      '12',
      'Le passager doit arriver avec toi à Masadora. Retour ne cible que des villes déjà visitées. Le port se rejoint à pied depuis Rubicuta.',
      'Prévoir Accompagnement vers Masadora puis Retour vers Rubicuta',
      'Employer Retour pour emmener le passager',
      'Expédier le passager sans destination visitée',
    ),
    action(
      '18',
      'Depuis Antokiba, lance Accompagnement vers Masadora avec un joueur rencontré à portée. Le poste vérifiera son arrivée.',
      'Faire viser le manifeste de l’escale',
      { proof: { journey: 'accompanied' } },
    ),
    action(
      '54',
      'Lance Retour seul vers Rubicuta, puis rallie le bureau du port à pied.',
      'Remettre le courrier et le manifeste',
      { proof: { journey: 'return' } },
    ),
  ],
  '042': [
    choice(
      '35',
      'Le premier témoin a vu la caisse posée, le second a entendu le choc, le troisième a ramassé le flacon fendu.',
      'Ordonner caisse, choc, flacon fendu',
      'Ordonner flacon, caisse, choc',
      'Conclure que la caisse a été volée',
    ),
    choice(
      '35',
      'Le choc et le flacon fendu sont les deux faits qui se recoupent à la lecture des témoignages.',
      'Conclure à la rupture du flacon après le choc',
      'Ajouter le nom d’un coupable absent des témoignages',
    ),
  ],
  '044': [
    choice(
      '73',
      'Le partenaire ouvre sur une menace calme. La scène indique une réponse basse près de l’escalier, puis la remise de la lettre.',
      'Rejoindre l’escalier, répondre bas et tendre la lettre',
      'Crier au seuil et cacher la lettre',
    ),
    choice(
      '73',
      'À la reprise, la menace est devenue une demande pressante. La lettre reste le seul accessoire.',
      'Accélérer la réponse sans changer l’accessoire',
      'Rejouer au même rythme avec un autre objet',
    ),
  ],
  '045': [
    choice(
      '39',
      'Le stock contient deux lampes. Trois commandes demandent deux lampes au total et un sac. Le budget permet d’acheter le sac.',
      'Réserver les lampes du stock et acheter le sac',
      'Racheter deux lampes sans prendre le sac',
      'Livrer les lampes avant de lire les commandes',
    ),
    action(
      '35',
      'Le premier commerce vérifie ses quantités au reçu.',
      'Déposer la première livraison',
    ),
    action(
      '36',
      'Le second commerce confirme sa réception et ton solde reste positif.',
      'Clôturer et faire viser les commandes',
    ),
  ],
  '047': [
    action(
      '47',
      'La jeune fille dort. Prends la relève à la lampe sans la réveiller.',
      'Régler la lampe au minimum',
    ),
    choice(
      '42',
      'Le poste attend le message avant la relève. Le chemin du camp passe près du lit et le sentier des tentes reste silencieux.',
      'Porter le message par le sentier des tentes',
      'Traverser le camp en faisant sonner la cloche',
    ),
    action(
      '47',
      'Le message est arrivé et la jeune fille a dormi jusqu’à la relève.',
      'Rendre la lampe à la relève',
    ),
  ],
  '048': [
    choice(
      '72',
      'Le figurant préfère la menthe, tolère le thym et évite la lavande.',
      'Identifier le bouquet de menthe',
      'Choisir la lavande',
      'Mélanger toutes les plantes',
    ),
    action(
      '81',
      'La jeune fille se tient à côté de lui. Son parfum lui rappelle le bouquet qu’il avait préféré.',
      'Observer son retour au calme',
    ),
  ],
  '049': [
    choice(
      '65',
      'La sirène vivait dans une eau calme et fraîche, à l’abri du soleil. Le bassin peut être alimenté avec l’échantillon du commerce.',
      'Remplir le bassin à l’ombre avec l’eau fraîche',
      'Remplir un bassin exposé au soleil',
      'Laisser le bassin à sec pour mieux entendre',
    ),
    action(
      '65',
      'Elle s’installe dans le bassin. Un repère de respiration signale que le milieu convient, même si elle ne chante pas.',
      'Vérifier le bassin puis approcher la sirène',
    ),
  ],
  '050': [
    choice(
      '45',
      'Les empreintes profondes et les petites portent toutes deux un ergot intérieur. Une autre série porte un ergot extérieur.',
      'Associer les deux générations à ergot intérieur',
      'Associer deux empreintes de même taille',
      'Suivre la série à ergot extérieur',
    ),
    action(
      '45',
      'La piste la plus fraîche mène au nid. L’éleveur attend ton relevé.',
      'Consigner les deux générations',
    ),
  ],
  '051': [
    action(
      '49',
      'Le dragon reçoit un bol au signal « eau » et un bloc au signal « pierre ». Entraîne-le aux deux associations.',
      'Présenter les deux objets et leurs signaux',
    ),
    choice(
      '49',
      'Les objets ont changé de place. Le dragon demande « eau ».',
      'Présenter le bol malgré le changement de place',
      'Présenter l’objet qui occupait l’ancienne place du bol',
    ),
    choice(
      '49',
      'Le dragon demande maintenant « pierre ».',
      'Présenter le bloc et attendre sa réponse',
      'Présenter de nouveau le bol',
    ),
  ],
  '052': [
    action(
      '70',
      'Goreinu signale deux zones où les criquets pullulent. Sur l’une, les éclats se déplacent à chaque saut.',
      'Demander la direction de la berge',
    ),
    choice(
      '71',
      'Les éclats mobiles se trouvent près des roseaux. Les reflets restent fixes du côté des galets.',
      'Approcher à pas lents des roseaux et capturer un criquet',
      'Bondir vers les galets',
      'Ramasser les galets brillants',
    ),
  ],
  '054': [
    choice(
      '93',
      'Le cocon ancien est sur une tige jaune. De la même plante, une trace de nectar mène jusqu’au papillon adulte.',
      'Suivre la tige jaune et capturer l’adulte',
      'Prendre le cocon pour l’ouvrir',
      'Suivre le pollen de la plante sans cocon',
    ),
    action(
      '93',
      'Le cocon est resté intact et l’adulte est dans le filet.',
      'Convertir le papillon capturé',
    ),
  ],
  '055': [
    choice(
      '101',
      'Le registre confirme un vol unique. La victime demande seulement la restitution de sa carte.',
      'Rapprocher le témoignage du vol et demander la restitution',
      'Escalader à une sanction sans contrôler le registre',
      'Régler une sanction sans victime identifiée',
    ),
    action(
      '101',
      'Le gérant constate le grief et sa réparation.',
      'Faire viser le dossier de restitution',
    ),
  ],
  '056': [
    choice(
      '102',
      'Le client se rappelle avoir posé son sac avant que la statue soit déplacée. L’horloge du premier souvenir marque 9 h et la statue est encore en place.',
      'Demander un portrait du client à 9 h',
      'Demander une vue de la place à 9 h sans le client',
      'Demander son portrait après le déplacement',
    ),
    action(
      '102',
      'Le studio développe le client à l’instant demandé.',
      'Comparer le portrait avec le souvenir',
    ),
  ],
  '057': [
    choice(
      '103',
      'Le refuge doit rester privé. Deux livreurs connaissent le premier et le deuxième seuil. Le troisième n’a aucun visiteur enregistré.',
      'Choisir le troisième refuge et livrer jusqu’au seuil',
      'Inviter le livreur à entrer dans le troisième refuge',
      'Donner l’adresse du premier à un compagnon',
    ),
    action(
      '38',
      'Le dépôt peut être effectué au repère de Rubicuta sans faire entrer le livreur.',
      'Déposer le colis à l’extérieur du seuil',
    ),
    action(
      '103',
      'Le registre confirme que personne n’est entré.',
      'Terminer l’inspection en solo',
    ),
  ],
  '058': [
    choice(
      '104',
      'Le registre indique un prêt à 10 h dans un étui blanc. L’étui de 10 h est rangé par erreur avec les retours du soir.',
      'Rendre l’étui blanc au destinataire de 10 h',
      'Projeter son contenu devant les clients',
      'Rendre le premier étui venu',
    ),
    action(
      '104',
      'La restitution correspond au registre et le secret est intact.',
      'Faire viser le retour',
    ),
  ],
  '059': [
    action(
      '105',
      'Le pupitre associe « nami » à poisson, « mizu » à eau et « futatsu » à deux. L’étude charge le minuteur de prêt pour une heure de l’île.',
      'Étudier les mots de la commande',
    ),
    choice(
      '65',
      'Le client commande « nami, futatsu ». Le minuteur a démarré dès la fin de l’étude.',
      'Servir deux poissons',
      'Servir deux récipients d’eau',
      'Servir un seul poisson',
    ),
    action('105', 'Le professeur vérifie le reçu du marché.', 'Rapporter le reçu'),
  ],
  '060': [
    choice(
      '54',
      'Un habitant a perdu une clé depuis cinq semaines. Une deuxième clé a été perdue hier. La clé ancienne a une entaille sur le panneton.',
      'Déclarer la clé entaillée perdue depuis cinq semaines',
      'Déclarer la clé d’hier',
      'Déclarer un objet sans le décrire',
    ),
    wait('54', 'Le service livre le lendemain du signalement.', day),
    action(
      '54',
      'Le panneton de la clé livrée porte l’entaille signalée.',
      'Comparer la livraison au signalement',
    ),
  ],
  '061': [
    action(
      '106',
      'Le monnayeur demande 500 J. Deux dossiers d’exercice sont prêts.',
      'Payer le bilan d’essai · 500 J',
      { cost: 500 },
    ),
    choice(
      '106',
      'La cabine répond « aucune anomalie » pour le premier dossier et « anomalie » pour le second.',
      'Orienter le second dossier vers la consultation',
      'Diagnostiquer une maladie précise avec le seul voyant',
      'Envoyer le dossier normal et classer l’autre',
    ),
  ],
  '062': [
    choice(
      '107',
      'Il reste deux heures avant l’échéance extérieure. Une heure au club vaut un jour dehors. Tes deux ordres peuvent être donnés en quelques minutes.',
      'Donner les deux ordres immédiatement puis ressortir',
      'Passer une heure au club avant le départ',
      'Attendre que la date extérieure change',
    ),
    action(
      '107',
      'La dépêche reste dans le délai de l’horloge extérieure.',
      'Remettre la dépêche au seuil',
    ),
  ],
  '063': [
    choice(
      '108',
      'Une convive a demandé un bouillon et l’autre un ragoût. Toutes deux ont l’impression d’avoir mangé.',
      'Servir les deux commandes puis préparer deux compléments',
      'Confondre les plats et donner un seul complément',
      'Fermer le service à la première impression de satiété',
    ),
    action(
      '108',
      'La satiété était illusoire. Les compléments attendent au seuil.',
      'Remettre les deux compléments à la sortie',
    ),
  ],
  '064': [
    choice(
      '72',
      'La préparatrice montre une commande au sceau à deux lunes. Deux annonces portent un soleil ou une seule lune.',
      'Prendre la commande aux deux lunes',
      'Prendre la commande du soleil',
      'Prendre la commande à une lune',
    ),
    choice(
      '57',
      'Le lot de Dorias aux deux lunes est inscrit au registre. Le philtre d’origine remplit un flacon de 500 pilules.',
      'Retirer le lot aux deux lunes et prendre le reçu',
      'Retirer le lot sans sceau',
      'Prélever une pilule dans un flacon anonyme',
    ),
    action(
      '72',
      'La préparatrice compare les sceaux. À Dorias, un philtre authentique permet aussi de négocier le laissez-passer 027.',
      'Présenter le reçu et recevoir le philtre',
    ),
  ],
  '065': [
    choice(
      '36',
      'Le mannequin de démonstration a 40 ans. Le registre associe une pilule à un an et le protocole d’essai demande deux ans de moins.',
      'Comparer le portrait à 38 ans',
      'Comparer le portrait à 42 ans',
      'Effacer les souvenirs du mannequin',
    ),
    action(
      '36',
      'Le volontaire reconnaît le souvenir à toutes les dates.',
      'Valider l’âge et la continuité du souvenir',
    ),
  ],
  '066': [
    choice(
      '57',
      'Le registre demande le lot de 200 pilules. Parmi trois lots, seul celui au cachet rayé contient la bonne quantité.',
      'Peser et retenir le lot au cachet rayé',
      'Retenir le lot de 100',
      'Mélanger les lots',
    ),
    choice(
      '57',
      'La figurine doit perdre deux unités. Une pilule d’essai fait baisser la graduation d’une unité.',
      'Préparer deux doses d’essai et vérifier la graduation',
      'Ajouter le nombre de doses correspondant au poids total',
    ),
  ],
  '067': [
    choice(
      '38',
      'Le mannequin démarre à 165 cm. L’épreuve utilise trois doses de démonstration à 1 cm chacune.',
      'Régler le repère à 168 cm',
      'Régler le repère à 167 cm',
      'Régler le repère à 195 cm',
    ),
    action(
      '38',
      'La notice conseille d’attendre 20 ans avant de prendre le vrai produit.',
      'Faire signer la mesure',
    ),
  ],
  '068': [
    choice(
      '38',
      'Deux charges doivent arriver au quai. La seconde est plus lourde et le ravitaillement se trouve au point de départ.',
      'Livrer la première, se ravitailler au dépôt, puis repartir',
      'Porter les deux charges sans escale',
      'Attendre un effet chronométré de la pilule d’essai',
    ),
    action('54', 'Le registre du quai a enregistré les deux charges.', 'Présenter les deux reçus'),
  ],
  '069': [
    choice(
      '38',
      'L’échantillon fait pousser des poils là où il touche la surface, même sur les doigts.',
      'Enfiler les gants et viser la zone marquée de la tête',
      'Appliquer à mains nues',
      'Enduire toutes les zones du mannequin',
    ),
    action(
      '38',
      'La zone témoin d’un ancien essai montre les marques du contact sans gants.',
      'Comparer les deux empreintes',
    ),
  ],
  '070': [
    choice(
      '45',
      'Le registre prévoit 1 L par jour pendant une semaine. Les étiquettes du troisième et du quatrième jour sont inversées.',
      'Remettre les jours 3 et 4 dans le bon ordre',
      'Mettre toutes les bouteilles au premier jour',
      'Séparer les jours selon leur goût',
    ),
    choice(
      '46',
      'Le profil de démonstration montre la prise et la position des pieds pour pousser le bloc, sans soulever la charge.',
      'Pousser le bloc jusqu’au repère bas',
      'Soulever le bloc au-dessus de la paroi',
    ),
  ],
  '071': [
    choice(
      '45',
      'Trois prototypes inertes sont testés. Les capteurs intérieurs réagissent tous. Seul l’échantillon au sceau vert atteint le capteur extérieur.',
      'Isoler le prototype vert et couper la diffusion',
      'Continuer à pulvériser le prototype vert',
      'Chercher un antidote chez les créatures',
    ),
    action(
      '45',
      'Le capteur extérieur ne reçoit plus le signal. Le registre a conservé la mesure du débordement.',
      'Consigner le débordement',
    ),
  ],
  '072': [
    action(
      '102',
      'Le mannequin de référence doit être photographié de face, yeux à même hauteur.',
      'Prendre la photo de référence',
    ),
    choice(
      '45',
      'Deux prises sont affichées. La première est de face. La seconde inverse l’orientation du profil.',
      'Charger la première photo et comparer au profil demandé',
      'Charger la seconde photo',
      'Lancer une opération sans photo',
    ),
  ],
  '073': [
    action(
      '46',
      'Le poste d’essai a marqué la cible d’un accident. Le registre ne donne aucun moyen de choisir sa destination.',
      'Relever la trace de l’incident initial',
    ),
    choice(
      '46',
      'La trace bifurque après le point protégé. L’impact frais se trouve au dernier repère de gauche.',
      'Poser le témoin sur l’impact final à gauche',
      'Poser le témoin sur la cible initiale',
      'Imposer que la prochaine déviation aille à droite',
    ),
  ],
  '074': [
    action(
      '70',
      'Le pêcheur a l’horaire, l’artisane a le plan et le veilleur connaît le repère de rive.',
      'Réunir les trois témoignages',
    ),
    choice(
      '70',
      'Le trajet est possible à l’aube par le sentier du plan, jusqu’à la borne signalée par le veilleur.',
      'Attribuer l’horaire au pêcheur, le plan à l’artisane et la borne au veilleur',
      'Attribuer les trois indices au veilleur',
      'Partir avant de rapprocher les trois indices',
    ),
  ],
  '076': [
    action(
      '57',
      'Le marchand a laissé un avis de départ pour le quai après l’escale de Dorias. La Loterie combinée au Dé du risque peut également produire ce rubis.',
      'Consigner la prochaine escale',
    ),
    choice(
      '54',
      'L’ancien avis parle de Masadora. Le dernier avis, daté du jour, indique le comptoir du port.',
      'Rejoindre le marchand au comptoir du port',
      'Suivre l’ancien avis pour Masadora',
      'Attendre le marchand une semaine à Dorias',
    ),
  ],
  '077': [
    action(
      '72',
      'Une marque derrière le panneau de l’atelier donne le code des artisans. Elle est cachée à la vue ordinaire.',
      'Lire la marque avec les lunettes',
      lenses,
    ),
    choice(
      '72',
      'Le figurant demande les cheveux courts, garde son manteau et souhaite un portrait en pied. Trois artisans offrent coupe, teinture du manteau et cadrage.',
      'Demander la coupe et le cadrage en pied, garder le manteau',
      'Teindre le manteau et cadrer seulement le visage',
      'Demander aux trois artisans de modifier le manteau',
    ),
    action(
      '72',
      'Le portrait final correspond à la demande du figurant.',
      'Montrer le portrait à l’artisan',
    ),
  ],
  '078': [
    action(
      '74',
      'Le dernier itinéraire du rivage peut être suivi à pied. La patrouille d’exercice attend au débarcadère.',
      'Laisser la patrouille au débarcadère',
    ),
    choice(
      '74',
      'Trois marques se succèdent le long de la rive. La dernière est hors de portée d’un déplacement groupé.',
      'Rejoindre les trois marques à pied et sans compagnon',
      'Rappeler la patrouille par Accompagnement',
      'Quitter le rivage avant la dernière marque',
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
      'Placer la pierre d’essai sur le repère en plein soleil',
      'Placer la pierre sous l’arche',
      'Éclairer la pierre avec la lampe du camp',
    ),
    action(
      '46',
      'La pierre peut soulever une personne. La borne supérieure indique le point de retour.',
      'Atteindre la borne et revenir au sol',
    ),
  ],
  '081': [
    action(
      '47',
      'Biscuit cherche une gemme d’un bleu unique dont la composition ne correspond à aucun minéral du registre.',
      'Inscrire les critères de Biscuit',
    ),
    choice(
      '45',
      'La pelle dégage trois échantillons : quartz bleu, saphir et gemme bleue non classée.',
      'Prélever la gemme bleue non classée',
      'Prélever le quartz',
      'Prélever le saphir',
    ),
    action(
      '47',
      'Biscuit compare l’échantillon au registre avant de rendre la gemme.',
      'Faire expertiser l’échantillon',
    ),
  ],
  '082': [
    choice(
      '52',
      'Le premier dossier indique deux vols du lanceur. La cible a commis un seul méfait. Les reçus corroborent ces actes.',
      'Prédire la calamité sur le lanceur',
      'Choisir automatiquement la cible désignée',
      'Juger uniquement qui vient de mentir',
    ),
    action(
      '52',
      'Le bâton d’exercice confirme le résultat sur les figurants.',
      'Comparer la prédiction au résultat',
    ),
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
      'Attendre l’annulation du coup de l’arme matérialisée',
      'Attendre l’annulation des deux coups',
      'Attendre uniquement l’annulation du bâton ordinaire',
    ),
    action(
      '67',
      'L’armure annule le bon choc. Son seuil de rupture peut varier entre 1 et 100 coups.',
      'Montrer le résultat à l’arbitre',
    ),
  ],
  '086': [
    choice(
      '16',
      'La cible basse est proche. La cible intermédiaire est derrière une butte. La troisième est plus éloignée et en hauteur.',
      'Viser bas, puis arquer au-dessus de la butte, puis relever le dernier tir',
      'Garder exactement le même angle pour les trois tirs',
      'Appliquer Sortie sur un mannequin avec la pointe de la flèche',
    ),
    choice(
      '16',
      'L’arc d’exercice est équipé. Dans cette expédition, son lanceur utilise Sortie sur lui-même.',
      'Démontrer Sortie sur le porteur et décompter une flèche',
      'Viser la sortie du mannequin à nouveau',
      'Décompter une flèche sans lancer le sort',
    ),
  ],
  '087': [
    choice(
      '51',
      'Deux figurants à défendre sont de part et d’autre du centre. Le sort Dérive est lancé vers le premier, à 18 m du point central.',
      'Placer le porteur au centre, à moins de 20 m de la cible',
      'Poser le bouclier au sol loin du porteur',
      'Choisir un repère à 24 m',
    ),
    choice(
      '51',
      'Le second lanceur annonce Collision, puis un sort de vol. Le bouclier couvre Collision, Dérive, 1012 et 1013.',
      'Tester Collision dans le rayon puis relever que le vol traverse',
      'Relever que le vol et Collision sont tous deux bloqués',
    ),
  ],
  '088': [
    choice(
      '16',
      'Deux adversaires d’exercice sont prêts. Un seul coup porté sur un adversaire fait tirer un effet d’attaque.',
      'Toucher le premier figurant et observer le sort tiré',
      'Frapper une carte posée au sol',
      'Choisir à l’avance le sort que le marteau produit',
    ),
    choice(
      '16',
      'Pour le second essai, le maître pose un Collier du Paladin et une défense ordinaire.',
      'Équiper le Collier du Paladin sur le second figurant',
      'Compter sur une défense ordinaire',
      'Ranger la carte du marteau dans la poche du figurant',
    ),
  ],
  '089': [
    choice(
      '33',
      'Le classeur d’essai montre deux cartes imposées occupées. Le Prélèvement coûte une carte imposée aléatoire du porteur.',
      'Garder les deux imposées et identifier la perte après le lancer',
      'Vider les poches imposées avant le lancer',
      'Choisir la carte libre sacrifiée',
    ),
    choice(
      '33',
      'Les deux figurants sont à 18 et 19 m du centre. Depuis le bord, le second passe au-delà de 20 m.',
      'Se placer au centre puis vérifier les deux prises et la carte détruite',
      'Lancer depuis le bord et compter deux prises garanties',
    ),
  ],
  '090': [
    action(
      '57',
      'Au comptoir de Dorias, un figurant prend une coupe à gauche. Un second pose sa clé à droite. Ensuite les deux se croisent.',
      'Observer la scène du casino',
    ),
    choice(
      '58',
      'Le gardien de la tourelle te demande la position des objets et l’ordre des gestes.',
      'Replacer la coupe à gauche et la clé à droite, puis le croisement',
      'Replacer la clé à gauche avant la coupe',
      'Faire se croiser les figurants avant la pose de la clé',
    ),
  ],
  '091': [
    choice(
      '45',
      'La maquette ne roule pas : la roue d’entraînement est à l’envers et le réservoir est vide.',
      'Remonter la roue dans le bon sens puis remplir le réservoir',
      'Pousser la maquette sans la corriger',
      'Changer uniquement la couleur des roues',
    ),
    action(
      '45',
      'Le même assemblage est prêt à taille réelle et dispose de carburant.',
      'Faire rouler le véhicule jusqu’à la borne',
    ),
  ],
  '092': [
    action(
      '54',
      'Le commis accepte de te laisser assurer sa relève pendant 24 h. Le carnet indique le courrier à réceptionner.',
      'Déchirer le billet et donner une moitié au commis',
    ),
    choice(
      '54',
      'La relève attend une lettre adressée au commis, puis un visa au registre dans la journée.',
      'Recevoir la lettre à son nom, viser le registre et lui rendre la lettre',
      'Recevoir la lettre à ton nom',
      'Reporter le visa au surlendemain',
    ),
  ],
  '093': [
    choice(
      '35',
      'Le pupitre sépare le premier voyage, une conversation à l’arrivée et une rencontre plus tardive. Le volume se construit dans l’ordre vécu.',
      'Classer le voyage, la conversation, puis la rencontre',
      'Classer la rencontre, le voyage, puis la conversation',
    ),
    action(
      '35',
      'Le libraire demande de rattacher chaque page au souvenir correspondant.',
      'Associer les entrées du carnet aux trois pages',
    ),
  ],
  '094': [
    choice(
      '79',
      'Un bandit a pris l’objet témoin. La piste qui part à gauche porte l’empreinte de sa botte fendue.',
      'Suivre la botte fendue et retrouver l’objet dans son inventaire',
      'Suivre les empreintes nues',
      'Quitter la forêt sans vérifier la prise',
    ),
    choice(
      '79',
      'Sur l’inventaire d’exercice, le maître présente trois résultats du même coup de lame.',
      'Identifier 1021, 1006 et 1007 comme effets possibles',
      'Indiquer que la lame applique toujours Sortie',
      'Affirmer que la lame choisit toujours le même vol',
    ),
  ],
  '095': [
    choice(
      '43',
      'Deux rivaux attendent le porteur du document. Le premier essaie un sort de consultation des poches imposées, le second inspecte la route.',
      'Préparer le Rideau occultant avant la consultation du classeur',
      'Compter sur une invisibilité permanente',
      'Donner le document au second rival',
    ),
    action(
      '43',
      'Le sort de consultation échoue. Le registre de la traversée confirme que le document est arrivé sous protection.',
      'Faire viser le document au second seuil',
    ),
  ],
  '096': [
    choice(
      '45',
      'Le serpent accepte une carte de rang C ou supérieur. Le paquet d’essai contient une carte C disponible, une D et une carte nécessaire à la suite.',
      'Donner la carte C disponible',
      'Donner la carte D',
      'Donner la carte nécessaire à la suite',
    ),
    action(
      '45',
      'Le serpent recrache le 1015. Le témoin tient le seul classeur qui contient l’indice.',
      'Lire le classeur du témoin avec Clairvoyance',
    ),
  ],
  '097': [
    action(
      '102',
      'Une pièce de terrasse manque. Sa jumelle est visible au studio et porte une rainure sur la face supérieure.',
      'Cadrer la pièce jumelle et relever son échelle',
    ),
    choice(
      '38',
      'À la terrasse, l’empreinte vide a la même taille que le modèle du studio et la rainure doit rester vers le haut.',
      'Développer à taille égale et poser la rainure vers le haut',
      'Doubler l’échelle et retourner la pièce',
      'Développer une photo plate et la poser sur l’empreinte',
    ),
  ],
  '098': [
    choice(
      '53',
      'Des traces mènent au manoir. L’échantillon d’aliment doit contenir 5 g d’or.',
      'Suivre les pattes et préparer une ration avec 5 g d’or',
      'Suivre les roues et ajouter 50 g d’or',
      'Verser seulement de l’or dans la gamelle',
    ),
    action(
      '60',
      'Le chien s’approche du bol au seuil et accepte la ration.',
      'Faire constater la prise de la ration par le soigneur',
    ),
  ],
  '099': [
    choice(
      '15',
      'Le panda s’occupe de la maison et sait raccommoder un tissu. Il n’a pas appris le jardinage.',
      'Confier la couture au panda et prendre les postes cuisine et jardin',
      'Confier le jardin au panda',
      'Attendre que le panda fasse indistinctement les trois tâches',
    ),
    action(
      '15',
      'Le tissu est réparé et les postes de la maison sont prêts.',
      'Vérifier les tâches et approcher le panda',
    ),
  ],
}

const exercises: Record<string, Record<number, Exercise>> = {
  '004': { 0: 'dig' },
  '008': { 0: 'xray' },
  '021': { 0: 'xray' },
  '030': { 0: 'checkCounterfeit' },
  '089': { 1: 'levy' },
  '095': { 1: 'curtain' },
  '037': { 0: 'throwBall' },
  '081': { 1: 'dig' },
  '077': { 0: 'xray' },
  '080': { 1: 'levitate' },
  '086': { 0: 'fireArrows', 1: 'depart' },
  '091': { 1: 'drive' },
  '096': { 1: 'clairvoyance' },
  '097': { 1: 'photograph' },
  '098': { 1: 'feedDog' },
}

const deadlines: Record<string, Record<number, { duration: number; restart: number }>> = {
  '019': { 1: { duration: day, restart: 0 } },
  '047': { 1: { duration: 8 * hour, restart: 0 } },
  '059': { 1: { duration: hour, restart: 0 } },
  '092': { 1: { duration: day, restart: 0 } },
}

export const quests: Quest[] = Object.entries(routes).map(([id, steps]) => ({
  id,
  steps: steps.map((step, index) => ({
    ...step,
    exercise: exercises[id]?.[index],
    deadline: deadlines[id]?.[index],
  })),
}))
export const questsById = new Map(quests.map((quest) => [quest.id, quest]))
export const questSites = new Set(quests.flatMap(({ steps }) => steps.map(({ site }) => site)))
