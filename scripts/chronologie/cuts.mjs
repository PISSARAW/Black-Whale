import assert from 'node:assert/strict'

export function cuts(rows) {
  const get = (id) => rows.get(id)
  const batch = [...rows.values()].filter(
    (r) => r.morning && (r.model ?? r).hi - (r.model ?? r).lo > 3600,
  )
  assert.equal(batch.length, 16)
  function note(id, source, text) {
    const r = get(id),
      m = r.model ?? r
    assert(batch.includes(r) && !r.cuts, id)
    r.cuts = { source, text, previous: [m.lo, m.hi], parts: [], times: [] }
    return r
  }
  const part = (r, label, [a, b]) => r.cuts.parts.push([label, Math.floor(a), Math.ceil(b)])
  const time = (r, label, [a, b]) => r.cuts.times.push([label, a, b])
  const span = (r, i = 0, j) =>
    [2, 3].map((k) => r.reading.offsets.slice(i, j).reduce((s, z) => s + z[k], 0))
  const speech = (n) => [Math.floor(n / 3), Math.ceil(n / 2)]
  const shot = note(
    '373.0',
    'T. 36 · 43–51',
    'Hanzo trouve la suite vide avant le changement de chapitre. Aucun son ne relie sa rencontre avec la bête de Marayam à la table de Musse. La tasse ne permet pas de dater le repas.',
  )
  part(shot, 'Avant la mise en joue, depuis le début du relevé', span(shot, 0, 5))
  const cat = note(
    '373.1',
    'T. 36 · 50–56',
    'Les gardes réagissent à la salve pendant que le chat intervient. Pour dater la reprise de posture depuis la mise en joue, on ne cumule donc pas le trajet des gardes avec la résurrection.',
  )
  const tail = span(shot, 5)
  part(cat, 'Mise en joue → fin de la séquence du chat', [
    tail[0] + cat.reading.min,
    tail[1] + cat.reading.max,
  ])
  const arm = note(
    '373.2',
    'T. 36 · 56–69',
    'Le pistolet vide puis le bras immobilisé précèdent la discussion sur la chouette. Benjamin reste sur place. Hanzo passe de la 1012 à la 1014 et Kurapika reçoit un appel de la 1013. Le report au lendemain ne synchronise pas cette ligne avec la 1001.',
  )
  part(arm, 'Après la prise du bras, fin du relevé en 1001', span(arm, 33))
  // Only test the zero-gap reading. Show separately how much omitted time
  // would be sufficient to lose sub-hour resolution.
  function cut(r, next, { day, min, max, duration, anchor }) {
    const { lo, hi } = next.model
    const start = lo - max,
      end = hi - min
    const slack = 3600 - (end - start)
    const steps = [
      r.cuts.text,
      'Hypothèse faible de continuité. On retranche la durée des paroles et gestes au début simulé de ' +
        next.id +
        '. Aucun signal commun ne garantit le raccord. Une ellipse variable de 0 à plus de ' +
        Math.floor(slack / 60) +
        ' min ' +
        (slack % 60) +
        ' s porte la plage au-delà d’une heure.',
    ]
    r.model = { lo: start, hi: end, ...(day !== r.day ? { day } : {}), anchor, steps }
    Object.assign(r.audit, { kind: 'scenario', example: next.audit.example - duration })
    part(r, 'Séquence retenue avant la coupe', [min, max])
    for (const gap of [0, 15, 30])
      time(r, 'J' + day + (gap ? ' · ellipse de 0 à ' + gap + ' min' : ' · raccord immédiat'), [
        start - gap * 60,
        end,
      ])
  }
  const music = note(
    '377.0',
    'T. 36 · 130–133 et Hunterpedia, J4',
    'Sur la même page, les visages des jumelles laissent place à l’enseigne du restaurant central. On suit le J4 de Hunterpedia pour les deux scènes, en supposant la répétition et la conversation avec Keeney continues, puis la réunion immédiate au niveau 5. Le catalogue conserve le J3.',
  )
  cut(music, get('377.1'), {
    day: 4,
    min: music.reading.min,
    max: music.reading.max,
    duration: 115,
    anchor: 'J4 · de Keeney au restaurant sans ellipse',
  })
  // The cut fixes the end. Subtract the remaining beats, not the
  // independent extrema of the total and the elapsed duration.
  music.reading.clock = music.reading.offsets.map((_, i) => [
    get('377.1').model.lo - Math.ceil(span(music, i)[1]),
    get('377.1').model.hi - Math.floor(span(music, i + 1)[0]),
  ])
  const virus = note(
    '378.0',
    'T. 36 · 150–157, 167 et 173',
    'Si l’appel des chefs puis les ordres à leurs adjoints précèdent la chambre 302 après la dispersion, il faut encore placer la file, les gains de Luini au niveau 21 et les consignes à Cashew, niveau 1. La durée disponible dépend du même départ vers le hangar. La coupe sur Morena ne prouve pas cet ordre.',
  )
  const [, walk] = get('377.1').branch.times[0]
  const last = get('379.1').model.hi - virus.reading.min
  time(
    virus,
    'J4 · enveloppe extérieure si dispersion avant Morena et adieux avant Cashew, appel et trajets non déduits',
    [walk, last],
  )
  part(
    virus,
    'Budget maximal après dispersion avant le hangar, file minimale déduite, trajet direct de la Brigade',
    [0, get('377.1').branch.parts[0][2] - virus.reading.min],
  )
  const k = note(
    '386.1',
    'T. 37 · 106–109 et Hunterpedia, J9',
    'Kaiser évoque aussi les intentions des princes avant de demander un récit. Melody répond par une question sur les sœurs. On arrête le décompte à son remerciement et on teste une coupe immédiate vers Sumidori en 1009, avant le rapport de 10 h. Le récit détaillé demandé reste hors champ.',
  )
  const counts = [8, 18, 35, 16, 16, 20, 63, 31]
  const words = counts.reduce((a, b) => a + b, 0)
  const [min, max] = speech(words)
  part(
    k,
    'Salut, coopération, lettre, invitations, intentions, récit demandé, sœurs et conclusion · ≈ ' +
      words +
      ' mots à 2–3 mots/s, remplace le relevé court',
    [min, max],
  )
  cut(k, get('386.2'), {
    day: 9,
    min,
    max,
    duration: 83,
    anchor: 'J9 · du Bureau à la 1009 sans ellipse',
  })
  const labels = [
    'Salut',
    'Reprise du poste',
    'Lettre de Keeney',
    'Invitations',
    'Intentions des princes',
    'Demande du récit',
    'Question sur les sœurs et convocation',
    'Conclusion et remerciement',
  ]
  let remaining = words
  k.cuts.beats = counts.map((n, i) => {
    const from = get('386.2').model.lo - speech(remaining)[1]
    remaining -= n
    const to = get('386.2').model.hi - speech(remaining)[0]
    return [labels[i] + ' · ≈ ' + n + ' mots', from, to]
  })
  const gun = note(
    '394.2',
    'T. 38 · 79–88',
    'Le soldat au sol et l’arme inclinée renvoient au même incident. Les années de formation évoquées par le groupe ne datent ni la journée du tir ni le délai avant les secours.',
  )
  part(gun, 'Réaction seule, sans second tir', span(gun, 1, 2))
  const tape = note(
    '395.1',
    'T. 38 · 99–105',
    'La cassette du cours d’anglais porte un numéro de leçon. La seconde cassette révélée après la poursuite évite de supposer un retour sur les lieux pour la récupérer. Le trajet vers le lecteur reste coupé.',
  )
  part(tape, 'Découverte jusqu’à la révélation, sans retour supplémentaire', span(tape, 0, 11))
  const dub = note(
    '396.0',
    'T. 38 · 115–117',
    'Au micro, Kuroro alterne les deux voix avant le décompte. Les réactions du public peuvent se superposer aux répliques. La panne et le trajet jusqu’au micro restent de durée inconnue.',
  )
  part(dub, 'Excuses et échange entre Jaune et Bleu, environ 60 mots', speech(60))
  part(dub, 'Avec le relevé initial, hors panne et déplacement', [
    dub.reading.min + 20,
    dub.reading.max + 30,
  ])
  const bike = note(
    '397.0',
    'T. 38 · 132–133',
    'Après la première offre, Kuroro met les volontaires en garde. Uvo répartit les groupes puis on propose la moto. Les cris collectifs se superposent. Ces paroles précèdent le départ et ne mesurent pas la battue.',
  )
  part(bike, 'Avertissement, répartition et moto, environ 55 mots', speech(55))
  part(bike, 'Relevé et 90 mots supplémentaires, hors recherche', [
    bike.reading.min + 30,
    bike.reading.max + 45,
  ])
  const tree = note(
    '397.1',
    'T. 38 · 141–143',
    'Après Machi auprès du cercueil, Uvo et Kuroro marchent dehors. On peut compter leur échange avec le groupe sans supposer la durée du trajet depuis l’église. Les trois ans annoncés concernent leur projet.',
  )
  part(tree, 'De l’explication de Kuroro aux réactions du groupe', span(tree, 5))
  const death = note(
    '404.2',
    'Traduction · ch. 404, 413 et 417',
    'La dernière action et la découverte du corps encadrent la perte de contrôle supposée. On calcule la tolérance maximale autour des dix heures pour rester sous une heure. Aucun témoin ne garantit cette précision.',
  )
  const [, a, b] = death.branch.times[0],
    margin = Math.floor((3600 - b + a) / 2)
  part(death, 'Marge symétrique maximale de chaque côté des dix heures', [margin, margin])
  time(death, 'J12 · limite théorique à cette marge', [a - margin, b + margin])
  const play = note(
    '405.0',
    'Traduction · ch. 405 et 420',
    'La question et la réponse du public font environ 92 mots. Même en les comptant intégralement avant la décision, leur durée est trop courte pour absorber l’incertitude du contrôle. La partie ultérieure ne date pas la donne.',
  )
  part(play, 'Incertitude excédentaire après déduction de la durée maximale des 92 mots', [
    play.model.hi - play.model.lo - 3600 - 46,
    play.model.hi - play.model.lo - 3600 - 46,
  ])
  const look = note(
    '405.1',
    'Traduction · ch. 405',
    'Si Bonolenov reconnaît Hisoka pendant l’explication et réagit en cinq secondes au plus, la réaction peut finir avant ou après la décision. Le changement de forme ne marque donc pas une minute commune.',
  )
  time(
    look,
    'J12 · fin de réaction si regard pendant les 84 mots, décision à la fin de la réponse',
    [play.model.lo + Math.floor(12 / 3), play.model.hi + 5],
  )
  const stairs = note(
    '406.0',
    'Traduction · ch. 405–406',
    'Même en fixant exactement la marche de Tajao entre le bureau et la trappe, il reste la variation des 660 mots au bureau et celle de l’arrivée. Le demi-tour de Nobunaga ne donne pas la durée de l’aller.',
  )
  const width = stairs.model.hi - stairs.model.lo - (600 - 60)
  part(stairs, 'Largeur résiduelle si le trajet de 1 à 10 min était connu exactement', [
    width,
    width,
  ])
  const judge = note(
    '412.2',
    'Traduction · ch. 412',
    'Kanzai intervient avant que Saiyu précise le mode de remise. Les réponses entourant la première lecture peuvent être additionnées sans compter deux fois la lecture silencieuse. Rien ne relie la remise au cours reporté.',
  )
  part(judge, 'Deux échanges disjoints de 30 puis 50 mots, lecture exclue', speech(80))
  assert(batch.every((r) => r.cuts))
}
