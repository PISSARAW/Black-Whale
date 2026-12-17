export function reviewLaterDays({ entry, ref, h, model, get, step, relative }) {
  // J11. The attack and the later administration of the poison are different events.
  entry(
    '402.0',
    'À 6 h, la marque de Fugetsu est examinée. À 8 h 50, la tournée est terminée. Les étapes de préparation, l’ordre des portes et les attentes de Kaiser ne sont pas minutés. Le plan de 8 h en 1004 montre un exercice de Zetsu, pas la remise.',
    'Chapter_402',
  )
  ref('404.0', [h(13), 86399], {
    note: 'Kurapika se déplace vers la 1003 avec Oito et le bébé après 13 h pour examiner les pièces. L’émission quotidienne vers 13 h ne date pas leur arrivée.',
    source: 'Kurapika',
  })
  const ambush = model('404.1', [h(6, 45) + 41, h(6, 45) + 59 + 540], {
    anchor: '403.0 · portique à 6 h 45',
    note: 'Deux contrôles estimés à 15–180 s au total, couloir à 15–240 s, signes de Vict à 10–110 s puis tir à 1–10 s. Sans attente supplémentaire. Le retour sur l’embuscade au ch. 404 ne décrit pas une deuxième flèche.',
    source: 'Chapter_403',
  })
  ambush.lo = h(6, 45)
  ambush.hi = h(7, 50)
  ambush.why =
    'Après l’arrivée de Balsamilco à 6 h 45 et avant que Benjamin ne repense à son appel à 7 h 50.'
  ambush.people.push('vict')
  // J12. The duration of the sedative is not a clock.
  ref('404.2', [0, h(8) - 1], {
    note: 'Le corps de Halkenburg meurt en début de journée, avant l’appel sur les funérailles à 8 h. Les douze heures partent de l’administration du produit dans l’après-midi du J11, pas du tir matinal. Le sédatif ne donne pas une heure de réveil certaine.',
    source: 'Chapter_404',
  })
  model('404.3', [h(8), h(8) + 59], {
    anchor: '411.0 et 411.1',
    note: 'Si le briefing téléphonique sur le transfert à midi est celui que le ch. 411 reprend à 8 h, Benjamin reçoit le programme durant cette minute. Un appel préparatoire distinct reste possible.',
    source: 'Chapter_404',
  })
  get('404.3').why =
    'Préparation du cortège avant midi. L’identité des appels des chapitres 404 et 411 reste une hypothèse.'
  get('404.3').alternative =
    'Le ch. 404 place Benjamin en quartier VVIP et le catalogue le rattache à la 1001. Aucun numéro de pièce déduit du téléphone.'
  model('411.3', [h(8, 30), h(9) - 60], {
    anchor: '411.4 · cours à 9 h',
    note: 'Si Sarahell termine son déguisement et part pour la 1014 juste avant le cours, réserver 1 à 30 min pour les consignes, le chemin et les contrôles. Le projet de visite ne prouve pas une entrée.',
    source: 'Chapter_411',
  })
  step('411.5', '411.4', {
    min: 0,
    max: 959,
    note: 'Présence d’Oito et du bébé dans la chambre attenante pendant l’ouverture et le débat précédant le report. On retient l’ouverture et la minute de 9 h 15 en 412.0, sans dater leur arrivée.',
    source: 'Chapter_411',
  })
  entry(
    '412.2',
    'Cleapatro se rend chez Beyond. La demande faite à Kanzai au J10 et le report du cours au J12 n’indiquent pas la convocation du juge. Le nombre de plaintes ne donne pas la durée de la visite.',
    'Chapter_412',
  )
  relative('395.0', '395.0', {
    lo: 0,
    hi: 0,
    note: 'Origine à la consultation de la caméra. Hinrigh constate un écart de plusieurs heures entre les images enregistrées. Cet écart ne s’ajoute pas au visionnage. La réunion sur plan et l’arrivée de la Brigade sont séparées par des coupes.',
    source: 'Chapter_395',
  })
  // N = Nobunaga passing the threshold. Scene 398.2 starts a few seconds earlier.
  const n = '398.2'
  const op = (id, [lo, hi], note) => {
    const r = relative(id, n, { lo, hi, note, source: 'Chapter_400' })
    r.audit.offset.label = 'entrée de Nobunaga en 3101 vers le repaire'
  }
  op(
    '398.0',
    [-657, -425],
    'Inspection puis réception de Hinrigh et présentation de l’émetteur. Avant N, compter les deux extraits de 234–362 s et 191–295 s si le raccord du palier est continu.',
  )
  op(
    '398.1',
    [-295, -191],
    'Ken’i et Phinks restent dehors. Le passage de l’émetteur et la décision de Nobunaga précèdent N. La veille du couloir continue en parallèle.',
  )
  op(
    '398.2',
    [-15, -2],
    'Hinrigh est déjà de l’autre côté quand Nobunaga arrive. Les deux premiers gestes prennent 2 à 15 s avant N. Les détails de l’extrait utilisent ensuite la contrainte de retour.',
  )
  op(
    '398.3',
    [0, 240],
    'La surveillance est une hypothèse discutée après l’arrivée de Nobunaga et avant la laverie. Aucun trajet de Morena ne peut en être déduit.',
  )
  get('398.3').people = ['nobunaga-hazama', 'hinrigh-biganduffno']
  op(
    '399.0',
    [138, 240],
    'L’ouverture de la dernière porte raccorde la salle initiale à la laverie. Durée compatible avec le retour de Nobunaga dans la marge du témoignage.',
  )
  op(
    '399.1',
    [528, 666],
    'Début de l’expulsion de Nobunaga. Le repli de Hinrigh et la dissimulation de l’émetteur suivent. Leurs sorties ne sont pas simultanées.',
  )
  op(
    '400.0',
    [588, 720],
    'Moment ciblé ici, les retrouvailles. La recherche du signal a déjà commencé. Tome 38 p. 190, on mesure toute l’absence, contrairement à la lecture qui ajoute dix minutes après le retour.',
  )
  relative('405.0', '405.0', {
    lo: 0,
    hi: 0,
    note: 'Repère local au moment où Hisoka est visible à la machine. La durée de sa partie avant l’arrivée de Bonolenov et son maintien au casino jusqu’au ch. 420 sont inconnus.',
  })
  relative('405.1', '405.0', {
    lo: 0,
    hi: 5,
    note: 'Même plan de jeu. Bonolenov aperçoit le véritable Hisoka puis change aussitôt d’apparence. Tolérance de cinq secondes pour la réaction, pas pour le trajet depuis le cinéma.',
  })
  entry(
    '405.3',
    'Après le signal de 400.0, les Araignées parlent de la menace avant la visite à Tajao. Aucun délai de regroupement ne relie ce débat au cortège de midi.',
  )
  ref('405.4', [0, h(12, 40)], {
    note: 'Morena doit briefer Dogman et Sodom avant la capture de Borksen dans le cortège. Dernier contact vers 12 h 30, tolérance conventionnelle de 10 min si le plan précède ce passage.',
    source: 'Chapter_407',
  }).basis = 'Borne indicative'
  entry(
    '406.0',
    'Tajao mène Nobunaga vers la filière des déchets entre les niveaux 4 et 5. Les contrôles et la durée du retour au bureau après le repérage du signal ne sont pas connus.',
  )
  entry(
    '406.1',
    'Hinrigh retrouve Zakuro et reçoit la nouvelle. La découverte de Lynch au niveau 4 est postérieure au meurtre du J10. La mort et l’annonce ne forment pas une scène continue.',
  )
  ref('406.2', [h(12), h(13) - 1], {
    note: 'Le cortège part du niveau 3 à midi et le cercueil rejoint le niveau 2 avant 13 h. Cette borne vise Chrollo dans la foule au niveau 3 pendant le passage. Son temps de recherche après le départ du cortège reste ouvert.',
  })
  step('406.3', '406.2', {
    min: 0,
    max: 0,
    note: 'Si la pensée concernant les trésors accompagne l’usage du téléphone dans la foule, elle relève du même passage. La formulation du projet peut être antérieure.',
    source: 'Chapter_406',
  })
  // Card game. Keep 13:00 independent from the abduction. No dialogue count for unpublished volumes.
  const last = h(12, 20)
  for (const [id, note] of [
    [
      '407.1',
      'Dernier contact vers 12 h 30, avec une tolérance de dix minutes. Le signalement à 13 h n’est pas le réveil de Borksen. Transport et inconscience restent inconnus.',
    ],
    [
      '408.0',
      'Le récit des origines est prononcé à la table entre les règles et la déduction géographique. Les années racontées ne sont pas du temps de jeu.',
    ],
    [
      '409.0',
      'La déduction précède l’interruption par la proclamation de 14 h 15. Aucun changement de salle ni trajet physique vers le niveau 2.',
    ],
  ]) {
    const r = ref(id, [last, h(14, 15)], { note, source: 'Chapter_407' })
    r.basis = 'Dernier contact approximatif'
  }
  // Illustrative turn budgets are independent of the 13:00 missing-person report.
  step('409.0', '413.5', {
    min: -600,
    max: -10,
    note: 'Scénario de 10 s à 10 min pour les derniers échanges avant l’annonce. Aucun décompte de mots disponible.',
    source: 'Chapter_409',
  })
  step('408.0', '409.0', {
    min: -1800,
    max: -180,
    note: 'Si le récit et les réponses aux questions prennent 3 à 30 min sans interruption longue. Les pages originales manquent pour mesurer les tours.',
    source: 'Chapter_408',
  })
  step('407.1', '408.0', {
    min: -1200,
    max: -120,
    note: 'Si les règles et la première série de cartes prennent 2 à 20 min. Les temps de réflexion peuvent dépasser ce scénario.',
    source: 'Chapter_407',
  })
  // One broadcast, independent rooms. Do not accumulate successive reaction shots.
  step('415.3', '413.5', {
    min: 0,
    max: 59,
    note: 'Instant de l’annonce en 1003. Coventoba est déjà en poste à 14 h selon 413.4. C’est le constat de son attente qui est daté, pas son arrivée.',
    source: 'Chapter_415',
  })
  step('415.5', '413.5', {
    min: 0,
    max: 179,
    note: 'Si Rihan répercute la consigne dans les deux minutes après la minute de diffusion. La marche de Tubeppa vers la 1001 reste distincte.',
    source: 'Chapter_415',
  })
  step('415.6', '413.5', {
    min: 30,
    max: 659,
    note: 'Depuis la 1006, départ de Tyson après mise en place de l’escorte, de 30 s à 10 min après réception. Benjamin la reçoit en 417.1.',
    source: 'Chapter_415',
  })
  step('415.7', '413.5', {
    min: 0,
    max: 359,
    note: 'Kanjidol est déjà surpris par Ridge à 14 h 10. Maîtrise dans les cinq minutes après l’annonce si la confrontation se poursuit sans interruption.',
    source: 'Chapter_415',
  })
  step('415.8', '413.5', {
    min: 30,
    max: 659,
    note: 'Départ de Seiko de la 1011 vers les VVIP si les soldats la prennent en charge sous dix minutes. Ses ordres concernant Fugetsu ne la déplacent pas au Bureau.',
    source: 'Chapter_415',
  })
  step('415.9', '413.5', {
    min: 10,
    max: 359,
    note: 'L’ordre atteint la 1013. De 10 s à 5 min de délibération si la réponse est immédiate. Biscuit et Vergei refusent tout déplacement.',
    source: 'Chapter_415',
  })
  step('417.2', '413.5', {
    min: 10,
    max: 359,
    note: 'Yushohi et Chiyamasi sont devant la 1009 dès 14 h 10. Accès, contrôle et découverte en 10 s à 5 min après l’ordre, si la porte ne les retarde pas.',
    source: 'Chapter_417',
  })
  step('417.3', '417.2', {
    min: 60,
    max: 1200,
    note: 'Si le transport du corps occupé et le rassemblement avec Coventoba prennent 1 à 20 min. La salle à manger n’est pas identifiée. Cette hypothèse exige que Coventoba ait déjà quitté la 1003.',
    source: 'Chapter_417',
  })
  get('417.3').place = 'Salle à manger de détention · pièce et niveau à confirmer'
  step('417.4', '417.2', {
    min: 30,
    max: 1200,
    note: 'Heure du rapport de Chiyamasi si transmis 30 s à 20 min après la découverte. Zhang Lei avait emprunté le passage avant 14 h 15. Onior reste au niveau 1.',
    source: 'Chapter_417',
  })
  get('417.4').title =
    'Chiyamasi signale la fuite antérieure de Zhang Lei par le passage privé d’Onior.'
  step('417.5', '410.2', {
    min: -300,
    max: 300,
    note: 'Si le projet est formulé pendant la confrontation du Bureau judiciaire, 40 min environ après la proclamation, avec une marge de cinq minutes. Le plan peut avoir été conçu plus tôt.',
    source: 'Chapter_417',
  })
  get('417.5').people = ['prince-benjamin']
}
