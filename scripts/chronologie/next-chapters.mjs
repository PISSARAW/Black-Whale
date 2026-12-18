import assert from 'node:assert/strict'

const sources = [
  '2024/11/18/hxh-407-negotiations/',
  '2024/11/23/hxh-408-negotiations-part-2/',
  '2026/09/28/hxh-409-negotiations-part-3/',
  '2026/10/12/hxh-410-negotiations-part-4/',
  '2026/06/26/hxh-411-announcement/',
  '2026/07/03/hxh-412-questions/',
  '2026/07/10/hxh-413-fealty/',
  '2026/07/17/hxh-414-friends/',
  '2026/07/24/hxh-415-veracious-fake/',
  '2026/07/31/hxh-416-declaration/',
  '2026/08/07/hxh-417-emergency/',
  '2026/08/21/hxh-418-supposition/',
  '2026/08/27/hxh-419-practice/',
  '2026/09/03/hxh-420-encounter/',
]

// English translation, spoken words only. Omit page notes, rules shown as
// exposition, names and inner monologues. Round outward once per segment.
const speech = (words, pause = 0) => [Math.floor(words / 3), Math.ceil(words / 2) + pause]
const plus = (a, b) => [a[0] + b[0], a[1] + b[1]]
const before = ([l, h]) => [-h, -l]
export function negotiation() {
  // Ch. 407 from the welcome, then ch. 408 until Morena starts her story.
  const rules = speech(1364 + 179, 300)
  const story = speech(1977, 300)
  // Ch. 409: the Tier 2 and 1 announcements overlap the negotiation.
  // The first 168 broadcast words precede the choice of Deal in this reading.
  const broadcast = speech(257)
  const deal = plus(speech(168), speech(253))
  const kiss = [Math.max(broadcast[0], deal[0]), Math.max(broadcast[1], deal[1]) + 60]
  const gate = plus(kiss, speech(392, 60))
  const yes = plus(gate, speech(375 + 14, 60))
  return {
    407.1: before(plus(rules, story)),
    '408.0': before(story),
    409.1: kiss,
    '409.0': gate,
    '410.0': yes,
  }
}

