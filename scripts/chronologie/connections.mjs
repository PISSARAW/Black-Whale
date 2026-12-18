import assert from 'node:assert/strict'
import { afterSignal } from './passages.mjs'

export function connections(rows) {
  const get = (id) => rows.get(id),
    time = (id) => get(id).model ?? get(id)
  const batch = [...rows.values()].filter((r) => time(r.id).hi - time(r.id).lo > 3600)
  assert.equal(batch.length, 42)
  function note(id, text) {
    const r = get(id),
      m = time(id)
    assert(batch.includes(r) && !r.connection, id)
    r.connection = { text, previous: [m.lo, m.hi] }
    return r
  }
  function fit(id, [lo, hi], { anchor, detail }) {
    const r = get(id),
      m = time(id)
    const model = (r.model = {
      lo: Math.max(lo, m.lo),
      hi: Math.min(hi, m.hi),
      anchor,
      steps: [detail],
    })
    assert(model.lo <= model.hi, id)
    if (model.hi - model.lo <= 3600) r.audit.example = Math.floor((model.lo + model.hi) / 2)
    return model
  }
  const source = (id, path) =>
    get(id).recheck.sources.push('https://voraciousdrake.wordpress.com/2024/' + path + '/')
  note(
    '371.1',
    'T. 36, p. 18–23. Après le défi, le récit revient à la foule et au choix de la cible. La règle du premier arrivé concerne Hisoka. Elle ne donne aucune heure de service du réfectoire.',
  )
  note(
    '371.2',
    'T. 36, p. 24–25. Le débat sur le tirage au sort se poursuit juste avant le cercueil. Aucun des interlocuteurs ne rejoint Nasubi. Le passage à la chambre funéraire ne permet donc pas de cumuler les deux extraits.',
  )
  note(
    '373.0',
    'Les gardes réagissent à la salve pendant la chute. Si l’on connaît l’instant de la chute, remonter de 30 à 54 s au début du face-à-face, sans ajouter le délai d’alerte.',
  )
  const revivalTime = get('373.1').reading
  note(
    '373.1',
    'Du corps à terre au retour de Camilla, le relevé dure ' +
      revivalTime.total +
      ' dans le modèle. Le récit donné ensuite aux gardes porte sur les mêmes coups de feu.',
  )
  note(
    '373.2',
    'T. 36, p. 56–59. Les gardes interrogent Camilla avant la marche. La seconde salve suit la reprise de mouvement et précède la prise du bras. Les deux salves ne constituent pas une fusillade continue.',
  )
  note(
    '375.0',
    'T. 36, p. 89–93. Le passage de la 1006 aux autres bêtes inclut de la narration. Le salut situe une prise de contact matinale, sans départ visible vers la leçon de 9 h.',
  )
  note(
    '377.0',
    'Le dialogue privé sur le concert est suivi d’une coupe vers les tables du niveau 5. Keeney ne s’y rend pas. Aucun échange radio ne permet de synchroniser les préparatifs avec le regroupement.',
  )
  note(
    '377.1',
    'L’ordre individuel de Chrollo survient avant la sortie. La réplique sur la pièce suit l’annonce de la recherche et complète la règle déjà débattue au J2. Il ne s’agit pas du même échange.',
  )
  note(
    '377.2',
    'T. 36, p. 143–147. En ajoutant les 60–91 s de marche dialoguée au départ situé à +202–348 s, les trois quittent le champ entre +4 min 22 s et +7 min 19 s depuis la réunion.',
  )
  note(
    '378.0',
    'T. 36, p. 154–161. Le plan des circulations explique les accès commerciaux entre niveaux. Rien ne montre que Luini emprunte ces accès dès le dernier contact avec Morena. La tournée des déchets ne date pas la cérémonie.',
  )
  note(
    '382.0',
    'En remontant de la flèche au contrôle, compter le premier tir, la réponse du roi et le retour. Le trajet de 1 à 15 min domine l’incertitude. La projection inverse conserve la variante de jour signalée dans la fiche.',
  )
  note(
    '382.1',
    'T. 37, p. 33–37. L’interception suit la visée sur Nasubi. La tentative contre lui-même appartient à la suite du dialogue. Depuis la flèche, retrancher uniquement la fin de l’audience, le trajet et la formation.',
  )
  note(
    '382.2',
    'T. 37, p. 38–40. La vue du couloir puis la formation précèdent le départ de la flèche de 6–34 s dans le relevé. L’appel sans réponse peut être rétrospectif et contribue pour 1–2 s à ce total.',
  )
  note(
    '382.3',
    'T. 37, p. 40–42. Le départ sert de zéro commun. L’impact et la traversée de la défense s’inscrivent dans la même seconde. Le salut de Sumidori ne doit pas servir de repère à la secousse.',
  )
  note(
    '382.6',
    'T. 37, p. 43. Les élèves sont groupés face à Kurapika. Si le grondement correspond à la formation ou au tir, la perception commence entre 6 s avant et 1 s après la flèche. Le texte ne donne pas la phase du cours.',
  )
  note(
    '382.4',
    'T. 37, p. 44–45. Le garde téléphone après le constat au lit. La coupe suivante montre les préparatifs du banquet. Aucun interlocuteur identifié à la réception ne permet de dater l’appel à partir de 20 h.',
  )
  note(
    '386.1',
    'T. 37, p. 106. Kaiser salue Melody, lui présente une boisson et demande si elle a dormi. Un premier contact matinal est plausible, mais le Bureau ne donne pas d’heure de prise de service.',
  )
  note(
    '386.7',
    'T. 37, p. 123. Le prince demande de mesurer la fermeture puis la réouverture des yeux. Le seuil d’une seconde conditionne le futur combat. Le bilan de trois jours du ch. 404 ne donne pas l’heure du premier essai.',
  )
  note(
    '389.3',
    'T. 37, p. 174. Le garde dit que ce n’est pas son anniversaire. Tyson évoque la possibilité d’une séparation dans deux mois. Le franchissement de la porte déclenche la surprise, indépendamment de l’horloge du navire.',
  )
  note(
    '389.4',
    'T. 37, p. 180–183. Le rapport en 1003 sur la fin de la formation suit la discussion sur la seconde session en 1002. Les deux groupes parlent de la même formation, sans départ d’un garde de la 1002 vers Zhang Lei.',
  )
  note(
    '392.2',
    'La paroi ouverte est commune aux deux chapitres. En cumulant les 81–139 s de proposition et les 30–47 s avant la frappe, Nobunaga atteint Luini entre +1 min 51 s et +3 min 06 s.',
  )
  note(
    '393.2',
    'T. 38, p. 52–53 et 71. Wang connaît la mort de Luini quand il parle à Hinrigh. Le temps de transmission jusqu’au niveau 3 est inconnu. Sa remarque sur la brièveté du combat ne date pas son début.',
  )
  note(
    '393.0',
    'Le ch. 405 intercale un échange entre Lynch et le faux Zakuro après la confrontation. Environ 57 mots à 2–3 mots/s imposent encore 19–29 s de dialogue avant le réveil. Métamorphoses, meurtre et déplacement peuvent allonger le délai sans plafond.',
  )
  note(
    '393.1',
    'T. 38, p. 56–61. Le prétendu échange après le coup est raconté par le double. Ne pas le compter comme une seconde conversation réelle. La demande urgente puis le trajet jusqu’au rang ajoutent au moins 101 s au réveil.',
  )
  note(
    '393.3',
    'T. 38, p. 61–63. Connelly demande d’attendre Hinrigh et l’argent. Wang et le soldat peuvent avoir commencé à négocier avant la sortie du cinéma. On retranche au plus 106 s depuis la jonction pour dater leur départ.',
  )
  note(
    '394.0',
    'Le seuil de Tassi suit la jonction. En retirant le préambule commun aux deux repères, on évite d’ajouter une seconde fois la négociation du prix. La projection depuis la jonction donne le délai jusqu’au seuil.',
  )
  note(
    '394.1',
    'T. 38, p. 71–73. Après le départ de Tassi, compter 2–10 s jusqu’à l’autre porte puis 6–14 s jusqu’au coup au cou. Le bilan des gardes peut donc se superposer à ces 8–24 s.',
  )
  for (const [id, lo] of afterSignal(rows)) {
    const m = time(id)
    fit(id, [lo + 19, m.hi], {
      anchor: m.anchor,
      detail:
        m.steps[0] +
        ' Ajouter au minimum 19 s pour la réponse de Lynch au faux Zakuro et leurs deux brèves répliques, dans la traduction du chapitre 405.',
    })
  }
  const letters = note(
    '402.0',
    'Les ch. 402 et 403 montrent la même autorisation. Après 7 h 50, l’ordre à Butch, sa réponse, le rapport et l’accord représentent environ 72 mots dans la traduction anglaise. À 2–3 mots/s, compter 24–36 s hors pensées, puis 10–60 s pour entrer, approcher et présenter la lettre. Les autres portes restent indépendantes.',
  )
  source('402.0', '10/20/hxh-403-results')
  letters.recheck.stops.splice(
    1,
    1,
    ['Permission de Benjamin en 1001, dialogue continu', 28200 + 24, 28259 + 36],
    ['Présentation de la lettre en 1001, sans attente', 28200 + 34, 28259 + 96],
  )
  letters.connection.visit = {
    terms: ['benjamin', '1001', 'lettre en 1001'],
    lo: letters.recheck.stops[1][1],
    hi: letters.recheck.stops[2][2],
  }
  note(
    '404.0',
    'Le ch. 403 montre déjà Zhang Lei organisant la datation des pièces. L’examen avec Kurapika au chapitre suivant peut donc porter sur un stock antérieur. Aucune durée de marche depuis la 1014 ne permet de fixer le départ à 13 h.',
  )
  note(
    '404.2',
    'Au ch. 404, les douze heures partent des vomissements. Les dix heures concernent le contrôle espéré après le décès. Le cortège de midi n’est pas donné comme la fin de ce contrôle. Lui soustraire dix heures serait injustifié.',
  )
  note(
    '405.0',
    'Le reportage rappelle un meurtre vieux de dix ans. Il ne s’agit pas du message aux passagers sur les funérailles. On ne peut pas synchroniser la mise au casino avec le haut-parleur du ch. 400.',
  )
  note(
    '405.1',
    'Le changement d’apparence suit la reconnaissance du joueur. Le souvenir intercalé du J10 ne dure pas deux jours dans la salle. Seule la borne haute du passage au casino suit celle de la caméra dans l’ordre secondaire retenu.',
  )
  note(
    '395.0',
    'T. 38, p. 89–95. L’écran indique C·31. Pendant le briefing sur plan, les trois Araignées sont explicitement déjà en route. La discussion et la marche se recouvrent. La consultation de Hinrigh reste séparée par une coupe.',
  )
  note(
    '405.3',
    'T. 38, p. 191 et ch. 404–405. L’appel à écouter interrompt les trois hommes. Après le message, Nobunaga veut vérifier une hypothèse auprès des clans. Tajao reprend cette demande au niveau 5. Le trajet sépare les deux répliques.',
  )
  note(
    '405.4',
    'Morena parle du cortège à venir et donne à Dogman une mission de repérage. La simulation suppose une réaction rapide à la même annonce que celle entendue par les Araignées, sans imposer que Wang la contacte.',
  )
  note(
    '406.0',
    'La promesse d’aide de Tajao précède sa marche avec les trois hommes. Le changement de lieu et la remise de l’arme laissent un délai supplémentaire. Les répliques des autres groupes ne sont pas ajoutées au trajet.',
  )
  note(
    '412.2',
    'La visite nécessite le déplacement de Cleapatro, tandis que le cours est reporté ailleurs. Le juge n’est pas montré quittant la 1014. Le report ne fournit donc aucune heure de départ pour son trajet.',
  )
  for (const id of ['404.0', '404.2', '405.3', '405.4', '406.0', '386.7'])
    source(id, '10/26/hxh-404-intent')
  source('406.0', '11/09/hxh-406-sacred-treasures')
  const sweep =
    'Sous les hypothèses du contrôle à partir de 11 h 45 et de la transformation de 2 h ± 15 min. Si le contrôle peut commencer à 11 h, avancer la borne basse de 45 min, dans les limites de la plage précédente. '
  const [wallLo, wallHi] = get('395.0').linkup.segment
  // Stop at the transformation. Going on to Nobunaga's entry and back
  // would allow two different durations for the same instructions.
  const approach = [
    ...get('395.0').reading.offsets.slice(7),
    ...get('398.0').reading.offsets,
    ...get('398.1').reading.offsets.slice(0, 5),
  ]
  const before = [
    Math.floor(32 + approach.reduce((s, z) => s + z[2], 0)),
    Math.ceil(308 + approach.reduce((s, z) => s + z[3], 0)),
  ]
  const noon = get('406.2').lo
  get('395.0').connection.before = before
  const camera = fit(
    '395.0',
    [noon - 900 - 7200 - 900 - before[1], noon - 1 - 7200 + 900 - before[0]],
    {
      anchor: 'Lecture puis marche vers la 3101',
      detail:
        sweep +
        'Calcul direct depuis la transformation, sans repasser par l’entrée de Nobunaga. Si les 2–8 s de consultation précèdent immédiatement le départ et si la marche dans le secteur dure 30 s à 5 min, briefing en parallèle. Sans ce raccord, seule l’attente devant la cloison est située.',
    },
  )
  const t = get('395.0').reading
  // Back-project the continuous wall sequence. The meeting can overlap the walk.
  const sum = (xs, k) => xs.reduce((s, z) => s + z[k], 0)
  const wall = time('398.0')
  t.clock = t.offsets.map((z, i) =>
    i >= 7
      ? [
          wall.lo - Math.ceil(sum(t.offsets.slice(i), 3)),
          wall.hi - Math.floor(sum(t.offsets.slice(i + 1), 2)),
        ]
      : i < 3
        ? [camera.lo + Math.floor(z[0]), camera.hi + Math.ceil(z[1] + z[3])]
        : [
            wallLo - 300 + Math.floor(sum(t.offsets.slice(3, i), 2)),
            wallHi - 30 + Math.ceil(sum(t.offsets.slice(3, i + 1), 3)),
          ],
  )
  for (const id of ['405.0', '405.1'])
    fit(id, [time(id).lo, camera.hi], {
      anchor: 'Casino avant la consultation',
      detail:
        sweep +
        'Uniquement si l’ordre proposé par Hunterpedia est retenu et si la consultation précède immédiatement la marche.',
    })
  const reunion = time('400.0'),
    talk = get('400.0').reading.offsets.slice(2)
  const start = reunion.lo + Math.ceil(sum(talk, 2)),
    end = reunion.hi + Math.ceil(sum(talk, 3))
  const announcement =
    sweep +
    'Si le message de la p. 191 est celui du ch. 404, compter 20–30 s pour environ 60 mots à 2–3 mots/s. '
  const office = fit('405.3', [start + 20 + 50 + 120, end + 30 + 75 + 600], {
    anchor: 'Du haut-parleur au bureau des Cha-R',
    detail:
      announcement +
      'Puis environ 150 mots (50–75 s) et 2–10 min de trajet direct vers le niveau 5, sans attente. Une annonce différente ou un contrôle prolongé annule ce raccord.',
  })
  fit('405.4', [start + 20, end + 30 + 300], {
    anchor: 'Réaction de Morena au message',
    detail:
      announcement +
      'Hypothèse supplémentaire de 0 à 5 min pour recevoir la nouvelle et réunir les présents. Une rediffusion ou un briefing différé rend la borne haute inapplicable.',
  })
  fit('406.0', [office.lo + 220 + 60, office.hi + 330 + 600], {
    anchor: 'Du bureau de Tajao au dédale',
    detail:
      office.steps[0] +
      ' Ajouter environ 660 mots (220–330 s, traduction anglaise, pensées exclues) et 1–10 min pour sortir et gagner le passage. Le trajet reste mal contraint.',
  })
  note(
    '394.2',
    'T. 38, p. 80–81. Le tir est un exemple raconté pendant la discussion des soldats. On peut en mesurer le geste, mais déplacer la scène au jour du récit confondrait la formation passée et la patrouille.',
  )
  note(
    '395.1',
    'La conversation avec Paku rapporte le visionnage de la veille. Le trajet entre la décharge et le lieu de projection traverse donc une coupure de calendrier. Aucun lien avec les dix ans du reportage sur le meurtre.',
  )
  note(
    '396.0',
    'Les réactions du public se produisent pendant le doublage. Les 94–149 s de l’extrait n’incluent ni répétition ni installation et ne peuvent servir de durée à la séance entière.',
  )
  note(
    '397.0',
    'T. 38, p. 129–133. Chrollo s’adresse au public tandis que la recherche s’organise ailleurs. L’absence constatée la veille ne correspond pas nécessairement au départ à moto.',
  )
  note(
    '397.1',
    'T. 38, p. 142–149. Le retour à la cloison referme le souvenir. Ajouter les échanges autour du sac au temps d’intervention en 3101 retarderait artificiellement le signal de l’émetteur.',
  )

  // Relative anchors: subtract only the unshared part of a path.
  function project(id, title, lines) {
    get(id).connection.projection = { title, lines }
  }
  const guard = get('382.2').reading,
    king = get('382.1').reading
  const audience = get('382.3').audit.offset
  project('382.3', 'Départ de la flèche de Halkenburg', [
    ['382.0 · Contrôle du roi, retour direct', -audience.hi, -audience.lo],
    ['382.1 · Interception chez Nasubi', -king.max - 900 - guard.max, -king.min - 60 - guard.min],
    ['382.2 · Confrontation avec Shikaku', -guard.max, -guard.min],
    ['382.6 · Perception en 1014, si simultanée', -6, 1],
    ['382.3 · Fin du salut', get('382.3').reading.min, get('382.3').reading.max],
  ])
  const hall = get('393.3').reading.offsets
  const pre = hall.slice(0, 5),
    post = hall.slice(5)
  const low = Math.floor(sum(post, 2)) + 36,
    high = Math.ceil(sum(post, 3)) + 62
  project('393.3', 'Première apparition de Hinrigh auprès de Wang', [
    ['393.3 · Début de la marche', -Math.ceil(sum(pre, 3)), -Math.floor(sum(pre, 2))],
    ['394.0 · Tassi avance vers la porte', low, high],
    ['394.1 · Arrivée de Tassi', low + 2, high + 10],
    ['394.1 · Coup de Bille', low + 8, high + 24],
  ])
  project('373.0', 'Chute de Camilla devant Musse', [
    ['373.0 · Confrontation', -54, -30],
    ['373.1 · Fin de la résurrection', revivalTime.min, revivalTime.max],
    [
      '373.2 · Fin de l’avertissement en 1001',
      revivalTime.min + get('373.2').reading.min,
      revivalTime.max + get('373.2').reading.max,
    ],
  ])
  project(
    '402.0',
    'Réflexion de Benjamin après l’appel',
    letters.recheck.stops.slice(1, 3).map(([label, lo, hi]) => [label, lo - 28200, hi - 28259]),
  )
  for (const r of batch) assert(r.connection, r.id)
}
