import { propagate } from './constraints.mjs'
import assert from 'node:assert/strict'

// Fixed cohort from ec3defcd2. A review concerns the start of the named excerpt.
// A path with a missing delay is restarted as a relative sequence, never at midnight.
export function review(rows) {
  const get = (id) => {
    assert(rows.has(id), id)
    return rows.get(id)
  }
  const cohort = [...rows.values()].filter((r) => {
    const t = r.model ?? r
    return t.hi - t.lo > 3600
  })
  assert.equal(cohort.length, 123)
  const deltas = []
  const targets = new Set(cohort.map((r) => r.id))
  const h = (hour, minute = 0) => hour * 3600 + minute * 60
  const hp = 'Timeline'
  function entry(id, note, source = hp) {
    const r = get(id)
    assert(targets.has(id) && !r.audit, id)
    r.audit = { note, source, previous: [r.lo, r.hi], kind: r.day ? 'open' : 'past' }
    return r
  }
  function ref(id, lo, hi, note, source = hp) {
    const r = entry(id, note, source)
    r.lo = Math.max(r.lo, lo)
    r.hi = Math.min(r.hi, hi)
    assert(r.lo <= r.hi, id)
    r.audit.kind = r.hi - r.lo <= 3600 ? 'bound' : 'open'
    r.basis = 'Recoupement'
    return r
  }
  function model(id, lo, hi, anchor, note, source = hp, steps = []) {
    const r = get(id).audit ? get(id) : entry(id, note, source)
    assert(!r.model, id)
    if (r.audit.note !== note) r.audit.note += ' ' + note
    r.model = { lo: Math.max(lo, r.lo), hi: Math.min(hi, r.hi), anchor, steps: [...steps, note] }
    assert(r.model.lo <= r.model.hi, id)
    r.audit.kind = 'scenario'
    return r
  }
  function step(id, parent, min, max, note, source = hp) {
    const p = get(parent),
      base = p.model ?? p
    assert(p.day === get(id).day && min <= max && base.hi - base.lo < 86399, id)
    deltas.push([parent, id, min, max, note])
    return model(id, base.lo + min, base.hi + max, parent, note, source, [
      ...(p.model?.steps ?? []),
      parent + ' → ' + id + ' · décalage entre débuts de ' + min + ' à ' + max + ' s.',
    ])
  }
  function next(id, parent, min, max, note, source = hp) {
    const t = get(parent).reading
    return step(id, parent, t.min + min, t.max + max, note, source)
  }
  function relative(id, origin, lo, hi, note, source = hp) {
    const r = entry(id, note, source)
    assert.equal(r.day, get(origin).day, id)
    r.audit.kind = 'relative'
    r.audit.offset = { origin, lo, hi }
    return r
  }
  function local(id, parent, min, max, note, source = hp) {
    const p = get(parent),
      o = p.audit.offset,
      t = p.reading
    return relative(id, o.origin, o.lo + t.min + min, o.hi + t.max + max, note, source)
  }
  function correct(id, title, place, people, reason) {
    const r = get(id)
    r.alternative = reason
    Object.assign(r, { title, place, people })
  }
  // Day 1. Count back from the discovery, not from the time of the radio message.
  const found = get('359.4').model
  model(
    '359.2',
    found.lo - 600,
    found.hi - 60,
    '359.4',
    'Kurapika et Oito quittent la fête avant la découverte dans le secteur de la 1014. Scénario de retour direct en 1 à 10 min, sortie et contrôles compris. Les quinze minutes sans nouvelles des gardes ne mesurent pas ce trajet.',
    'Chapter_359',
  )
  next(
    '359.3',
    '359.2',
    0,
    10,
    'Les jumelles s’éloignent ensemble puis Kacho baisse la voix. Le relevé du banquet couvre 25 à 55 s. Jusqu’à 10 s de pause à la porte, en parallèle du retour de Kurapika.',
    'Chapter_359',
  )
  ref(
    '363.1',
    h(12),
    h(16) - 63,
    'Camilla parle à Nasubi à la réception avant le dîner avec Duazul en 1002 à 16 h. Le dialogue prend au moins 63 s. La distance et le temps passé avec le roi après la question manquent.',
    'Chapter_363',
  )
  const radio = get('362.3').reading.clock[4]
  model(
    '362.0',
    radio[0],
    radio[1] + 1200,
    '360.0 / 362.3',
    'Si Luzurus consulte Basho dans les vingt minutes de l’alerte radio. Le plan de 16 h confirme le lieu, sans prouver que la discussion est la même. La borne de 14 h du catalogue reste appliquée.',
    'Chapter_362',
  )
  model(
    '362.1',
    radio[0],
    radio[1] + 1200,
    '360.0 / 362.3',
    'Si la question de Tyson à Izunavi fait suite à la même alerte dans les vingt minutes. Aucun trajet depuis la 1007, les deux réactions sont indépendantes.',
    'Chapter_362',
  )
  entry(
    '362.2',
    'La fête de Salé-Salé continue à 16 h en 1008. Le plan de 2 à 6 s ne montre ni réception de l’appel ni arrivée d’un témoin commun aux autres suites.',
    'Chapter_362',
  )
  entry(
    '362.4',
    'Halkenburg retrouve ses gardes à terre avant son propre réveil à 16 h. Soustraire les 2 à 6 s du plan oublierait toute la perte de conscience.',
    'Chapter_362',
  )
  model(
    '363.0',
    h(14),
    h(14, 30),
    '361.0 · bilan à 14 h',
    'Si Slakka rapporte le bilan à Zhang Lei sous une demi-heure. Le rapport mentionne les interrogatoires. Il précède les démarches auprès de la 1014, mais la transmission peut avoir attendu.',
    'Chapter_363',
  )
  const insect = get('367.1').reading
  const [a, b] = insect.offsets[7]
  model(
    '367.1',
    get('368.0').model.lo - 4200 - Math.ceil(b + 3),
    get('368.0').model.hi - 3600 - Math.floor(a),
    '368.0 et ch. 368',
    'Oito active Little Eye pendant le geste de Bill, 52 à 84 s après le début du relevé. On remonte de 60 à 70 min depuis la 1012 pour la reconnaissance de la 1013. Seul le dépassement d’une heure est indiqué.',
    'Chapter_368',
  )
  step(
    '367.0',
    '367.1',
    -206,
    -113,
    'Retour en 1014 et explications de Kurapika jusqu’au bruit. On retranche 113 à 176 s et au plus 30 s si le cafard est le même sans interruption.',
    'Chapter_367',
  )
  model(
    '368.2',
    get('368.1').model.lo + 22,
    get('368.1').model.hi + 900,
    '368.1',
    'Si l’alerte d’Oito, la vérification en 1012 et la nouvelle à Hanzo et Biscuit prennent ensemble entre 22 s et 15 min. Une attente des résultats de l’enquête invaliderait cette borne.',
    'Chapter_368',
  )
  ref(
    '368.4',
    h(16),
    86399,
    'Theta forme déjà le prince à 16 h. Sa demande sur la durée de formation est située dans la soirée. La coupe depuis la 1014 ne prouve aucun synchronisme avec la chute de Kurapika.',
    'Chapter_368',
  )
  // Day 2. Split the lesson at the cut instead of running the speech clock through it.
  const lesson = ref(
    '371.0',
    h(9, 45),
    h(9, 45) + 59,
    'Le cartouche du tome 36 p. 8 date l’objection sur les armes. Pendant le délai, Kurapika vérifie Loberry. La décision et les mains fermées relèvent de la reprise à 10 h. La fin à 12 h 30 est un autre repère.',
  )
  lesson.title =
    'À 9 h 45, Kurapika répond sur les armes. Il examine ensuite Loberry et reprend le cours à 10 h.'
  lesson.reading.clock = lesson.reading.offsets.map(([l, u, x, y], i, all) =>
    i < 4
      ? [lesson.lo + Math.floor(l), lesson.hi + Math.ceil(u + y)]
      : i < 28
        ? [lesson.lo + Math.floor(l), h(10) - 1]
        : [h(10) + Math.floor(l - all[28][0]), h(10) + 59 + Math.ceil(u + y - all[28][1])],
  )
  entry(
    '371.1',
    'Le défi devant le réfectoire et les recherches du lendemain impliquent la même Brigade. Les coups sont élidés et aucune communication ne lie Buor au cours de 9 h 45.',
    'Chapter_371',
  ).place = 'Tier 5 - couloir du grand réfectoire'
  entry(
    '371.2',
    'Le recueillement de Nasubi suit la mort de Momoze, mais sa durée et le transfert du corps manquent. La minute de silence de Halkenburg en 1009 est une cérémonie différente.',
    'Chapter_371',
  )
  relative(
    '373.0',
    '373.0',
    0,
    0,
    'Origine locale au début de la confrontation en 1002. Les aveux de Tuffdy à 10 h 01 et l’audience du lendemain ne datent pas la visite du soir.',
  )
  local(
    '373.1',
    '373.0',
    0,
    0,
    'La chute de Camilla et la réaction de sa bête se suivent dans le même bureau. La durée du tir est déjà incluse.',
  )
  local(
    '373.2',
    '373.1',
    0,
    0,
    'Départ de la 1002 après la résurrection. La marche et le contrôle de la 1001 sont déjà dans le relevé de 97 à 287 s. Aucun second trajet ajouté.',
  )
  entry(
    '375.0',
    'Le salut de Tyson et la lecture d’Izunavi se passent en 1006. Ni le petit déjeuner de Zhang Lei ni le cours de 9 h ne sont visibles depuis cette pièce.',
    'Chapter_375',
  )
  ref(
    '375.1',
    h(1, 30),
    h(9),
    'Hanzo apprend la situation en 1014 vers 1 h 30 puis retrouve le groupe en 1013. Belerainte doit regagner le cours de 9 h si cette vérification le précède. Le réveil du double ne mesure pas la nuit.',
  )
  entry(
    '377.0',
    'Le projet de concert suit la remise du dispositif à Melody. Les jumelles répètent bien avant le récital du J8. Sa durée de trois minutes ne date pas la préparation.',
    'Chapter_377',
  )
  relative(
    '377.1',
    '377.1',
    0,
    0,
    'Origine au réfectoire du niveau 5. Les affectations connues à 10 h au J4 sont trop tardives pour retrouver le début de la réunion.',
  )
  local(
    '377.2',
    '377.1',
    0,
    30,
    'Chrollo, Shizuku et Bonolenov partent ensemble au terme de la réunion. Marge de sortie de 0 à 30 s. La conversation suivante a lieu en marchant.',
  )
  ref(
    '378.0',
    0,
    get('378.1').hi,
    'Contagion doit précéder les victimes nécessaires au pouvoir de Luini, puis la scène de l’entrepôt. Le nombre de victimes ne donne aucun débit de meurtres. J4 reste hypothétique.',
  )
  const briefing = get('380.0').reading,
    cashew = get('379.1').reading
  model(
    '380.0',
    h(10) - briefing.max - 1200,
    h(10) - briefing.min - 60,
    '380.2 · balayage à 10 h',
    'Hypothèse de 1 à 20 min entre les dernières consignes et le début du contrôle. Retrancher en plus les 222 à 336 s de réunion. Mizaistom n’a pas à rejoindre chaque patrouille.',
  )
  step(
    '379.1',
    '380.0',
    -cashew.max - 1200,
    -cashew.min - 60,
    'Cashew et Mizaistom aux sanitaires puis réunion du niveau 3. Retrancher l’entretien et 1 à 20 min pour le chemin et la convocation. Une réunion différée reste possible.',
  )
  for (const id of ['384.1', '384.2'])
    step(
      id,
      '384.0',
      300,
      514,
      id === '384.1'
        ? 'Si le service d’Onior est contemporain de la fin de la réunion de Wang. 300 à 455 s de discussion et 59 s pour le cadran. Aucun déplacement de Wang.'
        : 'Si le plan de Brocco Li est parallèle au service chez Onior. La durée de 1 à 5 s du premier plan ne s’ajoute pas. Les intérieurs sont distincts.',
      'Chapter_384',
    )
  step(
    '384.3',
    '384.0',
    300,
    1414,
    'Hypothèse de montage dans le quart d’heure suivant la réunion. Theta et le prince ne se déplacent pas depuis le niveau 5. Le mot « demain » établit seulement la veille de l’exercice.',
    'Chapter_384',
  )
  relative(
    '382.0',
    '382.0',
    0,
    0,
    'Entrée au contrôle du roi. Hunterpedia propose le matin du J6 et le catalogue le J8. Les quatre jours d’attente ne fournissent pas l’heure de convocation.',
  )
  local(
    '382.1',
    '382.0',
    0,
    0,
    'La balle est interceptée à la fin de la première séquence, sans délai de réaction humain ajouté.',
  )
  local(
    '382.2',
    '382.1',
    60,
    900,
    'De chez Nasubi à la zone de la 1009, compter 1 à 15 min uniquement dans le scénario de retour direct. La durée du contrôle et l’attente dans la suite sont inconnues.',
  )
  local(
    '382.3',
    '382.2',
    0,
    0,
    'La formation se constitue puis la flèche part vers Shikaku. Pas de temps de vol mesurable séparément.',
  )
  const shot = get('382.3').audit.offset
  relative(
    '382.6',
    '382.0',
    shot.lo - 6,
    shot.hi + 14,
    'Kurapika reconnaît la deuxième poussée en 1014. On teste une perception entre les six dernières secondes de préparation et la fin des quatorze secondes de tir, sans déplacement physique.',
  )
  entry(
    '382.4',
    'Yushohi annonce le résultat au chevet. L’absence de Salé-Salé au banquet de 20 h ne fixe pas le décès. Hunterpedia propose la nuit du J6 et le catalogue le J8.',
  ).alternative = 'Jour du décès incertain. Le changement de garde du J5 précède les deux lectures.'
  // Day 9. Radio report and observations are different points of view.
  const ben = ['prince-benjamin', 'balsamilco-might']
  correct(
    '389.0',
    'Kanjidol rapporte à Benjamin et Balsamilco le suicide devant la 1007.',
    'Tier 1 - résidence de Benjamin · VVIP',
    [...ben, 'kanjidol'],
    'Ch. 389. Les personnes citées dans le rapport sont en 1007 lors du tir, pas à la réunion de 10 h.',
  )
  correct(
    '389.1',
    'Benjamin et Balsamilco ressentent la quatrième secousse et contactent Vict.',
    'Tier 1 - résidence de Benjamin · appel à Vict',
    ben,
    'La fiche antérieure plaçait le groupe en 1007. Vict est à distance. Le même signal est ressenti en 1014 en 388.3.',
  )
  get('389.1').why =
    'J10 à 11 h 30. Ch. 389 et Hunterpedia, Benjamin Hui Guo Rou. Vict signale une attaque, puis le contact est rompu.'
  get('389.0').why =
    'J9 à 10 h. Le récit de Kanjidol est rétrospectif. La durée du récit ne se soustrait pas à 10 h pour dater le suicide.'
  entry(
    '386.1',
    'Kaiser protège Melody au niveau 2 après la fuite du J8. Ni elle ni son escorte ne prennent part au rapport de 10 h. L’heure de convocation manque.',
  )
  const report = get('389.0').lo
  const post = get('386.5').reading
  model(
    '386.5',
    report - 1200 - post.max,
    report + 59 - 60 - post.min,
    '389.0',
    'Début des réactions en 1007. En remontant depuis le rapport de Kanjidol à 10 h, retrancher les 39 à 68 s montrées et 1 à 20 min au total pour le premier signalement, la convocation et le trajet vers Benjamin. Une attente plus longue avancerait le tir.',
    'Chapter_389',
  )
  step(
    '386.3',
    '386.5',
    -26,
    -12,
    'De la sonnette au tir, 12 à 26 s. La première réaction de la 1007 suit immédiatement le coup de feu.',
    'Chapter_386',
  )
  step(
    '386.4',
    '386.3',
    -26,
    -17,
    'Basho et Luzurus perçoivent la montée de Nen 17 à 26 s avant la sonnette. L’approche de Shikaku est simultanée.',
    'Chapter_386',
  )
  step(
    '386.6',
    '386.4',
    -3,
    3,
    'Même troisième secousse en 1014 et en 1007. Tolérance de perception de trois secondes. La négociation se poursuit après le tir.',
    'Chapter_386',
  )
  entry(
    '386.2',
    'L’examen de Sumidori précède le déplacement du corps de Shikaku. L’expérience et le consentement ne mesurent pas l’attente avant le test. Hunterpedia envisage déjà le J7 pour les hypothèses, contre J9 au catalogue.',
  ).alternative = 'Le rapport du J9 borne la fin de la série, pas le jour du premier examen.'
  entry(
    '386.7',
    'Salkov parle à Danjin du réveil de Theta la veille. Le Zetsu chronométré à 19 h 35 relève du J8 et ne donne pas l’heure de cette nouvelle séance.',
    'Chapter_386',
  )
  next(
    '388.0',
    '386.6',
    60,
    900,
    'Si la première démonstration suit directement les consignes collectives, ajouter 1 à 15 min pour choisir le candidat et préparer la chambre. Les tests ultérieurs ne sont pas inclus.',
    'Chapter_388',
  )
  step(
    '388.1',
    '388.0',
    0,
    120,
    'Oito est déjà dans la chambre attenante. Fenêtre de sa présence montrée pendant les deux premières minutes du test, sans compter un nouveau trajet.',
    'Chapter_388',
  )
  entry(
    '388.2',
    'Maor doit achever son propre test puis retourner auprès de Tubeppa. L’ordre des candidats et la durée de son retour ne sont pas établis. La quatrième secousse date le plan suivant au J10.',
  )
  // J10. The same coin is shown three times, with the time supplied by ch. 402.
  entry(
    '389.3',
    'Izunavi et le garde rejoignent la surprise de Tyson indépendamment du couloir judiciaire. Aucune invitation horaire ni personnage commun avec l’appel de 11 h 30.',
    'Chapter_389',
  )
  entry(
    '389.4',
    'La surveillance de Camilla et la réunion des démunis sont deux lieux différents. Les cibles des malédictions ne sont pas physiquement présentes. Le cours de Sarahell est au J12.',
    'Chapter_389',
  )
  const coin = ref(
    '389.5',
    h(13, 30),
    h(13, 30) + 59,
    'Le ch. 402 date le rapport de Tenftory en 1003. Coventoba observe la récompense et la valeur de sa propre pièce. Le créneau date le rapport, pas chaque gros plan.',
    'Chapter_402',
  )
  coin.title = 'Tenftory fait son rapport à Zhang Lei. Coventoba observe la pièce en 1003.'
  next(
    '390.0',
    '389.5',
    0,
    0,
    'Même pièce entre les chapitres. On ne compte pas le gros plan deux fois. Sans ellipse, la vérification suit les 47 à 74 s de la remise.',
    'Coventoba',
  )
  next(
    '390.1',
    '390.0',
    30,
    1200,
    'Si Zhang Lei sort après l’examen de la pièce, prévoir 30 s à 20 min pour réunir l’escorte avant la marche. Le contrôle visible appartient déjà à la scène.',
    'Chapter_390',
  )
  next(
    '390.2',
    '390.1',
    15,
    600,
    'Scénario de transmission immédiate par Onior après la visite, de 15 s à 10 min. L’ordre parvient aux Xi-Yu du niveau 4. Le prince ne descend pas. Un ordre différé décale toute la recherche.',
    'Chapter_390',
  )
  next(
    '390.3',
    '390.2',
    60,
    600,
    'Compter de 1 à 10 min du bureau du niveau 4 à l’escalier du niveau 3. La descente visible et l’approche du restaurant suivent.',
    'Chapter_390',
  )
  next(
    '390.4',
    '390.3',
    0,
    5,
    'Au comptoir, Hinrigh envoie Lynch et Zakuro interroger le client. Le combat ne retarde pas le départ parallèle de Hinrigh.',
    'Chapter_390',
  )
  step(
    '390.5',
    '390.4',
    0,
    15,
    'Hinrigh bifurque au moment de la consigne au duo, à quinze secondes près. Les soldats lui barrent la route.',
    'Chapter_390',
  )
  next(
    '391.0',
    '390.5',
    0,
    60,
    'Les serpents et la projection des soldats raccordent les deux tomes. Marge d’une minute pour la coupe. Le relevé se poursuit ensuite à C31.',
    'Chapter_391',
  )
  step(
    '391.1',
    '391.0',
    1,
    30,
    'Au début du chapitre, consignes puis départ du duo. Le chat-caméra et le sang de Zakuro sont deux recherches parallèles.',
    'Chapter_391',
  )
  relative(
    '392.0',
    '392.0',
    0,
    0,
    'Nouvelle origine au signal de la goutte. La recherche de Zakuro entre 391.1 et Hanal est sans durée. Il serait injustifié de prolonger l’horloge de C31.',
    'Chapter_392',
  )
  local(
    '392.1',
    '392.0',
    0,
    120,
    'Après Hanal, Lynch et Zakuro reprennent leur marche. Jusqu’à deux minutes ajoutées si la silhouette est repérée dans la même galerie.',
    'Chapter_392',
  )
  relative(
    '392.2',
    '392.2',
    0,
    0,
    'Origine au bureau des Cha-R. Luini se manifeste au niveau 5. Le combat de Lynch au niveau 3 ne produit aucun signal entendu ici.',
    'Chapter_392',
  )
  local(
    '393.2',
    '392.2',
    0,
    0,
    'Même ouverture dans la paroi. Luini termine sa proposition et Nobunaga frappe. Wang connaît le décès au plus tard au ch. 394.',
    'Chapter_393',
  )
  entry(
    '405.2',
    'Flashback entre le contre de 392.1 et le réveil de 393.0. Bonolenov prend l’apparence de Zakuro, tue Lynch puis l’imite. Le temps des pertes de connaissance manque. Le niveau du corps retrouvé ne localise pas tous les gestes.',
  ).place = 'Tier 3 · rencontre initiale → lieu du meurtre incertain → corps retrouvé au niveau 4'
  get('405.2').tiers = ['3', '4']
  relative(
    '393.0',
    '393.0',
    0,
    0,
    'Nouvelle origine au réveil de Zakuro. La « Lynch » qui lui répond est Bonolenov. Le coup et le réveil sont séparés par la séquence 405.2.',
  )
  get('393.0').title =
    'Zakuro reprend connaissance. Bonolenov imite Lynch et lui indique le cinéma.'
  get('393.0').people = ['zakuro-custard', 'bonolenov-ndongo']
  local(
    '393.1',
    '393.0',
    60,
    900,
    'Si Zakuro contacte immédiatement Hinrigh, prévoir 1 à 15 min pour joindre le cinéma, changer d’apparence et trouver le rang. L’attente du faux Hisoka n’est pas montrée.',
  )
  get('393.1').people = ['bonolenov-ndongo', 'hinrigh-biganduffno']
  get('393.1').title = 'Hinrigh rejoint Bonolenov déguisé en Hisoka dans la salle de cinéma.'
  relative(
    '393.3',
    '393.3',
    0,
    0,
    'Wang et Maizan peuvent déjà marcher pendant le cinéma. La jonction avec Hinrigh est postérieure à 393.1. Maizan disparaît avant que le couteau soit lancé.',
    'Chapter_393',
  )
  local(
    '394.0',
    '393.3',
    30,
    180,
    'Le vieil homme discute, Hinrigh lance le couteau et l’apparition se dissipe. Hypothèse de 30 à 180 s avant que Tassi ne s’avance pour récupérer la lame. Maizan est entré séparément.',
    'Chapter_394',
  )
  local(
    '394.1',
    '394.0',
    0,
    1,
    'Si le transfert est instantané à une seconde près, Tassi apparaît derrière une autre porte. Bille frappe après le regard et la question. Aucun trajet par escalier.',
    'Chapter_394',
  )
  get('394.1').people = ['tassi', 'bille', 'matvere']
  get('394.1').place = 'Tier 2 supposé · arrivée devant la porte → salle de traitement'
  relative(
    '400.1',
    '400.1',
    0,
    0,
    'Origine à la discussion avec Kaiser. Le changement de lieu et la préparation des escortes empêchent de reprendre l’heure des Xi-Yu.',
  )
  local(
    '400.2',
    '400.1',
    0,
    300,
    'Échange et séparation puis visite de la chambre de Fugetsu, si le changement de salle prend au plus cinq minutes. Les essais passés ne se rejouent pas.',
  )
  local(
    '400.3',
    '400.2',
    30,
    600,
    'Si Kaiser fait partir les escortes dans les dix minutes, au moins 30 s de mise en place. Le croisement précède l’entretien de dix minutes avec Zhang Lei. La pièce offerte ne prouve pas une sortie directe de chez Onior.',
  )
  entry(
    '412.1',
    'Souvenir situé environ deux jours avant la proclamation. Oito parle à Bill et Kurapika hors de la présence des élèves. Aucun lien démontré avec l’entrevue de Longhi à 11 h 45.',
    'Chapter_412',
  )
  // J11. The attack and the later administration of the poison are different events.
  entry(
    '402.0',
    'À 6 h, la marque de Fugetsu est examinée. À 8 h 50, la tournée est terminée. Les étapes de préparation, l’ordre des portes et les attentes de Kaiser ne sont pas minutés. Le plan de 8 h en 1004 montre un exercice de Zetsu, pas la remise.',
    'Chapter_402',
  )
  ref(
    '404.0',
    h(13),
    86399,
    'Kurapika se déplace vers la 1003 avec Oito et le bébé après 13 h pour examiner les pièces. L’émission quotidienne vers 13 h ne date pas leur arrivée.',
    'Kurapika',
  )
  const ambush = model(
    '404.1',
    h(6, 45) + 41,
    h(6, 45) + 59 + 540,
    '403.0 · portique à 6 h 45',
    'Deux contrôles estimés à 15–180 s au total, couloir à 15–240 s, signes de Vict à 10–110 s puis tir à 1–10 s. Sans attente supplémentaire. Le retour sur l’embuscade au ch. 404 ne décrit pas une deuxième flèche.',
    'Chapter_403',
  )
  ambush.lo = h(6, 45)
  ambush.hi = h(7, 50)
  ambush.why =
    'Après l’arrivée de Balsamilco à 6 h 45 et avant que Benjamin ne repense à son appel à 7 h 50.'
  ambush.people.push('vict')
  // J12. The duration of the sedative is not a clock.
  ref(
    '404.2',
    0,
    h(8) - 1,
    'Le corps de Halkenburg meurt en début de journée, avant l’appel sur les funérailles à 8 h. Les douze heures partent de l’administration du produit dans l’après-midi du J11, pas du tir matinal. Le sédatif ne donne pas une heure de réveil certaine.',
    'Chapter_404',
  )
  model(
    '404.3',
    h(8),
    h(8) + 59,
    '411.0 et 411.1',
    'Si le briefing téléphonique sur le transfert à midi est celui que le ch. 411 reprend à 8 h, Benjamin reçoit le programme durant cette minute. Un appel préparatoire distinct reste possible.',
    'Chapter_404',
  )
  get('404.3').why =
    'Préparation du cortège avant midi. L’identité des appels des chapitres 404 et 411 reste une hypothèse.'
  get('404.3').alternative =
    'Le ch. 404 place Benjamin en quartier VVIP et le catalogue le rattache à la 1001. Aucun numéro de pièce déduit du téléphone.'
  model(
    '411.3',
    h(8, 30),
    h(9) - 60,
    '411.4 · cours à 9 h',
    'Si Sarahell termine son déguisement et part pour la 1014 juste avant le cours, réserver 1 à 30 min pour les consignes, le chemin et les contrôles. Le projet de visite ne prouve pas une entrée.',
    'Chapter_411',
  )
  step(
    '411.5',
    '411.4',
    0,
    600,
    'Présence d’Oito et du bébé dans la chambre attenante pendant l’ouverture et le débat précédant le report. On retient les dix premières minutes du scénario 412.0, sans dater leur arrivée.',
    'Chapter_411',
  )
  entry(
    '412.2',
    'Cleapatro se rend chez Beyond. La demande faite à Kanzai au J10 et le report du cours au J12 n’indiquent pas la convocation du juge. Le nombre de plaintes ne donne pas la durée de la visite.',
    'Chapter_412',
  )
  relative(
    '395.0',
    '395.0',
    0,
    0,
    'Origine à la consultation de la caméra. Hinrigh constate un écart de plusieurs heures entre les images enregistrées. Cet écart ne s’ajoute pas au visionnage. La réunion sur plan et l’arrivée de la Brigade sont séparées par des coupes.',
    'Chapter_395',
  )
  // N = Nobunaga passing the threshold. Scene 398.2 starts a few seconds earlier.
  const n = '398.2'
  const op = (id, lo, hi, note) => {
    const r = relative(id, n, lo, hi, note, 'Chapter_400')
    r.audit.offset.label = 'entrée de Nobunaga en 3101 vers le repaire'
  }
  op(
    '398.0',
    -657,
    -425,
    'Inspection puis réception de Hinrigh et présentation de l’émetteur. Avant N, compter les deux extraits de 234–362 s et 191–295 s si le raccord du palier est continu.',
  )
  op(
    '398.1',
    -295,
    -191,
    'Ken’i et Phinks restent dehors. Le passage de l’émetteur et la décision de Nobunaga précèdent N. La veille du couloir continue en parallèle.',
  )
  op(
    '398.2',
    -15,
    -2,
    'Hinrigh est déjà de l’autre côté quand Nobunaga arrive. Les deux premiers gestes prennent 2 à 15 s avant N. Les détails de l’extrait utilisent ensuite la contrainte de retour.',
  )
  op(
    '398.3',
    0,
    240,
    'La surveillance est une hypothèse discutée après l’arrivée de Nobunaga et avant la laverie. Aucun trajet de Morena ne peut en être déduit.',
  )
  get('398.3').people = ['nobunaga-hazama', 'hinrigh-biganduffno']
  op(
    '399.0',
    138,
    240,
    'L’ouverture de la dernière porte raccorde la salle initiale à la laverie. Durée compatible avec le retour de Nobunaga dans la marge du témoignage.',
  )
  op(
    '399.1',
    528,
    666,
    'Début de l’expulsion de Nobunaga. Le repli de Hinrigh et la dissimulation de l’émetteur suivent. Leurs sorties ne sont pas simultanées.',
  )
  op(
    '400.0',
    588,
    720,
    'Moment ciblé ici, les retrouvailles. La recherche du signal a déjà commencé. Tome 38 p. 190, on mesure toute l’absence, contrairement à la lecture qui ajoute dix minutes après le retour.',
  )
  relative(
    '405.0',
    '405.0',
    0,
    0,
    'Repère local au moment où Hisoka est visible à la machine. La durée de sa partie avant l’arrivée de Bonolenov et son maintien au casino jusqu’au ch. 420 sont inconnus.',
  )
  relative(
    '405.1',
    '405.0',
    0,
    5,
    'Même plan de jeu. Bonolenov aperçoit le véritable Hisoka puis change aussitôt d’apparence. Tolérance de cinq secondes pour la réaction, pas pour le trajet depuis le cinéma.',
  )
  entry(
    '405.3',
    'Après le signal de 400.0, les Araignées parlent de la menace avant la visite à Tajao. Aucun délai de regroupement ne relie ce débat au cortège de midi.',
  )
  ref(
    '405.4',
    0,
    h(12, 40),
    'Morena doit briefer Dogman et Sodom avant la capture de Borksen dans le cortège. Dernier contact vers 12 h 30, tolérance conventionnelle de 10 min si le plan précède ce passage.',
    'Chapter_407',
  ).basis = 'Borne indicative'
  entry(
    '406.0',
    'Tajao mène Nobunaga vers la filière des déchets entre les niveaux 4 et 5. Les contrôles et la durée du retour au bureau après le repérage du signal ne sont pas connus.',
  )
  entry(
    '406.1',
    'Hinrigh retrouve Zakuro et reçoit la nouvelle. La découverte de Lynch au niveau 4 est postérieure au meurtre du J10. La mort et l’annonce ne forment pas une scène continue.',
  )
  ref(
    '406.2',
    h(12),
    h(13) - 1,
    'Le cortège part du niveau 3 à midi et le cercueil rejoint le niveau 2 avant 13 h. Cette borne vise Chrollo dans la foule au niveau 3 pendant le passage. Son temps de recherche après le départ du cortège reste ouvert.',
  )
  step(
    '406.3',
    '406.2',
    0,
    0,
    'Si la pensée concernant les trésors accompagne l’usage du téléphone dans la foule, elle relève du même passage. La formulation du projet peut être antérieure.',
    'Chapter_406',
  )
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
    const r = ref(id, last, h(14, 15), note, 'Chapter_407')
    r.basis = 'Dernier contact approximatif'
  }
  // Illustrative turn budgets are independent of the 13:00 missing-person report.
  step(
    '409.0',
    '413.5',
    -600,
    -10,
    'Scénario de 10 s à 10 min pour les derniers échanges avant l’annonce. Aucun décompte de mots disponible.',
    'Chapter_409',
  )
  step(
    '408.0',
    '409.0',
    -1800,
    -180,
    'Si le récit et les réponses aux questions prennent 3 à 30 min sans interruption longue. Les pages originales manquent pour mesurer les tours.',
    'Chapter_408',
  )
  step(
    '407.1',
    '408.0',
    -1200,
    -120,
    'Si les règles et la première série de cartes prennent 2 à 20 min. Les temps de réflexion peuvent dépasser ce scénario.',
    'Chapter_407',
  )
  // One broadcast, independent rooms. Do not accumulate successive reaction shots.
  step(
    '415.3',
    '413.5',
    0,
    59,
    'Instant de l’annonce en 1003. Coventoba est déjà en poste à 14 h selon 413.4. C’est le constat de son attente qui est daté, pas son arrivée.',
    'Chapter_415',
  )
  step(
    '415.5',
    '413.5',
    0,
    179,
    'Si Rihan répercute la consigne dans les deux minutes après la minute de diffusion. La marche de Tubeppa vers la 1001 reste distincte.',
    'Chapter_415',
  )
  step(
    '415.6',
    '413.5',
    30,
    659,
    'Depuis la 1006, départ de Tyson après mise en place de l’escorte, de 30 s à 10 min après réception. Benjamin la reçoit en 417.1.',
    'Chapter_415',
  )
  step(
    '415.7',
    '413.5',
    0,
    359,
    'Kanjidol est déjà surpris par Ridge à 14 h 10. Maîtrise dans les cinq minutes après l’annonce si la confrontation se poursuit sans interruption.',
    'Chapter_415',
  )
  step(
    '415.8',
    '413.5',
    30,
    659,
    'Départ de Seiko de la 1011 vers les VVIP si les soldats la prennent en charge sous dix minutes. Ses ordres concernant Fugetsu ne la déplacent pas au Bureau.',
    'Chapter_415',
  )
  step(
    '415.9',
    '413.5',
    10,
    359,
    'L’ordre atteint la 1013. De 10 s à 5 min de délibération si la réponse est immédiate. Biscuit et Vergei refusent tout déplacement.',
    'Chapter_415',
  )
  step(
    '417.2',
    '413.5',
    10,
    359,
    'Yushohi et Chiyamasi sont devant la 1009 dès 14 h 10. Accès, contrôle et découverte en 10 s à 5 min après l’ordre, si la porte ne les retarde pas.',
    'Chapter_417',
  )
  step(
    '417.3',
    '417.2',
    60,
    1200,
    'Si le transport du corps occupé et le rassemblement avec Coventoba prennent 1 à 20 min. La salle à manger n’est pas identifiée. Cette hypothèse exige que Coventoba ait déjà quitté la 1003.',
    'Chapter_417',
  )
  get('417.3').place = 'Salle à manger de détention · pièce et niveau à confirmer'
  step(
    '417.4',
    '417.2',
    30,
    1200,
    'Heure du rapport de Chiyamasi si transmis 30 s à 20 min après la découverte. Zhang Lei avait emprunté le passage avant 14 h 15. Onior reste au niveau 1.',
    'Chapter_417',
  )
  get('417.4').title =
    'Chiyamasi signale la fuite antérieure de Zhang Lei par le passage privé d’Onior.'
  step(
    '417.5',
    '410.2',
    -300,
    300,
    'Si le projet est formulé pendant la confrontation du Bureau judiciaire, 40 min environ après la proclamation, avec une marge de cinq minutes. Le plan peut avoir été conçu plus tôt.',
    'Chapter_417',
  )
  get('417.5').people = ['prince-benjamin']
  // Bound the apparent shooting from both ends of Benjamin’s itinerary.
  const raid = get('418.1'),
    arrival = get('410.2')
  const earliest = Math.max(raid.lo, get('413.5').lo + 120)
  const latest = Math.min(raid.hi, arrival.hi - 180)
  model(
    '418.2',
    earliest + 15,
    latest + 300,
    '416.3 = 418.1, puis 417.0',
    'Scénario continu. Benjamin consacre au moins 2 min à Camilla et au trajet avant le tir, puis au moins 3 min à la 1001 et au Bureau après le tir. Si la préparation de la veillée commence 15 s à 5 min après le tir, elle se déroule en parallèle du départ de Benjamin.',
    'Chapter_418',
  )
  nextRoute()
  function nextRoute() {
    step(
      '418.3',
      '418.2',
      120,
      900,
      'Testament, armes dans le cercueil, lecture de Salkov et déguisement en 2 à 15 min. Les 3 h 48 d’aura restantes sont une réserve, pas une heure de départ.',
      'Chapter_418',
    )
    step(
      '419.0',
      '418.3',
      10,
      180,
      'De la 1004 au premier essai en 10 s à 3 min. Les 36 m sont la portée du pouvoir, pas la longueur mesurée du couloir.',
      'Chapter_419',
    )
    step(
      '419.1',
      '419.0',
      10,
      180,
      'Essai de distance puis approche des quatre premiers soldats en 10 s à 3 min. Leurs morts précèdent l’activation contre les autres.',
      'Chapter_419',
    )
    step(
      '419.2',
      '419.1',
      2,
      90,
      'De 2 à 90 s pour les quatre attaques et la reprise du Zetsu dans ce scénario. Les dix secondes prédites ne sont pas un temps mort à chaque case.',
      'Chapter_419',
    )
    step(
      '419.3',
      '419.2',
      10,
      300,
      'Réaction de l’armée après les pertes et les témoignages, si l’ordre de verrouillage prend 10 s à 5 min. Le prince n’assiste pas au poste de commandement.',
      'Chapter_419',
    )
    get('419.3').people = []
    step(
      '419.4',
      '419.3',
      20,
      420,
      'Le prince constate le retrait de la voie A avant le casino. Scénario de 20 s à 7 min pour le retrait et le passage dans les couloirs déserts.',
      'Chapter_419',
    )
    step(
      '420.0',
      '419.4',
      0,
      60,
      'Entre l’entrée au casino et la première inspection, 0 à 60 s. La découverte des patrouilles ne date pas leur mort.',
      'Chapter_420',
    )
    step(
      '420.1',
      '420.0',
      5,
      180,
      'Observation des blessures et marche vers la machine en 5 s à 3 min. La partie d’Hisoka au ch. 405 n’a pas de durée connue.',
      'Chapter_420',
    )
    step(
      '420.2',
      '420.1',
      0,
      60,
      'Hypothèse d’activation dans la minute suivant la rencontre. Le geste fatal appartient à la vision des dix prochaines secondes et ne se rejoue pas dans le temps réel.',
      'Chapter_420',
    )
    step(
      '420.3',
      '420.2',
      15,
      300,
      'Après l’esquive, recherche de la sortie et descente de l’escalier en 15 s à 5 min. Le pont est toujours au niveau 1. Une pause au casino déplacerait l’arrivée.',
      'Chapter_420',
    )
  }
  for (const [id, note] of [
    [
      '394.2',
      'Le tir appartient au souvenir des soldats. La conversation près de C31 est à bord, mais aucune horloge du voyage ne date la formation.',
    ],
    [
      '395.1',
      'La cassette précède le doublage. Le déplacement à l’église est coupé et précède le voyage de plusieurs années.',
    ],
    [
      '396.0',
      'La représentation et la répétition suivante sont des séances différentes. Le temps de lecture de la cassette ne donne pas l’heure de début.',
    ],
    [
      '397.0',
      'L’absence de Sarasa déclenche les recherches. Les trajets à Meteor City et l’attente avant la découverte sont élidés.',
    ],
    [
      '397.1',
      'La découverte du sac précède les décisions de Chrollo. La durée du deuil et les intervalles entre conversations sont inconnus.',
    ],
  ])
    entry(id, note, 'Chapter_' + id.split('.')[0])
  // Reconcile both ends of a trip, using a separate copy for conditional edges.
  // The midpoint of two feasible schedules remains feasible for difference constraints.
  const routes = [
    ['359.2', '359.4', 60, 600, 'Retour de la réception vers la 1014'],
    ['359.4', '360.0', 0, 120, 'Découverte puis interrogatoire dans le même secteur'],
    ['386.5', '389.0', 99, 1327, 'Réaction, convocation, déplacement de Kanjidol'],
    ['390.4', '391.1', 48, Infinity, 'Fin de l’interrogatoire du client avant le départ du duo'],
    ['411.4', '411.5', 0, 600, 'Même séance, chambre attenante'],
    ['415.3', '417.3', 60, Infinity, 'Coventoba quitte la 1003 avant la détention'],
    ['415.5', '417.1', 30, Infinity, 'Ordre en 1005 puis trajet de Tubeppa en 1001'],
    ['415.6', '417.1', 30, Infinity, 'Trajet de Tyson de la 1006 vers la 1001'],
    ['413.5', '416.0', 0, Infinity, 'Benjamin quitte la 1001 après l’annonce'],
    ['416.0', '416.1', 0, Infinity, 'Camilla puis sacrifice de Moswana'],
    ['416.1', '416.3', 15, Infinity, 'Benjamin rejoint la 1004'],
    ['416.2', '416.3', 0, Infinity, 'Consignes à Salkov avant le tir'],
    ['416.3', '418.1', 0, 0, 'Même tir, deux perceptions'],
    [
      '413.5',
      '416.3',
      120,
      Infinity,
      'Au moins deux minutes pour le premier déplacement et la confrontation',
    ],
    ['416.3', '417.0', 0, Infinity, 'Mort apparente puis ordre d’arrestation'],
    ['417.0', '417.1', 30, Infinity, 'Retour de Benjamin vers la 1001'],
    ['417.1', '410.2', 60, Infinity, 'Benjamin rejoint le Bureau judiciaire'],
    ['416.3', '410.2', 180, Infinity, 'Au moins trois minutes après le tir pour les deux étapes'],
    ['418.1', '418.2', 15, 300, 'Préparation de la veillée après le tir'],
    ['417.0', '418.2', 0, Infinity, 'Benjamin croit le prince mort avant la veillée'],
    ['417.2', '417.3', 60, 1200, 'Déplacement du corps de Balsamilco'],
    ['419.2', '419.4', 0, Infinity, 'Le prince rejoint le casino après les essais'],
    ...deltas,
  ]
  const times = new Map(
    [...rows].map(([id, r]) => [
      id,
      { day: r.day, lo: (r.model ?? r).lo, hi: (r.model ?? r).hi, why: '' },
    ]),
  )
  propagate(times, routes)
  for (const [id, t] of times) {
    const r = get(id)
    if (r.audit?.kind === 'scenario') {
      r.model.lo = t.lo
      r.model.hi = t.hi
    }
    if (r.audit && ['bound', 'scenario'].includes(r.audit.kind))
      r.audit.example = Math.floor((t.lo + t.hi) / 2)
  }
  for (const [left, right, min, max, detail] of routes) {
    const u = times.get(left),
      v = times.get(right)
    const diff = Math.floor((v.lo + v.hi) / 2) - Math.floor((u.lo + u.hi) / 2)
    assert(min <= diff && diff <= max, left + ' → ' + right)
    for (const id of [left, right]) {
      const audit = get(id).audit
      if (audit)
        (audit.routes ??= []).push({
          left,
          right,
          min,
          max: Number.isFinite(max) ? max : null,
          detail,
        })
    }
  }
  const trio = ['hinrigh-biganduffno', 'lynch-fullbokko', 'zakuro-custard']
  get('390.2').people = trio
  get('390.4').people = trio.slice(1)
  get('390.5').people = trio.slice(0, 1)
  get('392.1').title = 'Lynch tente de frapper Bonolenov déguisé en Hisoka. Il la neutralise.'
  get('398.0').people.push('phinks-magcub', 'feitan-portor', 'keni-wang')
  get('398.2').place = 'Tier 2 supposé · pièce aux sept portes'
  get('406.1').people.push('zakuro-custard')
  get('406.2').place = 'Tier 3 - place de l’escalier central'
  get('406.3').place = get('406.2').place
  get('418.3').people = ['prince-tserriednich']
  get('417.4').place = 'Tier 1 · résidence d’Onior → passage vers le niveau 2 évoqué'
  get('386.5').people = [...ben, 'prince-luzurus', 'basho']
  get('405.2').tier = '3'
  get('375.1').basis = 'Borne indicative'
  get('404.1').basis = 'Recoupement'
  for (const r of cohort) {
    const audit = r.audit
    audit.peers = []
    if (r.day)
      for (const person of r.people) {
        const same = [...rows.values()].filter(
          (p) => p.day === r.day && p !== r && p.people.includes(person),
        )
        const fixed = same.filter((p) => p.hi - p.lo <= 3600)
        if (same.length)
          audit.peers.push({ person, ids: same.map((p) => p.id), fixed: fixed.map((p) => p.id) })
      }
  }
  for (const r of cohort) {
    assert(r.audit, 'Fiche manquante ' + r.id)
    if (r.audit.kind === 'open' && r.model) r.audit.kind = 'scenario'
    const m = r.model ?? r
    assert(r.lo <= m.lo && m.lo <= m.hi && m.hi <= r.hi, r.id)
    // Only short continuous excerpts get a clock. Do not interpolate across cuts.
    if (
      r.reading &&
      !r.reading.clock &&
      m.hi - m.lo <= 3600 &&
      !['386.5', '386.6', '389.5', '390.5', '391.0', '388.1', '384.1', '384.2'].includes(r.id)
    ) {
      r.reading.clock = r.reading.offsets.map(([l, u, x, y]) => [
        m.lo + Math.floor(l),
        m.hi + Math.ceil(u + y),
      ])
    }
  }
}
