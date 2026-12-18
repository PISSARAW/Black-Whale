import assert from 'node:assert/strict'

// Intervals in seconds. A shared origin cancels out when comparing two
// actions in one continuous shot. Never subtract independent clock bounds.
export function synchrony(rows) {
  const get = (id) => rows.get(id)
  const batch = [...rows.values()].filter(
    (r) => r.anchorCheck && (r.model ?? r).hi - (r.model ?? r).lo > 3600,
  )
  assert.equal(batch.length, 31)
  const notes = {
    371.1: [
      '36 · 17–20',
      'Le refus de payer suit le prix de 5 000 jénis. Après la coupe, le changement de rapport de force est déjà acquis. Les deux blocs de dialogue donnent le temps à ajouter à la bagarre si sa durée devient connue.',
    ],
    371.2: [
      '36 · 22–25',
      'Les points lumineux raccordent la foule au cercueil. Ils ne représentent pas des minutes écoulées. Le plan circulaire prolonge la réponse du roi. Les condoléances sont un repère plus précis que l’arrivée du corps.',
    ],
    '373.0': [
      '36 · 49–53',
      'Musse évoque un enregistrement avant de tirer. Sa mise en garde et le pas de Camilla appartiennent au même échange. Un horodatage de la salve permettrait de retrouver le début de la confrontation en remontant ce bloc.',
    ],
    373.1: [
      '36 · 52–53',
      'Les questions de Musse devant le corps sont intérieures. Son agenouillement précède le chat. Le temps de la vérification appartient à cette séquence et ne doit pas être ajouté à la marche vers la 1001.',
    ],
    373.2: [
      '36 · 56–61',
      'Le garde blessé reste au poste pendant que Camilla avance. À partir du tir au poste, on peut retirer toute l’incertitude du trajet depuis la 1002 et ne compter que le seuil, les répliques et la traversée du salon.',
    ],
    '375.0': [
      '36 · 89',
      'Les deux rangs saluent ensemble. Le commentaire des gardes commence après les acclamations. Giuliano lit déjà le même livre au J10 mais rien ne relie sa prise de garde du J10 au salut collectif du J3.',
    ],
    '377.0': [
      '36 · 129–133',
      'Kacho parle de dimanche puis annonce la répétition par le geste. Keeney raconte ensuite la tête apparue au-dessus du lit. La scène du mardi à 1 h 27 date ce souvenir. Le délai entre la visite nocturne et la répétition reste libre.',
    ],
    377.1: [
      '36 · 139–143',
      'La discussion sur le niveau 1 continue une fois la table quittée. L’ordre de revenir à cette table est donné en marchant. On peut situer le début du dialogue privé depuis cet ordre sans compter les portraits comme des étapes.',
    ],
    377.2: [
      '36 · 143–147',
      'Shizuku et Bonolenov demandent à faire équipe avant la proposition de transformation. La question sur le livre arrive ensuite. Le plan de mer clôt le dialogue sans montrer leur destination.',
    ],
    '378.0': [
      '36 · 154–155',
      'Morena inclut sa propre personne dans le décompte puis appelle les bénéficiaires un par un. Si Luini passe en premier ou en dernier, le délai change de toute la file. Le niveau de Morena ne renseigne pas sur son rang à lui.',
    ],
    '382.0': [
      '37 · 27–31',
      'Les gardes reconnaissent le visiteur avant de lui demander sa lettre. Le contrôle commence donc avant la question. Pour comparer les deux cours, on remonte depuis la secousse en 1014 en déduisant aussi le retour vers la 1009.',
    ],
    382.1: [
      '37 · 31–37',
      'Le roi poursuit la discussion après la seconde interception. Le prince a encore son arme devant lui avant la fin du dilemme. Le trajet retour commence après cette conversation, et non au départ de la balle.',
    ],
    382.2: [
      '37 · 38–39',
      'La radio réveille Shikaku, qui retrouve le couloir vide. Les pas du groupe arrivent après sa réponse. Placer l’appel au début du retour du prince et aussi au début de la confrontation compterait deux fois la liaison.',
    ],
    382.3: [
      '37 · 40–43',
      'Le corps touché salue après la chute. La 1014 peut ressentir la formation de l’aura avant ce salut. On utilise le départ de la flèche comme origine et on laisse la narration sur le pouvoir se superposer.',
    ],
    382.6: [
      '37 · 43 et 118–119',
      'Au J9, le groupe est encore debout lorsque Kurapika se tourne, avant la démonstration du verre. Au chapitre 382 il veut consigner la date et l’heure. On peut tester le même horaire de cours, sans preuve que les attaques aient lieu à la même minute.',
    ],
    382.4: [
      '37 · 44–45',
      'Le garde est déjà au téléphone lorsque le ciel apparaît. Le banquet est ensuite annoncé comme commencé à 20 h. Un appel précédant de quinze minutes les festivités et un appel une heure avant donnent deux solutions distinctes, même sans attente au chevet.',
    ],
    386.1: [
      '37 · 106–107',
      'Kaiser propose d’abord de parler, puis demande le récit. Les demandes d’entretien des princes sont déjà arrivées. Elles datent d’après la prestation, mais on ignore le délai de transmission au niveau 2 et celui du transfert de Melody.',
    ],
    386.7: [
      '37 · 118–123 et ch. 388',
      'Le passage en 1004 est inséré après les consignes collectives en 1014 et la discussion des gardes. Au retour en 1014, on passe aux tests individuels. Essai si le dialogue entier de Salkov tient dans cette préparation. Le retour en arrière avec Theta est exclu. Aucun déplacement commun ne confirme la simultanéité.',
    ],
    389.3: [
      '37 · 172–175',
      'Izunavi annonce la relève après le plan du livre. En plaçant son premier mot à l’heure ronde, la lecture visible commence quelques secondes avant. Les deux possibilités restent séparées. La surprise est déclenchée par le passage de Giuliano.',
    ],
    389.4: [
      '37 · 180–183',
      'Sarahell envisage de profiter des cours si Camilla accepte. Sa présence en 1014 n’est donc pas requise ce jour-là. Si les scènes se suivent au J10, la relève en 1006 détermine combien de temps reste pour la 1007 et la réunion avant le rapport en 1003.',
    ],
    394.2: [
      '38 · 81–83',
      'Le commentaire sur leur position hiérarchique accompagne l’image de l’arme abaissée. La discussion d’aujourd’hui se poursuit en voix off. Le souvenir montre le résultat du tir et ne mesure pas le délai avant les secours.',
    ],
    395.1: [
      '38 · 103–105',
      'La cassette peut être visionnée avant le choix des voix. Kuroro propose ensuite de montrer le résultat à tous. Le temps de traduction et de répétition sépare donc cette conversation de la séance publique.',
    ],
    '396.0': [
      '38 · 115 et 125',
      'Après la panne du lecteur audio, Kuroro annonce une reprise dans trois secondes, trois doigts levés. C’est un délai annoncé pour reprendre le jeu en direct. La question au public peut occuper ce délai. Le changement de séance reste hors calcul.',
    ],
    '397.0': [
      '38 · 129–131',
      'Le départ pour chercher Sarasa précède le témoignage sur son absence depuis la veille. Le public est invité à patienter après ce premier déplacement. Les quinze minutes avant la séance ne fixent donc pas une durée maximale aux recherches en forêt.',
    ],
    397.1: [
      '38 · 140–141',
      'À l’église, Sarasa est déjà présentable quand Machi interroge la spécialiste sur sa technique. Cette conversation suit la préparation du corps. Elle ne permet pas de dater le début de cette préparation depuis la découverte.',
    ],
    '402.0': [
      '402–403',
      'Après la discussion au Bureau, un agent interpelle le directeur adjoint puis Kaiser demande audience à Benjamin. Si la 1001 est prioritaire pour éviter Balsamilco, c’est le premier arrêt. Sinon on peut remonter par nombre d’arrêts, avec 1 à 10 min par arrêt et déplacement, simple test de sensibilité.',
    ],
    404.2: [
      '404',
      'La prise du somnifère doit précéder de peu la mort, mais son heure est inconnue. Le délai de dix heures est une estimation de Halkenburg. On peut calculer quelle précision il faudrait à cette estimation pour obtenir une fenêtre de décès inférieure à une heure.',
    ],
    '405.0': [
      '405',
      'Le premier échange porte sur les cartes, le commentaire sur les règles vient ensuite. Si le regard se produit pendant ce commentaire, la demande précède le regard. Les souvenirs de Bonolenov ne prolongent pas la donne.',
    ],
    405.1: [
      '405',
      'La reconnaissance se fait à vue dans le casino VIP. La pensée sur un éventuel autre imposteur suppose que le joueur est déjà visible. L’heure de remise du billet au niveau 3 ne suffit pas à dater ce contact visuel.',
    ],
    '406.0': [
      '406',
      'Tajao réclame le sabre après avoir fourni les autorisations. Une fois la trappe atteinte, son explication du circuit des déchets conduit Nobunaga à interroger la sous-traitance. Ce dernier segment peut être isolé sans connaître le trajet depuis le bureau.',
    ],
    412.2: [
      '412',
      'Cleapatro explique avoir trouvé un créneau entre les reports du procès du neuvième prince. Les 1 047 affaires mentionnées ont été examinées ensemble. Elles ne constituent pas une file de 1 047 audiences à placer avant son arrivée auprès de Beyond.',
    ],
  }
  for (const r of batch) {
    const [pages, text] = notes[r.id],
      m = r.model ?? r
    r.sync = {
      source: (r.reading ? 'Livres · t. ' : 'Traduction anglaise · ch. ') + pages,
      text,
      previous: [m.lo, m.hi],
      parts: [],
      times: [],
    }
  }
  const at = (id) => get(id).sync
  const span = (id, i = 0, j) =>
    [2, 3].map((k) =>
      Math[k === 2 ? 'floor' : 'ceil'](
        get(id)
          .reading.offsets.slice(i, j)
          .reduce((s, z) => s + z[k], 0),
      ),
    )
  const part = (id, name, ...range) => at(id).parts.push([name, ...range])
  const time = (id, name, ...range) => at(id).times.push([name, ...range])
  const segment = (id, name, [i, j]) => part(id, name, ...span(id, i, j))
  segment('371.1', 'Paroles et actions visibles, combat exclu', [0])
  segment('371.2', 'Des condoléances à la vue d’ensemble', [2])
  segment('373.0', 'Avant la salve de Musse', [0, 14])
  segment('373.1', 'De la chute à la saisie', [0, 7])
  segment('373.2', 'Entre le début des tirs du poste et ceux du salon', [15, 27])
  segment('375.0', 'Du salut à la fin des acclamations', [0, 4])
  segment('377.0', 'Du geste de Kacho à la réponse de Melody', [5, 9])
  segment('377.1', 'Dernières consignes, marche en parallèle', [14, 16])
  segment('377.2', 'De la demande à la proposition de Bonolenov', [0, 4])
  segment(
    '378.0',
    'Écart entre le premier et le dernier bénéficiaire si le rythme reste constant',
    [5, 6],
  )
  segment('386.1', 'Du salut à la réponse sur la convocation des sœurs', [0, 6])
  part('396.0', 'Reprise annoncée après l’annonce de Kuroro', 3, 3)
  part('397.0', 'Jusqu’à la séance prévue, avant le report', 900, 900)
  segment('394.2', 'Détonation et réaction, sans les commentaires à bord', [0, 2])
  segment('395.1', 'Du passage de la moto à la révélation de la seconde cassette', [8, 11])
  segment('397.1', 'Questions et réponses auprès du cercueil, hors préparation du corps', [2, 4])
  const pulse = get('386.6').audit.example
  // Reverse the travel chain from a single hypothetical clock reading.
  let low = pulse - 1,
    high = pulse + 6
  for (const [id, a, b] of [
    ['382.6', 0, 0],
    ['382.3', 0, 0],
    ['382.2', 6, 34],
    ['382.1', 122, 1003],
    ['382.0', 73, 135],
  ]) {
    low -= b
    high -= a
    time(
      id,
      'Essai à la même heure que dans la simulation du J9 (' +
        Math.floor(pulse / 3600) +
        ' h ' +
        Math.floor((pulse % 3600) / 60) +
        ' min ' +
        (pulse % 60) +
        ' s), jour distinct',
      id === '382.6' ? pulse : low,
      id === '382.6' ? pulse : high,
    )
  }
  for (const minutes of [15, 60])
    time(
      '382.4',
      'Si appel immédiat à ' + minutes + ' min du banquet, début au chevet',
      72000 - minutes * 60 - get('382.4').reading.max,
      72000 - minutes * 60 - get('382.4').reading.min,
    )
  const r = get('386.7'),
    lesson = get('386.6'),
    demo = get('388.0')
  const lo = lesson.model.lo + lesson.reading.min,
    hi = demo.model.hi - r.reading.min
  r.model = {
    lo,
    hi,
    anchor: 'Préparation du premier test individuel en 1014 au J9',
    steps: [
      'Fenêtre extérieure. Début au plus tôt à la fin des consignes, fin au plus tard au début du test. Les propos des deux gardes peuvent se superposer à ceux de la 1004. Sans cet ordre supposé, la journée entière reste possible.',
    ],
  }
  r.audit.kind = 'scenario'
  r.audit.example = Math.floor(
    (pulse + lesson.reading.max + demo.audit.example - r.reading.max) / 2,
  )
  r.reading.clock = r.reading.offsets.map((_, i) => [
    lo + span(r.id, 0, i)[0],
    demo.model.hi - span(r.id, i + 1)[0],
  ])
  time(
    r.id,
    'Fin de la demande pour un début illustratif à ' +
      new Date(r.audit.example * 1000).toISOString().slice(11, 19),
    ...span(r.id, 0, 4).map((n) => n + r.audit.example),
  )
  for (const h of [12, 13]) {
    const bell = h * 3600
    time('389.3', 'Lecture visible si Izunavi parle à ' + h + ' h', bell - 4, bell - 1)
    const start = bell + span('389.3', 1)[0],
      end = get('389.5').hi - get('389.4').reading.min
    time(
      '389.4',
      'Réunion si relève à ' +
        h +
        ' h, en réservant au moins la durée des deux dialogues en 1006 et 1002',
      start,
      end,
    )
  }
  for (const n of [0, 1, 3, 6])
    time(
      '402.0',
      n + ' arrêt(s) avant Benjamin, première demande',
      get('402.0').interval.door[0] - 600 * n,
      get('402.0').interval.door[1] - 60 * n,
    )
  const death = get('404.2').model
  const margin = Math.floor((3599 - (death.hi - death.lo - 3600)) / 2)
  time(
    '404.2',
    'Essai limite non retenu, dix heures à ± ' + margin + ' s',
    death.lo + 1800 - margin,
    death.hi - 1800 + margin,
  )
  const player = get('405.0').model,
    observer = get('405.1').model
  time('405.0', 'Première demande si regard 1 à 49 s plus tard au J12', player.lo, observer.hi - 1)
  time('405.1', 'Regard si première demande 1 à 49 s plus tôt au J12', player.lo + 1, observer.hi)
  part('406.0', 'De la trappe à la décision, environ 162 mots à 2–3 mots/s', 54, 81)
  part('412.2', 'Jusqu’au dossier, 358 mots à 2–3 mots/s, hors consultation', 119, 179)
}
