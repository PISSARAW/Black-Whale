export function fourth12(rows) {
  const get = (id) => rows.get(id)
  function note(id, source, text) {
    const r = get(id)
    r.fourth12 = { source, text, parts: [], times: [] }
    return r
  }
  const span = (r, i, j) =>
    [2, 3].map((k) => r.reading.offsets.slice(i, j).reduce((s, z) => s + z[k], 0))
  const speech = (n) => [n / 3, n / 2]
  const add = (...ranges) => [0, 1].map((i) => ranges.reduce((a, v) => a + v[i], 0))
  const part = (r, label, [l, h]) => r.fourth12.parts.push([label, Math.floor(l), Math.ceil(h)])
  const time = (r, label, l, h) => r.fourth12.times.push([label, l, h])
  const shot = note(
    '373.0',
    'Livres · T. 36, p. 50–51, 56',
    'Les gardes entendent les tirs et décident de faire le tour. Leur course est parallèle à la chute puis au chat. Si les hommes qui entrent sont bien ceux qui ont réagi, ils disposent de cet intervalle pour contourner la pièce. Aucun second trajet ne doit être ajouté après le réveil.',
  )
  const cat = note(
    '373.1',
    'Livres · T. 36, p. 54–55, 64–65',
    'La compression de Musse précède la restitution de la vie à Camilla. Le pouvoir de Benjamin se transmet à la mort du soldat. Le souvenir de la barre soulevée ne permet pas de dater la mort à la seconde. La fenêtre teste une transmission entre la saisie et la fin de l’extraction.',
  )
  const post = note(
    '373.2',
    'Livres · T. 36, p. 58–59, 64–65',
    'Quand Camilla entre, Benjamin est assis et entouré de ses gardes. Au moment où il reçoit la faculté, il est encore debout avec la barre. Si le transfert est immédiat, la fin de l’exercice et l’installation dans le fauteuil tiennent dans l’intervalle calculé. Elles ne prolongent pas la marche de Camilla.',
  )
  part(
    shot,
    'Premiers tirs → arrivée des gardes, chute et résurrection incluses',
    add(span(shot, 14), span(cat, 0)),
  )
  part(cat, 'Chute → transmission supposée', [span(cat, 0, 7)[0], span(cat, 0, 11)[1]])
  part(post, 'Transmission supposée → franchissement de la porte du salon par Camilla', [
    span(cat, 11)[0] + span(post, 0, 23)[0],
    span(cat, 7)[1] + span(post, 0, 23)[1],
  ])
  const death = note(
    '404.2',
    'Traductions · ch. 404, 411 et 413',
    'Le rapport de Balsamilco parle de vomissements déjà survenus et du transfert à l’hôpital. La demi-journée annoncée pour finir la mission et les douze heures évoquées par Benjamin se recouvrent. Le seul délai à décompter ici va du décès à l’appel de 8 h, où le prince agit déjà dans le corps emprunté.',
  )
  const call = get('411.0').lo,
    last = get('413.1').lo
  part(death, 'Contrôle déjà écoulé à 8 h dans le modèle à dix heures ± 30 min', [
    call - death.model.hi,
    call - death.model.lo,
  ])
  part(death, 'Contrôle encore nécessaire de l’appel à la dernière action', [
    last - call,
    last - call,
  ])
  const play = note(
    '405.0',
    'Traduction · ch. 405 et Livres · T. 38, p. 89–95, 149–158',
    'La lecture de la caméra, le trajet et la séquence de la cloison mènent à la transformation de l’émetteur. Le calcul s’arrête là. Les instructions et le passage de Nobunaga n’interviennent plus deux fois en sens opposés. La première demande précède la caméra d’au moins 32 secondes dans ce scénario.',
  )
  const look = note(
    '405.1',
    'Traduction · ch. 405 et Livres · T. 38, p. 156–158',
    'La mention des deux heures concerne l’huître déjà transformée. Bonolenov peut reconnaître le joueur pendant le commentaire. La caméra borne le regard seulement si l’on adopte l’ordre de Hunterpedia. Aucun déplacement de Bonolenov ne relie les niveaux 1 et 3 pendant cette donne.',
  )
  const cam = get('395.0')
  part(
    play,
    'Lecture de la caméra → transformation, trajet et dialogues compris',
    cam.connection.before,
  )
  time(
    look,
    'J12 · consultation de Hinrigh recalculée directement depuis la transformation',
    cam.model.lo,
    cam.model.hi,
  )
  for (const r of [play, look]) {
    const [, lo, hi] = r.second12.times[0]
    time(
      r,
      'J12 · scénario du casino, contrôle à partir de 11 h 45 et autonomie de 2 h ± 15 min',
      lo,
      hi,
    )
    r.model.lo = lo
    r.model.hi = hi
    r.model.steps.push(r.fourth12.text)
  }
  const maze = note(
    '406.0',
    'Livres · T. 38, p. 190–191 et traductions · ch. 404–406',
    'Phinks rappelle les dix minutes après le retour de Nobunaga. Le haut-parleur intervient pendant la fin de leur échange. On compte le message de 60 mots une seule fois, puis les 151 mots du trio avant le bureau. La variante ci-dessous place la limite des douze minutes à la réplique de Phinks, après une trentaine de mots, au lieu de la placer dès les retrouvailles.',
  )
  part(maze, 'Annonce puis réponse du trio, hors préambule et hors pensées', speech(60 + 151))
  const [, lo, hi] = maze.third12.times.at(-1)
  // Replace the 150-word approximation, keep the same walking assumptions.
  time(
    maze,
    'J12 · avec le dialogue sur Lynch, si le rappel de Phinks intervient avant 12 min d’absence comptées depuis le seuil',
    lo,
    hi - Math.floor(speech(30)[0]) + Math.ceil(speech(151)[1]) - 75,
  )
  const gun = note(
    '394.2',
    'Livres · T. 38, p. 81–85',
    'L’image du prince armé sépare deux moments de la réflexion sur sa conduite. Le dialogue suivant concerne l’apprentissage du Nen avec Theta à bord. Le faire commencer à l’heure de cet entraînement daterait le récit des soldats, pas le coup de feu à l’école.',
  )
  part(gun, 'Temps du cours de Theta imputable au tir ancien', [0, 0])
  const tape = note(
    '395.1',
    'Livres · T. 38, p. 104–105',
    'Le religieux et son interlocuteur discutent pendant que les enfants sont déjà dans le bâtiment. Kuroro explique après coup comment il a trouvé le dessin animé. Le générique est visible avant sa demande à Paku. On ne peut pas additionner la conversation des adultes, le défilement de la bande et le récit de cette manipulation.',
  )
  part(
    tape,
    'Reconnaissance du générique → première demande de service, environ 110 mots hors chanson',
    speech(110),
  )
  const show = note(
    '396.0',
    'Livres · T. 38, p. 120–123',
    'Les applaudissements accompagnent le dernier plan projeté. Les félicitations du religieux et la réponse de Kuroro ont lieu dehors. La marche vers Uvôguine suit le départ du religieux. L’imitation de Sarasa et le salut du public ne sont pas simultanés.',
  )
  part(show, 'Félicitations et réponse de Kuroro, environ 40 mots après la sortie', speech(40))
  const missing = note(
    '397.0',
    'Livres · T. 38, p. 126–130',
    'La répétition a lieu avant la découverte de l’absence. Sarasa est dispensée et cherche seule une cassette près de la forêt. Le véhicule roule pendant ce montage, sans que la rencontre soit montrée. Le quart d’heure avant la projection appartient au lendemain.',
  )
  part(missing, 'Temps à déduire du quart d’heure pour la recherche solitaire de la veille', [0, 0])
  const grave = note(
    '397.1',
    'Livres · T. 38, p. 142–145',
    'Après l’offre d’aide, les enfants discutent des risques puis Kuroro annonce sa résolution. Les trois années restent un délai futur. Le plan de la ville accompagne son discours. La durée calculée couvre uniquement la conversation dans les bois, sans les funérailles ni le saut d’âge.',
  )
  part(
    grave,
    'Demande de trois ans → résolution de Kuroro, environ 300 puis 160 mots',
    speech(300 + 160),
  )
}
