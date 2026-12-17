import assert from 'node:assert/strict'

export function branches(rows) {
  const get = (id) => rows.get(id)
  const batch = [...rows.values()].filter(
    (r) => r.routeCheck && (r.model ?? r).hi - (r.model ?? r).lo > 3600,
  )
  assert.equal(batch.length, 23)
  function note(id, source, text) {
    const r = get(id),
      m = r.model ?? r
    assert(batch.includes(r) && !r.branch, id)
    r.branch = { source, text, previous: [m.lo, m.hi], parts: [], times: [] }
    return r
  }
  const span = (r, i = 0, j) =>
    [2, 3].map((k) => r.reading.offsets.slice(i, j).reduce((s, z) => s + z[k], 0))
  const part = (r, label, a, b) => r.branch.parts.push([label, Math.floor(a), Math.ceil(b)])
  const words = (r, label, n) => part(r, label, n / 3, n / 2)
  const time = (r, label, a, b) => r.branch.times.push([label, a, b])
  const fire = note(
    '373.0',
    'T. 36 · 49–51',
    'La sommation de Musse est suivie de réflexions sur le Zetsu. Les hommes réagissent aux coups avant la fin de la chute. En partant du dernier avertissement on évite de compter leur réaction comme un délai après la chute.',
  )
  part(fire, 'De la dernière sommation à la réaction des gardes', ...span(fire, 9, 17))
  const cat = note(
    '373.1',
    'T. 36 · 52–56',
    'Les gardes voient du sang au sol mais ne voient plus Musse. Leur première question vient donc après le transfert. Le temps restant après le réveil peut couvrir la fin de leur course.',
  )
  part(cat, 'Du réveil à la reprise de posture de Camilla', ...span(cat, 16))
  const gate = note(
    '373.2',
    'T. 36 · 56–63',
    'La reine interrompt les gardes avant que Camilla traverse le couloir. Les gardes du poste de Benjamin sont déjà en position. L’ordre de la reine et la sommation du poste encadrent la marche entre les suites.',
  )
  part(gate, 'Du premier mot de la reine à la sommation devant la 1001', ...span(gate, 6, 11))
  const music = note(
    '377.0',
    'T. 36 · 122–133',
    'Le cartouche du mercredi soir concerne Fugetsu. Le test de l’eau en 1004 et une rupture de chapitre précèdent les verres de Kacho. Le projet de dimanche et le souvenir de Keeney ne datent pas la répétition. On conserve les jours concurrents.',
  )
  part(
    music,
    'De la réponse de la reine au début de la conversation avec Keeney',
    ...span(music, 2, 10),
  )
  const table = note(
    '377.1',
    'T. 36 · 136–143 et 161–163',
    'Nobunaga propose de passer au hangar avant de chercher au niveau 4. Phinks et Feitan l’accompagnent. Le passage par le hangar prolonge donc la dispersion si le trio part directement. Les échanges des chefs de clan et les contacts de Morena peuvent se dérouler en parallèle.',
  )
  const trio = note(
    '377.2',
    'T. 36 · 145–147 et 161–163',
    'Shizuku et Bonolenov abordent Kuroro après la dispersion. Leur conversation se déroule sur une autre branche que la marche de Nobunaga. Le trajet vers les armes borne le moment où les deux groupes se séparent, sans imposer une arrivée commune.',
  )
  const warehouse = get('378.1'),
    w = warehouse.model
  // Approximately 90 spoken words before the warehouse cut. Allow speech
  // while walking or before setting off. No crossing to Tier 4 yet.
  const speech = [30, 45],
    walk = [60, 900]
  const depart = [w.lo - walk[1] - speech[1], w.hi - Math.max(walk[0], speech[0])]
  const example = Math.floor((w.lo + w.hi) / 2) - 480
  const steps = [
    'Variante J4 de Hunterpedia. Le catalogue conserve le J3. On suppose la visite au hangar immédiatement après la séparation au niveau 5, sans détour. Le créneau du hangar dépend déjà du contrôle de 10 h et des trajets vers les Cha-R.',
    'Environ 90 mots à 2–3 mots/s avant le hangar, pendant ou juste avant une marche de 1 à 15 min. Le plan ne donne pas les distances. L’exemple prend 8 min, paroles incluses. Une attente non montrée invalide les deux créneaux.',
  ]
  for (const r of [table, trio]) {
    const isTable = r === table
    const lo = depart[0] - (isTable ? r.reading.max : 0),
      hi = depart[1] + (isTable ? -r.reading.min : 30)
    r.model = {
      day: warehouse.day,
      lo,
      hi,
      anchor: 'J4 · bifurcation à la sortie du réfectoire, avant le hangar',
      steps,
    }
    Object.assign(r.audit, { kind: 'scenario', example: example + (isTable ? -260 : 15) })
    r.reading.clock = r.reading.offsets.map((_, i) =>
      isTable
        ? [depart[0] - Math.ceil(span(r, i)[1]), depart[1] - Math.floor(span(r, i + 1)[0])]
        : [lo + Math.floor(span(r, 0, i)[0]), hi + Math.ceil(span(r, 0, i + 1)[1])],
    )
    time(r, 'J4 · dispersion commune des deux groupes', ...depart)
    time(r, 'J4 · arrivée de Nobunaga, Phinks et Feitan au hangar', w.lo, w.hi)
    part(
      r,
      'De la dispersion au hangar, parole et marche partiellement ou totalement superposées',
      Math.max(walk[0], speech[0]),
      walk[1] + speech[1],
    )
  }
  const virus = note(
    '378.0',
    'T. 36 · 154–161',
    'Morena invite les participants un à un. Le plan après les adieux montre encore des jambes face à elle. Si Luini et Cashew attendent la fin de la file, leur départ commun est postérieur au premier baiser. La réflexion sur les déchets et le plan des niveaux ne mesurent pas leur trajet.',
  )
  part(virus, 'Après le premier contact et jusqu’aux adieux si le groupe reste', ...span(virus, 4))
  const check = note(
    '382.0',
    'T. 37 · 28–33',
    'Après le tir au contrôle, Halkenburg ouvre la porte et interpelle son père. Le délai jusqu’à l’ultimatum comprend la réponse du roi. Les pensées sur l’ouverture des portes n’exigent pas de prise de parole.',
  )
  part(check, 'De l’ouverture de la porte à l’ultimatum', ...span(check, 6, 11))
  const king = note(
    '382.1',
    'T. 37 · 34–37',
    'L’arme est déjà au sol lorsque Nasubi aborde le dilemme du tramway. La discussion qui suit la seconde interception doit précéder le retour de Halkenburg. Le réveil du garde peut en revanche chevaucher ce retour.',
  )
  part(king, 'De la seconde interception à la fin de l’audience montrée', ...span(king, 5))
  const radio = note(
    '382.2',
    'T. 37 · 38–39',
    'Shikaku annonce la 1009, son assoupissement, la disparition de la marque puis la pièce vide. Benjamin répond que le roi est sauf avant de parler de l’entraînement. Cette première partie précède le plan du groupe dans le couloir.',
  )
  words(
    radio,
    'Du premier appel à la confirmation que le roi est sauf, environ 85 mots audibles',
    85,
  )
  const arrow = note(
    '382.3',
    'T. 37 · 39–42',
    'Le dernier ordre de Benjamin précède la matérialisation de la défense. Si Shikaku exécute cet ordre immédiatement, on peut rattacher le salut à la dernière phrase, en laissant la mise en joue se dérouler pendant la défense.',
  )
  const defense = span(radio, 4)
  part(
    arrow,
    'De la fin de l’ordre à la fin du salut sans pause, gestes selon le relevé',
    defense[0] + arrow.reading.min,
    defense[1] + arrow.reading.max,
  )
  const room = note(
    '382.6',
    'T. 37 · 42–43',
    'Kurapika songe à consigner l’heure alors que les élèves restent groupés. La pensée ne montre ni montre ni écriture. Si le signal appartient à la formation ou à l’impact, le salut en 1009 peut finir pendant sa réflexion ou après elle.',
  )
  part(
    room,
    'Fin du salut après le signal de la 1014, flèche de −1 à +6 s',
    arrow.reading.min - 1,
    arrow.reading.max + 6,
  )
  const melody = note(
    '386.1',
    'T. 37 · 106–109',
    'Kaiser évoque la lettre d’adieu de Keeney entre sa réponse sur la coopération et les invitations. Cette explication orale est absente du découpage court. Les réflexions de Melody et l’examen de Sumidori ne rallongent pas l’échange.',
  )
  words(melody, 'Explication sur la lettre et l’évasion, environ 35 mots', 35)
  time(
    melody,
    'J9 · dernière plage de départ si les deux scènes se touchent sans pause',
    get('386.2').model.lo - melody.reading.max - 18,
    get('386.2').model.hi - melody.reading.min - 11,
  )
  const gun = note(
    '394.2',
    'T. 38 · 82–83 et 88',
    'Le prince armé et le militaire à terre réapparaissent sur la page de transition. La légende prolonge le raisonnement du soldat au présent. La reprise de cette image ne justifie ni une nouvelle chute ni un second coup.',
  )
  part(gun, 'Durée ajoutée par la répétition de l’image', 0, 0)
  const tape = note(
    '395.1',
    'T. 38 · 98–107',
    'Le contenu inscrit sur la cassette de diversion explique pourquoi elle peut être abandonnée. La découverte de la vraie cassette précède le plan de l’église. La durée du cours de langue indiqué sur l’étiquette ne s’ajoute pas au trajet.',
  )
  part(
    tape,
    'De l’arrivée des poursuivants à la seconde cassette, hors trajet vers l’église',
    ...span(tape, 3, 11),
  )
  const show = note(
    '396.0',
    'T. 38 · 114–117',
    'Le motif circulaire au-dessus de l’écran est un emblème. Le décompte visible fournit trois secondes avant la reprise. La panne de bande, l’aller au micro et le résumé de l’intrigue sont antérieurs à ce décompte.',
  )
  part(
    show,
    'De la fin du décompte à la fin de l’extrait, sans compter deux fois les trois secondes',
    ...span(show, 1),
  )
  const search = note(
    '397.0',
    'T. 38 · 129–135',
    'Kuroro annonce l’annulation de la représentation et le départ des recherches. Un enfant propose son aide avant le départ à moto. Ces mots au micro ajoutent une étape entre la concertation en coulisses et le départ, sans dater la battue.',
  )
  words(search, 'Annonce au micro et première offre d’aide, environ 35 mots supplémentaires', 35)
  part(
    search,
    'Séquence minimale complétée, sans la battue ni les autres interventions',
    search.reading.min + 11,
    search.reading.max + 18,
  )
  const grave = note(
    '397.1',
    'T. 38 · 140–145',
    'À l’église, Kuroro confie des cassettes au prêtre avant le dialogue de Machi. Au cimetière, Uvo souhaite partir dès aujourd’hui. Cette échéance concerne la conversation de l’arbre. Elle ne relie pas les deux lieux à la même heure.',
  )
  words(grave, 'Demande de conservation des cassettes et réponse, environ 15 mots', 15)
  const death = note(
    '404.2',
    'Traduction · ch. 404 et 413',
    'Halkenburg distingue la prise préalable du produit et les dix heures de contrôle espérées après sa mort. Le début à la prise reste un contre-exemple. Si la durée après décès était exactement celle annoncée, on pourrait remonter directement de la perte de contrôle.',
  )
  time(
    death,
    'J12 · dix heures exactement après le décès, sans marge pharmacologique',
    death.model.lo + 1800,
    death.model.hi - 1800,
  )
  const draw = note(
    '405.0',
    'Traduction · ch. 405',
    'La décision du joueur met fin à la discussion sur la donne. Si elle précède la caméra de Hinrigh, la question du public et la réponse doivent aussi tenir avant celle-ci. Le changement de forme du double ne ralentit pas le joueur.',
  )
  const [, q1, q2] = draw.interval.cue.lines[1]
  time(
    draw,
    'Question du public dans la variante où la décision précède la caméra',
    draw.model.lo + q1,
    draw.routeCheck.times[0][2] + q2,
  )
  const owl = note(
    '405.1',
    'Traduction · ch. 405',
    'La consigne de Kuroro est de changer d’apparence et d’attendre si le vrai Hisoka est repéré. La limite de la métamorphose dépend d’une rencontre antérieure. Le délai depuis la remise du billet ne mesure donc pas le temps passé au casino.',
  )
  part(
    owl,
    'Du début de la donne à la fin de la réaction si reconnaissance à la première question',
    q1,
    q2 + 5,
  )
  const guide = note(
    '406.0',
    'Traduction · ch. 405–406',
    'Après la demande du sabre, Tajao signale la trappe puis indique où mène l’escalier. Nobunaga décide de revenir sur ses pas. Le temps pour monter au niveau 2 ne doit donc pas être compté avant sa décision.',
  )
  const [, a, b] = guide.interval.cue.lines[2]
  time(
    guide,
    'J12 · demi-tour annoncé si le dialogue se poursuit pendant la marche',
    guide.model.lo + a,
    guide.model.hi + b,
  )
  const judge = note(
    '412.2',
    'Traduction · ch. 412',
    'Le surveillant refuse une conversation secrète. Beyond présente ensuite ses recours et le juge répond sur les dossiers avant de remettre les pièces. La discussion sur les conditions de surveillance précède la lecture des documents.',
  )
  words(judge, 'De la première réponse de Beyond au rappel des charges, environ 30 mots', 30)
  assert(batch.every((r) => r.branch))
}
