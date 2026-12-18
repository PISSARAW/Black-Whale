import assert from 'node:assert/strict'

// Each interval is measured from the selected action, never across an unmeasured cut.
export function witnesses(rows) {
  const get = (id) => rows.get(id),
    time = (r) => r.model ?? r
  const batch = [...rows.values()].filter((r) => time(r).hi - time(r).lo > 3600)
  assert.equal(batch.length, 34)
  function note(id, text) {
    const r = get(id),
      m = time(r)
    assert(batch.includes(r) && !r.witness, id)
    r.witness = { text, previous: [m.lo, m.hi] }
    return r
  }
  function cue(id, { text, at, first = 0, end } = {}) {
    const r = note(id, text),
      t = r.reading,
      z = t.offsets
    end ??= z.length
    assert(first <= at && at < end && end <= z.length, id)
    const label = (i) => t.lines[i].split(' · ').slice(1, -1).join(' · ')
    const sum = (i, j, k) => z.slice(i, j).reduce((s, v) => s + v[k], 0)
    const lines = []
    for (let i = first; i < end; i++) {
      const lo = i < at ? -Math.ceil(sum(i, at, 3)) : Math.floor(sum(at, i, 2))
      const hi = i < at ? -Math.floor(sum(i, at, 2)) : Math.ceil(sum(at, i, 3))
      lines.push([label(i), lo, hi])
    }
    r.witness.cue = { title: label(at), lines }
    return r
  }
  cue('371.1', {
    text: 'Prendre la menace au péage comme repère permet de remonter au prix annoncé. Le combat est coupé avant l’interrogatoire. Le calcul s’arrête à la dernière réplique avant la coupe.',
    at: 7,
    first: 0,
    end: 9,
  })
  cue('371.2', {
    text: 'L’arrivée des deux hommes devant le corps précède les condoléances. Leur réponse et l’hommage de Nasubi se mesurent depuis cette phrase, sans inclure le transfert depuis la 1012.',
    at: 2,
  })
  cue('373.0', {
    text: 'La salve de Musse relie le dernier pas de Camilla et la réaction des gardes. Les impacts vus sous plusieurs angles ne correspondent pas à autant de tirs successifs.',
    at: 14,
  })
  cue('373.1', {
    text: 'La saisie de Musse relie son contrôle du corps au réveil de Camilla. Le transfert est antérieur à la reprise de parole, même si Benjamin apprend la mort ailleurs.',
    at: 7,
  })
  cue('373.2', {
    text: 'Le franchissement de la porte sépare la fusillade au poste et celle du salon. En partant du seuil, on retire la durée incertaine de la marche du calcul des gestes de Benjamin.',
    at: 22,
  })
  cue('375.0', {
    text: 'La citation du livre se termine sur une acclamation. Les gardes échangent ensuite sur la réunion. Le cours de la 1014 et les descriptions des bêtes ne donnent pas l’heure de ce signal collectif.',
    at: 3,
  })
  cue('377.0', {
    text: 'Le geste de Kacho est interprété par Melody pendant la conversation. Le compter comme un message à déchiffrer après la sortie retarderait artificiellement la proposition de répétition.',
    at: 5,
  })
  cue('377.1', {
    text: 'La demande de paiement pour le passage précède l’ordre de dispersion. Cette négociation n’est pas le défi lancé à Buor au J2. Le départ de Chrollo dépend de la fin de cet échange.',
    at: 10,
  })
  cue('377.2', {
    text: 'Les consignes de Chrollo sont données pendant le déplacement avec Shizuku et Bonolenov. On remonte jusqu’à la demande de faire équipe sans ajouter une seconde marche.',
    at: 4,
  })
  cue('378.0', {
    text: 'Le portrait, la prise du visage puis le plan large montrent la même personne. Le calcul local s’arrête au premier contact. Le passage de Luini dans la file et le moment où il atteint le niveau requis restent inconnus.',
    at: 3,
    first: 0,
    end: 4,
  })
  cue('382.0', {
    text: 'Le passage de la porte du salon sépare le tir au contrôle et la visée sur Nasubi. On peut les dater relativement sans compter les quatre jours de visites comme une durée de marche.',
    at: 6,
  })
  cue('382.1', {
    text: 'La seconde visée, contre le prince lui-même, intervient après la première interception. Les deux réactions des bêtes sont séparées par une discussion et ne représentent pas deux plans du même tir.',
    at: 4,
  })
  cue('382.2', {
    text: 'La mise en formation des gardes est visible avant le bras levé. Le calcul depuis ce geste exclut le premier appel sans réponse, dont la position par rapport au souvenir de Shikaku est incertaine.',
    at: 3,
    first: 2,
  })
  cue('382.3', {
    text: 'La chute de Sumidori suit le passage de la flèche. Sa prise de parole dans le corps emprunté mesure la fin du transfert, sans dater la sortie de l’audience.',
    at: 2,
  })
  cue('382.4', {
    text: 'Au chevet, la réaction des femmes suit le premier signe visible. Le téléphone apparaît après une coupe. Le calcul exclut l’attente avant le rapport au garde supérieur.',
    at: 1,
    first: 0,
    end: 2,
  })
  cue('382.6', {
    text: 'Kurapika envisage de noter l’heure pendant que les élèves restent en place. La pensée ne date ni une écriture ni une consigne orale. La variante du matin du J6 reste possible face au J8 du catalogue.',
    at: 1,
  })
  cue('386.1', {
    text: 'Les demandes des princes sont déjà parvenues au Bureau lorsque Kaiser les évoque. La demande de récit et la question de Melody sur les deux sœurs se calent sur cette mention, sans transporter les heures des demandes.',
    at: 2,
  })
  cue('386.7', {
    text: 'La demande de mesure en 1004 précède la condition du combat. La réaction silencieuse de Salkov ne rajoute pas une tentative chronométrée. Le changement de lieu depuis la 1014 reste ouvert.',
    at: 2,
  })
  cue('389.3', {
    text: 'Prendre les pétarades au seuil pour origine permet de dater l’annonce de relève en sens inverse. L’autre cadran, en 1013 au J2, n’établit pas l’heure du service dans la 1006 au J10.',
    at: 8,
  })
  cue('389.4', {
    text: 'La question sur l’accès à Woble suit l’examen de la distance et des cibles. Elle ne montre pas de départ vers la 1014. Le seul délai directement exploitable est celui des dernières consignes.',
    at: 12,
  })
  const office = cue('392.2', {
    text: 'T. 38, p. 41–45. Wang apprend la bagarre du secteur D et s’y dirige. Il raisonne encore sur l’assassin qui cherche à entrer au bureau. Le plan du bureau montre ensuite les coups à la porte. La coupe ne prouve pas une simultanéité.',
    at: 3,
  })
  const attack = cue('393.2', {
    text: 'T. 38, p. 50–53, 61–63 et 71. La frappe suit la proposition de Luini. Wang connaît la mort quand il parle à Hinrigh. Aucun appel n’est visible pendant la négociation avec le caporal. Une information hors champ reste possible.',
    at: 3,
  })
  note(
    '402.0',
    'Le bilan du ch. 403 distingue les refus des princes 4, 9 et 13. Une demande refusée peut être traitée à la porte. Attribuer à ces trois arrêts la durée de l’entretien accordé par Benjamin surestimerait la tournée.',
  )
  note(
    '404.0',
    'La première comparaison repose sur la pièce déjà détenue par Tenftory. La proposition de céder la pièce du jour intervient ensuite. Le repère de 13 h contraint cette proposition, sans prouver que la première comparaison a commencé à 13 h.',
  )
  note(
    '404.2',
    'Le compte à rebours utile part de la perte de contrôle du corps emprunté. Décaler de 15 min le temps d’action supposé décale de 15 min en sens inverse le décès calculé. Le début du cortège ne resserre pas cet intervalle.',
  )
  const casino = note(
    '405.0',
    'Le jeu du ch. 405 est le poker SQ3. Entre les demandes de cartes et la réponse du joueur, deux témoins échangent environ 95 mots, soit 31–48 s à 2–3 mots/s. Les pensées de Hisoka peuvent recouvrir la donne.',
  )
  casino.audit.note =
    'Hisoka est déjà à la table de SQ3. La durée de jeu avant la première demande de carte est inconnue. La partie du ch. 420 ne permet pas de mesurer une présence continue.'
  const double = note(
    '405.1',
    'Le joueur est visible avant que Bonolenov ne soit montré. Le regard peut recouvrir l’explication des spectateurs ou la suivre. Les cinq secondes précédemment testées ne mesurent que la réaction après reconnaissance.',
  )
  double.audit.note =
    'Départ local au premier regard si Bonolenov voit déjà Hisoka. Les cinq secondes de réaction supposent que le regard coïncide avec le repère du joueur.'
  double.passage.text =
    'La rencontre dans le casino ne demande aucun déplacement entre ces deux points de vue. Le moment exact du premier regard dans la partie reste ouvert.'
  note(
    '406.0',
    'La trappe est atteinte après la discussion du sabre. Tajao décrit ensuite l’escalier, puis Nobunaga décide de revenir. Ces répliques se déroulent en marchant. Le début du guidage se situe avant la station entre les niveaux 4 et 5.',
  )
  note(
    '412.2',
    'À la fin du ch. 412, Cleapatro explique avoir trouvé un créneau grâce aux reports du procès de Halkenburg. Ce lien avec le calendrier judiciaire fragilise une attribution automatique au J12. Aucun horaire du report utilisé n’est donné. Conserver le J12 comme classement provisoire.',
  )
  cue('394.2', {
    text: 'T. 38, p. 81. Le récit place la dispute pendant l’exercice et le tir après la cérémonie du record. Le temps de la cérémonie sépare les deux. Seuls le tir et la réaction immédiate sont projetés.',
    at: 0,
    first: 0,
    end: 3,
  })
  cue('395.1', {
    text: 'T. 38, p. 104–105. La répartition des voix avec Paku implique encore l’écriture des répliques. Le déplacement à l’église est coupé. On peut chronométrer la poursuite jusqu’à la seconde cassette, indépendamment de la séance.',
    at: 8,
    first: 0,
    end: 11,
  })
  cue('396.0', {
    text: 'T. 38, p. 116–119. Le changement de voix déclenche une réaction pendant la représentation. Le rassemblement où Sarasa manque se rapporte à une autre séance et reste exclu de ce temps local.',
    at: 6,
    first: 1,
    end: 8,
  })
  const search = cue('397.0', {
    text: 'T. 38, p. 129–132. Le groupe remarque l’absence de Sarasa quinze minutes avant le début prévu. La nourrice est consultée et Chrollo annonce ensuite l’annulation. Le compte à rebours vise l’horaire prévu, pas l’heure réelle de son discours.',
    at: 0,
    first: 0,
    end: 2,
  })
  search.witness.cue.lines.push(['Début prévu de la projection annulée', 900, 900])
  cue('397.1', {
    text: 'T. 38, p. 136–142. La découverte et la discussion au cimetière sont distinctes. Les trois années demandées à Uvo ne concernent ni la durée de la recherche ni celle des funérailles.',
    at: 5,
    first: 5,
    end: 9,
  })
  for (const r of batch) assert(r.witness, r.id)

  // Test a conditional bracket on the strike, not a journey by Wang to tier 5.
  const fight = get('391.0'),
    walk = get('393.3'),
    [, beforeMin, beforeMax] = attack.passage.cue
  const lower = fight.audit.direct[0] + fight.reading.min
  const upper = walk.model.hi
  const detail =
    'Si la bagarre rapportée est celle de Hinrigh déjà terminée et si Wang est tenu informé sans retard, Luini est encore vivant quand Wang apprend cette bagarre. Si Wang a reçu le bilan avant de marcher avec le caporal, la frappe précède le début de 393.3. Ce scénario reprend le retrait au niveau 4 et le trajet direct des Xi-Yu. Une nouvelle tardive ou un appel pendant la marche annule ces bornes.'
  const first = lower - beforeMax,
    last = upper - beforeMin
  const middle = Math.floor((lower + upper) / 2)
  function fit(r, [lo, hi], example) {
    const [oldLo, oldHi] = r.witness.previous
    r.model = {
      lo: Math.max(lo, oldLo),
      hi: Math.min(hi, oldHi),
      anchor: 'Informations de Wang entre les niveaux 3 et 5',
      steps: [detail],
    }
    assert(r.model.lo <= example && example <= r.model.hi)
    r.audit.example = example
    r.witness.strike = [lower, upper]
  }
  fit(attack, [first, last], middle - 38)
  fit(office, [first - office.reading.max, last - office.reading.min], middle - 38 - 110)
  // Back-project from the same blow for all preceding panels. A late speech
  // cannot also consume the longest possible duration before that blow.
  const steps = [...office.reading.offsets, ...attack.reading.offsets]
  const hit = office.reading.offsets.length + 3
  const sum = (i, j, k) => steps.slice(i, j).reduce((s, z) => s + z[k], 0)
  const clocks = steps.map((_, i) =>
    i < hit
      ? [lower - Math.ceil(sum(i, hit + 1, 3)), upper - Math.floor(sum(i + 1, hit, 2))]
      : i === hit
        ? [lower, upper]
        : [lower + Math.floor(sum(hit + 1, i, 2)), upper + Math.ceil(sum(hit, i + 1, 3))],
  )
  office.reading.clock = clocks.slice(0, office.reading.offsets.length)
  // Keep the same outward rounding at the chapter boundary as in fit().
  office.reading.clock[0][0] = office.model.lo
  attack.reading.clock = clocks.slice(office.reading.offsets.length)
}