export function nextChapters(rows, edges) {
  const get = (id) => rows.get(id)
  function notes(chapter, items) {
    const url = 'https://voraciousdrake.wordpress.com/' + sources[chapter - 407]
    items.forEach((text, i) => {
      const r = get(chapter + '.' + i)
      assert(r && !r.sequence && text, r?.id)
      r.sequence = { url, text }
    })
  }
  notes(407, [
    'À 13 h, les soldats remontent à leur dernier contact, environ trente minutes plus tôt. Le passage devant Borksen et le départ du cortège à midi se situent à deux endroits différents.',
    'On part de l’accueil dans la cachette. Environ 1 364 mots jusqu’à la fin du chapitre, puis 179 avant le récit de Morena. Le transport et le réveil ne sont pas minutés.',
  ])
  notes(408, [
    'Du début du récit de Morena à la proclamation, environ 1 977 mots prononcés. On écarte les explications imprimées, les pensées de Borksen et les souvenirs racontés comme temps vécu.',
  ])
  notes(409, [
    'La première hypothèse du niveau 1 est rejetée. Après environ 392 mots depuis le baiser, la secousse conduit Borksen à proposer l’espace entre les niveaux 2 et 3. Morena confirme. Le choc ne donne pas une heure indépendante.',
    'La carte Marché précède le baiser. On teste 168 mots au haut-parleur puis 253 à la table. Pendant cet échange, les consignes des niveaux 2 et 1 se poursuivent. La diffusion entière fait environ 257 mots. On retient la plus longue des deux durées.',
  ])
  notes(410, [
    'Après la localisation, environ 375 mots précèdent la révélation de la carte. La première confirmation orale suit la dernière question de Morena, environ 14 mots plus tard. La fin de la manipulation est ultérieure.',
    'Le soldat rapporte trois disparitions successives. La chambre cachée voisine et la paroi des toilettes sont inspectées ensuite. La coupe depuis la table de Morena ne date pas la première disparition.',
    'Le rapport sur la fuite du troisième prince précède l’entretien au ministère. Les neuf heures et demie restantes sont une estimation de Benjamin, pas un nouveau cadran.',
  ])
  notes(411, [
    'Le cartouche de 8 h accompagne l’appel au ministère. Les horaires de 13 h et 14 h annoncés concernent deux étapes futures du transport.',
    'Même appel en 1001. La réponse de Benjamin puis l’accusé de réception tiennent dans les quelque 67 mots du dialogue, soit 22 à 34 secondes sans pause.',
    'La question de Kaiser sur le sommeil de Fugetsu suit la coupe. Le cartouche de 8 h situe la séquence mais ne synchronise pas cette question avec le téléphone.',
    'Sarahell échange avec Fukataki avant de partir. Il faut préserver le temps de rejoindre la 1014 et de se présenter au cours.',
    'La reprise de la formation est prévue à 9 h. Les échanges des dix-huit participants précèdent l’annonce de Kurapika sur Woble.',
    'Oito et le nourrisson sont dans la pièce attenante. Leur présence accompagne la séance sans ajouter de déplacement au temps de parole.',
  ])
  notes(412, [
    'Cinq heures avant 14 h 15 donne 9 h 15. Après les protestations et la réponse de Kurapika, environ 119 mots, il reporte le cours à 10 h.',
    'Le retour en arrière remonte à environ 48 heures avant la proclamation. On garde le J10 pour la discussion de Bill avec Kurapika et Oito.',
    'Le cartouche de 10 h concerne la 1014. Le salut de Beyond ouvre une autre scène. Le trajet du juge depuis la salle de cours ne figure pas dans le texte.',
  ])
  notes(413, [
    'Trente minutes avant la proclamation donne 13 h 45. La flamme signale le statut du prince et ne mesure pas le moment du décès physique.',
    'L’attaque est déjà lancée quand Halkenburg réfléchit dans la 1009. Sa pensée et la réaction de Benjamin peuvent coïncider.',
    'Benjamin ordonne de gagner la 1009 avant d’achever son raisonnement sur la contamination. Les six heures d’incubation ne correspondent pas au délai de l’intervention.',
    'Furykov explique sa marque avant les instructions de mobilisation. Le retour en arrière du chapitre 415 ne prolonge pas son explication.',
    'L’ordre distingue la préparation à 14 h de la proclamation à 14 h 15. La radio de Saquelle au chapitre 415 corrobore cette distinction.',
    'Heure ordonnée par Benjamin et confirmée au chapitre 416. Les annonces des chapitres 408, 409, 415 et 418 reprennent le même signal.',
  ])
  notes(414, [
    'Kanjidol compte cinq minutes avant la proclamation. Le repère de 14 h 10 situe le début de la séquence en 1007.',
    'Rice avertit Luzurus du danger. L’ordre de ne pas résister précède le constat de leur disparition au chapitre 415.',
    'Devant la 1009, les deux soldats prévoient de forcer le passage au signal. Leur attente ne doit pas être ajoutée après 14 h 15.',
    'Kurapika évoque ses amis, puis Oito mentionne un parent à la poste. La scène du chapitre 415 poursuit cette idée sans montrer l’envoi.',
  ])
  notes(415, [
    'Le cartouche indique mercredi J11 à 13 h 50 et annonce un écart de 25 minutes avec la loi martiale. Le calcul principal privilégie ce dernier écart, soit jeudi J12 à 13 h 50. La date imprimée reste une variante.',
    'Environ 285 mots sur le service postal et le code précèdent la demande à Babimyna. L’écriture et un échange inaudible ajoutent une durée inconnue. La remise des huit cartes ne prouve pas leur expédition.',
    'Camilla demande de couper le haut-parleur dès la diffusion. Sa confrontation avec Benjamin vient ensuite.',
    'Coventoba entend la répétition de l’alerte et pense à la pièce. Ce repère date sa réaction, pas son entrée dans la 1003.',
    'Le maintien du Zetsu pendant la sirène est repris au chapitre 418. Le tir dans la 1004 survient plus tard.',
    'Rihan menace les chercheurs puis exige le déplacement de Tubeppa. Il faut encore gagner la 1001 avant la confrontation du chapitre 417.',
    'La traduction ne donne pas de dialogue pour la sortie de Tyson. Le chapitre 417 confirme que Benjamin a aussi atteint Tyson. Le départ de la 1006 reste une hypothèse du catalogue.',
    'Ridge rapporte les ordres reçus et la disparition de Luzurus est déjà constatée. Le départ de Rice n’est pas montré ici.',
    'Seiko donne une instruction à propos de Fugetsu pendant son évacuation. Rien n’indique qu’elle se rende elle-même au ministère.',
    'Le cartouche indique 14 h et la radio annonce 14 h 15 au futur. Biscuit refuse de quitter l’espace de Nen. La mention 1003 contredit les personnages présents, qui identifient la 1013.',
    'Vingt minutes après la déclaration donne 14 h 35. Cet intervalle comprend les réactions montrées dans les autres suites.',
  ])
  notes(416, [
    'Le cartouche de 14 h 15 fixe la proclamation. L’ultimatum de trois secondes donne un délai pour obéir, sans imposer trois secondes complètes d’attente.',
    'Moswana intervient après les premiers tirs. Camilla et Benjamin échangent encore avant le départ vers la 1004.',
    'Pendant l’approche du groupe, Tserriednich donne ses consignes à Salkov. Ces deux trajets narratifs aboutissent à la même porte.',
    'Après l’entrée forcée, Benjamin interroge Danjin puis interrompt la provocation du prince. Le coup de feu est repris au début du chapitre 417 et du point de vue du prince au chapitre 418.',
  ])
  notes(417, [
    'Le tir d’ouverture reprend celui du chapitre 416. Les ordres et les gestes qui suivent sont postérieurs à ce tir unique.',
    'La présence conjointe de Tubeppa et Tyson nécessite leurs deux trajets et le retour de Benjamin. La plus tardive des trois arrivées commande la rencontre.',
    'Les soldats de la 1009 attendaient déjà devant la porte à 14 h 10. Seuls l’accès et la recherche restent à compter après le signal.',
    'Le réveil et la conversation dans la salle à manger suivent la découverte en 1009. Hunterpedia, ch. 417, rattache cette salle à la 1001. La sortie des deux hommes précède l’entretien avec les princes.',
    'Le passage de Zhang Lei précède la déclaration. Le rapport le racontant vient après. Sa formulation rappelle le chapitre 410, mais les ordres aux escadrons divergent.',
    'Benjamin envisage la procédure de succession. Les conditions juridiques qu’il énumère concernent l’avenir et ne mesurent pas la durée de son déplacement.',
  ])
  notes(418, [
    'Les 2,92 secondes sont un résultat d’exercice. Le déclenchement de la sirène termine la série d’essais avant l’arrivée de Benjamin.',
    'Le prince voit sa mort apparente. La prédiction décrit le même tir que les chapitres 416 et 417. Les dix secondes de vision ne s’ajoutent pas au temps de trajet.',
    'Les gardes valident les occupants et acceptent de différer le transfert. La veillée ne signifie pas que le prince attende réellement le départ du cercueil.',
    'Après le contrôle, il doit quitter la 1004 sous Zetsu. La voie A est son objectif, pas une position déjà atteinte au premier pas.',
  ])
  notes(419, [
    'Le prince mesure un rayon d’environ 36 mètres depuis l’activation. Il ne s’agit pas de la distance totale de la 1004 au casino.',
    'Les quatre premières victimes précèdent le test suivant. Les perceptions des survivants diffèrent du nombre de coups réels.',
    'Après le début de la nouvelle lecture, le récit marque 2, 5, 6, 7, 8 et 10 secondes. Ces repères sont cumulatifs. Le prince peut réactiver son pouvoir au dernier.',
    'Le verrouillage du niveau 1 répond à la crise dans le couloir. Il s’agit d’une alerte ultérieure à la déclaration générale.',
    'La fermeture de la passerelle impose le détour par le casino. Le prince pense à l’escalier en colimaçon avant d’entrer.',
  ])
  notes(420, [
    'Les victimes sont déjà au sol quand le prince arrive. Le moment de leur mort n’est pas celui de sa découverte.',
    'Le bruit du jeu puis la disparition de Hisoka précèdent son apparition derrière le prince. Ce jeu ne date pas la partie de cartes du chapitre 405.',
    'Le dialogue et la blessure appartiennent à la vision. La réaction de Hisoka observée ensuite ne nécessite pas une seconde attaque réelle.',
    'Le prince constate le blocage des issues et évalue ses réserves. Les itinéraires envisagés ne sont pas des déplacements accomplis.',
  ])

  const zero = get('413.5').lo
  const cards = negotiation()
  function simulate(id, { base, range, anchor, detail }) {
    const r = get(id)
    assert(!r.model)
    r.model = {
      lo: Math.max(r.lo, base + range[0]),
      hi: Math.min(r.hi, base + range[1]),
      anchor,
      steps: [detail],
    }
    assert(r.model.lo <= r.model.hi, id)
  }
  for (const id of ['409.1', '410.0'])
    simulate(id, {
      base: zero,
      range: cards[id],
      anchor: 'Proclamation à 14 h 15',
      detail: 'Même négociation que 409.0. Les attentes et les gestes ne sont pas chronométrés.',
    })
  // The scene clock is the opening caption shared with 415.0. The handover
  // is a later action, not an interval of presence for every witness.
  const start = get('415.0').lo
  const [fast, slow] = speech(285, 300)
  get('415.1').sequence.action = { lo: start + fast, hi: start + slow }
  get('415.1').sequence.text +=
    ' La simulation prévoit jusqu’à cinq minutes pour la rédaction et les gestes.'
  for (const id of Object.keys(cards)) {
    const r = get(id)
    r.model.steps.push(
      'Traduction anglaise à 2–3 mots/s. On teste jusqu’à 5 min de pauses par segment avant l’annonce et 1 min par segment après. Les pensées sont exclues.',
    )
    r.sequence.game = true
    r.tiers = ['2', '3']
  }
  const raid = [120, 900]
  const raidNote =
    'Deux minutes au minimum pour le passage chez Camilla et la marche. Fin avant 14 h 30 seulement si Benjamin tient son objectif de quinze minutes. Les consignes à Salkov se superposent à son approche.'
  simulate('416.0', {
    base: zero,
    range: [0, 59],
    anchor: 'Cartouche du chapitre 416',
    detail: 'Si le premier ordre de Benjamin à Camilla appartient à la minute de la proclamation.',
  })
  simulate('416.1', {
    base: zero,
    range: plus([0, 59], speech(84, 30)),
    anchor: 'Première confrontation en détention',
    detail:
      'Environ 84 mots entre l’ordre de ne plus bouger et le geste de Moswana. On réserve jusqu’à 30 s aux tirs et aux réactions.',
  })
  for (const id of ['416.3', '418.1'])
    simulate(id, { base: zero, range: raid, anchor: 'Tir unique dans la 1004', detail: raidNote })
  simulate('417.0', {
    base: zero,
    range: plus(raid, [0, 5]),
    anchor: 'Réaction au tir en 1004',
    detail:
      'Le premier commentaire de Benjamin suit immédiatement le tir dans cette lecture. Les quelque 168 mots avant l’ordre d’arrestation viennent ensuite.',
  })
  const gate = get('409.0'),
    room = get('415.9')
  gate.hi = get('410.0').hi
  room.lo = get('413.4').lo
  room.hi = zero - 1
  room.alternative =
    'Cartouche 1003, attribution à la 1013 par la présence de Biscuit, Vergei et Marayam.'
  for (const id of ['415.0', '415.1'])
    get(id).alternative =
      'Mercredi J11 selon la date imprimée, jeudi J12 si la scène précède la proclamation de 25 minutes.'
  for (const [a, b] of [
    ['409.1', '409.0'],
    ['409.0', '410.0'],
  ]) {
    edges.push([a, b])
    for (const id of [a, b]) (get(id).links ??= []).push('Ordre du jeu · ' + a + ' → ' + b)
  }
}
