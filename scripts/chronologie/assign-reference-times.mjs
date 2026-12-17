export function assignReferenceTimes({ prior, get, infer, select, set, hp, seconds }) {
  prior(
    '359.1',
    [1, '12:15-12:30'],
    'Mort de Woody. La découverte du corps est ultérieure et la salle de bains est le lieu de découverte.',
  )
  get('359.1').place = 'Tier 1 - Room 1014 · salle de bains pour la découverte uniquement'
  infer(
    '359.2 359.3 359.4 360',
    [1, '12:00-14:00'],
    'Entre la cérémonie de départ et la neutralisation de Sayird au ch. 361. Les scènes du banquet se chevauchent.',
  )
  infer(
    '362 363.0 363.2 363.3 363.4 364 365',
    [1, '14:00-16:00'],
    'Hypothèse du catalogue. Alerte puis déploiement et entrevue avant le panorama du ch. 366. Hunterpedia propose un horaire plus tardif.',
  )
  for (const r of select('363.3 363.4 364 365'))
    r.alternative =
      'Hunterpedia situe le déploiement vers 18 h, les appels vers 19 h et la rencontre en 1003 à 19 h 15. Incompatible avec le panorama à 16 h si ce dernier montre déjà la rencontre.'
  for (const r of select('366 380'))
    if (r.basis === 'Repère de scène') {
      r.basis = 'Panorama'
      r.why =
        'Heure du plan d’ensemble. Elle situe les personnages sans dater le début de chaque action.'
    }
  infer(
    '367 368.0 368.1',
    [1, '16:00-21:00'],
    'Après le retour en 1014 et avant la perte de connaissance estimée. Oito observe la 1012 à distance depuis la 1014.',
  )
  set('368.3', [1, '21:00'], {
    basis: 'Estimation',
    why: 'Réveil J2 à 06 h moins environ neuf heures. Emperor Time reste actif.',
  })
  prior('369.1', [2, '06:00'], 'Dix-huit heures après le départ à midi.')
  infer(
    '369.4 369.5 369.6 370 371.0',
    [2, '09:00-12:30'],
    'Premier cours. Début au ch. 369, fin à 12 h 30 selon Hunterpedia. Aucun minutage individuel.',
  )
  infer(
    '369.4 369.5 369.6 370',
    [2, '09:00-09:45'],
    'Début du cours à 9 h. Au tome 36, p. 7, Loberry est déjà interpellée après la mort de Barrigen. Le cartouche p. 8 indique 9 h 45 dans la 1014.',
  )
  infer(
    '371.0',
    [2, '09:45-12:30'],
    'Tome 36, p. 8. La discussion sur les armes a lieu à 9 h 45. Les participants ont jusqu’à 10 h pour décider. Cette échéance ne date pas la fin de la leçon.',
  )
  infer('371.1 371.2', [2, ''], 'Jour proposé par la chronologie du voyage, heure ouverte.')
  infer(
    '372',
    [2, '10:01-'],
    'Le cadran de la relève indique environ 10 h 01 (tome 36, p. 31). L’aveu puis la mort suivent.',
  )
  prior('374.2', [3, '01:27'], 'Réveil de Fugetsu, heure lue au chevet.')
  prior('374.0', [3, '01:30'], 'Départ à midi + 37 h 30. Le cartouche change de point de vue.')
  infer(
    '374.3',
    [3, '01:27-'],
    'Après le réveil. Rien ne garantit une arrivée avant le cartouche de 01 h 30.',
  )
  Object.assign(get('376.0'), {
    place: 'Transition vers la 1014 · Tier 1',
    basis: 'Livres · t. 36, p. 109',
    why: 'Cartouche après la levée de séance et avant la découverte du corps en 1014. Il ne date pas l’ouverture du procès.',
  })
  infer(
    '376.1 376.2 376.3',
    [3, ''],
    'Tome 36, p. 108–109. Audience levée avant le cartouche dans le récit. Le scénario suppose un raccord immédiat, sans garantie de continuité.',
  )
  hp(
    '376.4',
    [3, '10:05'],
    'Hunterpedia situe Myuhan à 10 h 05. La page 110 montre déjà la victime. Le moment exact du début de l’attaque reste incertain.',
  )
  infer(
    '376.5 376.6',
    [3, '10:05-'],
    'Réactions à la mort de Myuhan, sous réserve de la datation Hunterpedia.',
  )
  infer(
    '378.1 379.0 380.1',
    [4, '-10:00'],
    'Entrepôt, fuite puis visionnage avant la coupe de 10 h du ch. 380. J4 estimé.',
  )
  infer('379.1 380.0', [4, '-10:00'], 'Enquête de Mizaistom avant la coupe de 10 h.')
  infer(
    '380.13 380.14',
    [4, '10:00-'],
    'La rencontre suit la coupe de 10 h dans le récit. Cette heure suppose que le montage conserve l’ordre temporel.',
  )
  get('380.13').title = 'Un messager prévient Mizaistom, qui rejoint Fugetsu au quartier général.'
  get('380.13').place = 'Tier 3 - pont d’observation → pièce du quartier général'
  get('380.14').title = 'Mizaistom retrouve Illumi et Kalluto sur le pont d’observation.'
  get('380.14').people = get('380.14').people.filter((x) => !/fugetsu|fūgetsu|fugestsu/i.test(x))
  get('378.1').title = 'La Brigade découvre la victime de Luini dans l’entrepôt.'
  get('378.0').why +=
    ' Le numéro 302 est visible. Le niveau vient du catalogue. La scène peut être rétrospective.'
  get('379.0').why +=
    ' Le temps pour rejoindre le bureau après la rencontre avec Ken’i est inconnu.'

  infer(
    '381.1',
    [5, '13:44-'],
    'Les mesures de Kaiser suivent l’entretien de la police au niveau 3. Le changement de lieu empêche de recopier son heure.',
  )
  for (const r of select('382.0 382.1 382.2 382.3 382.6'))
    r.alternative =
      'Hunterpedia place la première flèche au J6. Le catalogue retient environ J8. Jour à arbitrer.'
  prior('382.5', [8, '20:00'], 'Début du banquet. Le décès de Salé-Salé ne reçoit pas cette heure.')
  set('384.0', [7, '22:30'], {
    basis: 'Livres · t. 37, début du ch. 384',
    why: 'Cartouche du samedi, septième jour. L’heure date le début de la séquence, avant le dialogue au bureau.',
  })
  infer(
    '384.1 384.2 384.3',
    [7, '22:30-'],
    'Même soirée supposée après le cartouche du samedi. Le passage au dimanche est explicite au ch. 385. Un montage parallèle ou un passage de minuit restent possibles.',
  )
  for (const r of select('384.1 384.2'))
    r.alternative =
      'Le découpage du catalogue en deux entretiens distincts reste à vérifier. Les plans de la pièce et le dialogue téléphonique ne suffisent pas à les dater individuellement.'
  get('384.3').why += ' Theta envisage d’agir le lendemain.'
  get('385.3').title =
    'Theta perd connaissance puis se réveille auprès de Salkov. Ils examinent sa blessure.'
  get('385.3').place = 'Tier 1 - Room 1004 → pièce de repos, numéro non visible'
  get('383.2').title = 'Le canot des jumelles est éjecté. Keeney reste à bord du Black Whale.'

  prior('385.0 387.0', [8, '19:35'], 'Même début d’exercice, deux points de vue.')
  const end = seconds('21:03:37'),
    start = end - 180
  const fmt = (n) =>
    [Math.floor(n / 3600), Math.floor(n / 60) % 60, n % 60]
      .map((x) => String(x).padStart(2, '0'))
      .join(':')
  const music = fmt(start) + '-' + fmt(end)
  infer(
    '383.0 383.1 383.2',
    [8, music],
    'Hypothèse continue. Fin à 21 h 03 min 37 s selon Hunterpedia moins trois minutes au ch. 383. Le départ du canot se situe pendant le solo. L’annonce de 20 h 59 précède la musique.',
  )
  infer(
    '383.3 383.4 383.5 383.6',
    [8, fmt(start) + '-'],
    'Après la mise à l’eau. La fin du morceau ne borne ni la mort de Kacho ni le retour.',
  )
  infer(
    '385.1',
    [8, '20:59-21:03:37'],
    'Hunterpedia associe le tir à l’annonce à 20 h 59. Fenêtre prudente jusqu’à la fin du morceau. Ne pas confondre vision et tir.',
  )
  infer(
    '385.2 387.2',
    [8, '20:59-21:18'],
    'Entrée après le tir et avant le réveil de Theta, situé avant 21 h 18 par Hunterpedia.',
  )
  infer('385.3', [8, '20:59-'], 'Après le tir. L’examen ne reçoit pas l’heure du réveil.')
  infer(
    '386.0',
    [8, '21:03:37-'],
    'Retour sur le tir après le récital. Hunterpedia place la reprise de conscience avant 21 h 18, sans dater toute la conversation.',
  )
  infer(
    '386.2 386.3 386.4',
    [9, '-10:00'],
    'Le rapport de 10 h sur la mort de Shikaku fournit une borne supérieure selon Hunterpedia.',
  )
  infer(
    '391 392 393 394.0 394.1 400.1 400.2 400.3 405.2',
    [10, ''],
    'J10 proposé pour la recherche et les séquences intercalées. Aucun délai fiable entre les différents groupes.',
  )
  set('394.2 395.1 396 397', [null, ''], {
    basis: 'Retour en arrière',
    why: 'Hors de la séquence courante. Aucun horaire du voyage transféré.',
  })
  hp(
    '402',
    [11, '06:00-08:50'],
    'Tournée de Fugetsu entre l’examen de la marque et le retour sous protection.',
  )
  infer(
    '404.2 404.3',
    [12, '-12:00'],
    'Matin du J12 dans les fiches de scènes. Midi est une limite conventionnelle.',
  )
  get('404.2').alternative =
    'La fiche événement du ch. 404 propose J11. Vérifier la distinction entre décès et annonce.'
  infer(
    '407.1 408',
    [12, '-14:15'],
    'Le jeu est déjà engagé quand retentit la proclamation. Le signalement à 13 h ne date pas le début du jeu.',
  )
  infer(
    '409.0',
    [12, '14:15-'],
    'Le choc de la fermeture suit le message aux passagers et la carte Marché. Morena confirme ensuite la localisation.',
  )
  infer(
    '415.9',
    [12, '-14:15'],
    'Le poste radio annonce encore la déclaration à venir. Le cartouche situe la réception à 14 h.',
  )
  get('415.1').why =
    '13 h 50 situe le début de la séquence de la 1014. La demande à Babimyna suit la discussion sur le code et précède la diffusion.'
  infer('409.1 410.0', [12, '14:15-'], 'Suite du jeu après l’annonce, selon l’ordre du catalogue.')
  infer('412.0', [12, '09:00-'], 'Le report suit l’ouverture de la deuxième session.')
  infer(
    '414.0 414.1 414.2',
    [12, '14:10'],
    'Repère de séquence du ch. 414, cinq minutes avant la proclamation de 14 h 15. Horaire du catalogue à contrôler sur planche.',
  )
  infer('415.2 415.4', [12, '14:15'], 'Réception supposée immédiate de la proclamation du ch. 413.')
  infer(
    '415.3 415.5 415.6 415.7 415.8 416 417 418.1 418.2 418.3 419 420',
    [12, '14:15-'],
    'Séquence de la loi martiale. Le passage au Bureau de la justice à 14 h 55 ne borne pas les autres fils.',
  )
  infer(
    '418.0',
    [12, '-14:15'],
    'Essai peu avant la proclamation. Durée de « peu avant » inconnue.',
  )
}
