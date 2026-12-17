import { linkedTimes } from './review12.mjs'

export function second12(rows) {
  const get = (id) => rows.get(id)
  function note(id, source, text) {
    const r = get(id)
    r.second12 = { source, text, parts: [], times: [] }
    return r
  }
  function part(r, label, [a, b]) {
    r.second12.parts.push([label, Math.floor(a), Math.ceil(b)])
  }
  function time(r, label, a, b) {
    r.second12.times.push([label, a, b])
  }
  const speech = (n) => [Math.floor(n / 3), Math.ceil(n / 2)]
  const span = (r, i, j) =>
    [2, 3].map((k) => r.reading.offsets.slice(i, j).reduce((a, v) => a + v[k], 0))
  const sum = (...ranges) => [0, 1].map((i) => ranges.reduce((a, v) => a + v[i], 0))
  const shot = note(
    '373.0',
    'Livres · T. 36, p. 47, 50–51, 60',
    'Benjamin parle de l’après-midi du deuxième jour. Pour remonter à la porte de la 1002, on retire la confrontation avec Musse, la résurrection, le couloir et la traversée du salon. Les cris des témoins accompagnent la chute.',
  )
  const cat = note(
    '373.1',
    'Livres · T. 36, p. 54–55, 60',
    'La lueur rejoint Camilla avant la réouverture des yeux. Le cartouche explicatif ne suspend pas le geste. Après le réveil restent le redressement, l’adresse au chat puis la confrontation avec les gardes.',
  )
  const attack = note(
    '373.2',
    'Livres · T. 36, p. 60–63',
    'Benjamin situe la scène avant la seconde salve. Les déclics à vide suivent les impacts. Le garde intervient après la provocation, avant la menace contre sa famille. L’hypothèse de 12 h 30 suppose que Furykov assiste au cours jusqu’au bout et se trouve déjà au poste lors du premier tir en 1001. Aucun temps de retour minimum ajouté.',
  )
  const salon = span(attack, 0, 24),
    post = span(attack, 0, 15)
  part(
    shot,
    'Porte de la 1002 → début de la réplique de Benjamin',
    sum(span(shot, 0), span(cat, 0), salon),
  )
  part(cat, 'Chute → réouverture des yeux', span(cat, 0, 16))
  part(cat, 'Réveil → début de la réplique de Benjamin', sum(span(cat, 16), salon))
  part(attack, 'Début de la réplique de Benjamin → tir sur le prince', span(attack, 24, 27))
  part(attack, 'Début de la réplique → bras saisi', span(attack, 24, 34))
  for (const [r, prior] of [
    [shot, sum(span(shot, 0), span(cat, 0))],
    [cat, span(cat, 0)],
    [attack, [0, 0]],
  ]) {
    time(
      r,
      'J2 · début si Furykov reste en cours jusqu’à 12 h 30 et si Benjamin parle avant 18 h',
      45000 - Math.ceil(prior[1] + post[1]),
      64799 - Math.floor(prior[0] + salon[0]),
    )
  }
  const death = note(
    '404.2',
    'Traductions · ch. 404, 411, 413 et 417',
    'Halkenburg prévoit de donner le produit juste avant le décès. Il estime le contrôle à environ dix heures après ce décès. En conservant la plage entre dernière action et découverte, on peut mesurer la précision que devrait avoir cette estimation pour isoler une heure. Le texte ne donne pas cette tolérance.',
  )
  const l = get('413.1').lo - 36000,
    h = get('417.2').model.hi - 36000
  const tolerance = Math.floor((3600 - (h - l)) / 2)
  time(death, 'J12 · contrôle de dix heures exactement', l, h)
  time(
    death,
    'J12 · seuil pour une plage d’une heure, écart maximal de ' + tolerance + ' s de chaque côté',
    l - tolerance,
    h + tolerance,
  )
  const player = note(
    '405.0',
    'Traduction · ch. 405, première main',
    'Le joueur demande deux cartes supplémentaires avant la question. En supposant les voix successives, la question et les demandes précèdent la réponse. La décision de jeu vient après cette explication. Une interruption de la réponse invaliderait ce calcul.',
  )
  const look = note(
    '405.1',
    'Traduction · ch. 405, casino',
    'Le commentaire du spectateur fournit une durée pendant laquelle le double peut observer Hisoka. Si le regard a lieu pendant cette réponse, la durée de celle-ci borne aussi l’avance du regard sur la décision. Les pensées du joueur ne fournissent aucun délai oral supplémentaire.',
  )
  part(player, 'Deux demandes puis question, 12 mots', speech(12))
  part(look, 'Réponse, environ 84 mots, donc avance maximale de 42 s sur la décision', [
    0,
    speech(84)[1],
  ])
  const maze = note(
    '406.0',
    'Traduction · ch. 406, dédale et patrouille',
    'Après Feitan, la coupe mène à Hinrigh et Zakuro. Si Connelly prévient les Xi-Yu après une découverte à partir de 11 h 45, les répliques visibles ne comblent pas tout l’intervalle. Le solde peut inclure une ellipse ou du trajet. L’annonce avant midi borne séparément le rapport des soldats si les échanges sont successifs.',
  )
  const network = maze.review12.network
  const [short, long] = get('398.1').recheck.reversion
  const noon = get('406.2').lo,
    discovery = get('406.1').model.lo
  const windows = linkedTimes(network, discovery - long - 900, noon - 1 - short + 900)
  for (const [r, id] of [
    [player, 'play'],
    [look, 'look'],
    [maze, 'maze'],
  ]) {
    const [a, b] = windows[id]
    time(r, 'J12 · plage commune avec le casino, la caméra et le trajet', a, b)
    const mid = Math.floor((a + b) / 2)
    time(r, 'Exemple au milieu de la plage, sans préférence statistique', mid, mid)
  }
  // English translation, whitespace tokens without speaker labels or notes.
  // Crowd to Connelly, then patrol to handover, then Zakuro to final answer.
  const crowd = speech(88),
    report = speech(80 + 662)
  part(maze, 'Foule → appel de Connelly, 88 mots', crowd)
  part(maze, 'Rapport et déduction de Hinrigh, 80 puis 662 mots', report)
  const end = maze.review13.times[0][2]
  const gap = discovery - end - crowd[1]
  part(
    maze,
    'Temps minimal hors dialogues entre Feitan et Connelly, variante du bureau à 679 mots',
    [gap, gap],
  )
  time(
    maze,
    'J12 · découverte de Lynch si rapport et discussion se terminent avant midi',
    discovery,
    noon - 1 - report[0],
  )
  const gun = note(
    '394.2',
    'Livres · T. 38, p. 83, 86–87',
    'Le soldat est déjà au sol, arme du prince abaissée. La discussion des camarades se poursuit à bord. Le passage à leur objectif commun ne montre ni nouvelle détonation ni trajet entre le lieu du souvenir et le navire.',
  )
  part(gun, 'Déplacements du prince chronométrables dans cette image', [0, 0])
  const tape = note(
    '395.1',
    'Livres · T. 38, p. 102–103, 106–107',
    'Le religieux et les enfants situent Kuroro dans le bâtiment avant le recrutement des voix. Les encadrés sur la Cité et le plan du véhicule ne mesurent pas son absence. Le retour au lecteur avec le groupe suppose un déplacement dont la durée manque.',
  )
  part(tape, 'Accueil puis discussion près du lecteur, environ 27 et 44 mots', speech(27 + 44))
  const show = note(
    '396.0',
    'Livres · T. 38, p. 114–117',
    'La demande de micro vient après le diagnostic du prêtre. Kuroro improvise, change de voix et annonce la reprise. Le public décompte une seule fois. La première course projetée accompagne les voix de Red et de ses camarades.',
  )
  part(
    show,
    'Décompte puis deux premières répliques de la course, environ 32 mots',
    sum([3, 3], speech(32)),
  )
  const missing = note(
    '397.0',
    'Livres · T. 38, p. 132–135',
    'La moto quitte la salle puis le groupe s’enfonce à pied dans les bois. Le plan du sac précède la demande de lecture de la feuille. Les quinze minutes avant la séance ne bornent ni la marche en forêt ni la découverte.',
  )
  part(
    missing,
    'Budget maximal avant la séance après 185 mots à débit lent, si tout le discours précède le départ',
    [0, 900 - speech(185)[1]],
  )
  const grave = note(
    '397.1',
    'Livres · T. 38, p. 142–143',
    'La demande de trois ans, la réponse d’Uvôguine, le projet de réseau et l’intervention de Sharnalk forment déjà un échange plus long que le relevé abrégé de 142 mots. On isole ces deux pages sans inclure les funérailles ni convertir les trois ans en durée de scène.',
  )
  part(
    grave,
    'De la demande à Uvôguine à la proposition d’aide, environ 300 mots sur ces deux pages',
    speech(300),
  )
}
