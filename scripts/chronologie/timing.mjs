import assert from 'node:assert/strict'

// Estimates only. The two sides of a spread are identified by reading order.
const pages = {
  '392.0': [
    'Tome 38 · p. 34–35 · galerie. Le temps de recherche avant le signal est inconnu.',
    [
      ['Goutte au plafond', 0, 1.0, 4.0],
      ['Le signal rejoint Zakuro', 0, 1.0, 4.0],
      ['Il repère le passant', 0, 2.0, 6.0],
      ['Lynch et Zakuro se concertent', 24, 0, 1],
      ['Approche de Hanal', 0, 2.0, 7.0],
      ['Question sur son identité', 10, 0, 1],
      ['Réponse du passant', 8, 0, 1],
      ['Frappe au ventre', 0, 0.5, 2.0],
      ['Recul et réponse perçue', 0, 1.0, 4.0],
      ['Échange après le contrôle', 34, 0, 1],
    ],
  ],
  392.1: [
    'Tome 38 · p. 36–39 · la silhouette est repérée avant le coup. Fin au face-à-face avec Zakuro.',
    [
      ['Discussion en marchant', 43, 0, 1],
      ['Lynch répond', 30, 0, 1],
      ['Regard vers la silhouette', 0, 1.0, 4.0],
      ['Rapprochement dans l’allée', 0, 2.0, 8.0],
      ['Interpellation', 10, 0, 1],
      ['Réponse', 5, 0, 1],
      ['Lynch tente de frapper', 0, 0.5, 2.0],
      ['Contre et perte de connaissance', 0, 0.5, 2.0],
      ['Zakuro se retourne', 0, 1.0, 4.0],
      ['Question de l’homme', 12, 0, 1],
      ['Déduction de Zakuro', 0, 0.0, 0.0],
      ['Échange devant Lynch à terre', 29, 0, 1],
      ['Sourire et réaction', 0, 1.0, 4.0],
    ],
  ],
  392.2: [
    'Tome 38 · p. 44–47 · bureau des Cha-R. Le trajet depuis la galerie ne concerne pas ces trois membres de la Brigade.',
    [
      ['Nobunaga relève les yeux', 0, 1.0, 5.0],
      ['Remarque à Phinks', 19, 0, 1],
      ['Discussion avec Feitan', 46, 0, 1],
      ['Coups à la porte', 0, 1.0, 4.0],
      ['Phinks rejoint le moniteur', 0, 2.0, 6.0],
      ['Question à l’interphone', 12, 0, 1],
      ['Couloir vide sur l’écran', 0, 1.0, 4.0],
      ['Réponse et nouveaux coups', 22, 0, 1],
      ['Retour vers le groupe', 0, 2.0, 7.0],
      ['Les gardes réagissent', 25, 0, 1],
      ['Ouverture verticale', 0, 1.0, 3.0],
      ['Luini se présente', 33, 0, 1],
      ['Réponse du groupe', 39, 0, 1],
      ['Nobunaga se prépare', 23, 0, 1],
    ],
  ],
  '393.0': [
    'Tome 38 · p. 38–39 du ch. 392 puis p. 56–57. La neutralisation de Zakuro est hors champ. Le cumul démarre au réveil.',
    [
      ['Fin du face-à-face, coup et délai inconnus', 0, 0.0, 0.0],
      ['Zakuro ouvre les yeux', 0, 1.0, 4.0],
      ['Il reprend ses esprits', 8, 0, 1],
      ['Il retrouve Lynch au sol', 0, 2.0, 9.0],
      ['Échange sur la cible', 28, 0, 1],
      ['Reprise du déplacement', 0, 3.0, 10.0],
      ['Discussion dans la galerie', 37, 0, 1],
      ['Réponse à proximité du cinéma', 32, 0, 1],
    ],
  ],
  393.1: [
    'Tome 38 · p. 57–60 · salle de cinéma. L’homme est déjà assis, la durée de son attente est inconnue.',
    [
      ['Plan de la salle', 0, 0.0, 0.0],
      ['Hinrigh arrive au rang', 0, 3.0, 10.0],
      ['Installation à côté de l’homme', 0, 1.0, 4.0],
      ['Ouverture de la conversation', 21, 0, 1],
      ['Conditions pour la recherche', 37, 0, 1],
      ['Priorité entre les clans', 46, 0, 1],
      ['Réponse de l’homme', 29, 0, 1],
      ['Discussion de la Brigade', 38, 0, 1],
      ['Proposition de Hinrigh', 32, 0, 1],
      ['Regards', 0, 1.0, 3.0],
      ['Échange sur les forces en présence', 44, 0, 1],
      ['Question et réponse', 29, 0, 1],
      ['Offre d’accès', 23, 0, 1],
      ['Remise de la carte', 0, 1.0, 4.0],
      ['Dernière réponse', 18, 0, 1],
    ],
  ],
  393.2: [
    'Tome 38 · p. 49–53 · même ouverture que p. 47. Le coup est très bref, la proposition de Luini occupe le début du relevé.',
    [
      ['Luini s’adresse aux occupants', 35, 0, 1],
      ['Proposition à la Brigade', 49, 0, 1],
      ['Dernière invitation', 5, 0, 1],
      ['Nobunaga bondit et frappe', 0, 0.5, 2.0],
      ['Réaction de Phinks', 0, 1.0, 3.0],
      ['Nobunaga maintient la lame', 13, 0, 1],
      ['Réponse au blessé', 18, 0, 1],
      ['Retrait de la lame', 0, 0.5, 3.0],
      ['Chute derrière la paroi', 0, 1.0, 4.0],
      ['Le passage disparaît', 0, 1.0, 4.0],
      ['Réaction des gardes', 32, 0, 1],
      ['Discussion de la suite', 52, 0, 1],
    ],
  ],
  393.3: [
    'Tome 38 · p. 61–67 · Wang et les soldats précèdent la rencontre avec Hinrigh. Le temps de liaison depuis le cinéma manque.',
    [
      ['Marche sous escorte', 0, 4.0, 16.0],
      ['Question au soldat', 31, 0, 1],
      ['Précisions sur l’adresse', 47, 0, 1],
      ['Discussion du prix', 43, 0, 1],
      ['Réponse de Wang', 34, 0, 1],
      ['Arrivée de Hinrigh et des autres', 0, 3.0, 12.0],
      ['Présentations', 26, 0, 1],
      ['Conditions de coopération', 32, 0, 1],
      ['Progression dans le couloir', 0, 5.0, 20.0],
      ['Choix du volontaire', 37, 0, 1],
      ['Remise des consignes', 39, 0, 1],
      ['Appel à la porte 3101', 0, 1.0, 5.0],
      ['Ouverture par le vieil homme', 0, 3.0, 9.0],
      ['Discussion au seuil', 49, 0, 1],
      ['Maizan avance', 0, 2.0, 8.0],
      ['Disparition non montrée directement', 0, 0.0, 0.0],
      ['Échange avec l’occupant', 26, 0, 1],
    ],
  ],
  '394.0': [
    'Tome 38 · p. 69–71 · le franchissement précède le constat de disparition. La lame de Hinrigh vise le vieil homme, pas Tassi. Départ au seuil.',
    [
      ['Tassi s’avance pour récupérer le couteau', 0, 2.0, 8.0],
      ['Tassi franchit la porte', 0, 0.0, 1.0],
      ['Transfert, durée non mesurée', 0, 0.0, 0.0],
      ['Le groupe constate l’absence de Tassi plus tard', 0, 0.0, 0.0],
    ],
  ],
  394.1: [
    'Tome 38 · p. 72–73 · le décor change. Le niveau du repaire est déduit ailleurs. La disparition en 3101 et la réapparition ne donnent aucune vitesse de marche.',
    [
      ['Tassi apparaît devant une autre porte', 0, 0.0, 1.0],
      ['Il regarde autour de lui', 0, 1.0, 3.0],
      ['Il s’interroge sur sa position', 12, 0, 1],
      ['Main sur l’épaule', 0, 0.5, 2.0],
      ['Coup au cou', 0, 0.5, 2.0],
      ['Chute du corps', 0, 1.0, 3.0],
      ['Réaction du meurtrier', 16, 0, 1],
      ['Réponse des autres membres', 19, 0, 1],
      ['Coupe vers la pièce de traitement', 0, 0.0, 0.0],
      ['Annonce de l’arrivée du corps', 12, 0, 1],
    ],
  ],
  394.2: [
    'Tome 38 · p. 77–83 · souvenir de tir et discussion des soldats. La narration présente ne donne pas la durée de l’entraînement ancien.',
    [
      ['Détonation et recul supposés, hors champ', 0, 0.5, 2.0],
      ['Réaction supposée du militaire', 0, 1.0, 4.0],
      ['Aucune exclamation attribuable avec certitude au souvenir', 0, 0, 0],
      ['Retour au groupe qui raconte les faits', 0, 0.0, 0.0],
      ['Image du prince armé, pas de deuxième tir déduit', 0, 0.0, 0.0],
    ],
  ],
  '395.0': [
    'Tome 38 · p. 89–95 · Hinrigh examine l’enregistrement puis un plan est présenté. La Brigade entre dans un logement voisin. Deux transitions sans durée connue.',
    [
      ['Hinrigh consulte l’image du couloir', 0, 2.0, 8.0],
      ['Déduction sur la téléportation', 0, 0.0, 0.0],
      ['Coupe vers le plan', 0, 0.0, 0.0],
      ['Désignation des pièces', 49, 0, 1],
      ['Discussion du groupe', 65, 0, 1],
      ['Décision des trois membres', 34, 0, 1],
      ['Coupe vers le couloir', 0, 0.0, 0.0],
      ['Phinks et Nobunaga attendent', 0, 2.0, 7.0],
      ['Feitan ouvre', 0, 2.0, 8.0],
      ['Entrée dans la cabine', 0, 3.0, 10.0],
      ['Analyse du mur', 39, 0, 1],
      ['Discussion de la configuration', 47, 0, 1],
      ['Nobunaga se place', 0, 2.0, 6.0],
      ['Découpe de la cloison', 0, 1.0, 4.0],
      ['Retrait du panneau', 0, 1.0, 5.0],
      ['Inspection de l’espace derrière le mur', 0, 2.0, 8.0],
      ['Comparaison des deux pièces', 41, 0, 1],
      ['Discussion dans le passage', 52, 0, 1],
      ['Réflexion sur les Heil-Ly', 48, 0, 1],
    ],
  ],
  395.1: [
    'Tome 38 · p. 96–105 · Meteor City. Extraits autour de la cassette. La distance jusqu’à l’église est inconnue.',
    [
      ['Découverte de la cassette', 0, 2.0, 8.0],
      ['Échange entre enfants', 42, 0, 1],
      ['Discussion du contenu', 36, 0, 1],
      ['Arrivée des autres enfants', 0, 2.0, 7.0],
      ['Menace et défi', 16, 0, 1],
      ['Fuite avec la cassette', 0, 3.0, 12.0],
      ['Poursuite et interception', 0, 1.0, 5.0],
      ['Échange de coups', 0, 1.0, 3.0],
      ['Passage de la moto', 0, 2.0, 8.0],
      ['Interpellation', 17, 0, 1],
      ['Chrollo montre la seconde cassette', 28, 0, 1],
      ['Ellipse jusqu’à l’église', 0, 0.0, 0.0],
      ['Entrée dans le bâtiment', 0, 3.0, 9.0],
      ['Échange avec le religieux', 35, 0, 1],
      ['Traversée du couloir', 0, 3.0, 10.0],
      ['Accueil par les enfants', 27, 0, 1],
      ['Discussion près du téléviseur', 44, 0, 1],
    ],
  ],
  '396.0': [
    'Tome 38 · p. 115–120 · reprise annoncée puis extraits du doublage. La durée du spectacle complet manque.',
    [
      ['Reprise annoncée par Kuroro, question au public incluse', 0, 3, 3],
      ['Présentation des voix', 36, 0, 1],
      ['Réplique doublée', 26, 0, 1],
      ['Réponse des enfants', 43, 0, 1],
      ['Intervention depuis la salle', 20, 0, 1],
      ['Suite de l’interprétation', 49, 0, 1],
      ['Changement de voix', 45, 0, 1],
      ['Réaction du public', 38, 0, 1],
    ],
  ],
  '397.0': [
    'Tome 38 · p. 128–129 et 136–137 · échantillon de la recherche. Les distances et la durée de l’absence de Sarasa sont exclues.',
    [
      ['Les enfants constatent l’absence de Sarasa et se concertent', 24, 0, 1],
      ['Départ du groupe', 0, 4.0, 18.0],
      ['Recherche hors champ', 0, 0.0, 0.0],
      ['Approche du sac', 0, 2.0, 9.0],
      ['Arrêt des enfants', 0, 1.0, 5.0],
      ['Chrollo examine le message', 0, 2.0, 10.0],
      ['Lecture intérieure, durée indéterminée', 0, 0.0, 0.0],
    ],
  ],
  397.1: [
    'Tome 38 · p. 136–137, 140–141 et 144–148 · extraits séparés par des ellipses. Aucun temps de deuil déduit.',
    [
      ['Découverte déjà comptée en 397.0', 0, 0.0, 0.0],
      ['Ellipse jusqu’aux funérailles', 0, 0.0, 0.0],
      ['Machi s’adresse à la spécialiste', 21, 0, 1],
      ['Réponse à Machi', 28, 0, 1],
      ['Ellipse jusqu’à la discussion avec Uvo', 0, 0.0, 0.0],
      ['Chrollo explique son projet', 38, 0, 1],
      ['Réponse près de l’arbre', 25, 0, 1],
      ['Discussion de l’avenir du groupe', 44, 0, 1],
      ['Réactions des futurs membres', 35, 0, 1],
    ],
  ],

  384.1: [
    'Tome 37 · p. 73 · plan muet après les propos de la Brigade. Aucun échange visible avec Tahao. Durée du repas inconnue.',
    [
      ['Onior à table, le serveur incline le plat', 0, 1.0, 5.0],
      ['Changement de lieu sans temps de trajet', 0, 0.0, 0.0],
    ],
  ],
  384.2: [
    'Tome 37 · p. 73–74 · autre intérieur, puis table vide. La demande de localiser Morena vient de la séquence précédente.',
    [
      ['Brocco Li devant le tableau, main levée', 0, 1.0, 5.0],
      ['Deux places vides, aucun interlocuteur visible', 0, 0.0, 0.0],
      ['Narration sur les familles puis coupe vers la 1004', 0, 0.0, 0.0],
    ],
  ],
  388.2: [
    'Tome 37 · p. 160–163 · 1005. L’analyse intérieure de Rihan ne mesure pas la durée de sa surveillance.',
    [
      ['Tubeppa et son interlocuteur au laboratoire', 55, 0, 1],
      ['Évaluation des alliances', 61, 0, 1],
      ['Suite du pacte', 41, 0, 1],
      ['Rihan observe', 0, 0.0, 2.0],
      ['Projection du Prédateur', 0, 0.0, 0.0],
      ['Choix de la cible et risques', 0, 0.0, 0.0],
      ['Souvenir de Balsamilco', 0, 0.0, 0.0],
      ['Retour à l’écran', 0, 1.0, 4.0],
    ],
  ],
  388.3: [
    'Tome 37 · p. 163 · mardi 11 h 30. La perception sert de repère commun à deux pièces.',
    [
      ['Réaction de Kurapika et Bill', 0, 0.0, 1.0],
      ['Oito perçoit la secousse', 0, 1.0, 3.0],
      ['Décompte des manifestations', 5, 0, 1],
    ],
  ],
  '389.0': [
    'Tome 37 · p. 165–168 · le cartouche du lundi à 10 h identifie la réunion sans préciser la minute de chaque réplique.',
    [
      ['Kanjidol reprend les faits devant Benjamin', 44, 0, 1],
      ['Hypothèse de manipulation', 62, 0, 1],
      ['Objection sur le suicide', 43, 0, 1],
      ['Hypothèses sur Shikaku', 67, 0, 1],
      ['Conditions d’action', 53, 0, 1],
      ['Réponse des gardes', 43, 0, 1],
      ['Discussion de la cible', 48, 0, 1],
      ['Interprétation du geste', 69, 0, 1],
      ['Réserves sur le mécanisme', 62, 0, 1],
      ['Conséquences pour Luzurus', 45, 0, 1],
      ['Réponse autour de la table', 44, 0, 1],
      ['Conclusion de la réunion', 40, 0, 1],
    ],
  ],
  389.1: [
    'Tome 37 · p. 169–171 · mardi 11 h 30. Départ au premier trouble perceptible, sans ajouter la réunion de la veille.',
    [
      ['Réaction de Benjamin', 0, 1.0, 3.0],
      ['Demande de contact avec Vict', 19, 0, 1],
      ['Retour sur Shikaku', 25, 0, 1],
      ['Liaison avec Vict', 30, 0, 1],
      ['Réaction des gardes', 12, 0, 1],
      ['Grondement et perturbation de l’interphone', 0, 1.0, 5.0],
      ['Retour au calme', 40, 0, 1],
      ['Discussion de la technique de Halkenburg', 49, 0, 1],
      ['Contact interrompu', 27, 0, 1],
      ['Benjamin vérifie que Vict vit toujours', 31, 0, 1],
      ['Concertation avec Balsamilco', 42, 0, 1],
      ['Mission de vérification', 53, 0, 1],
    ],
  ],
  389.2: [
    'Tome 37 · p. 172 · seuil de la 1007. Le trajet depuis le service judiciaire est absent.',
    [
      ['Les enquêteurs longent les portes', 0, 4.0, 18.0],
      ['Le groupe tourne', 0, 2.0, 8.0],
      ['Regards des gardes', 0, 1.0, 3.0],
      ['Retour aux compétences de la Justice', 70, 0, 1],
      ['Réponse en 1007', 32, 0, 1],
    ],
  ],
  389.3: [
    'Tome 37 · p. 173–174 · la fête est organisée pour un garde. Aucune durée transférée depuis la 1007.',
    [
      ['Giuliano lit le livre de Tyson', 0, 1, 4],
      ['Izunavi signale le début du tour de Giuliano', 11, 0, 1],
      ['Relectures du livre et leçons de vie', 38, 0, 1],
      ['Comparaison avec une chanson, réaction de Giuliano', 46, 0, 1],
      ['Dernier chapitre, enthousiasme et avertissement', 53, 0, 1],
      ['Rencontre des princes et projet de protection', 66, 0, 1],
      ['Mission et départ vers le nouveau continent', 47, 0, 1],
      ['Giuliano hésite puis avance vers la porte', 13, 1, 4],
      ['Pétarades et surprise collective au seuil', 0, 1, 4],
      ['Giuliano objecte que ce n’est pas son anniversaire', 7, 0, 2],
      ['Tyson explique les deux mois et le gâteau', 48, 0, 1],
      ['Vœux et réponse pendant la chanson', 50, 0, 1],
    ],
  ],
  389.4: [
    'Tome 37 · p. 177–183 · 1002. Les portraits et la présentation des cibles ne sont pas neuf tours de parole.',
    [
      ['Garde assise à la table', 8, 0, 1],
      ['Arrivée des autres gardes', 0, 2.0, 9.0],
      ['Présentation du talisman', 0, 1.0, 4.0],
      ['Portraits et cibles, explication narrative', 0, 0.0, 0.0],
      ['Discussion collective sur les conditions', 76, 0, 1],
      ['Réponse des gardes', 48, 0, 1],
      ['Question sur la distance', 42, 0, 1],
      ['Explication de la malédiction', 43, 0, 1],
      ['Encadré explicatif', 0, 0.0, 0.0],
      ['Échange sur la proximité', 65, 0, 1],
      ['Réserves sur le plan', 49, 0, 1],
      ['Intervention de la responsable', 61, 0, 1],
      ['Question sur l’accès', 46, 0, 1],
      ['Dernières consignes', 54, 0, 1],
    ],
  ],
  389.5: [
    'Tome 37 · p. 183 · 1003. La valeur de la pièce relie les deux chapitres.',
    [
      ['Discussion derrière la porte', 45, 0, 1],
      ['Réponse autour de la table', 37, 0, 1],
      ['Échange près de la fenêtre', 34, 0, 1],
      ['Remarque du garde', 23, 0, 1],
      ['Regard vers la paume', 0, 1.0, 4.0],
      ['Gros plan de la pièce', 0, 0.0, 0.0],
    ],
  ],
  '390.0': [
    'Tome 37 · p. 185–186 · reprise du même gros plan. L’image du trône illustre une hypothèse.',
    [
      ['Même pièce, aucun geste répété', 0, 0.0, 0.0],
      ['Coventoba examine la valeur', 0, 0.0, 2.0],
      ['Schéma de la bête de Nen', 0, 0.0, 0.0],
      ['Question au garde', 12, 0, 1],
      ['Réponse sur la pièce', 14, 0, 1],
      ['Projection du règne', 0, 0.0, 0.0],
      ['Main posée sur l’accoudoir', 0, 1.0, 4.0],
    ],
  ],
  390.1: [
    'Tome 37 · p. 187–190 · seules les portions visibles du trajet de Zhang Lei sont comptées.',
    [
      ['Marche avec deux gardes', 0, 4.0, 18.0],
      ['Franchissement du contrôle', 0, 2.0, 6.0],
      ['Traversée de la salle gardée', 0, 3.0, 12.0],
      ['Échange au seuil', 19, 0, 1],
      ['Entrée dans le salon', 0, 2.0, 8.0],
      ['Accueil par Onior', 28, 0, 1],
      ['Discussion des intérêts communs', 43, 0, 1],
      ['Situation des clans', 52, 0, 1],
      ['Réponse d’Onior', 59, 0, 1],
      ['Verre levé', 0, 1.0, 4.0],
      ['Pensée de Zhang Lei', 0, 0.0, 0.0],
      ['Discussion sur les recherches', 51, 0, 1],
      ['Réponse du prince', 39, 0, 1],
      ['Conditions de coopération', 46, 0, 1],
      ['Départ sous escorte', 0, 3.0, 12.0],
    ],
  ],
  390.2: [
    'Tome 37 · p. 191 · la mission est évoquée entre les trois membres. Aucun déplacement inter-niveaux chronométrable.',
    [
      ['Hinrigh arrive dans l’encadrement', 0, 1.0, 4.0],
      ['Lynch lève les yeux de sa lecture', 0, 1.0, 3.0],
      ['Zakuro ajuste son col', 0, 1.0, 3.0],
      ['Échange du trio', 32, 0, 1],
      ['Annonce de Hinrigh', 13, 0, 1],
    ],
  ],
  390.3: [
    'Tome 37 · p. 192–193 · escalier et comptoirs du niveau 3. Le trio est encore ensemble devant les restaurants.',
    [
      ['Descente et passage des barrières', 0, 4.0, 16.0],
      ['Marche dans la galerie', 0, 3.0, 12.0],
      ['Discussion de l’ordre de recherche', 41, 0, 1],
      ['Réponse de Zakuro', 34, 0, 1],
      ['Proposition de Lynch', 32, 0, 1],
      ['Mise au point de Hinrigh', 26, 0, 1],
      ['Approche du comptoir', 0, 3.0, 12.0],
    ],
  ],
  390.4: [
    'Tome 37 · p. 193–201 · deux branches alternées. Le relevé suit Lynch et Zakuro. Le passage de Hinrigh devant les soldats est isolé en 390.5.',
    [
      ['Hinrigh envoie les deux autres au contact', 16, 0, 1],
      ['Lynch et Zakuro rejoignent le client', 0, 4.0, 12.0],
      ['Demande de discuter', 9, 0, 1],
      ['Réponse du client', 26, 0, 1],
      ['Bille attaque Zakuro par-derrière', 0, 0.5, 2.0],
      ['Perigord frappe Lynch', 0, 0.5, 2.0],
      ['Réaction des témoins', 0, 1.0, 4.0],
      ['Zakuro interpelle Lynch', 17, 0, 1],
      ['Fil de sang et traction', 0, 1.0, 3.0],
      ['Zakuro projette Bille au sol', 0, 1.0, 3.0],
      ['Réaction de Zakuro', 13, 0, 1],
      ['Lynch reprend l’interrogatoire', 14, 0, 1],
      ['Nouveau coup', 0, 0.5, 2.0],
      ['Visualisation de la réponse', 0, 0.0, 0.0],
      ['Conclusion de Lynch', 24, 0, 1],
    ],
  ],
  390.5: [
    'Tome 37 · p. 196–197 et 202–203 · branche de Hinrigh. Les coups de Lynch ne s’ajoutent pas à cette durée.',
    [
      ['Hinrigh se sépare du duo', 29, 0, 1],
      ['Il emprunte le passage', 0, 3.0, 15.0],
      ['Apparition des deux soldats armés', 0, 2.0, 7.0],
      ['Déductions silencieuses', 0, 0.0, 0.0],
      ['Signal de la femme au fond', 0, 1.0, 5.0],
      ['Coupe vers Lynch, durée inconnue', 0, 0.0, 0.0],
      ['Reprise du dialogue face aux soldats', 28, 0, 1],
      ['Discussion du paiement', 52, 0, 1],
      ['Armes des deux soldats', 26, 0, 1],
      ['Négociation', 58, 0, 1],
      ['Réponse de Hinrigh', 41, 0, 1],
      ['Les canons deviennent des serpents', 0, 1.0, 3.0],
      ['Les armes retournées tirent sur les soldats', 0, 0.5, 3.0],
      ['Réaction de Hinrigh après les tirs', 12, 0, 1],
    ],
  ],
  '391.0': [
    'Tome 38 · p. 9 et 12–27 · combat jusqu’au départ des complices. L’enquête de Zakuro se déroule en parallèle.',
    [
      ['Soldats projetés', 0, 1.0, 4.0],
      ['Hinrigh donne ses consignes', 38, 0, 1],
      ['Retour dans la galerie', 0, 3.0, 14.0],
      ['Il sollicite le vendeur', 19, 0, 1],
      ['Consultation de la vidéo', 0, 3.0, 12.0],
      ['Repérage de C31 à l’écran', 0, 0.0, 0.0],
      ['Caméra transformée en chat', 0, 2.0, 6.0],
      ['Consigne d’enregistrement', 12, 0, 1],
      ['Le chat rejoint C31', 0, 2.0, 9.0],
      ['Surveillance et réflexions', 0, 0.0, 0.0],
      ['Les trois adversaires discutent', 39, 0, 1],
      ['Réponses et choix de l’attaque', 64, 0, 1],
      ['Course de Padouille', 0, 2.0, 6.0],
      ['Bras changé en marteau', 0, 0.5, 2.0],
      ['Envol des pigeons', 0, 1.0, 3.0],
      ['Entrave au poignet', 0, 0.5, 2.0],
      ['Hinrigh commente l’attaque', 27, 0, 1],
      ['Tirs des complices', 0, 1.0, 4.0],
      ['Perceuse dans la main', 0, 0.5, 2.0],
      ['Riposte au cou', 0, 0.5, 3.0],
      ['Perte d’équilibre', 0, 1.0, 4.0],
      ['Dernière tentative de Padouille', 0, 1, 3],
      ['Hinrigh immobilise son adversaire', 0, 1, 4],
      ['Réaction de Hinrigh', 19, 0, 1],
      ['Chute et fuite des complices', 0, 2, 9],
    ],
  ],
  391.1: [
    'Tome 38 · p. 9–11 · bifurcation après les consignes de Hinrigh.',
    [
      ['Lynch et Zakuro prennent le couloir', 0, 3.0, 12.0],
      ['Zakuro ouvre la peau de son doigt', 0, 1.0, 4.0],
      ['Projection des gouttes', 0, 1.0, 4.0],
      ['Dispersion sur les murs', 0, 2.0, 9.0],
      ['Explication à Lynch', 42, 0, 1],
      ['Question et réponse', 33, 0, 1],
      ['Goutte sur le doigt', 0, 1.0, 4.0],
      ['Discussion de la portée', 52, 0, 1],
      ['Reprise de la marche', 43, 0, 1],
    ],
  ],

  '386.0': [
    'Tome 37 · ouverture du ch. 386 · pièce de repos de la 1004. La scène se prolonge après le réveil de Theta. Le sang et le tir sont des souvenirs.',
    [
      ['Salkov confirme l’absence de trace', 19, 0, 1],
      ['Il expose sa conclusion', 20, 0, 1],
      ['Theta revoit l’impact, puis doute de sa perception', 0, 1, 6],
      ['Elle demande du temps pour réfléchir', 10, 0, 1],
    ],
  ],
  386.1: [
    'Tome 37 · ch. 386 · cartouche du neuvième jour, niveau 2, Bureau judiciaire. Kaiser salue Melody et lui tend une boisson.',
    [
      ['Salut, boisson et question sur le sommeil', 8, 1, 5],
      ['Melody demande à reprendre son poste, Kaiser évoque sa coopération', 24, 0, 1],
      ['Kaiser mentionne les invitations des princes', 14, 0, 1],
      ['Melody envisage un autre usage de sa musique', 0, 0, 2],
      ['Kaiser demande le récit de la nuit avant ses questions', 24, 0, 1],
      ['Melody demande où sont les sœurs, Kaiser explique leur convocation', 42, 0, 1],
      ['Testament, soupçons et interrogatoires à venir', 52, 0, 1],
      ['Réflexion de Melody pendant la vue du Bureau', 0, 0, 0],
    ],
  ],
  386.2: [
    'Tome 37 · ch. 386 · 1009. Le corps allongé et examiné est celui du garde de Halkenburg. Le corps de Shikaku est debout. La discussion qui suit porte sur les deux consciences.',
    [
      ['Vérification des constantes du corps allongé', 24, 2, 8],
      ['Gardes autour de la table, premières conclusions', 53, 0, 1],
      ['Halkenburg énonce les quatre possibilités', 39, 0, 1],
      ['Tableau, stratégie et vérification proposées', 61, 0, 1],
      ['Retour sur les expériences antérieures', 51, 0, 1],
      ['Halkenburg annonce son hypothèse', 24, 0, 1],
      ['Illustration des dauphins, durée de l’exposé omise', 0, 0, 0],
      ['Le groupe accepte et évoque le risque', 48, 0, 1],
      ['Demande de consentement et réponse', 21, 0, 1],
    ],
  ],
  386.3: [
    'Tome 37 · ch. 386 · seuil de la 1007. Le trajet depuis la 1009 n’est pas montré. Le relevé commence à la sonnette et se termine au tir.',
    [
      ['Sonnerie, ordre de rester en place', 6, 1, 4],
      ['Le garde rejoint l’interphone', 0, 1, 5],
      ['Identification et question du garde', 19, 0, 1],
      ['Image de Shikaku sur le moniteur', 0, 0.5, 2],
      ['Salut et cri en faveur de Benjamin', 6, 1, 3],
      ['Arme portée à la tempe puis tir', 0, 0.5, 2],
    ],
  ],
  386.4: [
    'Tome 37 · ch. 386 · salon de la 1007. De la perception d’aura à la sonnette. L’intensification et le déplacement de Shikaku peuvent coïncider.',
    [
      ['Luzurus et Basho réagissent', 4, 0.5, 2],
      ['Ils identifient la direction', 12, 0, 1],
      ['Les gardes se lèvent, évaluation du danger', 18, 1, 4],
      ['Échange sur Halkenburg', 17, 0, 1],
      ['Sonnerie, point commun avec la scène suivante', 0, 0, 0],
    ],
  ],
  386.5: [
    'Tome 37 · ch. 386 · après le tir. Le premier groupe reste en 1007. Le rapport est fait en 1001, avec une coupe de durée inconnue.',
    [
      ['Les gardes se retournent et cherchent à sortir', 0, 0.5, 3],
      ['Ordre de rester et de vérifier au moniteur', 22, 0, 1],
      ['Constat du tir et réaction de Luzurus', 18, 0, 1],
      ['Mouvement dans le couloir', 0, 2, 9],
      ['Rapport à Benjamin', 24, 0, 1],
      ['Évaluation de Halkenburg par Balsamilco', 23, 0, 1],
      ['Ordre de rappeler le garde de la 1007', 24, 0, 1],
    ],
  ],
  386.6: [
    'Tome 37 · ch. 386 · cours collectif en 1014, du trouble des participants à l’accord sur les tests. La réaction d’aura ne suffit pas à identifier la seconde du tir.',
    [
      ['Kurapika réagit, les élèves l’interpellent', 17, 0, 1],
      ['Ils cherchent la source du Nen', 37, 0, 1],
      ['Explication du risque et de la nécessité du cours', 67, 0, 1],
      ['Garde volontaire, discussion sur les conditions', 49, 0, 1],
      ['Kurapika présente le verre et l’anneau', 63, 2, 6],
      ['Réactions et question du groupe', 39, 0, 1],
      ['Les gardes identifient le volontaire', 39, 0, 1],
      ['Babimyna réfléchit', 0, 0, 2],
      ['Kurapika propose les tests individuels', 59, 0, 1],
      ['Les gardes réclament des garanties', 39, 0, 1],
      ['Objection concernant la protection des princes', 62, 0, 1],
      ['Kurapika répond et pose ses conditions', 86, 0, 1],
      ['Dernière consigne au groupe', 28, 0, 1],
    ],
  ],
  386.7: [
    'Tome 37 · p. 123 · 1004. La page précédente se déroule encore en 1014. Les réflexions de Salkov ne sont pas un dialogue avec Danjin.',
    [
      ['Salkov interroge le prince sur les quatre principes', 12, 0, 1],
      ['Tserriednich veut accélérer son Zetsu', 16, 0, 1],
      ['Surprise de Salkov, en pensée', 0, 0, 0],
      ['Objectif de moins d’une seconde et mesure demandée', 40, 0, 1],
      ['Consigne pour le futur combat', 10, 0, 1],
      ['Réflexions de Salkov, sans durée distincte', 0, 0, 0],
      ['Changement de sujet et réponse de Salkov', 11, 0, 1],
      ['Remarque finale sur les filles', 8, 0, 1],
    ],
  ],
  387.1: [
    'Tome 37 · ch. 387 · reprise du tir du ch. 385. Les dix secondes relient deux points de vue. Les images du futur ne s’additionnent pas au temps du salon.',
    [
      ['Vision anticipée, intervalle global jusqu’au tir', 0, 10, 10],
      ['Tserriednich se décale pendant cet intervalle', 0, 0, 0],
      ['Theta vise la position apparente et tire', 0, 0, 0],
      ['Le prince perçoit le même paysage que les autres auditeurs', 0, 0, 0],
    ],
  ],
  388.1: [
    'Tome 37 · ch. 388 · entre le choix du candidat et le verre du test. La présence d’Oito est simultanée à la préparation du cours.',
    [
      ['Kurapika expose les conditions et le candidat répond', 58, 0, 1],
      ['Les gardes se répartissent dans le salon', 37, 2, 8],
      ['Le candidat est appelé', 7, 0, 1],
      ['Consignes avant l’entrée', 63, 0, 1],
      ['Traversée du salon et fermeture du rideau', 0, 3, 12],
      ['Oito et Woble sont montrés derrière le rideau', 0, 0, 0],
      ['Insert du verre, pas de durée de séjour déduite', 0, 0, 0],
    ],
  ],

  '367.0': [
    'Tome 35 · ch. 367 · salon de la 1014. Le dialogue et la recherche de l’insecte se recouvrent. Les pensées de Babimyna ne sont pas un discours public.',
    [
      ['Oito et Kurapika marchent en discutant', 16, 2, 6],
      ['Interruption et arrivée de Maor', 14, 1, 6],
      ['Présentation de Maor et de sa mission', 32, 0, 1],
      ['Kurapika donne ses consignes à Bill', 44, 0, 1],
      ['Choix du salon et déplacement des personnes', 18, 3, 12],
      ['Question des gardes sur la salle', 25, 0, 1],
      ['Justification de Kurapika', 51, 0, 1],
      ['Demande de rester groupés et réponse', 33, 0, 1],
      ['Échange sur les renseignements', 37, 0, 1],
      ['Installation et introduction sur le Nen', 68, 2, 6],
      ['Kurapika repère le bruit, Oito lève les yeux', 0, 0.5, 2],
      ['Ils voient le cafard, les gardes se retournent', 0, 0.5, 2],
    ],
  ],
  367.1: [
    'Tome 35 · ch. 367 · de la découverte du cafard au départ dans la conduite. La recherche antérieure et le trajet jusqu’en 1013 ne sont pas mesurés.',
    [
      ['Les gardes identifient l’insecte', 15, 0, 1],
      ['Oito ordonne de le capturer', 20, 0, 1],
      ['Gardes en discussion, Oito insiste', 24, 0, 1],
      ['Bill attire leur attention', 6, 1, 4],
      ['Kurapika propose une démonstration', 31, 0, 1],
      ['Réactions et explications aux témoins', 49, 0, 1],
      ['Bill se place et tend la main', 14, 1, 4],
      ['Oito active la capacité en même temps que Bill mime la projection', 0, 0.5, 3],
      ['Contact avec l’insecte', 0, 0.2, 2],
      ['Confirmation du dauphin, transmission mentale', 0, 0, 8],
      ['Oito ferme les yeux et demande le carnet', 19, 1, 4],
      ['Kurapika demande des instructions de vol', 39, 0, 1],
      ['Oito fait décoller le cafard, gardes surpris', 10, 1, 5],
      ['Ordres de trajectoire et réception', 35, 3, 9],
      ['Bill fait mine de relâcher le contrôle', 20, 0, 1],
      ['Kurapika explique les limites de la manipulation', 84, 0, 1],
      ['Question sur l’apprentissage et proposition', 60, 0, 1],
      ['L’insecte entre dans la ventilation pendant leur échange', 0, 0, 0],
      ['Oito observe la pièce de Marayam, trajet hors champ exclu', 0, 1, 6],
    ],
  ],
  '375.0': [
    'Tome 36 · ouverture du ch. 375 · Tyson accueille son entourage puis les bêtes sont décrites en narration. Le passage ne montre pas de cours collectif en 1014.',
    [
      ['Les gardes répondent au salut de Tyson', 9, 0, 1],
      ['Tyson encourage le groupe', 13, 0, 1],
      ['Lecture du passage du livre', 38, 0, 1],
      ['Acclamations simultanées', 5, 0, 2],
      ['Giuliano et Izunavi reconnaissent une chanson de Kana Nishina', 34, 0, 1],
      ['Commentaire sur les créatures et l’énergie', 49, 0, 1],
      ['Encadrés sur les bêtes de Tyson, Halkenburg et Luzurus', 0, 0, 0],
    ],
  ],
  375.1: [
    'Tome 36 · fin du ch. 375 · réveil de Hanzo, salon et seuil de la 1013. Les coupes vers les autres suites ne donnent pas sa durée d’isolement.',
    [
      ['Biscuit réveille Hanzo', 25, 1, 5],
      ['Hanzo se lève et lui explique le problème', 42, 2, 6],
      ['Discussion sur la sortie du double et le seuil', 70, 0, 1],
      ['Vergei les interpelle', 34, 0, 1],
      ['Biscuit répond et se transforme', 23, 1, 4],
      ['Vergei reste saisi, pensées', 0, 1, 6],
      ['Il exige une explication', 25, 0, 1],
      ['Débat sur les bénéficiaires du cours', 84, 0, 1],
      ['Choix du garde et dernières instructions', 64, 0, 1],
      ['Ouverture et inspection du couloir', 0, 2, 8],
      ['Constat sur les personnes à l’extérieur', 30, 0, 1],
      ['Hanzo retient un garde et explique le sens unique', 67, 1, 4],
      ['Proposition de vérifier la sortie', 44, 0, 1],
      ['Départ du garde, marche de quelques pas', 21, 2, 7],
      ['Hanzo annonce son essai', 9, 1, 4],
      ['Projection et contact au seuil', 0, 1, 5],
      ['Réaction depuis le couloir et question sur la 1013', 24, 0, 1],
      ['Réponses, vérification de la différence de perception', 34, 0, 1],
    ],
  ],
  '381.0': [
    'Tome 37 · ch. 381 · commissariat central du niveau 3 puis appel à la 1010. Le 13 h 44 est énoncé après le décrochage de Melody.',
    [
      ['Un agent rejoint Mizaistom et lui demande un instant', 15, 2, 6],
      ['Information sur les caméras', 39, 0, 1],
      ['Mizaistom interroge Fugetsu sur son passage', 21, 0, 1],
      ['Fugetsu refuse de parler à un tiers', 10, 0, 1],
      ['Mizaistom explique les risques et le but de l’entretien', 73, 0, 1],
      ['L’agent reprend contact', 5, 1, 4],
      ['Coupe vers la 1010 et sonnerie, préparation inconnue', 0, 2, 15],
      ['Melody est appelée et décroche', 14, 2, 9],
      ['Elle écoute et réagit, pensée', 0, 1, 5],
    ],
  ],
  381.1: [
    'Tome 37 · ch. 381 · après l’heure donnée au téléphone, échanges dans la 1010, puis retour escorté de Fugetsu. Le trajet entre services est hors champ.',
    [
      ['Le correspondant rapporte les soupçons à Melody', 53, 0, 1],
      ['Instructions de protection et réponse', 31, 0, 1],
      ['Melody et Keeney se croisent puis échangent un regard', 0, 2, 8],
      ['Fugetsu marche encadrée de deux gardes', 0, 3, 15],
      ['Souvenirs de la porte et des parties avec Kacho', 0, 0, 0],
      ['Kaiser annonce 72 h de surveillance à partir de cet instant', 35, 0, 1],
      ['Fugetsu s’excuse et accepte de répéter seule', 26, 0, 1],
      ['Coupe vers la répétition de Melody, durée non chronométrable', 0, 0, 0],
      ['Applaudissements et échange sur les répétitions', 44, 0, 1],
      ['Kaiser et Melody abordent la protection judiciaire', 70, 0, 1],
    ],
  ],

  '377.0': [
    'Tome 36 · début du ch. 377 · bibliothèque de la 1010 puis échange à l’écart. La répétition future ne fait pas partie du cumul.',
    [
      ['Proposition du concert au dîner', 11, 0, 1],
      ['Kacho explique le programme et la flûte', 31, 0, 1],
      ['Réponse sur l’autorisation du père', 22, 0, 1],
      ['Kacho défend la fête nationale', 24, 0, 1],
      ['Sortie et éclat de voix', 29, 2, 7],
      ['Signal de la main, consigne à Melody', 13, 0, 2],
      ['Lecture du signal en pensée', 0, 0, 2],
      ['Annonce de la répétition', 8, 0, 1],
      ['Reproche de Kacho, réponse de Melody', 24, 0, 1],
      ['Melody réfléchit', 0, 0, 2],
      ['Keeney l’interroge à l’écart', 8, 1, 6],
      ['Discussion sur la porte de Fugetsu et la surveillance', 78, 0, 1],
      ['Keeney accepte de coopérer', 20, 0, 1],
      ['Retour mental sur les gestes des jumelles', 0, 0, 0],
    ],
  ],
  377.1: [
    'Tome 36 · ch. 377 · réfectoire central du niveau 5. Les portraits simultanés ne rallongent pas la scène.',
    [
      ['La Brigade est réunie, vues individuelles', 0, 0, 2],
      ['Rapport sur les recherches et les étages', 42, 0, 1],
      ['Exposé des contrôles et des clans', 68, 0, 1],
      ['Chrollo donne la parole à Illumi', 30, 0, 1],
      ['Les hommes du clan se rapprochent', 0, 2, 9],
      ['Illumi explique sa mission', 62, 0, 1],
      ['Interruption et refus de partir', 24, 0, 1],
      ['Le responsable montre son arme et rappelle les règles', 59, 0, 1],
      ['Chrollo expose sa demande', 34, 0, 1],
      ['Conditions pour gagner les étages', 59, 0, 1],
      ['Discussion sur le prix du passage', 35, 0, 1],
      ['Menace et réponse de Machi', 34, 0, 1],
      ['Le responsable évalue la situation et donne ses ordres', 53, 0, 1],
      ['La Brigade se lève et poursuit la discussion', 38, 2, 7],
      ['Chrollo annonce la recherche individuelle', 19, 0, 1],
      ['Il montre la pièce et précise son ordre', 39, 0, 1],
      ['Départ du groupe', 0, 2, 9],
    ],
  ],
  377.2: [
    'Tome 36 · fin du ch. 377 · passage après le réfectoire. Les trois marchent tout en parlant.',
    [
      ['Shizuku et Bonolenov demandent à faire équipe', 14, 2, 6],
      ['Condition de Chrollo', 8, 0, 1],
      ['Ils expliquent leurs limites face à Hisoka', 39, 0, 1],
      ['Bonolenov propose sa transformation', 39, 0, 1],
      ['Chrollo donne ses consignes', 21, 1, 4],
      ['Shizuku suggère une prédiction', 27, 0, 1],
      ['Réponse sur la disparition de la capacité', 16, 0, 1],
      ['Remarque sur le livre et réaction', 18, 0, 2],
    ],
  ],
  '378.0': [
    'Tome 36 · ch. 378 · porte 302. Morena demande aux membres d’approcher un à un. Un seul contact est montré sous deux angles. Les 21 autres sont extrapolés si tout le groupe passe à la suite.',
    [
      ['Remerciements et décision de Morena', 48, 0, 1],
      ['Présentation du groupe', 11, 0, 1],
      ['Invitation à approcher', 14, 0, 1],
      ['Approche et premier contact', 0, 2, 8],
      ['Même contact en plan large, effet de Contagion', 0, 0, 0],
      ['21 autres contacts supposés à 2–8 s chacun, mise en place comprise', 0, 42, 168],
      ['Présentation des règles en encadré, hors dialogue', 0, 0, 0],
      ['Dernières indications et adieux', 21, 0, 1],
    ],
  ],
  378.1: [
    'Tome 36 · fin du ch. 378 · entrepôt du niveau 5. La Brigade retrouve le garde à terre. Le meurtre n’est pas montré en temps réel.',
    [
      ['Nobunaga, Feitan et Phinks arrivent près des gardes', 0, 4, 18],
      ['Indications sur l’accès et le matériel', 20, 0, 1],
      ['Marche entre les rayons', 2, 3, 18],
      ['Nobunaga interrompt la marche et signale une disparition', 16, 1, 4],
      ['Ils cherchent la présence dans les allées', 5, 4, 25],
      ['Arrivée dans une impasse', 7, 1, 5],
      ['Demi-tour et retour au point précédent', 8, 4, 30],
      ['Découverte du corps et examen du passage', 16, 1, 5],
      ['Ordre de chercher, interruption et attention au bruit', 36, 1, 6],
      ['Gros plan de Luini en observation, simultané', 0, 0, 0],
    ],
  ],
  '379.0': [
    'Tome 36 · ch. 379 · description de la capacité de Luini et constat dans le dépôt. La démonstration du fonctionnement ne donne pas une vitesse de téléportation.',
    [
      ['Luini se déplace en réfléchissant', 0, 1, 8],
      ['Représentation de la pièce et de la sortie, explication', 0, 0, 0],
      ['Disparition et constat par la Brigade', 7, 0, 2],
      ['Observation des traces au sol', 16, 1, 4],
      ['Discussion sur la piste à suivre', 64, 1, 5],
      ['Évaluation des intentions de Luini', 43, 0, 1],
      ['Remontée de la piste en parlant', 55, 5, 50],
      ['Découverte de la porte et tentative d’ouverture', 29, 1, 6],
      ['Ken’i et ses hommes se présentent', 35, 2, 6],
    ],
  ],
  379.1: [
    'Tome 36 · début du ch. 379 · niveau 3, couloir des sanitaires. Le récit de la témoin comporte des images rétrospectives.',
    [
      ['Récit et reconstitution du bruit et de la découverte', 22, 0, 1],
      ['Témoignage sur la menace', 19, 0, 1],
      ['Arrivée de Mizaistom dans le récit', 7, 0, 1],
      ['Réflexions de la témoin sur le comptage', 0, 0, 3],
      ['Déclaration sur les cris et la course', 37, 0, 1],
      ['Questions sur les toilettes et la fouille', 28, 0, 1],
      ['Réponse et description de la porte', 37, 0, 1],
      ['Hypothèse de Mizaistom en pensée', 0, 0, 2],
      ['Question sur sa relation avec la victime', 19, 0, 1],
      ['Réponse de Cashew et fin de l’entretien', 29, 0, 1],
      ['Cashew traverse le couloir', 0, 3, 15],
    ],
  ],
  '380.0': [
    'Tome 36 · début du ch. 380 · réunion des autorités. Le scénario de naufrage est une illustration. Aucune durée de déploiement n’est visible.',
    [
      ['Mizaistom ouvre la réunion', 21, 0, 1],
      ['Bilan des victimes et de la méthode', 70, 0, 1],
      ['Lien avec la succession', 32, 0, 1],
      ['Protestation et réponse', 35, 0, 1],
      ['Objection sur les victimes civiles', 37, 0, 1],
      ['Exposé des règles et du risque collectif', 84, 0, 1],
      ['Explication du rituel et de ses effets', 74, 0, 1],
      ['Hypothèse d’une révolte et du naufrage', 19, 0, 1],
      ['Réaction des participants', 2, 1, 4],
      ['Effectifs et répartition de la sécurité', 86, 0, 1],
      ['Proposition de mettre fin au conflit', 54, 0, 1],
      ['Refus et solutions de repli', 69, 0, 1],
      ['Canaux de communication et consignes de police', 82, 0, 1],
    ],
  ],
  380.1: [
    'Tome 36 · ch. 380 · visite du bureau des Cha-R au niveau 5. Le panorama qui suit place encore Ken’i, Phinks et Nobunaga au bureau.',
    [
      ['Présentation du quartier général', 6, 1, 4],
      ['Explications devant les moniteurs', 48, 0, 1],
      ['Question sur les entrées et les angles morts', 38, 0, 1],
      ['Réponse sur la couverture vidéo', 35, 0, 1],
      ['Ken’i marche avec le groupe', 34, 2, 10],
      ['Observation d’une porte et question sur la garde', 26, 1, 4],
      ['Deux hommes se présentent', 7, 1, 4],
      ['Consignes pour la salle de surveillance', 15, 0, 1],
      ['Questions sur les équipes et les caméras', 46, 0, 1],
      ['Répartition des tâches et ordre au personnel', 36, 0, 1],
    ],
  ],
  380.13: [
    'Tome 36 · dernières pages du ch. 380 · du messager au quartier général. Fugetsu a déjà été trouvée. Son arrivée au niveau 3 n’est pas représentée.',
    [
      ['Le messager appelle Mizaistom', 3, 1, 5],
      ['Annonce et chuchotement', 10, 1, 6],
      ['Réaction et délégation à Botobai et Ginta', 17, 1, 5],
      ['Marche rapide vers le quartier général et point sur la sécurité', 28, 8, 90],
      ['Demande de discrétion', 8, 1, 4],
      ['Entrée dans la pièce et approche', 0, 2, 10],
      ['Mizaistom rassure Fugetsu', 9, 0, 2],
    ],
  ],
  380.14: [
    'Tome 36 · ch. 380 · pont d’observation de troisième classe. Fugetsu n’est pas présente dans ces cases. Les consignes générales et les contrôles peuvent se chevaucher.',
    [
      ['Contrôle des billets de Kalluto et Illumi', 23, 0, 1],
      ['Présentation du document', 8, 1, 3],
      ['Le soldat expose les restrictions', 57, 0, 1],
      ['Il demande d’attendre', 10, 0, 1],
      ['Mizaistom arrive et reconnaît les deux Hunters', 18, 2, 8],
      ['Les autres s’écartent', 0, 2, 7],
      ['Question sur la Brigade et réponse d’Illumi', 9, 0, 1],
      ['Discussion sur la présence à bord', 43, 0, 1],
      ['Consigne de confinement et réponse', 47, 0, 1],
      ['Motifs et limites du contrôle', 55, 0, 1],
      ['Mizaistom réfléchit, sans durée imposée', 0, 0, 4],
    ],
  ],

  '398.0': [
    'Tome 38 · p. 149–154 · 3101 au niveau 3. Le chemin par la cloison et les essais de franchissement sont distincts.',
    [
      ['149 · reconnaissance du couloir et discussion', 36, 2, 6],
      ['149 · explication du piège et du mur', 67, 0, 1],
      ['149 · hypothèses sur les conditions de déclenchement', 79, 0, 1],
      ['149 · ouverture de la brèche', 0, 1, 6],
      ['150 · inspection des toilettes et passage de la cloison', 26, 3, 12],
      ['150 · comparaison des deux accès sur le plan', 62, 0, 1],
      ['150 · précautions et rôles', 64, 0, 1],
      ['150 · trajet prévu et accord', 33, 0, 1],
      ['151 · discussion au seuil', 35, 0, 1],
      ['151 · sortie du volontaire dans le couloir', 6, 2, 6],
      ['151 · consignes pour le retour', 32, 0, 1],
      ['152 · course et franchissement sans transfert', 0, 1, 4],
      ['152 · réaction et interprétation', 45, 0, 1],
      ['152 · retour vers le groupe', 9, 1, 5],
      ['153 · hypothèses sur la disparition du piège', 91, 0, 1],
      ['153 · décision de tester à nouveau', 38, 0, 1],
      ['153 · coups à la porte et échange', 36, 1, 4],
      ['154 · arrivée de Hinrigh et de Ken’i', 37, 2, 8],
    ],
  ],
  398.1: [
    'Tome 38 · p. 154–158 · couloir de la 3101, avant le départ de Nobunaga. Le test du récepteur se poursuit en parallèle.',
    [
      ['154 · Ken’i confirme la découverte', 35, 0, 1],
      ['154 · Hinrigh se porte volontaire', 37, 0, 1],
      ['155 · proposition de suivre un émetteur', 49, 0, 1],
      ['155 · objection, réponse et choix de l’huître', 49, 0, 1],
      ['155 · transformation', 0, 0.5, 4],
      ['156 · explication de la discrétion du dispositif', 60, 0, 1],
      ['156 · Phinks reçoit les instructions', 53, 1, 5],
      ['156 · discussion sur le porteur', 52, 0, 1],
      ['157 · Hinrigh avale l’huître', 0, 1, 5],
      ['157 · consignes de lecture et portée', 102, 0, 1],
      ['157 · ultime consigne et passage du seuil', 39, 1, 5],
      ['158 · vérification du signal et répartition', 91, 0, 1],
      ['158 · Nobunaga disparaît à son tour', 0, 0.5, 2],
    ],
  ],
  398.2: [
    'Tome 38 · p. 159–167 · l’arrivée de Hinrigh est antérieure à celle de Nobunaga. Le calcul de l’absence de Nobunaga commence à son propre passage.',
    [
      ['159 · Hinrigh se réceptionne et se retourne', 0, 0.5, 3],
      ['160–161 · il inspecte les portes et les traces', 0, 2, 12],
      ['161 · entrée de Nobunaga', 0, 0.5, 2],
      ['162 · échange sur l’absence de gardiens', 29, 0, 1],
      ['162 · décision de rester ensemble', 57, 0, 1],
      ['162 · recherche d’une issue et prise de contact', 52, 0, 1],
      ['163 · présentation et accord', 43, 0, 1],
      ['163 · Nobunaga approche la paroi et la touche', 0, 2, 6],
      ['164 · il dégaine et frappe le mur', 4, 1, 3],
      ['165 · observation des entailles', 9, 1, 4],
      ['165 · analyse du renforcement', 47, 0, 1],
      ['165 · hypothèse d’une surveillance', 46, 0, 1],
      ['166 · choix des portes et méthode de test', 53, 0, 1],
      ['166 · Hinrigh ouvre les portes latérales', 0, 4, 18],
      ['166 · inventaire des pièces', 18, 0, 1],
      ['167 · consignes mutuelles', 34, 0, 1],
      ['167 · ouverture de la dernière porte', 0, 1, 4],
    ],
  ],
  398.3: [
    'Tome 38 · p. 165–166 · hypothèse des intrus sur la surveillance. Aucun déplacement de surveillant indépendant ne peut être mesuré dans ces cases.',
    [['Hypothèse formulée dans la salle, déjà comprise dans la scène 398.2', 0, 0, 0]],
  ],
  '399.0': [
    'Tome 38 · p. 169–183 · laverie, espace de travail et salle commune. Mesure depuis la dernière porte jusqu’au déploiement des gardes.',
    [
      ['169 · plans de la machine et des tables, inspection', 26, 2, 8],
      ['170 · approche de la porte et écoute', 48, 2, 6],
      ['170 · analyse du comportement des occupants', 91, 0, 1],
      ['170 · Hinrigh et Nobunaga se préparent', 69, 0, 1],
      ['171 · ouverture et observation de la salle', 1, 1, 3],
      ['171 · conversation déjà en cours des occupants', 74, 0, 1],
      ['171 · réaction à la présence des intrus', 39, 0, 1],
      ['172 · interpellation et réponses', 67, 0, 1],
      ['172 · protestations et jugement des intrus', 68, 0, 1],
      ['172 · Hinrigh interroge le groupe', 59, 0, 1],
      ['172 · réponse de la cible', 67, 0, 1],
      ['173 · lancer et impact du couteau', 1, 0.2, 1],
      ['174 · réaction, retrait de la lame', 12, 1, 5],
      ['174 · bris de la lame', 0, 0.3, 1],
      ['175 · observation du transfert, pensée simultanée', 0, 0, 2],
      ['175 · reproche et réponse', 21, 0, 1],
      ['176 · deuxième couteau arrêté par Orarge avec sa revue', 17, 1, 3],
      ['177 · constats et discussion à la table', 58, 0, 1],
      ['177 · Yokotani se lève et intervient', 53, 1, 4],
      ['178 · présentation et demande de départ', 52, 0, 1],
      ['178 · réponse de Nobunaga puis identification', 66, 0, 1],
      ['179 · attaque de Nobunaga et arrêt de la lame', 2, 0.3, 2],
      ['180 · analyse du transfert', 21, 0, 1],
      ['180 · apparition et mise en garde', 48, 0, 1],
      ['181 · explication du pouvoir en encadré', 0, 0, 0],
      ['181 · échange sur les conditions du pouvoir', 68, 0, 1],
      ['181 · accusations et avertissements', 71, 0, 1],
      ['182 · déploiement et ordre d’évacuation', 36, 1, 4],
      ['183 · assaut, riposte et élévation de l’alerte', 32, 1, 5],
    ],
  ],
  399.1: [
    'Tome 38 · p. 184–187 · de l’expulsion à la séparation. Le moment où Hinrigh dissimule l’huître est montré indirectement. Le placement se déroule pendant le repli.',
    [
      ['184 · les gardes immobilisent Nobunaga et le transportent', 17, 2, 10],
      ['184 · dernières consignes à Hinrigh et franchissement', 24, 1, 5],
      ['185 · Hinrigh recule sous la menace', 23, 2, 6],
      ['185 · repli dans la laverie, cache sous le meuble supposée', 0, 3, 15],
      ['186 · Nobunaga examine la sortie de la 3101, en parallèle', 0, 0, 0],
      ['186 · retour de Hinrigh sur le palier', 0, 0.5, 3],
      ['186 · échange sur l’émetteur', 34, 0, 1],
      ['186 · passage vers la galerie commerçante', 0, 5, 45],
      ['187 · insert de l’huître dissimulée, aucun temps ajouté', 0, 0, 0],
      ['187 · derniers mots et séparation', 48, 2, 8],
      ['Trajet de Nobunaga jusqu’à Phinks et Feitan, hors champ', 0, 3, 90],
    ],
  ],
  '400.0': [
    'Tome 38 · p. 189–191 · niveau 3 puis escalier. Les dix minutes p. 190 concernent l’absence de Nobunaga. La vérification du signal commence avant son retour.',
    [
      ['189 · Phinks et Feitan lisent le détecteur', 35, 0, 1],
      ['189 · hypothèse du niveau 2 et discussion sur la portée', 87, 0, 1],
      ['190 · retour de Nobunaga, échange sur la durée de son absence', 52, 0, 1],
      ['190 · décision de tester le signal et instructions', 42, 0, 1],
      ['190 · approche des escaliers et échange', 28, 2, 9],
      ['190 · descente et consultation de l’écran', 29, 5, 40],
      ['191 · signal affaibli et déduction du niveau supérieur', 47, 0, 1],
      ['191 · examen des accès et répartition des rôles', 92, 0, 1],
      ['191 · discussion sur les autres membres', 74, 0, 1],
    ],
  ],
  400.1: [
    'Tome 38 · p. 194–199 · du panneau 1010 à la salle d’interrogatoire du Bureau judiciaire. La coupe sépare les lieux. Fugetsu est le sujet de la discussion.',
    [
      ['194 · départ de la 1010 et pensées de Melody', 0, 2, 10],
      ['194 · coupe vers le Bureau judiciaire, trajet inconnu', 0, 0, 0],
      ['194 · Kacho s’adresse à Melody', 21, 0, 1],
      ['195 · entretien sur les risques pour Fugetsu', 85, 0, 1],
      ['195 · réponse de Kaiser et discussion sur le statut', 71, 0, 1],
      ['195 · Melody écoute et réfléchit', 0, 0, 3],
      ['196 · Kaiser énumère les demandes des princes', 71, 0, 1],
      ['196 · évaluation du danger', 76, 0, 1],
      ['196 · explications de Kaiser et proposition', 142, 0, 1],
      ['197 · Kaiser précise son intention', 44, 0, 1],
      ['197 · réaction puis déclaration', 35, 0, 1],
      ['197 · silence et interrogation de Melody', 17, 1, 5],
      ['198 · réponse de Kaiser et modalités de visite', 75, 0, 1],
      ['198 · les participants se lèvent, Kacho intervient', 80, 2, 8],
      ['199 · ouverture et entrée de l’escorte', 5, 2, 7],
      ['199 · consigne de Kacho et conversation dans le couloir', 85, 2, 10],
      ['199 · séparation', 51, 0, 1],
    ],
  ],
  400.2: [
    'Tome 38 · p. 200–202 · chambre de Fugetsu. Les essais multiples sont rapportés. La durée du sommeil et le nombre exact de trajets ne sont pas donnés.',
    [
      ['200 · Kacho avance puis entre dans la chambre', 3, 3, 12],
      ['200 · appel et réaction devant le lit', 3, 1, 4],
      ['200 · examen de la porte miniature', 0, 1, 4],
      ['201 · inquiétudes en pensée', 0, 0, 2],
      ['201 · Fugetsu se redresse et interpelle Kacho', 21, 1, 5],
      ['201 · description de ses nouvelles possibilités', 64, 0, 1],
      ['201 · demandes et objections', 45, 0, 1],
      ['202 · prise du poignet et réponse de Fugetsu', 27, 1, 4],
      ['202 · perte de connaissance', 4, 1, 4],
      ['202 · plan du navire, délai de transmission inconnu', 0, 0, 0],
      ['202 · compte rendu à Melody et proposition de synchroniser les escortes', 71, 0, 1],
    ],
  ],
  400.3: [
    'Tome 38 · p. 203–205 · le croisement est préparé p. 202. La durée annoncée de dix minutes concerne l’entretien suivant avec le prince. Elle ne date pas la marche.',
    [
      ['203 · Melody marche entre deux gardes', 0, 2, 10],
      ['203 · le groupe de Fugetsu arrive en sens inverse', 0, 2, 7],
      ['203 · échange de regards, croisement et perception des esprits', 0, 1, 4],
      ['204 · analyse de Melody, en marchant', 0, 0, 3],
      ['204 · un garde indique le chemin et détaille les modalités', 35, 2, 9],
      ['204 · entrée en salle vitrée et installation', 0, 4, 25],
      ['205 · première question de Zhang Lei et réponse', 30, 0, 1],
      ['205 · proposition et présentation de la pièce', 56, 0, 1],
    ],
  ],

  '382.0': [
    'Tome 37 · ch. 382 · du contrôle d’accès au premier tir dans le salon du roi. Les souvenirs de tentatives antérieures ne sont pas cumulés.',
    [
      ['Pas du groupe jusqu’au contrôle', 0, 2, 10],
      ['Remarques des gardes', 8, 0, 1],
      ['Question du garde et réponse du prince', 25, 0, 1],
      ['Halkenburg braque le garde', 4, 0.5, 2],
      ['Coup de feu au contrôle, distinct du tir sur Nasubi', 0, 0.2, 1],
      ['Réflexions sur le protocole', 0, 0, 0],
      ['Passage de la porte, marche et mise en joue du roi', 0, 3, 20],
      ['Halkenburg interpelle son père', 4, 0, 1],
      ['Nasubi répond, le prince insiste', 8, 0, 1],
      ['Accord au rituel et objection', 23, 0, 1],
      ['Le roi explique la succession', 26, 0, 1],
      ['Ultimatum du prince', 30, 0, 1],
      ['Réponse de Nasubi et refus', 35, 0, 1],
      ['Le roi invoque la responsabilité du prince', 20, 0, 1],
      ['Halkenburg vise et avertit son père', 23, 1, 3],
      ['Premier tir visant le roi', 0, 0.1, 0.5],
    ],
  ],
  382.1: [
    'Tome 37 · ch. 382 · salon de Nasubi. La durée du blocage de la balle seule est inférieure à la résolution de ce modèle. La suite va jusqu’à la fin visible du dialogue.',
    [
      ['La bête intercepte la balle pendant le tir', 0, 0, 0],
      ['Halkenburg réagit, Nasubi récupère le projectile', 0, 1, 5],
      ['Le roi évoque la protection et les règles', 38, 0, 1],
      ['Halkenburg invoque les victimes', 48, 0, 1],
      ['Arme tournée vers lui, tir et interception', 0, 0.5, 2],
      ['La bête du prince se révèle', 0, 1, 5],
      ['Le roi interpelle son fils', 19, 0, 1],
      ['Question sur le dilemme du tramway', 8, 0, 1],
      ['Schéma explicatif, narration', 0, 0, 0],
      ['Le roi détaille le choix et la responsabilité', 49, 0, 1],
      ['Le prince écoute puis s’éloigne', 19, 2, 10],
    ],
  ],
  382.2: [
    'Tome 37 · ch. 382 · autre point de vue. L’appel radio et la pensée de Shikaku relatent en partie des faits antérieurs. On ne voit pas tout le trajet depuis le roi.',
    [
      ['Appel à Shikaku, moment relatif incertain', 4, 0, 1],
      ['Shikaku repense à la sortie et à son approche', 0, 0, 0],
      ['Approche du groupe dans le couloir', 0, 3, 20],
      ['Gardes en formation et montée de l’aura', 0, 1, 6],
      ['Shikaku prépare sa défense', 0, 0.5, 3],
      ['Halkenburg lève le bras et bande son arc', 0, 0.5, 3],
    ],
  ],
  382.3: [
    'Tome 37 · ch. 382 · ligne de tir entre le groupe et Shikaku. L’illustration du mécanisme ne représente pas un deuxième tir.',
    [
      ['Départ et impact de la flèche', 0, 0.1, 1],
      ['Défense traversée, même action', 0, 0, 0],
      ['Chute de Sumidori', 0, 0.5, 3],
      ['Transfert représenté et explication en narration', 0, 0, 0],
      ['Le corps de Shikaku se redresse', 0, 1, 6],
      ['Réveil de Sumidori dans le corps, salut et réponse', 5, 1, 4],
    ],
  ],
  382.4: [
    'Tome 37 · fin du ch. 382 · lit de la 1008. La coupe suivante date le banquet. L’instant médical du décès ne peut pas être déduit de la réaction des témoins.',
    [
      ['Salé-Salé crispé sur son lit', 0, 1, 5],
      ['Les femmes se tournent vers lui', 0, 1, 4],
      ['Garde au téléphone, attente antérieure inconnue', 0, 0, 0],
      ['Plan de nuit du bateau, durée non mesurable', 0, 0, 0],
    ],
  ],
  382.5: [
    'Tome 37 · cartouche du dimanche à 20 h puis début du ch. 383. Le programme numérote les prestations sans indiquer leur durée.',
    [
      ['Ouverture du banquet et plan de la salle', 0, 0, 0],
      ['Présentation des spectacles', 28, 0, 1],
      ['Désistement tardif de Salé-Salé pour raison de santé', 37, 0, 1],
      ['Réaction à table et discussion des jumelles', 50, 0, 1],
      ['Programme affiché et intentions de Melody, pensée', 0, 0, 0],
      ['Montage des numéros, durée des prestations exclue', 0, 0, 0],
    ],
  ],
  382.6: [
    'Tome 37 · ch. 382 · salle du cours en 1014. Kurapika reconnaît une seconde manifestation. Le lien avec une phase précise du tir demeure hypothétique.',
    [
      ['Kurapika fixe la source supposée et réfléchit', 0, 0.5, 3],
      ['Pensée intérieure sur la date et l’heure, sans parole audible', 0, 0, 0],
      ['Les participants restent en place, réflexions', 0, 0, 2],
    ],
  ],

  '383.0': [
    'Tome 37 · ch. 383 · solo de trois minutes. Le paysage et les réactions des auditeurs coïncident avec la musique.',
    [
      ['Melody porte la flûte à ses lèvres puis joue, durée globale annoncée', 0, 180, 180],
      ['Paysage mental, public immobile, mêmes trois minutes', 0, 0, 0],
    ],
  ],
  383.1: [
    'Tome 37 · ch. 383 · les deux sœurs suivent Keeney. Le souvenir des préparatifs ne prolonge pas leur course. Distances non cotées.',
    [
      ['Arme lâchée, gardes au sol, portes ouvertes', 0, 1, 4],
      ['Keeney indique le chemin aux jumelles', 2, 1, 3],
      ['Course dans le premier couloir', 0, 4, 22],
      ['Haut-parleur et regards des gardes, simultanés', 0, 0, 0],
      ['Traversée du hall à escalier', 0, 4, 18],
      ['Keeney actionne la commande de secours', 0, 1, 4],
      ['Course jusqu’au canot par le sas', 0, 5, 35],
      ['Ouverture et embarquement des deux sœurs', 0, 4, 15],
      ['Keeney les presse, les sœurs le remercient', 5, 1, 4],
      ['Fermeture de la capsule et départ', 0, 1, 6],
    ],
  ],
  383.2: [
    'Tome 37 · ch. 383 · du lancement à la sortie en mer. Les souvenirs de Keeney sont intercalés. Son geste et le trajet des sœurs se chevauchent.',
    [
      ['Éjection de la capsule dans la conduite', 0, 1, 5],
      ['Keeney regarde la conduite, simultané', 0, 0, 0],
      ['Retour en arrière avec Melody, hors temps présent', 0, 0, 0],
      ['Progression dans le conduit, distance inconnue', 0, 2, 30],
      ['Kacho aperçoit la sortie et annonce la réussite du plan', 8, 1, 4],
      ['Chute à la mer et remontée', 0, 2, 9],
      ['Fugetsu demande à sa sœur de rester avec elle', 9, 0, 1],
      ['Kacho la rassure et évoque leur avenir', 20, 0, 1],
      ['Les deux sœurs se retournent vers le navire', 4, 1, 4],
      ['Kacho ressent un danger', 0, 0.5, 2],
    ],
  ],
  383.3: [
    'Tome 37 · ch. 383 · intérieur du canot. Le pressentiment puis la vision des mains précèdent l’ordre de Kacho.',
    [
      ['Kacho distingue les mains', 0, 0.3, 1.5],
      ['Les mains envahissent la capsule, même mouvement vu en gros plan', 0, 0.5, 3],
      ['Kacho comprend le danger, pensée', 0, 0, 1],
      ['Elle appelle Fugetsu et demande la porte', 4, 0, 1],
      ['Fugetsu ouvre le passage, latence du Nen inconnue', 0, 0.5, 5],
    ],
  ],
  383.4: [
    'Tome 37 · ch. 383 · bord de la capsule et passage de Magical Worm. La perte de contact visuel ouvre une incertitude sur le décès.',
    [
      ['Kacho pousse Fugetsu et lui ordonne de rentrer', 6, 0.5, 2],
      ['Le canot s’enfonce et la porte se referme', 0, 0.5, 3],
      ['Fugetsu tombe assise et reprend son souffle', 0, 1, 6],
      ['Elle regarde derrière elle et appelle sa sœur', 1, 0.5, 3],
      ['Elle se précipite vers la porte', 10, 1, 5],
      ['La poignée tourne et la porte s’ouvre', 0, 0.5, 3],
    ],
  ],
  383.5: [
    'Tome 37 · fin du ch. 383 · le corps est montré après les retrouvailles. La faculté de remplacement implique un décès préalable. Aucun temps physiologique lisible.',
    [
      ['Plan du canot à la dérive, constat rétrospectif, durée du décès inconnue', 0, 0, 0],
      ['Explication de la faculté, aucune parole à bord', 0, 0, 0],
    ],
  ],
  383.6: [
    'Tome 37 · fin du ch. 383 · passage de retour. La narration décrit l’imitation après coup.',
    [
      ['La réplique de Kacho rejoint Fugetsu', 0, 0.5, 2],
      ['Fugetsu exprime son soulagement', 10, 0, 1],
      ['Kacho la rassure et explique le trajet', 31, 0, 1],
      ['Elles décident de revenir et de préparer une autre fuite', 27, 0, 1],
      ['Fugetsu acquiesce, elles avancent ensemble', 11, 1, 6],
      ['Montage de la route à parcourir, durée du retour inconnue', 0, 0, 0],
    ],
  ],
  '384.0': [
    'Tome 37 · début du ch. 384 · samedi à 22 h 30. Relevé de la réunion depuis l’entrée, jusqu’au changement de décor. Les schémas illustrent les explications.',
    [
      ['Cartouche et marche dans le couloir', 14, 3, 12],
      ['Accueil, installation et premières questions', 42, 2, 10],
      ['Remarque sur les interlocuteurs et réaction', 19, 0, 2],
      ['Rapport sur les disparitions', 44, 0, 1],
      ['Évaluation du bilan et des victimes', 49, 0, 1],
      ['Discussion sur la fuite du tueur', 31, 0, 1],
      ['Question sur Hisoka et réponse de Phinks', 49, 0, 1],
      ['Nobunaga précise la menace', 42, 0, 1],
      ['Réactions et conditions de coopération', 66, 0, 1],
      ['Localisation de Morena et conséquences', 52, 0, 1],
      ['Explication des règles entre les clans', 74, 0, 1],
      ['Schéma commenté des représailles', 47, 0, 1],
      ['Recherche de la responsable et conséquences politiques', 103, 0, 1],
      ['Questions et calcul des risques', 68, 0, 1],
      ['Comparaison des intérêts des familles', 74, 0, 1],
      ['Explication du partage des territoires', 65, 0, 1],
      ['Réponse de la Brigade et conclusion', 61, 0, 1],
    ],
  ],
  384.3: [
    'Tome 37 · fin du ch. 384 · 1004. Le prince parle du lendemain. Le cartouche suivant date l’exercice ultérieur du dimanche à 19 h 35.',
    [
      ['Fin du téléphone et consignes au personnel', 27, 0, 1],
      ['Le prince se tourne vers Theta', 0, 1, 5],
      ['Déploiement de l’aura et réaction de Theta', 0, 1, 5],
      ['Les deux bêtes sont montrées ensemble', 0, 0, 1],
      ['Theta applaudit et félicite le prince', 25, 1, 4],
      ['Annonce des techniques complexes', 25, 0, 1],
      ['Le prince réagit, Theta justifie sa décision', 32, 0, 1],
      ['Échange sur les progrès', 46, 0, 1],
      ['Theta énumère les principes et propose le Zetsu', 70, 0, 1],
      ['Réponse du prince et ordre de commencer', 26, 0, 1],
      ['Consigne sur les mains et la fermeture de l’aura', 48, 0, 1],
      ['La bête approche, Theta garde son calme', 0, 1, 4],
      ['Le prince lève les mains et tente le Zetsu', 9, 2, 9],
      ['Theta observe puis confirme le résultat', 15, 1, 4],
      ['Projet du lendemain en pensée', 0, 0, 0],
    ],
  ],
  '385.0': [
    'Tome 37 · début du ch. 385 · dimanche à 19 h 35. Extrait initial seulement. Les répétitions avant le tir sont séparées par une ellipse.',
    [
      ['Consignes de respiration et de concentration', 42, 0, 1],
      ['Maintien demandé et durée cible', 33, 0, 1],
      ['Theta corrige le bras gauche', 8, 0, 1],
      ['Le prince recommence et exige de la rigueur', 25, 0, 2],
      ['Apparition de la bête et réponse', 13, 1, 4],
      ['Salkov réfléchit, tasse en main', 0, 0, 1],
      ['Lâcher de tasse, esquive et bruit', 0, 0.5, 2],
      ['Échange avec les gardes', 16, 0, 1],
      ['Reprise de l’exercice', 51, 0, 1],
      ['Attente et répétitions hors champ, durée exclue', 0, 0, 0],
    ],
  ],
  385.1: [
    'Tome 37 · ch. 385 · perception de Theta. Le corps qui tombe ne constitue pas un décès vérifié.',
    [
      ['Theta presse la détente', 0, 0.1, 0.5],
      ['Impact et effondrement perçus', 0, 0.5, 2],
      ['Paysage et flûte, durée partagée avec le ch. 383', 0, 0, 0],
      ['Retour à la vue du salon et recherche de traces', 0, 1, 5],
    ],
  ],
  385.2: [
    'Tome 37 · ch. 385 · entrée des gardes dans la 1004 après le retour du son et de la vue du salon.',
    [
      ['Les gardes font irruption et interpellent Theta', 12, 1, 4],
      ['Salkov les arrête et demande où est le prince', 25, 0, 2],
      ['Le prince répond derrière Theta', 9, 0, 1],
      ['Il observe son état et la questionne', 23, 0, 1],
      ['Theta tente de se justifier', 14, 0, 2],
      ['Le prince lui ordonne du repos', 28, 0, 1],
      ['Theta tombe, Salkov s’approche', 4, 1, 4],
      ['Avertissement de la bête, perception mentale', 0, 0, 4],
      ['Theta perd connaissance', 0, 0.5, 2],
    ],
  ],
  385.3: [
    'Tome 37 · fin du ch. 385 · transport non montré. Le prince parle aux gardes pendant que Theta est prise en charge. La chambre n’est pas numérotée à l’image.',
    [
      ['Salkov prend en charge Theta, trajet hors champ supposé', 0, 5, 90],
      ['Rapport sur le récital, en parallèle du transport', 0, 0, 0],
      ['Cauchemar de Theta, durée indéterminée', 0, 0, 0],
      ['Réveil et question sur l’heure', 10, 1, 5],
      ['Salkov propose de la remplacer', 16, 0, 1],
      ['Échange sur la blessure, miroir tendu', 18, 1, 4],
      ['Theta touche sa joue, Salkov commente', 24, 1, 3],
      ['Réflexions de Theta', 0, 0, 2],
      ['Salkov insiste et reste près du lit', 44, 0, 1],
    ],
  ],

  '359.0': [
    'Tome 34 · p. 167–169 · départ du navire. Le discours géographique se poursuit ensuite.',
    [
      ['Sirène, réaction de la foule et ouverture du passage', 0, 3, 15],
      ['Ordre de départ et annonce au public', 29, 0, 1],
    ],
  ],
  359.1: [
    'Tome 34 · p. 175–178 · découverte puis examen de Woody. Le créneau de la fiche date sa mort, antérieure à cet extrait.',
    [
      ['175 · regard de Kurapika et identification', 3, 1, 3],
      ['175 · témoignage sur la porte et le corps', 43, 0, 1],
      ['175 · absence de traces', 20, 0, 1],
      ['176 · Kurapika déplace le corps pour l’examiner', 5, 3, 12],
      ['176 · estimation de la mort et question sur le Nen', 53, 0, 1],
      ['177 · hypothèses en pensée', 0, 0, 2],
      ['177 · départ pour aller chercher Oito, consignes', 25, 1, 4],
      ['177 · rappel sur la confidentialité', 40, 0, 1],
      ['178 · réponse de Bill sur la mission', 72, 0, 2],
    ],
  ],
  359.2: [
    'Tome 34 · p. 179–181 · salle des fêtes. La réception est déjà en cours. Les plans des convives se recouvrent.',
    [
      ['179 · plan de la salle', 0, 0, 0],
      ['179 · invitation à quitter la salle adressée à Oito', 8, 0, 2],
      ['179–180 · réflexions de Kurapika', 0, 0, 2],
      ['180 · regards des princes, gestes à table simultanés', 0, 1, 5],
      ['181 · Kacho fait signe et obtient la permission de sortir', 12, 1, 3],
      ['181 · consignes à la garde et réponse des jumelles', 45, 1, 5],
      ['181 · les jumelles s’éloignent ensemble', 9, 3, 15],
    ],
  ],
  359.3: [
    'Tome 34 · p. 182–183 · à proximité des portes de la salle des fêtes. Le chuchotement est modélisé au débit normal.',
    [
      ['182 · Kacho interpelle Fugetsu', 7, 0, 1],
      ['182 · main devant la bouche, mise en garde', 12, 0, 1],
      ['182 · proposition d’alliance', 10, 0, 1],
      ['182 · instructions en marchant', 39, 2, 7],
      ['182 · réaction de Fugetsu', 0, 0.5, 2],
      ['183 · salut, Kacho s’éloigne', 8, 2, 8],
      ['183 · sortie devant les gardes', 0, 2, 8],
      ['183 · Melody écoute les gardes', 29, 0, 1],
      ['183 · prise de conscience de Melody', 0, 0, 2],
    ],
  ],
  359.4: [
    'Tome 34 · p. 184–185 · couloir carrelé puis salon. Le dernier contact remonte à environ quinze minutes. Ce délai précède la découverte.',
    [
      ['184 · vue des corps, réaction d’Oito et Kurapika', 0, 1, 4],
      ['184 · questions sur la dernière vérification', 18, 0, 1],
      ['184 · réponse du garde sur la radio', 22, 0, 1],
      ['185 · Kurapika sort arme et chaîne', 0, 1, 3],
      ['185 · il dirige le groupe vers le salon', 19, 2, 6],
      ['185 · annonce du test', 15, 0, 1],
      ['Rassemblement dans la pièce voisine, hors champ', 0, 4, 35],
    ],
  ],
  '360.0': [
    'Tome 34 · p. 187–203 · 1014. Séquence du salon jusqu’au cri. L’ordre d’évacuation de la zone est inclus une fois. Les scènes des autres princes ne sont pas ajoutées.',
    [
      ['187 · mise en joue et protestations', 17, 1, 3],
      ['187 · question et examen de la chaîne', 36, 1, 4],
      ['188 · interrogatoire et réponses', 29, 0, 2],
      ['188 · regard et hésitation', 0, 1, 4],
      ['188 · réponse du premier garde', 4, 0, 2],
      ['188 · autres aveux', 6, 1, 3],
      ['189 · question sur les origines', 21, 0, 1],
      ['189 · dénégations successives', 13, 0, 2],
      ['189 · deux hésitations', 5, 2, 6],
      ['189 · Oito ordonne de tirer, intervention de Kurapika', 18, 1, 3],
      ['190 · explication des affiliations', 34, 0, 1],
      ['190 · gardes assis, discussion sur les reines', 41, 2, 10],
      ['190 · explication de la surveillance', 48, 0, 1],
      ['191 · règles de répartition, diagramme simultané', 58, 0, 1],
      ['191 · soupçons et motivations', 61, 0, 1],
      ['191 · question sur les autres gardes', 41, 0, 1],
      ['191 · réponses et hypothèses', 75, 0, 1],
      ['192 · réflexions sur la guerre', 0, 0, 2],
      ['192 · Oito questionne Kurapika', 27, 0, 1],
      ['192 · explication des pouvoirs', 67, 0, 1],
      ['193 · deux hypothèses de Kurapika', 69, 0, 1],
      ['193 · date du rituel', 31, 0, 1],
      ['193 · interruption des gardes', 32, 0, 1],
      ['194 · apparition et regards', 5, 1, 4],
      ['195 · Kurapika temporise', 10, 0, 1],
      ['195 · questions sur les créatures', 16, 0, 1],
      ['195 · Oito répond et se place en retrait', 21, 1, 5],
      ['196–199 · réactions, vision panoramique des mêmes créatures', 23, 2, 8],
      ['200 · appel radio de Kurapika', 31, 0, 1],
      ['200 · échanges radio et demande de renforts', 54, 0, 1],
      ['200 · instructions de protection', 49, 0, 1],
      ['201 · explication du Nen parasite', 62, 0, 1],
      ['201 · retour aux gardes, délai de disparition inconnu', 10, 1, 8],
      ['201 · refus et mission des Hunters', 68, 0, 1],
      ['202 · disparition, question aux témoins', 26, 0, 1],
      ['202 · sollicitation de Sayird en parallèle', 0, 0, 0],
      ['202 · discussion avec Oito', 36, 0, 1],
      ['203 · évaluation des risques', 45, 0, 1],
      ['203 · conditions de survie et réponse', 57, 0, 1],
      ['203 · regard de Sayird et demande de Kurapika', 34, 0, 1],
    ],
  ],
  360.1: [
    'Tome 34 · p. 204–205 et tome 35 · début du ch. 361. Du cri à la chaîne. Le coup porté à Kurton est découvert après coup.',
    [
      ['204 · cri, arme et chute', 0, 0.5, 3],
      ['204 · réaction des témoins', 10, 1, 3],
      ['205 · Sayird balbutie', 9, 3, 9],
      ['205 · il avance, Kurapika le somme de s’arrêter', 10, 1, 4],
      ['205 · tirs et esquive', 0, 0.3, 1.5],
      ['T. 35 · plaquage au sol', 0, 0.5, 2],
      ['Bill et Kurapika parlent de l’évasion', 13, 0, 1],
      ['Bill explique la capacité perdue', 30, 0, 1],
      ['Kurapika interroge Bill puis vise Sayird', 50, 1, 4],
      ['Souvenir de l’entraînement avec Izunavi', 0, 0, 0],
      ['Chaîne projetée, réaction de Sayird', 5, 0.3, 2],
    ],
  ],
  '361.0': [
    'Tome 35 · ch. 361, jusqu’au bilan des deux heures écoulées. Les 14 h datent ce bilan à la précision du récit.',
    [
      ['Aspiration puis explication à Bill', 33, 1, 4],
      ['Hypothèse sur le parasite et avertissement', 53, 0, 1],
      ['Consigne à Bill', 14, 0, 1],
      ['Départ de la créature', 0, 0.5, 3],
      ['Installation de la faculté et apparition du dauphin', 0, 1, 6],
      ['Description de Little Eye, transmission mentale possible', 0, 0, 20],
      ['Instructions et réponses du dauphin', 57, 0, 1],
      ['Arrivée des soldats, transition non mesurée', 0, 5, 180],
      ['Sayird assis décrit ses souvenirs', 67, 0, 1],
      ['Il évoque le couteau puis se tait', 11, 0, 3],
      ['Les soldats demandent à parler à Kurapika', 22, 0, 1],
      ['Retour sur la faculté stockée', 35, 0, 1],
      ['Bill précise la cible possible et les limites', 73, 0, 1],
      ['Consigne pour trouver un insecte', 21, 0, 1],
      ['Vue du navire, bilan depuis le départ', 0, 0, 0],
    ],
  ],
  '362.0': [
    'Tome 35 · ch. 362 · 1007. Échange après l’alerte, sans délai connu entre sa réception et la question.',
    [
      ['Luzurus demande s’il peut commander sa bête', 24, 0, 1],
      ['Réponse sur la durée de l’apprentissage', 20, 0, 1],
      ['Réaction et révision du plan', 18, 0, 1],
      ['Décision sur l’alliance', 33, 0, 1],
      ['Ordres de surveillance et acquiescement', 28, 0, 1],
    ],
  ],
  362.1: [
    'Tome 35 · ch. 362 · 1006. Aucun raccord horaire direct avec la 1007.',
    [
      ['Tyson demande à Izunavi de décrire la bête', 32, 0, 1],
      ['Hésitation et description', 9, 0, 2],
      ['Tyson réagit et rit', 18, 0, 2],
      ['Gardes observant les créatures', 9, 0, 1],
      ['Conclusion de Tyson', 14, 0, 1],
    ],
  ],
  362.2: [
    'Tome 35 · ch. 362 · 1008. Extrait de la fête seulement.',
    [
      ['Danse et projection de billets', 0, 1, 5],
      ['DJ et acclamations', 13, 1, 4],
      ['Salé-Salé crie, la bête flotte au-dessus de lui', 11, 0, 2],
    ],
  ],
  362.3: [
    'Tome 35 · ch. 362 · devant la 1004. Le montage intercale les autres suites. Aucune durée ajoutée pour ces plans.',
    [
      ['Salkov questionne Theta', 29, 0, 1],
      ['Hypothèses sur les connaissances du prince', 62, 0, 1],
      ['Theta envisage une feinte', 39, 0, 1],
      ['Salkov constate la difficulté', 8, 0, 1],
      ['Alerte radio reçue, voix de Kurapika', 24, 0, 1],
      ['Réaction puis discussion sur la diffusion', 52, 0, 1],
      ['Désaccord sur la conduite à tenir', 51, 0, 1],
      ['Proposition de ralentir la formation', 65, 0, 1],
      ['Scénario de divulgation et réaction', 50, 0, 1],
      ['Theta accepte à contrecœur', 26, 0, 1],
      ['Salkov insiste sur son rôle', 35, 0, 1],
      ['Échange à voix basse', 32, 0, 1],
      ['Silence et monologue intérieur', 0, 0, 3],
      ['Avertissement de Salkov', 7, 0, 1],
      ['La bête approche le visage de Theta', 0, 1, 6],
      ['Le prince interroge ses gardes', 38, 0, 1],
      ['Regard de Theta et mouvement de la bête', 0, 1, 4],
      ['Theta répond, le prince relance', 27, 0, 1],
      ['Décision intérieure et réponse', 3, 0, 2],
    ],
  ],
  362.4: [
    'Tome 35 · ch. 362 · 1009. L’instant de la perte de connaissance des gardes reste inconnu.',
    [
      ['Halkenburg s’immobilise', 2, 0.5, 2],
      ['Il découvre les corps et appelle', 5, 1, 4],
    ],
  ],
  '363.0': [
    'Tome 35 · début du ch. 363 · suite 1003 attribuée par le catalogue.',
    [
      ['Zhang Lei reçoit le rapport sur Woble', 39, 0, 1],
      ['Il conteste le mobile', 28, 0, 1],
      ['Son interlocuteur évoque le Nen', 19, 0, 1],
      ['Le rapporteur décrit les interrogatoires', 32, 0, 1],
      ['Zhang Lei réfléchit', 0, 1, 4],
    ],
  ],
  363.1: [
    'Tome 35 · ch. 363 · réception. La position dans le chapitre ne prouve pas une heure postérieure à 14 h.',
    [
      ['Camilla aborde le roi', 7, 1, 3],
      ['Demande de précision sur le retrait', 39, 0, 1],
      ['Le roi répond', 28, 0, 1],
      ['Principe de la succession', 26, 0, 1],
      ['Rire et commentaire', 10, 0, 2],
      ['Benjamin intervient', 20, 0, 1],
      ['Camilla lui répond', 45, 0, 1],
      ['Dernière phrase', 15, 0, 1],
    ],
  ],
  363.2: [
    'Tome 35 · ch. 363 · du rappel du commandant à la convocation des soldats en 1001. Durée de son arrivée non observable.',
    [
      ['Benjamin réclame Balsamilco', 12, 0, 1],
      ['Il avance et menace ses frères', 15, 2, 6],
      ['Coupe vers la 1001, arrivée hors champ', 0, 0, 0],
      ['Benjamin demande des précisions', 15, 0, 1],
      ['Balsamilco explique la situation', 53, 0, 1],
      ['Il propose de patienter', 24, 0, 1],
      ['Benjamin réagit', 8, 0, 1],
      ['Explication des risques', 44, 0, 1],
      ['Bilan de l’avantage militaire', 72, 0, 1],
      ['Effet de l’annonce de Kurapika', 61, 0, 1],
      ['Benjamin interroge le commandant', 34, 0, 1],
      ['Balsamilco explique la dissuasion', 70, 0, 1],
      ['Analyse de la protection des princes', 59, 0, 1],
      ['Accord et évaluation du danger', 43, 0, 1],
      ['Décision de rappeler la milice', 29, 0, 1],
      ['Réflexions de Balsamilco', 0, 0, 2],
    ],
  ],
  363.3: [
    'Tome 35 · ch. 363 · briefing en 1001 et arrivée de Vincent à la 1014. Le plan du secteur montre deux rangées, sans échelle. Les autres soldats se déploient en parallèle.',
    [
      ['Benjamin distribue les missions', 70, 0, 1],
      ['Précautions contre le Nen', 37, 0, 1],
      ['Consignes sur la légitime défense', 21, 0, 1],
      ['Réponse collective', 3, 0, 1],
      ['Vincent quitte la 1001 et rejoint la 1014, hypothèse de marche sans attente', 0, 30, 240],
      ['Autres princes et pensées de Kurapika en parallèle', 0, 0, 0],
      ['Sonnerie, Kurapika répond', 2, 1, 5],
      ['Vincent s’identifie à l’interphone', 21, 0, 1],
    ],
  ],

  363.4: [
    'Tome 35 · fin du ch. 363 · seuil de la 1014. Le geste est découvert après coup.',
    [
      ['Oito et Kurapika parlent, Bill est appelé', 32, 0, 1],
      ['Bill réagit au bruit', 0, 0.5, 2],
      ['Regard de Kurapika', 0, 0, 0],
      ['Les gardes se retournent vers le seuil', 4, 1, 3],
      ['Vincent soutient Sandra et donne sa version', 36, 1, 4],
      ['Vincent invoque la légitime défense', 14, 0, 1],
      ['Réflexion de Kurapika, sans dialogue', 0, 0, 1],
    ],
  ],
  '364.0': [
    'Tome 35 · p. 70–81 · salon de la 1014. Estimation de l’échange visible jusqu’à la mort de Vincent.',
    [
      ['70 · Kurapika s’interpose', 0, 0.5, 2],
      ['70 · Vincent interroge le garde', 16, 0, 1],
      ['70 · mise en cause de Vincent', 24, 0, 1],
      ['70 · menace et demande de coopération', 29, 0, 1],
      ['70 · pensée de Kurapika', 0, 0, 1],
      ['71 · plan du salon, avertissement', 13, 0, 1],
      ['71 · pleurs du bébé pendant la réaction de la reine', 0, 0, 1],
      ['71 · question à Oito', 10, 0, 1],
      ['72 · Oito s’immobilise, regarde l’enfant puis Kurapika', 0, 1, 4],
      ['72 · consentement', 3, 0, 1],
      ['73 · chaîne et contact avec Oito', 0, 0.4, 2],
      ['74 · manifestation du dauphin', 0, 0.5, 2],
      ['74 · instructions perçues par Oito, vitesse du Nen inconnue', 0, 0, 12],
      ['75 · Vincent donne l’alerte', 12, 0, 1],
      ['75 · Bill s’élance, Vincent lève son arme', 0, 0.5, 2],
      ['76 · rafale et protection de Bill', 0, 0.5, 2],
      ['76 · tentative d’Air Blow', 2, 0, 1],
      ['77 · arrêt et regards', 0, 0.5, 2],
      ['78 · aspiration montrée en retour, zéro temps ajouté', 0, 0, 0],
      ['79 · Bill dévie le bras, coup de feu et arrestation', 8, 1, 4],
      ['80 · protestation de Vincent', 32, 0, 1],
      ['80 · Oito intervient, Kurapika consulte la chaîne', 29, 1, 4],
      ['81 · capsule, convulsion et cri des gardes', 10, 2, 6],
      ['81 · ordre de prévenir l’armée', 19, 0, 1],
    ],
  ],
  364.1: [
    'Tome 35 · p. 82–87 · écoute dans la 1001, puis retour à la 1014. Temps de marche de Babimyna exclu car simultané.',
    [
      ['82 · bris du combiné et rapport du conseiller', 20, 1, 2],
      ['82 · hypothèses sur les capacités', 42, 0, 1],
      ['82 · Benjamin et Balsamilco discutent', 65, 0, 1],
      ['83 · risque de manipulation', 45, 0, 1],
      ['83 · constat de la mort de Vincent', 16, 0, 1],
      ['83 · ordre de remplacement', 24, 0, 1],
      ['84 · dernières instructions au garde', 17, 0, 1],
      ['84 · garde en route, réflexion de Kurapika', 0, 1, 10],
      ['85 · Oito et Kurapika discutent de Little Eye', 62, 0, 1],
      ['86 · Bill prend la parole', 22, 0, 1],
      ['86 · Kurapika confie le téléphone à Shimano', 14, 0, 1],
      ['87 · Shimano annonce les trois appels', 25, 0, 1],
    ],
  ],
  '365.0': [
    'Tome 35 · p. 89–94 · arrivée simultanée des trois appels. Benjamin raccroche avant que Kurapika ne lui parle.',
    [
      ['89 · trois appelants en attente et sonnette', 0, 1, 5],
      ['90 · réflexion de Kurapika pendant l’attente', 0, 2, 15],
      ['90 · ordre de priorité donné à Shimano', 21, 0, 1],
      ['91 · combiné transmis et identification de Zhang Lei', 15, 1, 3],
      ['92 · hésitation puis demande d’explication', 14, 0, 1],
      ['93 · négociation avec le troisième prince', 80, 0, 1],
      ['94 · accord et rendez-vous fixé à quinze minutes', 33, 0, 1],
    ],
  ],
  365.1: [
    'Tome 35 · p. 94–96 · conversation avec Maor après Zhang Lei. Le rappel dans une heure est un engagement futur.',
    [
      ['94 · tentative de joindre Benjamin', 12, 0, 1],
      ['94 · transfert à Maor', 18, 1, 4],
      ['94 · proposition du cinquième prince', 18, 0, 1],
      ['95 · conditions du pacte', 49, 0, 1],
      ['95 · échange d’informations', 42, 0, 1],
      ['96 · fin de la communication', 25, 0, 1],
    ],
  ],
  365.2: [
    'Tome 35 · p. 100–107 · parcours de la 1014 vers la 1003 en passant devant la 1008. La préparation se place dans le délai de quinze minutes.',
    [
      ['100 · Shimano et Kurapika concluent leur échange', 16, 0, 2],
      ['100 · Bill signale l’heure, Kurapika annonce le départ', 18, 1, 3],
      ['100 · échange avec le garde à la porte', 20, 0, 1],
      ['101 · Babimyna précise sa position', 16, 0, 2],
      ['101 · Bill reste en arrière, Kurapika et Oito sortent', 22, 2, 5],
      ['102 · porte et regards', 0, 1, 4],
      ['102 · confrontation silencieuse au seuil', 0, 1, 5],
      ['103 · séparation du groupe, Bill reste avec le garde', 5, 1, 4],
      ['103 · passage devant la 1008, marche non métrée', 0, 5, 90],
      ['104 · approche de la 1003, appel du garde', 7, 5, 90],
      ['104 · entrée et accueil', 3, 2, 15],
      ['105 · Oito prend place et Kurapika explique le Nen', 68, 2, 6],
      ['106 · discussion sur la bête du prince', 48, 0, 1],
      ['107 · demande d’informations et réaction de la délégation', 29, 0, 2],
    ],
  ],
  '368.0': [
    'Tome 35 · p. 149–151 · Oito reste en 1014. Le déplacement dans la ventilation est celui de l’insecte.',
    [
      ['149 · constat de Kurapika, presque trois heures en yeux écarlates, pensée', 0, 0, 2],
      ['150 · plan de la ventilation, durée antérieure non mesurable', 0, 0, 0],
      ['150 · progression de l’insecte vers la grille', 0, 1, 12],
      ['151 · observation de la pièce par la grille', 0, 0.5, 3],
      ['151 · réaction d’Oito', 0, 0.3, 1],
      ['151 · vue de l’assaillant sur le lit', 0, 0, 1],
    ],
  ],
  368.1: [
    'Tome 35 · p. 151–154 · 1012 vue à distance, 1014 pour l’alerte. La durée totale de la strangulation et le délai avant la découverte restent inconnus.',
    [
      ['151 · attaque déjà en cours', 0, 0, 0],
      ['152 · Oito crie', 3, 0, 1],
      ['152 · Bill et Kurapika réagissent', 0, 0, 0.5],
      ['152 · identification de la victime', 13, 0, 1],
      ['152 · échange sur les chambres', 18, 0, 1],
      ['153 · Oito repousse Kurapika et part vers la sortie', 12, 1, 4],
      ['153 · ordre à Bill de prévenir les secours', 22, 0, 1],
      ['154 · corps déjà recouvert, ellipse exclue', 0, 0, 0],
    ],
  ],
  368.2: [
    'Tome 35 · p. 162–164 · échange de Hanzo avec Biscuit après la coupe, sans horloge commune avec la 1014.',
    [
      ['162 · Hanzo se recueille', 0, 1, 6],
      ['162 · Biscuit intervient', 24, 0, 2],
      ['162 · Hanzo prévoit une récidive', 5, 0, 1],
      ['163 · déduction sur les gardes de repos', 39, 0, 1],
      ['163 · réponse de Biscuit', 38, 0, 1],
      ['163 · décision et objection', 26, 0, 1],
      ['163 · hypothèse du Nen', 36, 0, 1],
      ['164 · conclusion sur l’escorte', 41, 0, 1],
      ['164 · résolution de Hanzo', 8, 0, 1],
    ],
  ],
  368.4: [
    'Tome 35 · p. 165–167 · salon de la 1004. L’appel est antérieur à la question, délai inconnu.',
    [
      ['165 · Tserriednich maintient son aura, observation de Theta', 0, 1, 6],
      ['165 · il demande un avis sur la formation', 25, 0, 1],
      ['166 · objection et rappel de la durée promise', 31, 0, 1],
      ['166 · Theta décrit le raccourci', 37, 0, 1],
      ['167 · le prince refuse et demande confirmation', 29, 0, 1],
      ['167 · réponse de Theta', 1, 0.5, 2],
    ],
  ],

  369.5: [
    'Tome 35 · p. 183–189 · de 9 h à l’activation annoncée. La prise de contrôle exacte n’est pas horodatée. Les conversations de groupe se recouvrent.',
    [
      ['183 · 1014, plan général à 9 h', 0, 0, 0],
      ['184 · Belerainte et Barrigen', 0, 0, 1],
      ['184 · échange sur les capacités', 26, 0, 1],
      ['184 · réaction du garde', 11, 0, 1],
      ['184 · les deux servantes échangent un regard', 0, 0, 1],
      ['184 · hésitation du binôme suivant', 6, 0, 1],
      ['184 · plans des mains', 0, 0, 1],
      ['184 · discussion du groupe de Halkenburg', 35, 0, 1],
      ['185 · autres groupes, hypothèse de conversations simultanées', 0, 0, 20],
      ['185 · explications entre gardes, marge de décalage entre les groupes', 0, 0, 20],
      ['185 · geste de Myuhan et réaction du voisin', 0, 0, 4],
      ['185 · réflexions non prononcées', 0, 0, 1],
      ['186 · Furykov observe les élèves, monologue intérieur', 0, 1, 6],
      ['187 · Kurapika demande le silence', 8, 1, 4],
      ['187 · décision intérieure et activation', 0, 0.5, 2],
      ['189 · invitation et déplacement vers le premier rang', 14, 2, 10],
      ['189 · lecture tactique des positions, pensée', 0, 0, 2],
    ],
  ],
  369.4: [
    'Tome 35 · p. 190–197 · du rappel de la ligne blanche à la question sur les initiés. Les échanges à distance peuvent se chevaucher.',
    [
      ['190–191 · Kurapika énonce la règle et le risque encouru', 37, 1, 4],
      ['191 · pensée du manipulateur', 0, 0, 1],
      ['192 · Myuhan avance', 0, 0.5, 2],
      ['192 · les élèves observent', 0, 0, 1],
      ['192 · Kurapika demande son identité', 6, 0, 1],
      ['192 · réponse et rappel de la règle', 19, 0, 1],
      ['193 · Myuhan recule et provoque Kurapika', 28, 1, 4],
      ['193 · réflexion de Kurapika et regards des gardes', 0, 0.5, 3],
      ['193 · avertissement et moquerie', 27, 0, 1],
      ['194 · réaction, mouvement vers l’arme', 0, 0.5, 2],
      ['194 · mise en joue et avertissement', 19, 0.5, 2],
      ['194 · intervention des gardes et excuses', 9, 0, 1],
      ['195 · pensées, plan de la poupée', 0, 0, 3],
      ['195 · reprise du cours', 14, 0, 1],
      ['196 · échange à voix basse', 14, 0, 1],
      ['196 · chambre attenante et observation des gardes, plan parallèle', 0, 0, 5],
      ['196 · discussion sur les déplacements', 34, 0, 1],
      ['197 · réactions et analyse des deux gardes', 47, 0, 2],
      ['197 · échange de surveillance, possiblement simultané', 0, 0, 12],
    ],
  ],
  369.6: [
    'Tome 35 · p. 198–200 · du préambule à la réaction de Loberry',
    [
      ['198 · réponses des gardes et reprise de Kurapika', 43, 0, 2],
      ['198 · question au groupe', 18, 0, 1],
      ['198 · regards', 0, 0.5, 2],
      ['198 · deux mains levées', 0, 1, 3],
      ['199 · précision de Belerainte et réaction', 19, 0, 2],
      ['199 · poupée visible, pensées', 0, 0, 2],
      ['200 · consigne de Kurapika aux initiés', 42, 0, 2],
      ['200 · Loberry se tourne', 0, 0.5, 2],
      ['200 · les gardes remarquent son trouble', 14, 0, 1],
      ['200 · Loberry interpelle le groupe', 12, 0, 1],
    ],
  ],
  '370.0': [
    'Tome 35 · p. 201 · de l’alerte de Loberry à la diversion',
    [
      ['201 · Loberry désigne la poupée', 8, 0.5, 2],
      ['201 · mouvement de tête général', 0, 0.3, 1],
      ['201 · regards des autres gardes, même instant', 0, 0, 0],
      ['201 · ordre mental du manipulateur', 0, 0, 0.5],
      ['201 · désignation de la cible pendant les questions', 0, 0, 1],
    ],
  ],
  370.1: [
    'Tome 35 · p. 202–205 · quatre serpents, environ 11 s selon le texte p. 204. Les gestes ci-dessous se déroulent dans ce même intervalle.',
    [
      ['202 · Barrigen tombe à genoux, début du décompte global', 0, 11, 11],
      ['202 · il agrippe son cou', 0, 0, 0],
      ['203 · les gardes se précipitent et tentent de lui retirer les mains', 0, 0, 0],
      ['203 · transformation du visage et réaction des témoins', 0, 0, 0],
      ['204 · explication intérieure, 44 s pour un seul serpent', 0, 0, 0],
      ['204 · mains écartées, les quatre serpents se dégagent', 0, 0, 0],
      ['205 · gros plan sur les serpents', 0, 0, 0],
    ],
  ],
  370.2: [
    'Tome 35 · p. 205–207 · après la ponction',
    [
      ['205 · Sakata tire sur les serpents', 0, 0.5, 2],
      ['206 · le groupe regarde le corps', 0, 0.5, 2],
      ['206 · disparition et vérification', 8, 1, 4],
      ['206 · constat du témoin', 9, 0, 1],
      ['207 · demande de prévenir l’armée', 12, 0, 1],
      ['207 · pensées de Kurapika', 0, 0, 1],
    ],
  ],

  '371.0': [
    'Tome 36 · p. 8, 10–14 · extraits du cours, durée hors coupe vers la surveillance de la 1010. Échéance à 10 h pour choisir de rester.',
    [
      ['8.1 · objection et réponse à 9 h 45', 7, 0, 1],
      ['8.2 · débat sur les armes pendant le cours', 23, 0, 1],
      ['8.3 · Kurapika rappelle sa consigne', 16, 0, 1],
      ['8.4 · délai de décision', 33, 0, 1],
      ['10.1 · vue du salon', 0, 0, 1],
      ['10.2 · Loberry se tourne', 0, 0.5, 2],
      ['10.3 · elle réagit', 0, 0, 1],
      ['10.4 · Kurapika et Bill s’approchent', 0, 1, 5],
      ['10.5 · exclamation', 1, 0, 1],
      ['10.6 · question de Kurapika', 7, 0, 1],
      ['11.1 · dénégation de Loberry', 17, 0, 1],
      ['11.2 · vérification du Nen', 16, 1, 4],
      ['11.3 · explication sur les menottes', 17, 0, 1],
      ['11.4 · réponse de la garde', 12, 0, 1],
      ['11.5 · décision de Bill et Kurapika', 8, 0, 1],
      ['11.6 · Loberry se retourne', 0, 0.5, 2],
      ['11.7 · échange sur la nature de la bête', 16, 0, 1],
      ['12.1 · explication sur la visibilité des bêtes', 54, 0, 1],
      ['12.2 · question de Bill et réponse', 30, 0, 1],
      ['12.3 · distinction des manifestations', 26, 0, 1],
      ['12.4 · raisonnement de Kurapika', 0, 0, 2],
      ['12.5 · gros plan, même instant', 0, 0, 0],
      ['13.1 · hésitation', 0, 1, 3],
      ['13.2 · Bill s’inquiète', 7, 0, 1],
      ['13.3 · rectification de Kurapika', 18, 0, 1],
      ['13.4 · réflexion intérieure', 0, 0, 2],
      ['13.5 · consignes à Loberry', 28, 0, 1],
      ['13.6 · plan extérieur, ellipse possible', 0, 0, 0],
      ['14.1 · décision des élèves', 21, 0, 1],
      ['14.2 · consigne de fermer les mains', 9, 0, 1],
      ['14.3 · démonstration et position des mains', 26, 2, 6],
    ],
  ],
  371.1: [
    'Tome 36 · folios 17–22 · niveau 5, couloir du grand réfectoire. Les coups séparant le défi de la défaite sont élidés et exclus.',
    [
      ['17.1 · prix du passage', 6, 0, 1],
      ['17.2 · justification du péage', 20, 0, 1],
      ['17.3 · refus', 8, 0, 1],
      ['17.4 · négociation', 41, 0, 1],
      ['17.5 · réaction des trois hommes', 0, 0, 1],
      ['17.6 · décompte et défi', 16, 0, 1],
      ['18.1 · face-à-face', 6, 1, 4],
      ['18.2 · menace', 7, 0, 1],
      ['18.3 · réplique', 6, 0, 1],
      ['18.4 · transition vers l’interrogatoire', 14, 0, 1],
      ['19.1 · interrogatoire après la défaite', 78, 0, 1],
      ['19.2 · précisions sur les indépendants', 29, 0, 1],
      ['20–21 · accès au niveau 1, militaires et laissez-passer', 88, 0, 3],
      ['21–22 · collecte, consigne de Phinks et nouvelle mission', 66, 0, 3],
    ],
  ],
  371.2: [
    'Tome 36 · p. 23–25 · chambre funéraire, moment de silence de longueur indéterminée exclu',
    [
      ['23.1 · corps de Momoze', 0, 0, 0],
      ['23.2 · deux hommes devant le cercueil', 0, 0, 1],
      ['23.3 · condoléances', 6, 0, 1],
      ['23.4 · Nasubi se recueille', 4, 0, 1],
      ['23.5 · hommage, flamme', 17, 0, 1],
      ['24–25 · vue de la chambre', 7, 0, 1],
    ],
  ],
  '372.0': [
    'Tome 36 · p. 31–33 · de la relève dans la 1013 à la révélation du pouvoir dans la cellule. Seul le double se déplace.',
    [
      ['31 · cadran proche de 10 h 01', 0, 0, 0],
      ['31 · Biscuit et Hanzo discutent du départ', 19, 0, 1],
      ['31 · consigne de ne pas toucher le corps et réponse', 29, 0, 1],
      ['31 · projection du double', 0, 1, 5],
      ['31 · séparation du corps', 0, 0.5, 2],
      ['31 · regard de Biscuit', 0, 0, 1],
      ['32 · trajet du double hors champ, hypothèse de proximité', 0, 1, 60],
      ['32 · détenu endormi', 0, 0, 1],
      ['32 · réveil provoqué par Hanzo', 0, 1, 5],
      ['32 · prétexte de la visite', 12, 1, 4],
      ['32 · question du détenu', 7, 0, 1],
      ['32 · plan du voisin endormi', 0, 0, 0],
      ['32 · Hanzo évoque les aveux du voisin', 31, 0, 1],
      ['32 · silence', 0, 1, 4],
      ['33 · discussion sur le Nen', 31, 0, 1],
      ['33 · Tuffdy décrit son double', 34, 0, 1],
    ],
  ],
  372.1: [
    'Tome 36 · p. 33 · de la fin de l’aveu au mouvement du cou',
    [
      ['33 · Hanzo propose un faux suicide', 17, 0, 1],
      ['33 · retournement', 0, 0.5, 2],
      ['33 · Tuffdy hésite', 0, 0, 1],
      ['33 · question interrompue', 8, 0, 1],
      ['33 · mouvement de Hanzo', 0, 0.1, 0.5],
      ['33 · prise et première réplique', 5, 0.3, 1],
      ['33 · réponse finale et mouvement du cou', 7, 0.1, 1],
    ],
  ],

  '373.0': [
    'Tome 36 · folios 45 et 47–49 · dans la 1002, près du bureau. Le décor reste le même pendant la salve.',
    [
      ['G1 · numéro de la suite', 0, 0, 0],
      ['G2 · Musse se retourne au bruit de la porte', 0, 1, 3],
      ['G3 · Camilla avance en annonçant son intention, Musse l’interpelle', 23, 2, 6],
      ['G4 · Camilla laisse le choix au garde', 8, 0, 1],
      ['G5 · Musse proteste', 9, 0, 1],
      ['47.1 · Musse braque Camilla et annonce son arrestation dans la 1002', 15, 1, 3],
      ['47.2 · Musse précise que les échanges sont enregistrés et la somme de s’arrêter', 13, 0, 1],
      ['47.3 · Camilla le provoque', 5, 0, 1],
      ['47.4 · nouveau pas', 0, 0.3, 1],
      ['48.1 · dernière sommation', 10, 1, 2],
      ['48.2 · Musse observe le Zetsu, pensée non vocalisée', 0, 0, 1],
      ['48.3 · réflexion tactique pendant la marche', 0, 0, 0],
      ['48.4 · pas de Camilla', 0, 0.3, 1],
      ['48.5 · décision de Musse', 0, 0.2, 1],
      ['48.6 · salve du garde', 0, 0.5, 3],
      ['49.1 · impacts au torse pendant la salve', 0, 0, 0],
      ['49.2 · impact à la tête', 0, 0, 0.5],
      ['49.3 · réaction à distance des autres gardes', 0, 0, 0],
      ['49.4 · alerte des gardes parallèle à la chute', 0, 0, 0],
      ['49.5 · Camilla s’effondre devant Musse', 0, 0.5, 2],
    ],
  ],
  373.1: [
    'Tome 36 · folios 50–53 · après la chute, même pièce que la salve',
    [
      ['50.1 · corps immobile', 0, 0, 1],
      ['50.2 · Musse vérifie la mort, pensées intérieures', 0, 1, 4],
      ['50.3 · vérification au contact', 0, 1, 3],
      ['50.4 · apparition derrière le garde', 0, 0.5, 2],
      ['51.1 · vue du chat', 0, 0, 0],
      ['51.2 · sursaut de Musse', 0, 0.2, 0.6],
      ['51.3 · il se retourne', 0, 0.2, 1],
      ['52.1 · saisie', 0, 0.2, 1],
      ['52.2 · compression', 0, 0.5, 2],
      ['52.3 · regard du chat', 0, 0, 0.5],
      ['52.4 · extraction', 0, 0.5, 3],
      ['52.5 · contact avec Camilla', 0, 0.5, 2],
      ['52.6 · transfert', 0, 0.5, 2],
      ['52.7 · fin du transfert', 0, 0, 1],
      ['52.8 · restauration des yeux', 0, 0.2, 1],
      ['52.9 · réveil', 0, 0.2, 1],
      ['53.1 · Camilla se redresse, cartouches explicatifs hors temps', 0, 1, 4],
      ['53.2 · Camilla s’adresse au chat, pensées en parallèle', 3, 1, 3],
      ['53.3 · disparition du chat', 0, 0, 1],
      ['53.4 · Camilla reprend ses esprits, réflexion intérieure', 0, 1, 3],
    ],
  ],
  373.2: [
    'Tome 36 · folios 54–59 · 1002, couloir, entrée de la 1001 puis confrontation. La marche hors champ reste une hypothèse.',
    [
      ['54.1 · les gardes accourent', 3, 1, 3],
      ['54.2 · questions sur les coups de feu', 11, 0, 1],
      ['54.3 · Camilla donne sa version', 24, 0, 1],
      ['54.4 · tentative de dissuasion et réponse', 21, 0, 1],
      ['54.5 · Camilla défie les gardes', 22, 0, 1],
      ['54.6 · les gardes sollicitent la reine', 17, 0, 1],
      ['54.7 · ordre de la reine', 7, 0, 1],
      ['54.8 · silence des gardes', 0, 1, 3],
      ['55.1 · marche vers la 1001, trajet en partie élidé, sans échelle', 0, 5, 120],
      ['55.2 · les gardes se positionnent', 0, 0, 2],
      ['55.3 · Camilla arme son pistolet', 0, 0.5, 2],
      ['55.4 · sommation au poste', 12, 0, 1],
      ['56.1 · rapport au prince pendant l’approche', 17, 0, 1],
      ['56.2 · Benjamin ordonne de laisser faire', 5, 0, 1],
      ['56.3 · accusé de réception', 1, 0, 1],
      ['56.4 · tirs de Camilla au poste', 0, 0.4, 2],
      ['56.5 · garde touché', 0, 0, 1],
      ['56.6 · commentaire de Camilla', 15, 0, 1],
      ['57.1 · réaction du garde blessé', 0, 0.5, 2],
      ['57.2 · échange au passage', 13, 1, 4],
      ['57.3 · pensée du garde', 0, 0, 0],
      ['57.4 · gros plan, même instant', 0, 0, 0],
      ['57.5 · franchissement de la porte', 0, 1, 5],
      ['57.6 · traversée du salon vers Benjamin', 0, 2, 10],
      ['58.1 · réaction de Benjamin', 22, 0, 1],
      ['58.2 · Camilla répond', 22, 0, 1],
      ['58.3 · Benjamin ordonne l’arrestation', 9, 0, 1],
      ['58.4 · deuxième salve', 0, 0.5, 3],
      ['58.5 · impacts et réaction de Benjamin', 0, 0, 0],
      ['58.6 · arme vide', 0, 0.5, 2],
      ['58.7 · silence des témoins', 0, 0, 1],
      ['59.1 · provocation de Camilla', 10, 0, 1],
      ['59.2 · intervention du garde', 9, 1, 3],
      ['59.3 · prise du bras', 0, 0.5, 2],
      ['59.4 · immobilisation', 0, 0.2, 1],
      ['59.5 · réaction physique', 0, 0, 1],
      ['59.6 · sueur, même instant', 0, 0, 0],
      ['59.7 · avertissement du garde', 15, 0, 1],
    ],
  ],
  374.3: [
    'Tome 36 · folios 76–79 · du cadran en 1011 au premier regard en 1010. Hypothèse de traversée courte, sans échelle.',
    [
      ['76.1 · cadran du mardi, 01 h 27, secondes invisibles', 0, 0, 0],
      ['76.2 · souvenir des jumelles', 0, 0, 0],
      ['76.3 · Fugetsu dans son lit', 0, 0, 1],
      ['76.4 · elle appelle Kacho', 1, 0.5, 2],
      ['76.5 · mouvement sous la couverture', 0, 1, 3],
      ['76.6 · yeux fermés', 0, 0, 2],
      ['76.7 · ouverture des yeux', 0, 0.2, 1],
      ['76.8 · elle se redresse face à la porte', 0, 1, 4],
      ['77.1 · gros plan sur la porte', 0, 0, 1],
      ['77.2 · observation, pensée intérieure', 0, 1, 5],
      ['77.3 · souvenir du jeu', 0, 0, 0],
      ['77.4 · illustration du passage, sans trajet additionnel', 0, 0, 0],
      ['77.5 · gardes derrière le rideau, en parallèle', 0, 0, 0],
      ['78.1 · mouvement sous la couverture', 0, 1, 5],
      ['78.2 · franchissement de la porte', 0, 1, 5],
      ['78.3 · fermeture', 0, 0.5, 2],
      ['78.4 · porte disparue', 0, 0, 1],
      ['78.5 · gardes immobiles en parallèle', 0, 0, 0],
      ['78.6 · Fugetsu à quatre pattes, durée hypothétique du conduit', 0, 3, 120],
      ['78.7 · elle découvre le tunnel', 0, 0, 2],
      ['78.8 · pensée et souvenir', 0, 0, 1],
      ['78.9 · arrivée à la sortie', 0, 1, 5],
      ['79.1 · Kacho remarque la présence', 0, 0.3, 1],
      ['79.2 · Fugetsu soulève la trappe', 0, 1, 4],
    ],
  ],
  376.1: [
    'Tome 36 · p. 108 · tribunal, première prise de parole visible',
    [
      [
        '108.1 · récit du tir et de la poursuite, invocation de la légitime défense et demande de remise du garde',
        83,
        0,
        2,
      ],
    ],
  ],
  376.2: [
    'Tome 36 · p. 108 · objection et réponses',
    [
      ['108.1 · interruption du représentant adverse', 1, 0.5, 1],
      ['108.2 · contestation de la proportionnalité et désaveu de Musse', 27, 0, 1],
      ['108.3 · demandes réciproques de perquisition', 18, 0, 1],
    ],
  ],
  376.3: [
    'Tome 36 · p. 108–109 · de la décision à la transition',
    [
      ['108.3 · Cleapatro accorde les fouilles', 14, 0, 1],
      ['108.4 · détention sous escorte et levée de séance', 32, 1, 3],
      ['109.1 · sortie et séparation des groupes', 0, 3, 25],
      ['109.2 · regard de Camilla', 0, 0, 1],
      ['109.3 · regard de Benjamin', 0, 0, 1],
      ['109.4 · regard du garde', 0, 0, 1],
      ['109.5 · échange sur la trace de Musse', 20, 1, 3],
      ['109.6 · Benjamin', 0, 0, 1],
      ['109.7 · réponse du garde', 9, 0, 1],
      ['109.8 · départ de Camilla sous escorte, parallèle', 0, 0, 0],
    ],
  ],
  376.5: [
    'Tome 36 · p. 110 · scène en 1014 après le cartouche de 10 h 05',
    [
      ['110.1 · Kurapika donne les consignes, Bill doit garder la chambre', 32, 1, 4],
      ['110.2 · analyse de Kurapika devant la victime, pensée intérieure', 0, 1, 5],
      ['110.3 · réactions et ordre de rester sur place', 23, 0, 3],
      ['110.4 · constat de disparition, déplacement au seuil', 0, 1, 4],
      ['110.5 · échange sur les canalisations et le mobile', 38, 0, 2],
      ['110.6 · question sur le piège', 10, 0, 1],
      ['110.7 · réponse et rappel du différend avec Myuhan', 20, 0, 1],
    ],
  ],
  376.6: [
    'Tome 36 · p. 111 · objections dans le salon, jusqu’à la demande de faire intervenir l’armée',
    [
      ['111.1 · premier élève, accusation', 21, 0, 1],
      ['111.2 · objections des délégués et demande d’intervention', 55, 0, 1],
    ],
  ],
  '388.0': [
    'Tome 37 · deux doubles pages successives, la première porte le folio 151 à gauche · 1014, salle du test',
    [
      ['A D1 · Kurapika fixe les conditions devant Bill et le candidat', 20, 0, 1],
      ['A D2 · Kurapika rappelle sa priorité', 33, 0, 1],
      ['A D3 · objection du candidat', 30, 0, 1],
      ['A D4 · réponse de Kurapika', 3, 0, 1],
      ['A D5 · précisions sur les affinités', 24, 0, 1],
      ['A D6 · présentation de la divination', 23, 0, 1],
      ['A D7 · main au-dessus du verre et explication', 22, 1, 3],
      ['A G1 · réaction du candidat', 3, 0, 1],
      ['A G2 · explication du changement dans le verre', 34, 0, 1],
      ['A G3 · Kurapika montre sa chaîne', 20, 1, 3],
      ['A G4 · échange sur les capacités', 20, 0, 1],
      ['A G5 · illustration du marché pendant les explications, aucun trajet', 42, 0, 0],
      ['A G6 · hésitation du candidat', 0, 1, 3],
      ['A G7 · Kurapika appelle Bill, qui approche de la table', 1, 1, 4],
      ['A G8 · Bill prépare le verre', 0, 1, 3],
      ['B D1 · Bill encadre le verre, réaction du candidat', 1, 1, 2],
      ['B D2 · débordement', 0, 1, 2],
      ['B D3 · Kurapika explique le Renforcement', 19, 0, 0],
      ['B D4 · graine en gros plan pendant cette explication', 0, 0, 0],
      ['B D5 · regard du candidat simultané', 0, 0, 0],
      ['B D6 · pousse visible, marge si elle dépasse la réplique', 0, 0, 3],
      ['B G1 · le candidat constate le résultat', 2, 1, 3],
      ['B G2 · question du candidat et réponse de Bill', 58, 0, 1],
      ['B G3 · Kurapika propose le prêt', 12, 0, 1],
      ['B G4 · chaîne déployée pendant l’explication de Kurapika', 47, 1, 4],
      ['B G5 · silence du candidat', 0, 1, 3],
      ['B G6 · Kurapika précise le droit de refus', 34, 0, 1],
      ['B G7 · regard du candidat pendant la fin de la réplique', 0, 0, 0],
      ['B G8 · plan sur la porte et demande de discrétion', 22, 0, 1],
    ],
  ],
}
function readingTime(words, min, max) {
  return [Math.max(words / 3, min), Math.max(words / 2, max)]
}

