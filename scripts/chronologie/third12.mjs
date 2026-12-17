import { linkedTimes } from './review12.mjs'

export function third12(rows) {
  const get = (id) => rows.get(id)
  function add(id, source, text) {
    const r = get(id)
    r.third12 = { source, text, parts: [], times: [] }
    return r
  }
  const speech = (n) => [Math.floor(n / 3), Math.ceil(n / 2)]
  const part = (r, label, [l, h]) => r.third12.parts.push([label, Math.floor(l), Math.ceil(h)])
  const span = (r, i, j) =>
    [2, 3].map((k) => r.reading.offsets.slice(i, j).reduce((s, z) => s + z[k], 0))
  const sum = (...ranges) => [0, 1].map((i) => ranges.reduce((s, z) => s + z[i], 0))
  const shot = add(
    '373.0',
    'Livres · T. 36, p. 49–50',
    'Musse évoque l’enregistrement de la conversation après avoir mis Camilla en joue. On peut donc distinguer le moment où il le dit de celui où il commence à enregistrer, qui reste inconnu. Le premier tir dans le couloir est celui de Camilla, après la résurrection.',
  )
  const cat = add(
    '373.1',
    'Livres · T. 36, p. 52–55',
    'Musse se penche pour confirmer le décès. Le chat se forme derrière lui avant qu’il se retourne. Son apparition et le gros plan suivant ne sont pas deux attaques. La saisie précède le réveil, puis les gardes entrent.',
  )
  const post = add(
    '373.2',
    'Livres · T. 36, p. 56–59',
    'Le garde au téléphone reçoit l’ordre de laisser passer Camilla, proteste puis accuse réception juste avant le tir. Le blessé en costume noir et Furykov, qui touche son front, réagissent à la même salve. Le commentaire de Camilla peut couvrir le geste de Furykov.',
  )
  part(
    shot,
    'Fin de la phrase sur l’enregistrement → salve de Musse, selon le relevé',
    span(shot, 7, 14),
  )
  part(cat, 'Début de la saisie de Musse → réveil de Camilla', span(cat, 7, 16))
  part(post, 'Début de la liaison au poste → tir sur Furykov', span(post, 12, 15))
  // One shared origin keeps the two bursts in 1001 distinct. Sum before rounding.
  const toShot = span(post, 0, 15)
  const cue = { title: 'Camilla tire au poste de la 1001', lines: [] }
  function line(label, range, before = false) {
    const [a, b] = range
    cue.lines.push([label, Math.floor(before ? -b : a), Math.ceil(before ? -a : b)])
  }
  line('373.0 · Ouverture de la 1002', sum(span(shot, 0), span(cat, 0), toShot), true)
  line('373.0 · Musse tire', sum(span(shot, 14), span(cat, 0), toShot), true)
  line('373.1 · Chute de Camilla', sum(span(cat, 0), toShot), true)
  line('373.1 · Camilla rouvre les yeux', sum(span(cat, 16), toShot), true)
  line('373.2 · Arrivée des gardes en 1002', toShot, true)
  line('373.2 · Début de la liaison au poste', span(post, 12, 15), true)
  line('373.2 · Camilla tire au poste', [0, 0])
  line('373.2 · Benjamin évoque l’après-midi', span(post, 15, 24))
  line('373.2 · Camilla tire sur Benjamin', span(post, 15, 27))
  line('373.2 · Fin de la prise du bras', span(post, 15, 34))
  post.third12.cue = cue
  const death = add(
    '404.2',
    'Traductions · ch. 404 et 411',
    'L’annonce de midi vise le passage depuis le niveau 3. À 8 h, l’appel évoque un départ à 13 h et une arrivée prévue à 14 h au niveau 1. Ces horaires concernent le transport. Le calcul ci-dessous teste la durée de contrôle nécessaire pour atteindre cette arrivée, sans supposer que le réveil coïncide avec elle.',
  )
  const arrival = 14 * 3600
  part(death, 'Du décès simulé à l’arrivée prévue à 14 h', [
    arrival - death.model.hi,
    arrival - death.model.lo,
  ])
  death.third12.times.push([
    'J12 · décès si le contrôle se maintient au moins jusqu’à 14 h et dure au plus 10 h 30, autres hypothèses conservées',
    arrival - 37800,
    death.model.hi,
  ])
  const play = add(
    '405.0',
    'Traduction · ch. 405, p. 1–4 et Livres · T. 38, p. 89',
    'La décision de Hisoka termine le dialogue à la table. Ses réflexions suivantes pourraient chevaucher le regard de Bonolenov. Leur durée de lecture donne un test de sensibilité, sans ajouter ce délai au début de la vidéo de Hinrigh. Les heures de la vidéo séparent deux passages enregistrés.',
  )
  part(
    play,
    'Monologue de Hisoka si on le lisait à voix haute, 98 mots exclus du calcul',
    speech(98),
  )
  const look = add(
    '405.1',
    'Traduction · ch. 405, consigne de Kuroro et Métamorphose',
    'Kuroro demande de changer de visage puis de l’attendre. La limite du déguisement dépend du temps passé face au modèle. Ni le cumul des rencontres avec Hisoka ni le début de cette transformation ne sont datés. L’apparition de la Chouette ne fournit donc pas de compte à rebours.',
  )
  part(look, 'Surprise de Bonolenov si elle était verbalisée, 27 mots exclus du calcul', speech(27))
  const maze = add(
    '406.0',
    'Traduction · ch. 406 et ordre de la chronologie Hunterpedia',
    'Tajao atteint la trappe avant de décrire l’escalier. Nobunaga annonce ensuite son retour et répond encore à Phinks. Dans une autre scène, les soldats puis Hinrigh et Zakuro parlent après la découverte de Lynch. Si la déduction précède le retour de l’émetteur, ces paroles repoussent la première heure possible du dédale. La marche vers le corps reste inconnue.',
  )
  const delay = maze.second12.parts[1][1]
  maze.third12.delay = delay
  const [short, long] = get('398.1').recheck.reversion
  const start = get('406.1').model.lo,
    end = get('406.2').lo - 1
  const net = maze.review12.network
  const joint = linkedTimes(net, [start + delay - long - 900, end - short + 900])
  maze.third12.times.push([
    'J12 · retour de l’émetteur après les 742 mots, au plus tôt à 3 mots/s, arrondi vers le bas',
    start + delay,
    end,
  ])
  for (const [r, id] of [
    [play, 'play'],
    [look, 'look'],
    [maze, 'maze'],
  ]) {
    r.third12.times.push([
      'J12 · si la patrouille découvre Lynch à partir de 11 h 45 et si la discussion précède le retour de l’émetteur (2 h ± 15 min)',
      ...joint[id],
    ])
  }
  const gun = add(
    '394.2',
    'Livres · T. 38, p. 81, 83 et 88',
    'Le différend remonte à l’exercice de remontage en septième année. Le prince s’entraîne ensuite, bat le record au test officiel et tire après la cérémonie. Le défi rapporté a été lancé avant le test. La durée du tir ne doit inclure ni ce dialogue ni les jours d’entraînement.',
  )
  part(gun, 'Paroles du défi à compter après la cérémonie', [0, 0])
  const tape = add(
    '395.1',
    'Livres · T. 38, p. 99–101',
    'Franklin et Uvôguine se battent pendant que Kuroro fuit. La moto le rejoint avant la négociation. La promesse de restitution est lancée au départ de la moto. On isole le dialogue de l’arrêt, sans cumuler la bagarre et la course ni prolonger le trajet jusqu’au portail.',
  )
  part(
    tape,
    'Interpellation depuis la moto → accord de garder le secret, environ 45 mots',
    speech(45),
  )
  const show = add(
    '396.0',
    'Livres · T. 38, p. 110–111, 118–119',
    'La distribution de biscuits a déjà commencé quand Sarasa rassure Kuroro. La confidence sur les fleurs précède l’annonce en salle. Plus tard, le monstre parle encore avant que Sarasa prenne le relais. Ce premier échange extérieur ne fait pas partie du décompte de reprise.',
  )
  part(show, 'Confidence sur les fleurs et réponse de Kuroro, environ 20 mots', speech(20))
  const missing = add(
    '397.0',
    'Livres · T. 38, p. 129–131',
    'Le quart d’heure est annoncé avant le départ vers la nourrice. Après le retour, le groupe apprend ce que Sarasa cherchait. Kuroro annonce le report avant de raconter la disparition. Le calcul s’arrête au mot du report, au lieu de retrancher tout le discours et la moto.',
  )
  // Separate the two walks from the four successive exchanges. Exclude the
  // public address, which may overlap the return, and cries from the crowd.
  const segments = [38, 13, 39, 20]
  const total = segments.reduce((a, b) => a + b, 0)
  part(
    missing,
    'Après le repère des 15 min · décision, nourrice, retour et annonce du report, environ ' +
      total +
      ' mots',
    speech(total),
  )
  part(missing, 'Budget maximal pour trajets et silences si report avant la séance, à 3 mots/s', [
    0,
    900 - speech(total)[0],
  ])
  const grave = add(
    '397.1',
    'Livres · T. 38, p. 138–139',
    'Sous la pluie, Uvôguine exige le contenu du message. Kuroro refuse, puis Machi demande de ramener Sarasa. Le dialogue et les excuses précèdent le départ. Ils ne mesurent ni le retour à l’église ni l’attente avant les funérailles.',
  )
  part(grave, 'Question sur la feuille → excuses, hors sanglots, environ 100 mots', speech(100))
}
