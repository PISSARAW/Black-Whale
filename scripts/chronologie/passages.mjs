import assert from 'node:assert/strict'

// Scope frozen before this pass. Retain the old range even if it was a simulation.
export function passages(rows) {
  const get = (id) => rows.get(id),
    time = (id) => get(id).model ?? get(id),
    h = (a, b = 0) => 3600 * a + 60 * b
  const batch = [...rows.values()].filter((r) => time(r.id).hi - time(r.id).lo > 3600)
  assert.equal(batch.length, 59)
  function note(id, pages, text) {
    const r = get(id),
      m = time(id)
    assert(batch.includes(r) && !r.passage, id)
    r.passage = { pages, text, previous: [m.lo, m.hi] }
    return r
  }
  function model(id, lo, hi, anchor, detail) {
    const r = get(id),
      old = time(id)
    const m = { lo: Math.max(old.lo, lo), hi: Math.min(old.hi, hi), anchor, steps: [detail] }
    assert(m.lo <= m.hi, id)
    r.model = m
    r.audit.kind = 'scenario'
    r.audit.example = Math.floor((m.lo + m.hi) / 2)
    return m
  }
  function clock(id) {
    const r = get(id),
      m = r.model
    r.reading.clock = r.reading.offsets.map(([l, u, , b]) => [
      m.lo + Math.floor(l),
      m.hi + Math.ceil(u + b),
    ])
  }
  function mark(id, index, what) {
    const r = get(id),
      [lo, hi, , duration] = r.reading.offsets[index]
    r.passage.cue = [what, Math.floor(lo), Math.ceil(hi + duration)]
  }
  note(
    '362.2',
    '35 · 40–43',
    'Le DJ et le cri du prince suivent les réactions de Luzurus et Tyson à la radio. La musique ne s’interrompt pas. Le plan du ch. 366 prouve seulement que la fête continue à 16 h.',
  )
  note(
    '362.4',
    '35 · 42–43',
    'Le prince est déjà dans la 1009 quand il voit les corps. La proximité des deux plans ne mesure aucun trajet entre 1008 et 1009. Le réveil de 16 h permet de tester une immobilisation de deux heures ou plus.',
  )
  const panorama =
    'Si les plans des suites 1007 à 1009 appartiennent au même tour des chambres que la réaction à la radio et le bilan de 14 h. Les changements de suite sont des coupes. Si le montage réunit des heures distinctes, conserver la plage antérieure.'
  model('362.2', time('362.1').lo, time('362.1').hi, 'Même séquence que Tyson et Luzurus', panorama)
  model(
    '362.4',
    time('362.3').lo,
    h(14),
    'Appel radio en 1004 et réveil en 1009',
    panorama + ' On conserve ici les deux heures minimales supposées avant le réveil.',
  )
  for (const id of ['362.2', '362.4']) clock(id)
  note(
    '368.4',
    '35 · 160–167',
    'En 1014, Bill connaît déjà les réponses des princes au moment du malaise. En 1004, Tserriednich cite un appel passé. Le son de son aura accompagne sa question, sans nouvelle sonnerie.',
  )
  model(
    '368.4',
    time('368.0').lo,
    time('368.3').hi + get('368.2').reading.max,
    'Alerte de Momoze et malaise de 21 h',
    'Si la question tombe pendant le bilan des appels après l’alerte, ou pendant le bref échange Hanzo–Biscuit monté après la chute. Leur dialogue de 115 s au plus sert de marge, sans prouver la simultanéité. Une question tardive reste possible.',
  )
  clock('368.4')
  note(
    '371.1',
    '36 · 17–19',
    'À la fin de la négociation, on passe du défi aux hommes déjà vaincus. Le temps de combat manque. La position de Franklin au réfectoire deux jours après ne mesure pas son attente.',
  )
  mark('371.1', 9, 'Passage à l’interrogatoire, hors durée du combat')
  note(
    '371.2',
    '36 · 23–25',
    'Le cercueil est déjà en place lorsque les condoléances commencent. La défaite des hommes de Buor ne déclenche pas l’hommage. Aucun transport du corps ne relie Nasubi à l’enquête de Hanzo.',
  )
  mark('371.2', 3, 'Recueillement de Nasubi')
  note(
    '373.0',
    '36 · 45–50',
    'L’ouverture de la porte lance la sommation enregistrée par Musse. La réaction des autres gardes est simultanée à la chute. Leur arrivée ne peut servir de seconde durée de course.',
  )
  mark('373.0', get('373.0').reading.lines.length - 4, 'Impact à la tête')
  note(
    '373.1',
    '36 · 50–54',
    'La capture de Musse et le retour de Camilla précèdent les premiers témoins. Le redressement visible borne la disparition de Musse. La transmission du pouvoir à Benjamin n’a pas d’heure indépendante.',
  )
  mark('373.1', get('373.1').reading.lines.length - 4, 'Camilla se redresse')
  note(
    '373.2',
    '36 · 55–57',
    'Le plan des suites du tome 35, p. 50–51 dans Livres, montre les appartements 1 et 2 face à face. Le passage dans le couloir est unique. Depuis l’ouverture en 1002, ajouter 44–97 s avant la réaction des gardes, puis 41–177 s jusqu’au contrôle opposé.',
  )
  mark('373.2', 8, 'Marche vers la 1001')
  note(
    '375.0',
    '36 · 89',
    'Le groupe est déjà rangé dans la 1006 au salut. Les acclamations répondent à la lecture. Ni l’arrivée des gardes ni la prise de service d’Izunavi ne sont visibles. La relève du J10 ne permet pas de fixer celle du J3.',
  )
  mark('375.0', 3, 'Acclamations des gardes')
  note(
    '377.0',
    '36 · 131–132',
    'L’entretien privé de Keeney avec Melody a lieu après le signal de Kacho et avant la coupe au réfectoire. Les sœurs ne refont pas leur traversée de 1 h 27. Le délai jusqu’à la répétition est inconnu.',
  )
  mark('377.0', 5, 'Consigne de la main')
  note(
    '377.1',
    '36 · 132–139',
    'Le plan des tables assure la continuité jusqu’à la répartition des recherches. Les couverts ne renseignent pas sur le service. Franklin peut rester sur place tandis que les groupes partent.',
  )
  note(
    '377.2',
    '36 · 143–145',
    'Shizuku et Bonolenov rejoignent Chrollo dans le passage. Le regroupement peut intervenir 3 min 22 à 5 min 48 après le début du relevé de réunion. Le plan du J4 n’indique pas quand ils commencent à chercher.',
  )
  note(
    '378.0',
    '36 · 154–157',
    'Vingt-deux portraits entourent Morena. Deux contacts sont dessinés, il en reste vingt à simuler. À 2–8 s par contact, on retire 2–8 s au cumul précédent. Les crimes de Luini restent hors champ.',
  )
  model(
    '378.0',
    0,
    time('378.1').hi - get('378.0').reading.min,
    'Avant le premier usage observé dans l’entrepôt',
    'Si tout le groupe reçoit le don avant dispersion le même jour. Le temps des crimes inconnus ne peut que repousser le début vers le passé.',
  )
  note(
    '382.0',
    '37 · 34–35',
    'Ne pas synchroniser le coup au contrôle avec l’interception dans le salon. L’arme tournée ensuite vers le prince fournit encore un troisième geste, sans lien avec le tir de Nen contre Shikaku.',
  )
  note(
    '382.1',
    '37 · 34–35',
    'Nasubi répond entre les deux tirs du salon. La durée du débat reste incluse avant le retour aux gardes. La perception de Kurapika concerne l’aura collective, pas la balle arrêtée ici.',
  )
  note(
    '382.2',
    '37 · 38–39',
    'L’appel qui reste sans réponse encadre un retour sur les consignes. Décompter les images de l’approche une seule fois. La perte du contact est compatible avec le changement d’occupant du corps.',
  )
  note(
    '382.3',
    '37 · 40–42',
    'La formation précède la flèche. Le salut dans le corps emprunté vient après la chute de Sumidori. La narration sur les règles ne retarde ni le salut ni la perception en 1014.',
  )
  mark('382.3', get('382.3').reading.lines.length - 1, 'Salut dans le corps de Shikaku')
  note(
    '382.6',
    '37 · 42–43',
    'Kurapika pense à consigner la date et l’heure. Aucune valeur ni montre n’apparaît. Les élèves ne lui répondent pas. Retrait de 45 mots comptés comme une annonce. La perception reste synchronisée avec 382.3.',
  )
  note(
    '382.4',
    '37 · 44–45',
    'La page du lit se termine sur le ciel étoilé. Le cartouche de 20 h appartient au banquet sur la page suivante. Le rapprochement borne une lecture possible du soir, sans dater le décès par le début du spectacle.',
  )
  model(
    '382.4',
    h(18),
    time('382.5').lo,
    'J8 · scène nocturne avant le banquet',
    'Si le plan extérieur prolonge la scène de la 1008 et si le montage est chronologique. 18 h est une convention de soirée, le coucher du soleil est inconnu. La lecture au J6 reste possible.',
  )
  note(
    '386.1',
    '37 · 106–107',
    'Le cartouche situe le Bureau au niveau 2, au J9. Kaiser a reçu des demandes depuis le récital, mais la boisson servie ne prouve pas un petit déjeuner. Le retour en 1009 ne donne pas une heure commune.',
  )
  mark('386.1', 5, 'Proposition de protection')
  const lesson = time('386.6'),
    speech = get('386.6').reading
  const training = note(
    '386.7',
    '37 · 118–123',
    'Furykov et Babimyna évoquent Rihan et Tubeppa en 1014 après les consignes de Kurapika. En 1004, Salkov écoute Tserriednich. Le seuil d’une seconde est un objectif futur. Les deux salles ne partagent aucune horloge visible.',
  )
  training.passage.other = [
    '1014 · début possible de l’aparté de Furykov et Babimyna si les consignes précèdent immédiatement',
    lesson.lo + speech.min,
    lesson.hi + speech.max,
  ]
  training.passage.source = 'https://hunterxhunter.fandom.com/wiki/Chapter_386'
  note(
    '389.3',
    '37 · 173–174',
    'Les lumières et la réaction collective ne suivent pas le début de la garde à la seconde. La lecture de Giuliano a déjà commencé. L’échange avec Izunavi fournit la durée minimale avant la surprise.',
  )
  mark('389.3', 8, 'Surprise au salon')
  note(
    '389.4',
    '37 · 180–183',
    'La garde attend encore l’autorisation de rejoindre une éventuelle deuxième session. Son raisonnement suppose que la première formation est assez avancée. La coupe au rapport de Tenftory ne date pas la réunion de la 1002.',
  )
  mark('389.4', 12, 'Question sur l’accès à Woble')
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
    model(
      id,
      0,
      expiry - (id === '392.0' ? get('392.0').reading.min : 0),
      'Deux alertes pour la projection de 391.1',
      'Seulement si le deuxième signal est issu des mêmes gouttes, sans renouvellement ni délai de lecture. Durée maximale de 40 min. ' +
        r.model.steps[0],
    )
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
  model(
    '405.2',
    ...punch,
    'Reprise du coup de 392.1',
    'Heure du coup de Lynch dans le souvenir, à distinguer du meurtre. Dépend des deux alertes de la même projection.',
  )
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
    model(
      id,
      lo,
      86399,
      'J10 · après le double signal',
      'Minimum seulement. Zakuro reste inconscient pendant une durée inconnue. Hinrigh doit être libre et avoir reçu l’information. Pour le départ de Wang, déduire le temps avant la jonction. Les trajets supplémentaires ne peuvent que retarder l’arrivée.',
    )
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
    'L’entretien chez Benjamin doit être terminé avant son appel si les deux scènes sont successives. Déduire au moins deux minutes de visite de 7 h 50 donne une arrivée au plus tard à 7 h 48. Cette borne ne vaut ni pour la première lettre ni pour la fin de la tournée.',
  )
  get('402.0').passage.other = [
    'Entrée en 1001, sous les hypothèses du parcours',
    h(6, 45),
    h(7, 48),
  ]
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
  model(
    '405.4',
    time('404.3').lo,
    h(12) - 1,
    'Annonce après l’appel de 8 h',
    'Si Morena donne ses instructions avant le départ du cortège. La disparition signalée à 13 h ne garantit pas cette hypothèse.',
  )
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
  model('406.1', noon - 900, noon - 1, 'Dernière inspection avant midi', sweep)
  get('406.1').passage.other = ['Si le contrôle commence dès 11 h', h(11), noon - 1]
  const [backLo, backHi] = get('398.1').recheck.reversion
  const nLo = noon - 900 - backHi - 900,
    nHi = noon - 1 - backLo + 900
  const sensitivity =
    ' Si le contrôle peut commencer une heure avant midi, avancer la borne basse de 45 min. Sans cette hypothèse, aucune minute de bord ne découle des dix minutes d’absence.'
  for (const id of ['398.0', '398.1', '398.2', '398.3', '399.0', '399.1', '400.0']) {
    const r = get(id),
      o = r.audit.offset
    model(
      id,
      nLo + o.lo,
      nHi + o.hi,
      'Reconstitution depuis le contrôle avant midi',
      sweep +
        ' Durée de transformation testée à 2 h ± 15 min. On remonte de la fin de la transformation jusqu’à son début puis on ajoute 133 à 206 s pour le passage de Nobunaga.' +
        sensitivity,
    )
    r.passage.other = ['Si la dernière inspection commence dès 11 h', r.model.lo - 2700, r.model.hi]
    r.passage.timeline = true
    r.passage.nExample = Math.floor((nLo + nHi) / 2)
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
  for (const id of ['405.0', '405.1', '395.0', '405.3', '406.0']) {
    const early = ['405.0', '405.1', '395.0'].includes(id)
    model(
      id,
      early ? time('411.4').lo : time('400.0').lo + 122,
      early ? time('398.0').hi : noon - 1,
      'Ordre proposé par Hunterpedia au J12',
      'Si les entrées de la chronologie secondaire sont dans l’ordre entre le cours de 9 h et le cortège de midi. Le trajet des Araignées dépend aussi du scénario du dernier contrôle. Les chapitres ne garantissent pas cet ordre.',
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
  for (const r of batch) {
    assert(r.passage, r.id)
    if (r.model && r.model.hi - r.model.lo > 3600) delete r.audit.example
  }
}

export function afterSignal(rows) {
  const get = (id) => rows.get(id),
    time = (id) => get(id).model ?? get(id)
  // The intervals below are one-sided. No upper bound on the loss of consciousness.
  const wake = time('392.1').lo + get('392.1').reading.min
  const meet = Math.max(
    time('391.0').lo + get('391.0').reading.min,
    wake + get('393.1').audit.offset.lo,
  )
  const join = get('393.3').reading.offsets[5]
  const patrol = meet + get('393.1').reading.min - Math.ceil(join[1] + join[3])
  return [
    ['393.0', wake],
    ['393.1', meet],
    ['393.3', patrol],
    ['394.0', patrol + get('394.0').audit.offset.lo],
    ['394.1', patrol + get('394.1').audit.offset.lo],
  ]
}