// Keep intra-scene constraints on the same reading model as the full scene.
export function panelDuration(id, first, end) {
  let lo = 0, hi = 0
  for (const [, words, min, max] of pages[id][1].slice(first, end)) {
    const [a, b] = readingTime(words, min, max)
    lo += a
    hi += b
  }
  return [Math.floor(lo), Math.ceil(hi)]
}

export function attachTiming(rows) {
  for (const [id, [source, panels]] of Object.entries(pages)) {
    let lo = 0,
      hi = 0
    const offsets = []
    const lines = panels.map(([name, words, min, max]) => {
      const [a, b] = readingTime(words, min, max)
      offsets.push([lo, hi, a, b])
      lo += a
      hi += b
      return (
        'T + ' +
        Math.floor(lo) +
        '–' +
        Math.ceil(hi) +
        ' s · ' +
        name +
        ' · ' +
        (words ? '≈ ' + words + ' mots · ' : '') +
        Math.floor(a) +
        '–' +
        Math.ceil(b) +
        ' s'
      )
    })
    rows.get(id).reading = {
      source,
      offsets,
      lines,
      min: Math.floor(lo),
      max: Math.ceil(hi),
      total: Math.floor(lo) + '–' + Math.ceil(hi) + ' s',
    }
  }
  for (const id of ['373.0', '373.1']) {
    const r = rows.get(id)
    r.alternative =
      'Le catalogue place le tir devant la 1001. La continuité du mobilier de la 1002 et la sortie ultérieure de Camilla favorisent la 1002.'
    r.place = 'Tier 1 - Room 1002 · près du bureau (probable)'
  }
  // No inferred interval is allowed to narrow the reference clock.
  function chain(anchor, steps, reverse = false) {
    let base = rows.get(anchor),
      lo = base.lo,
      hi = base.hi
    const trace = []
    for (const [id, min, max, detail] of steps) {
      const row = rows.get(id)
      assert(row.day === base.day && min >= 0 && max >= min)
      lo += reverse ? -max : min
      hi += reverse ? -min : max
      lo = Math.max(lo, row.lo)
      hi = Math.min(hi, row.hi)
      assert(lo <= hi, id)
      trace.push(detail + ' · ' + min + '–' + max + ' s')
      row.model = { anchor, reverse, steps: [...trace], lo, hi }
    }
  }
  // The two-hour caption follows the theft. Link both views of the radio call.
  const balance = rows.get('361.0')
  balance.why =
    'Tome 35, ch. 361. Deux heures depuis le départ au moment du bilan, après le vol du pouvoir. 14 h est le repère du bilan. La simulation remonte au vol.'
  balance.basis = 'Avant le bilan de 14 h'
  const theft = balance.reading
  balance.model = {
    anchor: 'bilan du ch. 361 à 14 h',
    lo: balance.hi - theft.max,
    hi: balance.hi - theft.min,
    steps: [
      'Bilan supposé à 14 h pile, attente des soldats estimée entre 5 s et 3 min. Toute ellipse supplémentaire avance le vol.',
    ],
  }
  function previous(id, end, extra = 0) {
    const row = rows.get(id),
      t = row.reading
    row.model = {
      anchor: end,
      reverse: true,
      lo: rows.get(end).model.lo - t.max - extra,
      hi: rows.get(end).model.hi - t.min,
      steps: [
        'Relevé de ' +
          id +
          ' · ' +
          t.total +
          (extra ? ' et jusqu’à ' + extra + ' s de transition hors champ.' : ''),
      ],
    }
  }
  previous('360.1', '361.0')
  previous('360.0', '360.1', 90)
  previous('359.4', '360.0')
  const salon = rows.get('360.0'),
    corridor = rows.get('362.3')
  const i = salon.reading.lines.findIndex((x) => x.includes('appel radio de Kurapika'))
  assert(i >= 0)
  function backfill(id, lo, hi) {
    const t = rows.get(id).reading
    t.clock = []
    for (let k = t.offsets.length - 1; k >= 0; k--) {
      const [, , a, b] = t.offsets[k]
      t.clock[k] = [Math.floor(lo - b), Math.ceil(hi)]
      lo -= b
      hi -= a
    }
  }
  backfill('361.0', balance.hi, balance.hi)
  for (const [id, end, gap] of [
    ['359.4', '360.0', 0],
    ['360.0', '360.1', 90],
    ['360.1', '361.0', 0],
  ]) {
    if (!rows.get(end).model) continue
    const m = rows.get(end).model
    backfill(id, m.lo - gap, m.hi)
  }
  const [introLo, introHi] = corridor.reading.offsets[4]
  const [radioLo, radioHi] = salon.reading.clock[i]
  corridor.why =
    'Tome 35, ch. 362. Début de la conversation avant la réception de l’alerte diffusée au ch. 360 depuis la 1014. Seule la partie avant l’alerte est placée avant 14 h.'
  corridor.model = {
    lo: Math.floor(radioLo - introHi),
    hi: Math.ceil(radioHi - introLo),
    anchor: '360.0 · émission radio en 1014',
    steps: [
      'Retransmission immédiate supposée. Retrait de ' +
        Math.floor(introLo) +
        '–' +
        Math.ceil(introHi) +
        ' s de discussion avant réception. La suite peut se dérouler en parallèle du salon.',
    ],
  }
  rows.get('363.3').title = 'Benjamin donne ses ordres en 1001. Vincent se présente à la 1014.'
  rows.get('363.3').place = 'Tier 1 - Room 1001 → interphone de la 1014'
  rows.get('363.4').title =
    'Kurapika découvre Sandra blessée au seuil de la 1014. Le coup de Vincent est hors champ.'
  rows.get('365.1').title = 'Maor propose une trêve à Kurapika au nom de Tubeppa.'
  rows.get('368.1').title =
    'Oito voit l’agression de Momoze en 1012 depuis la 1014. L’heure de la mort reste inconnue.'
  // The actual possession is not timed. Allow the entire opening sequence.
  const opening = rows.get('369.5').reading
  chain('369.3', [
    [
      '369.4',
      opening.min,
      opening.max + 59,
      'Conversations, activation et regroupement, marge de 59 s pour 9 h',
    ],
    elapsed('369.4', '369.6'),
    elapsed('369.6', '370.0'),
    elapsed('370.0', '370.1'),
    elapsed('370.1', '370.2'),
  ])
  rows.get('369.5').model = {
    lo: 9 * 3600,
    hi: rows.get('369.4').model.hi,
    anchor: '369.3',
    steps: ['Fenêtre de l’activation initiale. La possession exacte reste incertaine.'],
  }
  function elapsed(id, target, extra = 0) {
    const t = rows.get(id).reading
    return [
      target,
      t.min,
      t.max + extra,
      'Durée estimée du relevé ' + id + (extra ? ' et marge de 59 s pour le cadran' : ''),
    ]
  }
  // The cutaway dates the panorama, not the beginning of the audience.
  chain(
    '366.10',
    [
      [
        '365.2',
        45,
        600,
        'Si la rencontre est en cours à 16 h. Accueil et présentation du Nen avant le plan de la 1003. Marge pour les coupes.',
      ],
      [
        '365.1',
        840,
        960,
        'Convocation à quinze minutes (p. 94), ponctualité supposée à une minute près. Début de la conversation avec Maor juste après cette consigne.',
      ],
      elapsed('365.0', '365.0'),
      elapsed('364.1', '364.1'),
      elapsed('364.0', '364.0'),
      elapsed('363.4', '363.4'),
      elapsed('363.3', '363.3'),
      [
        '363.2',
        rows.get('363.2').reading.min,
        rows.get('363.2').reading.max + 900,
        'Deux attentes non mesurées, arrivée du commandant puis rassemblement des soldats, jusqu’à quinze minutes cumulées par hypothèse',
      ],
    ],
    true,
  )
  for (const [id, end] of [
    ['363.3', '363.4'],
    ['363.4', '364.0'],
    ['364.0', '364.1'],
    ['364.1', '365.0'],
    ['365.0', '365.1'],
  ]) {
    const m = rows.get(end).model
    if (m) backfill(id, m.lo, m.hi)
  }
  for (const id of ['368.0', '368.1']) {
    rows.get(id).model = {
      lo: 20 * 3600 + 15 * 60,
      hi: 21 * 3600,
      anchor: 't. 35, p. 149 et 172–173',
      steps: [
        'Vers 6 h moins douze heures d’Emperor Time donne une activation vers 18 h la veille.',
        'Presque trois heures au moment du repérage. Hypothèse de 2 h 30 à 3 h, avec 15 min de marge sur le début et plafond au malaise estimé à 21 h.',
        'Même instant d’observation en 1014 et d’agression en 1012. Heure clinique du décès inconnue.',
      ],
    }
  }
  const shift = rows.get('372.0'),
    death = rows.get('372.1')
  const start = 10 * 3600 + 60
  shift.model = {
    lo: start + shift.reading.min,
    hi: start + 59 + shift.reading.max,
    anchor: 't. 36, p. 31',
    steps: [
      'Cadran vers 10 h 01, marge de 59 s. Fin des aveux après projection et déplacement du double.',
    ],
  }
  death.model = {
    lo: shift.model.lo + death.reading.min,
    hi: shift.model.hi + death.reading.max,
    anchor: '372.0',
    steps: ['Fin de l’aveu puis prise de Hanzo, sans interruption.'],
  }
  chain('374.2', [elapsed('374.3', '374.3', 59)])
  chain(
    '376.0',
    [elapsed('376.3', '376.3'), elapsed('376.2', '376.2'), elapsed('376.1', '376.1')],
    true,
  )
  chain('376.4', [
    [
      '376.5',
      0,
      69,
      'Début des consignes si la découverte suit immédiatement l’attaque de dix secondes dans la minute affichée',
    ],
    elapsed('376.5', '376.6'),
  ])
  // Relative clock. Each boundary must leave enough time to finish the return.
  const path = []
  for (const id of ['398.2', '399.0', '399.1']) {
    const t = rows.get(id).reading
    t.relative = []
    t.nBounds = []
    for (let i = id === '398.2' ? 2 : 0; i < t.lines.length; i++) {
      const [, , min, max] = t.offsets[i]
      path.push({ t, i, min, max })
    }
  }
  const fast = path.reduce((sum, p) => sum + p.min, 0),
    slow = path.reduce((sum, p) => sum + p.max, 0)
  const lower = Math.max(fast, 480),
    upper = Math.min(slow, 720)
  assert(lower <= upper)
  let prefixMin = 0,
    prefixMax = 0
  function mmss(seconds) {
    return Math.floor(seconds / 60) + ' min ' + String(seconds % 60).padStart(2, '0') + ' s'
  }
  const note =
    'Tome 38, p. 190 · N = départ de Nobunaga au seuil de la 3101. Son absence dure « une dizaine de minutes ». Je teste une marge de deux minutes dans les deux sens. Sans cette indication, les gestes et dialogues donnent ' +
    mmss(Math.floor(fast)) +
    ' à ' +
    mmss(Math.ceil(slow)) +
    '. Le scénario compatible dure ' +
    mmss(Math.floor(lower)) +
    ' à ' +
    mmss(Math.ceil(upper)) +
    '. Chaque étape laisse assez de temps pour les suivantes. N reste indépendant de l’heure de bord et du T local de chaque extrait.'
  for (const { t, i, min, max } of path) {
    const lo = Math.max(prefixMin, lower - (slow - prefixMax))
    prefixMin += min
    prefixMax += max
    const hi = Math.min(prefixMax, upper - (fast - prefixMin))
    assert(lo <= hi + 1e-6)
    t.nBounds[i] = [Math.floor(lo + 1e-6), Math.ceil(hi - 1e-6)]
    t.relative[i] =
      'N + ' + mmss(Math.max(0, Math.floor(lo + 1e-6))) + ' à ' + mmss(Math.ceil(hi - 1e-6))
    t.relativeNote = note
  }
  const reunion = rows.get('400.0').reading
  reunion.relativeNote = note
  reunion.relative = []
  reunion.relative[2] =
    'Retrouvailles · N + ' + mmss(Math.floor(lower)) + ' à ' + mmss(Math.ceil(upper))
  chain(
    '380.12',
    [
      [
        '380.1',
        0,
        600,
        'Si la visite du bureau montrée juste avant la coupe a commencé dans les dix minutes précédentes. Marge de montage supposée.',
      ],
      [
        '379.0',
        rows.get('379.0').reading.min + 15,
        rows.get('379.0').reading.max + 600,
        'Relevé de la fuite, puis 15 s à 10 min supposées pour les échanges et le trajet jusqu’au bureau',
      ],
      elapsed('378.1', '378.1'),
    ],
    true,
  )
  chain('380.2', [
    [
      '380.14',
      0,
      900,
      'Si le contrôle a lieu dans le quart d’heure suivant le panorama où les deux frères occupent déjà le pont. Aucun délai indiqué.',
    ],
    elapsed('380.14', '380.13'),
  ])
  for (const id of ['380.14', '380.13']) {
    const row = rows.get(id),
      m = row.model
    row.reading.clock = row.reading.offsets.map(([lo, hi, a, b]) => [
      m.lo + Math.floor(lo),
      m.hi + Math.ceil(hi + b),
    ])
  }
  const call = 13 * 3600 + 44 * 60
  const police = rows.get('381.0'),
    watch = rows.get('381.1')
  police.model = {
    anchor: 'appel en 1010 à 13 h 44',
    lo: call - police.reading.max - 600,
    hi: call + 59 - police.reading.min,
    steps: [
      'Jusqu’à dix minutes supposées pour préparer la communication après les questions au commissariat, plus la minute affichée.',
    ],
  }
  const [toWatchMin, toWatchMax] = watch.reading.offsets[5]
  watch.model = {
    anchor: 'appel en 1010 à 13 h 44',
    lo: call + Math.floor(toWatchMin) + 120,
    hi: call + 59 + Math.ceil(toWatchMax) + 1800,
    steps: [
      'Échanges avant la consigne de Kaiser et délai hypothétique de 2 à 30 min pour transfert et prise en charge. La durée de 72 h commence à l’annonce, pas à l’appel.',
      'Si le scénario est continu, même créneau le dimanche J8 pour la fin de la surveillance.',
    ],
  }
  rows.get('386.2').title =
    'Halkenburg examine le corps de Sumidori et propose de tester le transfert vers Shikaku.'
  rows.get('386.3').title =
    'Le corps de Shikaku apparaît à l’interphone puis se suicide devant la 1007.'
  rows.get('386.5').place = 'Tier 1 - salon de la 1007 → rapport en 1001'
  rows.get('386.4').links = [
    'La dernière ligne du relevé 386.4 correspond à la première de 386.3. Le délai de marche depuis la 1009 est inconnu.',
  ]
  const shot = rows.get('382.0')
  shot.place = 'Tier 1 - contrôle d’accès → salon du roi'
  shot.title = 'Halkenburg franchit le contrôle puis tire sur Nasubi.'
  rows.get('382.2').title = 'Shikaku fait face à la garde de Halkenburg après l’audience.'
  rows.get('382.3').place = 'Tier 1 - secteur de la 1009 · seuil ou couloir, salon non confirmé'
  const training = rows.get('386.7')
  training.title = 'Tserriednich demande à Salkov de chronométrer son Zetsu.'
  training.people = ['salkov', 'prince-tserriednich']
  training.place = 'Tier 1 · suite 1004, salle d’entraînement'
  rows.get('382.6').people = ['kurapika']
  rows.get('382.6').title = 'En 1014, Kurapika reconnaît une deuxième manifestation d’aura.'
  const solo = rows.get('383.0'),
    run = rows.get('383.1')
  solo.model = {
    lo: solo.lo,
    hi: solo.lo,
    anchor: 'fin proposée moins 180 s',
    steps: ['Début supposé du solo si la fin est bien à 21 h 03 min 37 s.'],
  }
  run.model = {
    lo: solo.lo + 1,
    hi: solo.lo + 15,
    anchor: '383.0',
    steps: ['Départ de Keeney et des sœurs après la première note, réaction supposée de 1 à 15 s.'],
  }
  function follow(id, prior) {
    const row = rows.get(id),
      previous = rows.get(prior)
    row.model = {
      anchor: prior,
      lo: previous.model.lo + previous.reading.min,
      hi: Math.min(row.hi, previous.model.hi + previous.reading.max),
      steps: ['Enchaînement direct après ' + prior + ' · ' + previous.reading.total],
    }
  }
  follow('383.2', '383.1')
  follow('383.3', '383.2')
  follow('383.4', '383.3')
  follow('383.6', '383.4')
  rows.get('383.5').model = {
    lo: rows.get('383.4').model.lo,
    hi: rows.get('383.6').model.hi,
    anchor: '383.4 → 383.6',
    steps: [
      'Après la poussée et au plus tard lors de l’apparition du double si la transition est continue. Aucun temps de noyade présumé.',
    ],
  }
  const entry = rows.get('385.2')
  entry.model = {
    anchor: 'fin du solo + réaction des gardes',
    lo: solo.hi,
    hi: solo.hi + 30,
    steps: [
      'Le paysage s’efface puis les gardes interviennent. Hypothèse de 0 à 30 s après le retour à la réalité.',
    ],
  }
  follow('385.3', '385.2')
  rows
    .get('385.3')
    .model.steps.push('Heure de la prise en charge seulement. Le délai jusqu’au réveil manque.')
  for (const id of ['384.0', '385.0', '388.3', '389.1']) {
    const row = rows.get(id)
    row.reading.clock = row.reading.offsets.map(([lo, hi, a, b]) => [
      row.lo + Math.floor(lo),
      row.hi + 59 + Math.ceil(hi + b),
    ])
  }
  chain('389.1', [elapsed('389.1', '389.2', 59)])
  rows
    .get('389.2')
    .model.steps.push(
      'Si la coupe vers les enquêteurs est immédiate. Leur trajet antérieur reste inconnu.',
    )
  const snakes = rows.get('370.1')
  const afterShot = rows.get('385.3').model
  rows.get('386.0').model = {
    lo: afterShot.lo + 5,
    hi: 21 * 3600 + 18 * 60 + 180,
    anchor: '385.3 et réveil avant 21 h 18 selon Hunterpedia',
    steps: [
      'Transport de cinq secondes au minimum. Si le dialogue reprend dans les trois minutes suivant le réveil.',
    ],
  }
  chain('411.4', [
    [
      '412.0',
      15,
      600,
      'Ouverture du cours, échanges et annonce du report si la séquence est continue',
    ],
  ])

  for (const id of ['376.1', '376.2', '376.3']) {
    const end = rows.get('376.' + (Number(id.at(-1)) + 1))
    const m = id === '376.3' ? rows.get('376.0') : end.model
    backfill(id, m.lo, m.hi)
  }
  for (const id of [
    '365.1',
    '369.4',
    '369.6',
    '370.0',
    '370.1',
    '370.2',
    '376.5',
    '376.6',
    '383.0',
    '383.1',
    '383.2',
    '383.3',
    '383.4',
    '383.6',
    '385.2',
    '389.2',
  ]) {
    const { reading: t, model: m } = rows.get(id)
    t.clock = t.offsets.map(([lo, hi, a, b]) => [Math.floor(m.lo + lo), Math.ceil(m.hi + hi + b)])
  }
  for (const row of [snakes, solo])
    row.reading.clock = row.reading.lines.map(() => [row.model.lo, row.model.hi + row.reading.max])
  const theta = corridor.reading
  theta.clock = theta.offsets.map(([lo, hi, a, b], k) =>
    k < 4
      ? [Math.floor(radioLo - introHi + lo), Math.ceil(radioHi - introLo + hi + b)]
      : [Math.floor(radioLo + lo - introLo), Math.ceil(radioHi + hi - introHi + b)],
  )
  theta.clock[4] = salon.reading.clock[i]
  // A relative clock survives a missing time of day. It covers the excerpt only.
  for (const { reading: t } of rows.values())
    if (t) {
      t.elapsed = t.offsets.map(([lo, hi, a, b]) =>
        b === 0 ? 'Hors cumul' : 'T + ' + mmss(Math.floor(lo)) + ' à ' + mmss(Math.ceil(hi + b)),
      )
    }
}
