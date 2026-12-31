export function laterPassages({
  note,
  get,
  model,
  clock,
  mark,
  rows,
  time,
  h,
  batch,
  assert,
  afterSignal,
}) {
  // J10. A second signal from the same batch constrains both sightings.
  note(
    '392.0',
    '38 · 10–11, 34–37',
    'Zakuro dit avoir trouvé un autre suspect au début de la page 36. Si la même projection alimente les deux alertes, il faut encore laisser le temps du contrôle de Hanal avant l’épuisement du sang.',
  )
  note(
    '392.1',
    '38 · 36–39',
    'Le nouveau signal précède le dessin évoqué par Lynch et la marche. La limite des gouttes porte sur la première réplique de la page 36. Le coup est ultérieur, même quand les gouttes ont expiré.',
  )
  const expiry = get('391.1').reading.clock[2][1] + 2400
  for (const id of ['392.0', '392.1']) {
    const r = get(id)
    model(id, [0, expiry - (id === '392.0' ? get('392.0').reading.min : 0)], {
      anchor: 'Deux alertes pour la projection de 391.1',
      detail:
        'Seulement si le deuxième signal est issu des mêmes gouttes, sans renouvellement ni délai de lecture. Durée maximale de 40 min. ' +
        r.model.steps[0],
    })
    clock(id)
  }
  for (const span of get('392.0').reading.clock) span[1] = Math.min(span[1], expiry)
  const punch = get('392.1').reading.clock[6]
  get('405.2').title = 'Lynch frappe le faux Hisoka. Le souvenir révèle ensuite le meurtre.'
  const replay = note(
    '405.2',
    null,
    'Même coup que p. 37 du tome 38, puis changement de point de vue. Seul le coup est synchronisé. Le déplacement du corps et la durée de l’inconscience de Zakuro ne peuvent être déduits de la distance au cinéma.',
  )
  replay.recheck.shared = punch
  model('405.2', punch, {
    anchor: 'Reprise du coup de 392.1',
    detail:
      'Heure du coup de Lynch dans le souvenir, à distinguer du meurtre. Dépend des deux alertes de la même projection.',
  })
  note(
    '392.2',
    '38 · 46–47',
    'La paroi s’ouvre sous les yeux du groupe. Le changement de chapitre n’ajoute pas le temps de l’échange de Zakuro. La description de la brèche et le défi font partie de la même visite.',
  )
  note(
    '393.2',
    '38 · 51–53',
    'Nobunaga frappe alors que Luini est encore dans le passage. Le coup se place entre 1 min 50 et 3 min 06 après le début du relevé de 392.2. Le trajet ultérieur de Wang ne fixe pas ce départ.',
  )
  mark('393.2', 3, 'Coup de Nobunaga')
  note(
    '393.0',
    '38 · 56–57',
    'Le réveil se passe à l’écart, près des sacs. La prétendue invitation au cinéma est rapportée par l’imposteur. Il n’y a pas lieu de rejouer ce dialogue entre la reprise de conscience et l’appel.',
  )
  note(
    '393.1',
    '38 · 57–59',
    'Le chiffre 8 désigne la salle. Les hommes prévoient une fouille groupée, ce qui exclut de répartir le temps de recherche entre huit équipes. Hinrigh et Bonolenov doivent tous deux avoir rejoint cette salle.',
  )
  note(
    '393.3',
    '38 · 63–65',
    'La négociation avec le soldat et le trajet de Hinrigh se chevauchent possiblement. Les hommes se rejoignent avant le choix du volontaire. Retrancher le dialogue déjà écoulé au lieu de l’ajouter à la sortie du cinéma.',
  )
  mark('393.3', 5, 'Jonction avec Hinrigh')
  note(
    '394.0',
    '38 · 70–71',
    'La disparition de Maizan a déjà eu lieu. Le lancer puis la recherche de la lame isolent une seconde traversée. Le constat d’absence après coup ne mesure pas le transfert.',
  )
  mark('394.0', 1, 'Second franchissement, par Tassi')
  note(
    '394.1',
    '38 · 72–73',
    'Le contact à la porte et l’arrivée de Tassi sont les deux faces du même passage. La manipulation du corps et l’annonce aux autres viennent après le coup. Ne pas les ajouter au délai de disparition.',
  )
  for (const [id, lo] of afterSignal(rows)) {
    model(id, [lo, 86399], {
      anchor: 'J10 · après le double signal',
      detail:
        'Minimum seulement. Zakuro reste inconscient pendant une durée inconnue. Hinrigh doit être libre et avoir reçu l’information. Pour le départ de Wang, déduire le temps avant la jonction. Les trajets supplémentaires ne peuvent que retarder l’arrivée.',
    })
    delete get(id).audit.example
  }
  note(
    '400.1',
    '38 · 196–197',
    'Kaiser propose d’organiser un contact protégé. Son accord est préalable aux deux escortes. Le temps de préparation des gardes peut recouvrir la visite de Kacho à sa sœur.',
  )
  note(
    '400.2',
    '38 · 200–202',
    'Fugetsu dort encore quand sa sœur entre. Elle décrit des voyages déjà accomplis. Le réveil et les explications sont mesurables, sans durée de sieste ni de nouvelle excursion à ajouter.',
  )
  mark('400.2', 2, 'Réveil et réaction de Fugetsu')
  note(
    '400.3',
    '38 · 202–205',
    'L’accord est rappelé en voix off pendant le croisement. Les dix minutes sont accordées pour l’entretien en salle vitrée. Le temps de marche et la perception des esprits précèdent cette limite.',
  )
  mark('400.3', 2, 'Croisement des deux escortes')
  note(
    '402.0',
    null,
    'Le chapitre 403 reprend la demande de Kaiser du chapitre 402 du point de vue de Benjamin. La réflexion de 7 h 50 précède la permission d’entrer. Les explications données aux gardes peuvent avoir commencé auparavant.',
  )
  note(
    '404.0',
    null,
    'Le numéro de la pièce et le relevé des gardes servent à identifier le bénéficiaire. La vérification peut être rétrospective. La conversation suivante sur le cours du lendemain ne donne pas la durée du séjour en 1003.',
  )
  note(
    '404.2',
    null,
    'Le délai d’environ douze heures part des vomissements. Le délai d’environ dix heures concerne le contrôle du corps emprunté. Additionner les deux depuis le départ de Balsamilco à 6 h 45 ferait disparaître le temps inconnu avant les symptômes.',
  )
  get('404.2').audit.note =
    'Le décès précède l’appel de 8 h. Le délai d’environ douze heures concerne les symptômes, le sédatif intervient avant la mort.'
  note(
    '405.4',
    null,
    'L’annonce fixe midi comme heure du cortège. Dogman doit ensuite repérer une cible pour Sodom. Si les instructions suivent la diffusion organisée après l’appel de 8 h et précèdent le départ du cortège, elles appartiennent à cette matinée.',
  )
  model('405.4', [time('404.3').lo, h(12) - 1], {
    anchor: 'Annonce après l’appel de 8 h',
    detail:
      'Si Morena donne ses instructions avant le départ du cortège. La disparition signalée à 13 h ne garantit pas cette hypothèse.',
  })
  note(
    '395.0',
    '38 · 89–91',
    'La réunion sur plan mentionne le renfort des Cha-R. Le groupe de la 3101 peut déjà se déplacer pendant le visionnage. La dernière image de la cloison raccorde les ch. 395 et 398, sans durée du briefing hors champ.',
  )
  note(
    '398.0',
    '38 · 152–153',
    'La seconde sortie et les vérifications dans la salle de bains précèdent l’arrivée de Hinrigh. La durée du souvenir de Nobunaga ne fait pas partie du déplacement des trois compagnons.',
  )
  note(
    '398.1',
    '38 · 158–159',
    'Le récepteur indique une distance, pas un temps de marche. Les hommes décident de tester l’étage inférieur. Le délai de transformation commence avant le franchissement et la lecture du récepteur.',
  )
  note(
    '398.2',
    '38 · 160–161',
    'Hinrigh est seul dans la pièce aux sept portes en attendant Nobunaga. Le début de la scène est recalé sur son propre passage. Le compte des dix minutes démarre au second passage.',
  )
  note(
    '398.3',
    '38 · 164–165',
    'La réplique est contenue dans le test de la paroi. Son heure vient de la même horloge que le coup de sabre. Elle n’implique aucune arrivée de Morena.',
  )
  note(
    '399.0',
    '38 · 172–173',
    'La confrontation commence après le choix des portes. Chaque réplique doit laisser du temps pour l’expulsion et le retour. Le cumul maximal brut est incompatible avec une absence de douze minutes au plus.',
  )
  note(
    '399.1',
    '38 · 186–187',
    'Nobunaga est déjà dans la cabine lorsque Hinrigh réapparaît. Ils discutent ensuite dans la galerie. La vue de l’huître sous le meuble est un insert, sans nouvelle course de Hinrigh.',
  )
  note(
    '400.0',
    '38 · 190–191',
    'Phinks rappelle à Nobunaga le temps depuis son départ, avant le test de l’escalier. On remonte depuis les retrouvailles pour les deux premières lectures et on avance pour la descente.',
  )
  note(
    '405.0',
    null,
    'Le billet VIP de la salle 8 est destiné au double. Il ne date pas la venue du véritable Hisoka. La place du casino après 9 h est seulement celle du classement de Hunterpedia.',
  )
  note(
    '405.1',
    null,
    'La reconnaissance du joueur est simultanée à 405.0. Aucun trajet depuis le niveau 3 ne doit être ajouté entre ces deux vues. Le trajet vient avant les deux, possiblement dès le J10.',
  )
  note(
    '405.3',
    null,
    'Le signal affaibli à l’étage inférieur est déjà interprété avant la discussion. Il faut laisser finir la descente de 400.0 avant de placer les trois Araignées ensemble. L’attente avant la diffusion est inconnue.',
  )
  note(
    '406.0',
    null,
    'Le détour par le quartier des Cha-R et les conduits précède le demi-tour de Nobunaga. Les deux autres poursuivent sans lui. Le retour de l’huître à son état initial ne donne pas la durée de marche de Tajao.',
  )
  note(
    '406.1',
    null,
    'La patrouille trouve Lynch pendant le dernier contrôle avant le cortège. Le créneau testé vise la découverte, distincte du moment où Hinrigh et Zakuro apprennent la nouvelle au niveau 3.',
  )
  note(
    '412.2',
    null,
    'La demande de Beyond à Kanzai précède la venue du juge. Le délai nécessaire pour obtenir la visite peut recouvrir le débat en 1014 et sa reprise. Aucun témoin présent dans les deux lieux ne confirme un rendez-vous à 10 h.',
  )
  get('406.1').title = 'La patrouille découvre le corps de Lynch avant de prévenir les Xi-Yu.'
  const noon = time('406.2').lo
  const sweep =
    'Essai si la dernière inspection, la découverte et le retour de l’émetteur à sa forme initiale se situent tous dans le dernier quart d’heure avant midi. Hunterpedia donne leur ordre, sans durée de l’inspection. Cette fenêtre est choisie pour le calcul.'
  model('406.1', [noon - 900, noon - 1], {
    anchor: 'Dernière inspection avant midi',
    detail: sweep,
  })
  get('406.1').passage.other = ['Si le contrôle commence dès 11 h', h(11), noon - 1]
  const [backLo, backHi] = get('398.1').recheck.reversion
  const nLo = noon - 900 - backHi - 900,
    nHi = noon - 1 - backLo + 900
  const sensitivity =
    ' Si le contrôle peut commencer une heure avant midi, avancer la borne basse de 45 min. Sans cette hypothèse, aucune minute de bord ne découle des dix minutes d’absence.'
  function setTransmitterClock(id, r) {
    const t = r.reading
    if (t.nBounds) {
      t.clock = t.nBounds.map(([l, u]) => [nLo + l, nHi + u])
      if (id === '398.2') {
        t.clock[0] = [nLo - 48, nHi - 27]
        t.clock[1] = [nLo - 48, nHi]
      }
      delete t.nBounds
    } else if (id === '400.0') {
      const [l, u] = t.offsets[2]
      t.clock = t.offsets.map(([x, y, , b], i) =>
        i < 2
          ? [
              r.model.lo - Math.ceil(u - y),
              r.model.hi - Math.floor(t.offsets.slice(i + 1, 2).reduce((s, z) => s + z[2], 0)),
            ]
          : [r.model.lo + Math.floor(x - l), r.model.hi + Math.ceil(y + b - u)],
      )
    } else if (id === '398.3') t.clock = [[r.model.lo, r.model.hi]]
    else {
      const end = id === '398.1' ? [nLo, nHi] : [nLo - 295, nHi - 191]
      t.clock = t.offsets.map((_, i) => [
        end[0] - Math.ceil(t.offsets.slice(i).reduce((s, x) => s + x[3], 0)),
        end[1] - Math.floor(t.offsets.slice(i + 1).reduce((s, x) => s + x[2], 0)),
      ])
    }
  }

  for (const id of ['398.0', '398.1', '398.2', '398.3', '399.0', '399.1', '400.0']) {
    const r = get(id),
      o = r.audit.offset
    model(id, [nLo + o.lo, nHi + o.hi], {
      anchor: 'Reconstitution depuis le contrôle avant midi',
      detail:
        sweep +
        ' Durée de transformation testée à 2 h ± 15 min. On remonte de la fin de la transformation jusqu’à son début puis on ajoute 133 à 206 s pour le passage de Nobunaga.' +
        sensitivity,
    })
    r.passage.other = ['Si la dernière inspection commence dès 11 h', r.model.lo - 2700, r.model.hi]
    r.passage.timeline = true
    r.passage.nExample = Math.floor((nLo + nHi) / 2)
    setTransmitterClock(id, r)
  }
  for (const id of ['405.0', '405.1', '395.0', '405.3', '406.0']) {
    const early = ['405.0', '405.1', '395.0'].includes(id)
    model(
      id,
      [early ? time('411.4').lo : time('400.0').lo + 122, early ? time('398.0').hi : noon - 1],
      {
        anchor: 'Ordre proposé par Hunterpedia au J12',
        detail:
          'Si les entrées de la chronologie secondaire sont dans l’ordre entre le cours de 9 h et le cortège de midi. Le trajet des Araignées dépend aussi du scénario du dernier contrôle. Les chapitres ne garantissent pas cet ordre.',
      },
    )
    get(id).passage.timeline = true
  }
  get('406.1').passage.timeline = true
  get('406.1').recheck.note =
    'Le contrôle du parcours précède la nouvelle donnée à Hinrigh et Zakuro. Midi date le départ du cortège. Le décès de Lynch remonte au J10 dans le catalogue.'
  note(
    '394.2',
    '38 · 80–81',
    'La conversation des soldats est à bord. Le souvenir du tir appartient à la formation. Aucun geste du prince dans cette évocation ne partage le chronomètre du Zetsu du J9.',
  )
  note(
    '395.1',
    '38 · 104–105',
    'Chrollo précise que la recherche sur la cassette remonte à la veille. Le passage devant Paku et le récit de la découverte sont donc sur deux jours. Les dix minutes ne datent pas la séance commune.',
  )
  get('395.1').recheck.note =
    'Le récit de l’avance rapide ne permet pas de choisir entre temps de visionnage et position sur la bande. La découverte remonte à la veille.'
  note(
    '396.0',
    '38 · 118–119',
    'Les spectateurs réagissent pendant la scène doublée. Leurs réactions ne s’ajoutent pas à la durée du spectacle. Le temps d’écriture des répliques demandé à Paku est séparé de la représentation.',
  )
  note(
    '397.0',
    '38 · 132–133',
    'La prise de parole devant le public et la recherche à moto sont deux points de vue. La distance parcourue avant la découverte n’est pas donnée. Une vitesse supposée ne suffit donc pas.',
  )
  note(
    '397.1',
    '38 · 146–147',
    'La discussion collective précède le plan de Machi et de la spécialiste. Les échanges ne mesurent ni la période de deuil ni les années évoquées pour le projet de Chrollo.',
  )
  validatePassages(batch, assert)
}
function validatePassages(batch, assert) {
  for (const r of batch) {
    assert(r.passage, r.id)
    if (r.model && r.model.hi - r.model.lo > 3600) delete r.audit.example
  }
}
