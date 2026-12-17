import assert from 'node:assert/strict'
import { propagate } from './constraints.mjs'

export function mornings(rows) {
  const get = (id) => rows.get(id)
  const batch = [...rows.values()].filter(
    (r) => r.branch && (r.model ?? r).hi - (r.model ?? r).lo > 3600,
  )
  assert.equal(batch.length, 21)
  function note(id, source, text) {
    const r = get(id),
      m = r.model ?? r
    assert(batch.includes(r) && !r.morning, id)
    r.morning = { source, text, previous: [m.lo, m.hi], parts: [], times: [] }
    return r
  }
  const part = (r, label, a, b) => r.morning.parts.push([label, Math.floor(a), Math.ceil(b)])
  const time = (r, label, a, b) => r.morning.times.push([label, a, b])
  const span = (r, i = 0, j) =>
    [2, 3].map((k) => r.reading.offsets.slice(i, j).reduce((s, z) => s + z[k], 0))
  const speech = (n) => [Math.floor(n / 3), Math.ceil(n / 2)]
  const shot = note(
    '373.0',
    'T. 36 · 50–51 et 110',
    'La déposition reprend le geste de Musse et les tirs. Elle ne donne pas leur heure. La réaction des hommes dans l’autre pièce permet de remonter à la mise en joue sans inclure le débat au tribunal du lendemain.',
  )
  part(shot, 'De la mise en joue à la première salve', ...span(shot, 5, 14))
  const cat = note(
    '373.1',
    'T. 36 · 51–56',
    'Les gardes se retournent pendant les impacts. Leur entrée ne peut précéder la disparition du chat dans la lecture continue. Cela contraint leur délai de réaction et de déplacement pris ensemble, sans fournir la distance parcourue.',
  )
  const tail = span(shot, 17),
    vanish = span(cat, 0, 19)
  part(
    cat,
    'De la réaction à distance à la disparition du chat, sans ellipse',
    tail[0] + vanish[0],
    tail[1] + vanish[1],
  )
  const salon = note(
    '373.2',
    'T. 36 · 58–63',
    'Le garde touché au poste reste en arrière. L’arme de Camilla est vide avant la prise du bras. Les minutes de marche depuis la 1002 disparaissent si on remonte de la prise au franchissement de la porte du salon.',
  )
  part(salon, 'Du franchissement du seuil à la prise du bras', ...span(salon, 22, 33))
  const music = note(
    '377.0',
    'T. 36 · 130–133',
    'La demande de répétition et la réprimande de Kacho se suivent. Le récit de Keeney sur la porte de Fugetsu intervient après cet échange. La mention de dimanche concerne le concert et ne permet pas de dater cette conversation.',
  )
  part(
    music,
    'De la demande de répétition à la réponse de Keeney, hors attente',
    ...span(music, 7, 12),
  )
  const virus = note(
    '378.0',
    'T. 36 · 155–157',
    'Si Luini passe en premier et Cashew en dernier, leurs départs individuels peuvent être séparés par les 21 contacts suivants. Si tous deux attendent les adieux, cet écart disparaît. Leur ordre dans la file est inconnu.',
  )
  part(
    virus,
    'Écart entre le premier et le dernier bénéficiaire si départ immédiat',
    ...span(virus, 5, 6),
  )
  const chain = [
    note(
      '382.0',
      'T. 36 · 93–96, 109 et T. 37 · 27–29',
      'Au J3, Halkenburg quitte la 1009 avec son escorte et promet au poste de revenir avec sa lettre. Les sentinelles confirment les visites matinales et lui proposent de prendre la lettre. On teste la régularité de son heure de départ, sans supposer de rendez-vous royal.',
    ),
    note(
      '382.1',
      'T. 37 · 30–37',
      'Le tir contre le roi termine le premier échange. La seconde interception précède le dilemme du tramway. La discussion au contrôle du J3 n’est pas à ajouter au dialogue du jour de l’attaque.',
    ),
    note(
      '382.2',
      'T. 37 · 38–39',
      'Le repère est ici la première vue du groupe dans le couloir. L’appel et le rapport de Shikaku peuvent commencer pendant le retour du prince. Leurs premières répliques ne sont pas datées par cette plage.',
    ),
    note(
      '382.3',
      'T. 37 · 39–42',
      'L’ordre de Benjamin et la marche du groupe se recouvrent. On retient la plus longue des deux durées jusqu’au tir, en supposant que Shikaku entend la fin du message avant l’impact. Le salut vient ensuite.',
    ),
    note(
      '382.6',
      'T. 37 · 42–43',
      'Le retour de Halkenburg doit être compatible avec le cours en 1014. Cette exigence écarte les trajets qui feraient ressentir l’aura avant 9 h. Kurapika pense à noter l’heure, mais aucun cadran ne la donne.',
    ),
  ]
  const [entry, king, corridor, arrow, signal] = chain
  const [, early, late] = get('375.0').routeCheck.times[0]
  const [talkLo, talkHi] = speech(75)
  const departure = [early + 60 + talkLo, late + 60 + talkHi + 300]
  const [, approachMin, approachMax] = corridor.overlap.parts[1]
  const edges = [
    [entry.id, king.id, entry.reading.min, entry.reading.max],
    [king.id, corridor.id, king.reading.min + 60, king.reading.max + 900],
    [corridor.id, arrow.id, approachMin, approachMax],
    [arrow.id, signal.id, -6, 1],
  ]
  // Transfer only a hypothetical time of day from J3. Propagation stays
  // within the day chosen for chapter 382, with the original course bounds.
  function solve(drift) {
    const windows = new Map(
      chain.map((r) => [
        r.id,
        { day: r.day, lo: r.morning.previous[0], hi: r.morning.previous[1], why: '' },
      ]),
    )
    const first = windows.get(entry.id)
    first.lo = Math.max(first.lo, departure[0] + 60 - drift)
    first.hi = Math.min(first.hi, departure[1] + 900 + drift)
    propagate(windows, edges)
    return windows
  }
  const variants = [0, 15, 30].map((minutes) => [minutes, solve(minutes * 60)])
  const selected = variants[1][1]
  const steps = [
    'Hypothèse faible. Le silence du J3 est placé avant le cours par la variante Yuhirai. Compter 60 s de silence, environ 75 mots en 1009 à 2–3 mots/s puis 0 à 5 min pour constituer l’escorte. Les échanges en 1001 peuvent se dérouler en parallèle.',
    'On teste un départ à ± 15 min de celui du J3 par convention le matin de l’attaque, avec 1 à 15 min à l’aller puis autant au retour. Aucune attente prolongée chez Nasubi. Le manga confirme la fréquence des visites sans fixer leur heure. Le catalogue retient le J8 et Hunterpedia le J6.',
    'Exemple commun aux cinq scènes avec silence à 8 h 52, dialogue de 30 s, préparation de 2 min, marches de 8 min, puis 105 et 82 s pour les deux échanges et 22 s de confrontation. La perception coïncide ici avec le tir.',
  ]
  let example = 8 * 3600 + 52 * 60 + 60 + 30 + 120 + 480
  for (const [i, r] of chain.entries()) {
    const { lo, hi } = selected.get(r.id)
    example += [0, 105, 82 + 480, 22, 0][i]
    assert(lo <= example && example <= hi, r.id)
    r.model = { lo, hi, anchor: 'Visite matinale de Halkenburg · départ du J3 à ± 15 min', steps }
    Object.assign(r.audit, { example, kind: 'scenario' })
    if (r !== corridor)
      r.reading.clock = r.reading.offsets.map((z, j) => [
        lo + Math.floor(z[0]),
        Math.min(hi + Math.ceil(z[1] + z[3]), i < 2 ? selected.get(chain[i + 1].id).hi : Infinity),
      ])
    for (const [minutes, windows] of variants) {
      const v = windows.get(r.id)
      time(
        r,
        minutes
          ? 'Si le départ varie de ± ' + minutes + ' min'
          : 'Si le départ se répète à la même heure',
        v.lo,
        v.hi,
      )
    }
  }
  time(entry, 'J3 · départ possible de la 1009 après le silence', ...departure)
  part(entry, 'Prise de décision et consignes en 1009, environ 75 mots', talkLo, talkHi)
  part(corridor, 'Du groupe en vue au tir, radio et marche simultanées', approachMin, approachMax)
  const bureau = note(
    '386.1',
    'T. 37 · 106–109',
    'Entre la question de Melody sur son poste et la mention des invitations, Kaiser expose son interprétation de la lettre. La première question sur les princesses vient après cette explication. La coupe vers Sumidori ne montre aucun appel reliant les pièces.',
  )
  const pre = span(bureau, 0, 5),
    [, a, b] = bureau.branch.parts[0]
  part(bureau, 'Du salut à la question sur les princesses, lettre comprise', pre[0] + a, pre[1] + b)
  const gun = note(
    '394.2',
    'T. 38 · 82–83',
    'Le commentaire des soldats est au présent. Si on limite le souvenir à ce que montre l’image fixe, le militaire est déjà au sol. Le délai entre le tir et cette posture reste une hypothèse physique.',
  )
  part(gun, 'Temps de parole directement attribuable au souvenir', 0, 0)
  const tape = note(
    '395.1',
    'T. 38 · 100–105',
    'Le changement de cassette précède le plan extérieur de l’église. Le programme à l’écran est déjà lancé lors de la discussion. Seul le segment intérieur jusqu’au lecteur peut être isolé sans connaître le trajet ni la durée du visionnage.',
  )
  part(tape, 'De l’entrée dans le bâtiment à la fin de l’échange relevé', ...span(tape, 12))
  const show = note(
    '396.0',
    'T. 38 · 115–121',
    'Le premier changement de voix se place après la relance du spectacle. En se calant sur le décompte terminé plutôt que sur la panne, on exclut le déplacement jusqu’au micro. Les applaudissements ne datent pas la séance.',
  )
  part(show, 'De la fin du décompte au changement de voix', ...span(show, 1, 6))
  const search = note(
    '397.0',
    'T. 38 · 130–139',
    'Le témoignage sur la veille situe la dernière rencontre à un autre jour. La pluie continue devant le sac. Elle ne fournit pas la durée de la battue. On peut en revanche repartir de la première vue du sac pour dater l’arrêt du groupe.',
  )
  part(search, 'De l’approche du sac à l’arrêt des enfants', ...span(search, 3, 5))
  const church = note(
    '397.1',
    'T. 38 · 140–143',
    'La discussion sur les cassettes et celle de Machi se déroulent à l’église. Les cumuler donne un minimum de présence si elles se suivent. La coupe au cimetière reste ouverte, même si Uvo parle de partir le jour même.',
  )
  const [, x, y] = church.branch.parts[0],
    dialog = span(church, 2, 4)
  part(
    church,
    'Paroles relevées à l’église, cassettes et échange de Machi',
    x + dialog[0],
    y + dialog[1],
  )
  const death = note(
    '404.2',
    'Traduction · ch. 404 et 413',
    'Le précédent de Vict précise la priorité au réveil des consciences. Il ne chiffre pas la durée réelle du contrôle. On peut vérifier une heure candidate en calculant combien de temps elle impose jusqu’à la perte de contrôle supposée.',
  )
  part(
    death,
    'Contrôle nécessaire pour un décès à 4 h, sans marge ajoutée',
    death.model.lo + 37800 - 14400,
    death.model.hi + 34200 - 14400,
  )
  const player = note(
    '405.0',
    'Traduction · ch. 405',
    'Les deux demandes représentent quatre mots, puis la question et la réponse environ 92 mots. Les réflexions de Hisoka viennent après sa décision et n’entrent pas dans le débit des spectateurs.',
  )
  part(player, 'Explication du spectateur seule, environ 84 mots', ...speech(84))
  const double = note(
    '405.1',
    'Traduction · ch. 405',
    'Si la reconnaissance intervient pendant la réponse du spectateur, la question est déjà terminée. Le regard peut précéder la décision du joueur de toute la durée de cette réponse. La transformation ne date pas la fin de la donne.',
  )
  part(double, 'Avance possible du regard sur la décision pendant la réponse', 0, 42)
  const guide = note(
    '406.0',
    'Traduction · ch. 406',
    'Nobunaga trouve une raison de repartir avant de prendre congé. Phinks, Feitan puis Tajao interviennent entre ces deux moments. La marche peut continuer pendant leurs répliques.',
  )
  const [u, v] = speech(67)
  part(guide, 'Entre décision et annonce du départ, 67 mots', u, v)
  const [, first, last] = guide.branch.times[0]
  time(guide, 'J12 · prise de congé après les trois réponses, sans pause', first + u, last + v)
  const judge = note(
    '412.2',
    'Traduction · ch. 412',
    'Après la première lecture, Beyond réclame la suite. Kanzai réagit et Saiyu annonce une remise aléatoire. Le dialogue qui suit peut être mesuré séparément de la vitesse de lecture du prisonnier.',
  )
  part(
    judge,
    'De la demande suivante à la réponse de Beyond incluse, environ 50 mots',
    ...speech(50),
  )
  assert(batch.every((r) => r.morning))
}
