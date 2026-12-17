import assert from 'node:assert/strict'

export function rendezvous(rows) {
  const get = (id) => rows.get(id),
    time = (id) => get(id).model ?? get(id),
    read = (id) => get(id).reading
  const batch = [...rows.values()].filter((r) => time(r.id).hi - time(r.id).lo > 3600)
  assert.equal(batch.length, 39)
  function note(id, text) {
    const r = get(id),
      m = time(id)
    assert(batch.includes(r) && !r.follow, id)
    r.follow = { text, previous: [m.lo, m.hi] }
    return r
  }
  note(
    '371.1',
    'T. 36, p. 22. Après le combat, le groupe demande comment dépasser le niveau 2. Le prochain recouvrement annoncé pour samedi concerne le clan. Aucun compte à rebours ne rattache Buor à la réunion suivante.',
  )
  note(
    '371.2',
    'T. 36, p. 25 et 66. Les condoléances accompagnent la présence du corps auprès de Nasubi. Hanzo constate la fermeture de la 1012 et la coupure de la ligne. Cette fermeture ne prouve pas que le transfert a déjà eu lieu.',
  )
  note(
    '373.0',
    'La salve et la réaction des gardes sont simultanées. Le cadran de la relève chez Marayam, p. 33, précède plusieurs changements de lieu. Aucun des gardes qui rejoint Camilla ne vient directement de la 1013.',
  )
  note(
    '373.1',
    'T. 36, p. 54–55 et 64. La mort de Musse déclenche la restitution de la vie de Camilla et la transmission du pouvoir à Benjamin. Les étoiles sur sa main confirment la perte du garde. Le moment où il les observe peut être ultérieur.',
  )
  note(
    '373.2',
    'T. 36, p. 60–67. L’appel au sujet de Marayam est adressé à Kurapika après une coupe. Le dernier avertissement en 1001 ne peut donc pas être daté en remontant depuis l’appel en 1014.',
  )
  note(
    '375.0',
    'T. 36, p. 89. Deux groupes sont déjà rangés quand Tyson salue les présents. Le J10, Juliano lit encore seul au moment où on le prévient. Rien ne montre que ce salut collectif correspond à la relève individuelle, même à sept jours d’intervalle.',
  )
  note(
    '377.0',
    'T. 36, p. 129–132. Kacho doit encore obtenir l’accord de son père. Keeney raconte à Melody la sortie de Fugetsu près du lit. Ce récit reporte au J3 le passage de 1 h 27 sans faire de la proposition musicale une scène nocturne.',
  )
  note(
    '377.1',
    'T. 36, p. 136–141. La foule voit le groupe se lever. Les explications qui suivent concernent la répartition des recherches. La présence des mêmes hommes au niveau 5 lors du recouvrement ne fixe pas le jour ni l’heure du repas.',
  )
  note(
    '377.2',
    'T. 36, p. 142–145. La demande de Shizuku et Bonolenov intervient au départ de Chrollo. En prenant son annonce de recherche individuelle pour origine, il ne reste que la consigne sur la pièce et le mouvement de sortie avant le regroupement.',
  )
  note(
    '378.0',
    'T. 36, p. 156. Le seuil de niveau 20 explique la capacité acquise. Le nombre de points dépend du type de victime. La progression de Luini ne peut pas être convertie en vingt durées de combat identiques avant l’entrepôt.',
  )
  note(
    '382.0',
    'T. 37, p. 29. Les quatre jours correspondent à l’habituation progressive des gardes au passage du prince. Le texte ne donne ni heure récurrente de livraison ni veille continue devant le salon.',
  )
  note(
    '382.1',
    'La conversation avec le roi peut se dérouler pendant la perte de vigilance de Shikaku. Ajouter toute la durée du rapport radio à l’audience supposerait que Shikaku attend la sortie du prince pour se réveiller.',
  )
  note(
    '382.2',
    'T. 37, p. 38. Shikaku est en 1009 lorsqu’il décrit son assoupissement. Environ 85–95 mots échangés avant la consigne de rester sur place donnent 28–48 s à 2–3 mots/s. Cet échange précède le contact visuel. Il ne faut pas le confondre avec l’appel sans réponse.',
  )
  note(
    '382.3',
    'Dans la variante où le rapport finit juste avant l’approche du groupe, ajouter 6–34 s aux 28–48 s de radio. La flèche part alors 34–82 s après le début du rapport, hors attente dans le couloir.',
  )
  note(
    '382.6',
    'L’aura peut être perçue dès la formation autour de Halkenburg. Sous le même raccord radio, la réaction en 1014 se place entre +28 et +83 s depuis le rapport en 1009. Le cours ne fournit pas de minute de départ au rapport.',
  )
  note(
    '382.4',
    'T. 37, p. 25 et 44. À proximité du cartouche de 20 h du J5, Yushohi reçoit l’ordre de remplacer Rihan. La relève effective, l’activation et le constat du décès sont trois événements différents. Le téléphone du chevet ne porte aucune heure lisible.',
  )
  note(
    '386.1',
    'T. 37, p. 106–107. Kaiser demande d’abord à Melody son récit avant les questions. Il a fait venir les deux princesses. Cette convocation ne permet pas de confondre le début de l’entretien avec leur arrivée ou leur réveil.',
  )
  note(
    '386.7',
    'T. 37, p. 123. Salkov doit mesurer un clignement avec activation du Zetsu. Les trois jours évoqués au ch. 404 évaluent les progrès du prince. Ils ne constituent pas une mesure de 72 heures depuis cette consigne.',
  )
  const shift = note(
    '389.3',
    'T. 37, p. 173–174. La relève de Giuliano est annoncée pendant sa lecture. Le cadran du t. 36, p. 33 concerne Hanzo et Biscuit en 1013, un autre jour. Tester la même relève vers 10 h 01 donne une surprise vers 10 h 02 ou 10 h 03, sans établir un roulement commun.',
  )
  note(
    '389.4',
    'T. 37, p. 180–183. Les gardes parlent de leurs cibles sans aller les rejoindre. Le bilan de formation en 1003 ne répond pas à leur question. Aucun déplacement de la 1002 vers le rapport de 13 h 30 n’est montré.',
  )
  note(
    '392.2',
    'T. 38, p. 46–53. Les hommes à la porte restent au niveau 5. Wang peut connaître les faits par transmission. On peut calculer une limite tardive depuis son récit, sans supposer qu’il assiste au combat et remonte lui-même.',
  )
  note(
    '393.2',
    'T. 38, p. 71. Après la disparition de Tassi, Wang mentionne le meurtre en environ 60–80 mots. Une transmission instantanée donnerait la limite la plus tardive. Un messager ou un appel repousserait la frappe vers le passé.',
  )
  note(
    '393.0',
    'Le délai de perte de connaissance reste inconnu. Si Hinrigh n’attend pas de nouvelles après avoir rapporté l’argent, Zakuro doit déjà avoir achevé son échange de 41–76 s au moment du briefing du cinéma. La borne haute est obtenue à rebours.',
  )
  note(
    '393.1',
    'T. 38, p. 29–32 et 57. Hinrigh demande au caporal de rester sur place et repart chercher l’avance de 30 millions. Il donne ensuite les consignes dans le hall. Les panneaux 1 et 2 puis la salle 8 ne prouvent pas que sept salles ont été fouillées successivement.',
  )
  note(
    '393.3',
    'T. 38, p. 61–65. Le caporal s’impatiente. Connelly attend Hinrigh et l’argent. Wang et son guide sont déjà en mouvement avant la jonction. On soustrait donc les 55–94 s précédant la première apparition de Hinrigh.',
  )
  note(
    '394.0',
    'La négociation du prix est terminée lorsque Hinrigh rejoint les autres. Depuis la première apparition de Hinrigh, on utilise seulement les répliques restantes, le test de Maizan et la disparition du vieil homme.',
  )
  note(
    '394.1',
    'T. 38, p. 72. Tassi se demande pourquoi il fait face à la porte. L’attaque vient avant l’annonce du niveau 21. Le modèle distingue son arrivée et le coup au cou, 6–14 s plus tard.',
  )
  note(
    '402.0',
    'En 1001, la discussion de la lettre se prolonge sur le sort de Musse. La présentation de 7 h 50 min 34 s à 7 h 52 min 35 s laisse environ 57 à 60 min avant le constat de retour de 8 h 50. Une partie de la tournée peut précéder Benjamin.',
  )
  note(
    '404.0',
    'Au ch. 404, Zhang Lei propose finalement la pièce apparue le jour même. Cet échange doit suivre l’émission de 13 h. Le registre sert à retrouver la personne de garde, sans fixer le moment où Kurapika entre en 1003.',
  )
  note(
    '404.2',
    'La dernière action et la découverte du corps sont séparées d’environ 35 min. Pour conserver une fenêtre d’une heure, il faudrait connaître les dix heures de contrôle à douze minutes près de chaque côté. Le texte ne garantit pas cette tolérance.',
  )
  note(
    '405.0',
    'Le joueur du casino n’est pas le destinataire du billet au cinéma. La nouvelle partie du ch. 420 ne donne ni heure d’entrée ni durée de jeu continu. La plage du matin dépend toujours de l’ordre proposé par Hunterpedia.',
  )
  note(
    '405.1',
    'Bonolenov doit reconnaître le joueur avant de changer d’apparence. Ce mouvement ne mesure pas son trajet depuis le niveau 3. La mort de Lynch au J10 et son évocation au casino du J12 ne sont pas simultanées.',
  )
  note(
    '406.0',
    'Au ch. 406, Tajao a déjà fourni les autorisations quand il propose de reprendre le sabre. La discussion continue pendant la marche vers la trappe. La station de traitement se situe entre les niveaux 4 et 5. Le sommet du niveau 2 est la destination de l’escalier.',
  )
  note(
    '412.2',
    'Le ch. 412 passe de la réflexion de Kurapika à Beyond qui accueille le juge. Kanzai et Saiyu refusent de sortir. Environ 80 mots avant le premier point judiciaire prennent 26–40 s, sans déterminer la durée de convocation.',
  )
  note(
    '394.2',
    'La patrouille se déroule à bord. L’exercice raconté au passé ne peut pas se superposer au dialogue des soldats. La mesure du Zetsu par Salkov n’est pas un chronomètre de l’incident de tir.',
  )
  note(
    '395.1',
    'T. 38, p. 101. L’étiquette du cours de langue et la promesse de rendre la cassette identifient l’objet. La durée exagérée de cette promesse ne mesure pas le délai avant la séance avec Paku.',
  )
  note(
    '396.0',
    'T. 38, p. 123. Après le spectacle, Chrollo dit avoir vu huit épisodes. On ignore leur durée et les portions sautées. Les demandes de rôles portent sur les épisodes suivants, pas sur huit séances déjà données.',
  )
  note(
    '397.0',
    'T. 38, p. 127. Sarasa est dispensée de répétition pour cet épisode. Son départ vers la décharge est donc antérieur au constat collectif d’absence. Le début de la répétition ne date pas la disparition.',
  )
  note(
    '397.1',
    'T. 38, p. 142. Au cimetière, Uvo envisage de partir le jour même, Chrollo lui demande trois ans avant ses quatorze ans. Ce délai part de la discussion et ne date pas la découverte du sac.',
  )
  for (const r of batch) {
    assert(r.follow, r.id)
    r.recheck.sources = [...new Set(r.recheck.sources)]
  }
  const shot = get('382.3').connection.projection.lines
  shot.unshift(['382.2 · Début du rapport si le groupe arrive aussitôt', -82, -34])
  const [l, h] = shift.passage.cue.slice(1)
  shift.connection.projection = {
    title: 'Premier plan de Giuliano avant la relève en 1006',
    lines: [
      ['389.3 · Pétarades et surprise', l, h],
      ['389.3 · Fin des vœux', shift.reading.min, shift.reading.max],
    ],
  }

  // Conditional branch: cash collection and the search run concurrently.
  const [fightLo, fightHi] = get('391.0').audit.direct
  const route = read('390.3'),
    fight = read('391.0'),
    film = read('393.1'),
    wake = read('393.0')
  const cashLo = fightLo + fight.min + 121 + 2 * (60 + route.min) + 60
  const cashHi = fightHi + fight.max + 260 + 2 * (300 + route.max) + 300
  const assumptions =
    'Scénario du J10 sans attente supplémentaire. Même départ direct des Xi-Yu après 13 h 30 que pour 392.1. Après le combat, environ 350–400 mots utiles (foule en parallèle) à 2–3 mots/s et 5–60 s de mouvement donnent 121–260 s. Si l’avance est au bureau du niveau 4, compter deux fois le trajet de 390.3 (1–5 min et 54–107 s par sens), puis 1–5 min pour l’argent. On suppose que le signalement est prêt au retour de Hinrigh. Le manga ne précise ni le lieu de retrait ni la durée d’attente.'
  function fit(id, [lo, hi], detail) {
    const r = get(id),
      old = time(id)
    const m = (r.model = {
      lo: Math.max(old.lo, lo),
      hi: Math.min(old.hi, hi),
      anchor: 'Rendez-vous avec le caporal',
      steps: [assumptions, detail],
    })
    assert(m.lo <= m.hi, id)
    r.audit.kind = 'scenario'
    if (r.reading && m.lo > 0)
      r.reading.clock = r.reading.offsets.map(([x, y, , b]) => [
        m.lo + Math.floor(x),
        m.hi + Math.ceil(y + b),
      ])
    return m
  }
  const w = fit(
    '393.0',
    [time('393.0').lo, cashHi - wake.min],
    'La fin du dialogue doit précéder les consignes. Un réveil tardif oblige à ajouter une attente au scénario.',
  )
  // No part of Zakuro's exchange can run past the briefing in this branch.
  const sum = (xs, key) => xs.reduce((s, z) => s + z[key], 0)
  wake.clock.forEach((span, i) => {
    span[1] = Math.min(span[1], cashHi - Math.floor(sum(wake.offsets.slice(i + 1), 2)))
  })
  const hall =
    'Au cinéma, environ 125–140 mots de consignes (41–70 s) puis 1–5 min de recherche groupée. La marche peut se faire pendant les échanges.'
  const cinema = fit(
    '393.1',
    [Math.max(cashLo, w.lo + wake.min) + 41 + 60, cashHi + 70 + 300],
    hall,
  )
  const joinLo = cinema.lo + film.min + 60,
    joinHi = cinema.hi + film.max + 300
  const walk = read('393.3'),
    arrival = 5
  const [early, late] = walk.offsets[arrival]
  const path =
    hall + ' Ajouter 111–180 s en salle puis 1–5 min pour rejoindre le groupe au même niveau.'
  fit('393.3', [joinLo - Math.ceil(late), joinHi - Math.floor(early)], path)
  // Use the same first appearance for each panel. Do not count the approach twice.
  walk.clock = walk.offsets.map((_, i) =>
    i < arrival
      ? [
          joinLo - Math.ceil(sum(walk.offsets.slice(i, arrival), 3)),
          joinHi - Math.floor(sum(walk.offsets.slice(i + 1, arrival), 2)),
        ]
      : [
          joinLo + Math.floor(sum(walk.offsets.slice(arrival, i), 2)),
          joinHi + Math.ceil(sum(walk.offsets.slice(arrival, i + 1), 3)),
        ],
  )
  const [, toDoorMin, toDoorMax] = get('393.3').connection.projection.lines[1]
  const door = fit('394.0', [joinLo + toDoorMin, joinHi + toDoorMax], path)
  const transfer = fit('394.1', [door.lo + 2, door.hi + 10], path)
  // Wang mentions the killing after Tassi crosses. Only bound the latest possible strike.
  const report = transfer.hi + 40
  const limit = report - 30
  const news =
    path +
    ' Sans pause après la disparition de Tassi, Wang cite le meurtre sous 40 s. La frappe suit au moins 30 s de scène en 393.2. Aucun début de journée plus précis ne se déduit de ce seul témoignage.'
  fit('393.2', [0, limit], news)
  fit('392.2', [0, limit - read('392.2').min], news)
  // One feasible joint example, respecting the existing example for Lynch.
  const exampleWake = get('392.1').audit.example + read('392.1').max + 29 + 120
  const exampleFilm = exampleWake + 60 + 55 + 180
  const exampleJoin = exampleFilm + 145 + 180
  const samples = {
    '393.0': exampleWake,
    393.1: exampleFilm,
    393.3: exampleJoin - 80,
    '394.0': exampleJoin + 170,
    394.1: exampleJoin + 176,
  }
  assert(exampleWake + 60 >= cashLo && exampleWake + 60 <= cashHi)
  for (const [id, value] of Object.entries(samples)) {
    const r = get(id)
    assert(r.model.lo <= value && value <= r.model.hi, id)
    r.audit.example = value
    r.follow.extra =
      'Exemple commun depuis 392.1. Après la scène, 29 s de dialogue et 2 min supposées hors champ, puis 60 s au réveil, 55 s de consignes et 3 min de recherche. Après 145 s en salle et 3 min de marche, la jonction intervient 80 s après le départ de Wang. Tassi avance 170 s après la jonction et réapparaît 6 s plus tard.'
  }
  get('393.1').follow.cash = [cashLo, cashHi]
  get('393.3').follow.join = [joinLo, joinHi]
  get('393.3').follow.exampleJoin = exampleJoin
  get('394.1').follow.strike = [transfer.lo + 6, transfer.hi + 14]
}
