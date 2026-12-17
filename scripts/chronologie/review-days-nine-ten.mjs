export function reviewDaysNineTen({
  correct,
  get,
  entry,
  model,
  step,
  next,
  ref,
  h,
  relative,
  local,
}) {
  // Day 9. Radio report and observations are different points of view.
  const ben = ['prince-benjamin', 'balsamilco-might']
  correct('389.0', {
    title: 'Kanjidol rapporte à Benjamin et Balsamilco le suicide devant la 1007.',
    place: 'Tier 1 - résidence de Benjamin · VVIP',
    people: [...ben, 'kanjidol'],
    reason:
      'Ch. 389. Les personnes citées dans le rapport sont en 1007 lors du tir, pas à la réunion de 10 h.',
  })
  correct('389.1', {
    title: 'Benjamin et Balsamilco ressentent la quatrième secousse et contactent Vict.',
    place: 'Tier 1 - résidence de Benjamin · appel à Vict',
    people: ben,
    reason:
      'La fiche antérieure plaçait le groupe en 1007. Vict est à distance. Le même signal est ressenti en 1014 en 388.3.',
  })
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
  model('386.5', [report - 1200 - post.max, report + 59 - 60 - post.min], {
    anchor: '389.0',
    note: 'Début des réactions en 1007. En remontant depuis le rapport de Kanjidol à 10 h, retrancher les 39 à 68 s montrées et 1 à 20 min au total pour le premier signalement, la convocation et le trajet vers Benjamin. Une attente plus longue avancerait le tir.',
    source: 'Chapter_389',
  })
  step('386.3', '386.5', {
    min: -26,
    max: -12,
    note: 'De la sonnette au tir, 12 à 26 s. La première réaction de la 1007 suit immédiatement le coup de feu.',
    source: 'Chapter_386',
  })
  step('386.4', '386.3', {
    min: -26,
    max: -17,
    note: 'Basho et Luzurus perçoivent la montée de Nen 17 à 26 s avant la sonnette. L’approche de Shikaku est simultanée.',
    source: 'Chapter_386',
  })
  step('386.6', '386.4', {
    min: -3,
    max: 3,
    note: 'Même troisième secousse en 1014 et en 1007. Tolérance de perception de trois secondes. La négociation se poursuit après le tir.',
    source: 'Chapter_386',
  })
  entry(
    '386.2',
    'L’examen de Sumidori précède le déplacement du corps de Shikaku. L’expérience et le consentement ne mesurent pas l’attente avant le test. Hunterpedia envisage déjà le J7 pour les hypothèses, contre J9 au catalogue.',
  ).alternative = 'Le rapport du J9 borne la fin de la série, pas le jour du premier examen.'
  entry(
    '386.7',
    'Salkov répond au prince. La conversation antérieure avec Theta, au J8, est distincte de cette mesure demandée au J9.',
    'Chapter_386',
  )
  next('388.0', '386.6', {
    min: 60,
    max: 900,
    note: 'Si la première démonstration suit directement les consignes collectives, ajouter 1 à 15 min pour choisir le candidat et préparer la chambre. Les tests ultérieurs ne sont pas inclus.',
    source: 'Chapter_388',
  })
  step('388.1', '388.0', {
    min: 0,
    max: 120,
    note: 'Oito est déjà dans la chambre attenante. Fenêtre de sa présence montrée pendant les deux premières minutes du test, sans compter un nouveau trajet.',
    source: 'Chapter_388',
  })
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
  const coin = ref('389.5', [h(13, 30), h(13, 30) + 59], {
    note: 'Le ch. 402 date le rapport de Tenftory en 1003. Coventoba observe la récompense et la valeur de sa propre pièce. Le créneau date le rapport, pas chaque gros plan.',
    source: 'Chapter_402',
  })
  coin.title = 'Tenftory fait son rapport à Zhang Lei. Coventoba observe la pièce en 1003.'
  next('390.0', '389.5', {
    min: 0,
    max: 0,
    note: 'Même pièce entre les chapitres. On ne compte pas le gros plan deux fois. Sans ellipse, la vérification suit les 47 à 74 s de la remise.',
    source: 'Coventoba',
  })
  next('390.1', '390.0', {
    min: 30,
    max: 1200,
    note: 'Si Zhang Lei sort après l’examen de la pièce, prévoir 30 s à 20 min pour réunir l’escorte avant la marche. Le contrôle visible appartient déjà à la scène.',
    source: 'Chapter_390',
  })
  next('390.2', '390.1', {
    min: 15,
    max: 600,
    note: 'Scénario de transmission immédiate par Onior après la visite, de 15 s à 10 min. L’ordre parvient aux Xi-Yu du niveau 4. Le prince ne descend pas. Un ordre différé décale toute la recherche.',
    source: 'Chapter_390',
  })
  next('390.3', '390.2', {
    min: 60,
    max: 600,
    note: 'Compter de 1 à 10 min du bureau du niveau 4 à l’escalier du niveau 3. La descente visible et l’approche du restaurant suivent.',
    source: 'Chapter_390',
  })
  next('390.4', '390.3', {
    min: 0,
    max: 5,
    note: 'Au comptoir, Hinrigh envoie Lynch et Zakuro interroger le client. Le combat ne retarde pas le départ parallèle de Hinrigh.',
    source: 'Chapter_390',
  })
  step('390.5', '390.4', {
    min: 0,
    max: 15,
    note: 'Hinrigh bifurque au moment de la consigne au duo, à quinze secondes près. Les soldats lui barrent la route.',
    source: 'Chapter_390',
  })
  next('391.0', '390.5', {
    min: 0,
    max: 60,
    note: 'Les serpents et la projection des soldats raccordent les deux tomes. Marge d’une minute pour la coupe. Le relevé se poursuit ensuite à C31.',
    source: 'Chapter_391',
  })
  step('391.1', '391.0', {
    min: 1,
    max: 30,
    note: 'Au début du chapitre, consignes puis départ du duo. Le chat-caméra et le sang de Zakuro sont deux recherches parallèles.',
    source: 'Chapter_391',
  })
  relative('392.0', '392.0', {
    lo: 0,
    hi: 0,
    note: 'Nouvelle origine au signal de la goutte. La recherche de Zakuro entre 391.1 et Hanal est sans durée. Il serait injustifié de prolonger l’horloge de C31.',
    source: 'Chapter_392',
  })
  local('392.1', '392.0', {
    min: 0,
    max: 120,
    note: 'Après Hanal, Lynch et Zakuro reprennent leur marche. Jusqu’à deux minutes ajoutées si la silhouette est repérée dans la même galerie.',
    source: 'Chapter_392',
  })
  relative('392.2', '392.2', {
    lo: 0,
    hi: 0,
    note: 'Origine au bureau des Cha-R. Luini se manifeste au niveau 5. Le combat de Lynch au niveau 3 ne produit aucun signal entendu ici.',
    source: 'Chapter_392',
  })
  local('393.2', '392.2', {
    min: 0,
    max: 0,
    note: 'Même ouverture dans la paroi. Luini termine sa proposition et Nobunaga frappe. Wang connaît le décès au plus tard au ch. 394.',
    source: 'Chapter_393',
  })
  entry(
    '405.2',
    'Flashback entre le contre de 392.1 et le réveil de 393.0. Bonolenov prend l’apparence de Zakuro, tue Lynch puis l’imite. Le temps des pertes de connaissance manque. Le niveau du corps retrouvé ne localise pas tous les gestes.',
  ).place = 'Tier 3 · rencontre initiale → lieu du meurtre incertain → corps retrouvé au niveau 4'
  get('405.2').tiers = ['3', '4']
  relative('393.0', '393.0', {
    lo: 0,
    hi: 0,
    note: 'Nouvelle origine au réveil de Zakuro. La « Lynch » qui lui répond est Bonolenov. Le coup et le réveil sont séparés par la séquence 405.2.',
  })
  get('393.0').title =
    'Zakuro reprend connaissance. Bonolenov imite Lynch et lui indique le cinéma.'
  get('393.0').people = ['zakuro-custard', 'bonolenov-ndongo']
  local('393.1', '393.0', {
    min: 60,
    max: 900,
    note: 'Si Zakuro contacte immédiatement Hinrigh, prévoir 1 à 15 min pour joindre le cinéma, changer d’apparence et trouver le rang. L’attente du faux Hisoka n’est pas montrée.',
  })
  get('393.1').people = ['bonolenov-ndongo', 'hinrigh-biganduffno']
  get('393.1').title = 'Hinrigh rejoint Bonolenov déguisé en Hisoka dans la salle de cinéma.'
  relative('393.3', '393.3', {
    lo: 0,
    hi: 0,
    note: 'Wang et Maizan peuvent déjà marcher pendant le cinéma. La jonction avec Hinrigh est postérieure à 393.1. Maizan disparaît avant que le couteau soit lancé.',
    source: 'Chapter_393',
  })
  local('394.0', '393.3', {
    min: 30,
    max: 180,
    note: 'Le vieil homme discute, Hinrigh lance le couteau et l’apparition se dissipe. Hypothèse de 30 à 180 s avant que Tassi ne s’avance pour récupérer la lame. Maizan est entré séparément.',
    source: 'Chapter_394',
  })
  local('394.1', '394.0', {
    min: 0,
    max: 1,
    note: 'Si le transfert est instantané à une seconde près, Tassi apparaît derrière une autre porte. Bille frappe après le regard et la question. Aucun trajet par escalier.',
    source: 'Chapter_394',
  })
  get('394.1').people = ['tassi', 'bille', 'matvere']
  get('394.1').place = 'Tier 2 supposé · arrivée devant la porte → salle de traitement'
  relative('400.1', '400.1', {
    lo: 0,
    hi: 0,
    note: 'Origine à la discussion avec Kaiser. Le changement de lieu et la préparation des escortes empêchent de reprendre l’heure des Xi-Yu.',
  })
  local('400.2', '400.1', {
    min: 0,
    max: 300,
    note: 'Échange et séparation puis visite de la chambre de Fugetsu, si le changement de salle prend au plus cinq minutes. Les essais passés ne se rejouent pas.',
  })
  local('400.3', '400.2', {
    min: 30,
    max: 600,
    note: 'Si Kaiser fait partir les escortes dans les dix minutes, au moins 30 s de mise en place. Le croisement précède l’entretien de dix minutes avec Zhang Lei. La pièce offerte ne prouve pas une sortie directe de chez Onior.',
  })
  entry(
    '412.1',
    'Souvenir situé environ deux jours avant la proclamation. Oito parle à Bill et Kurapika hors de la présence des élèves. Aucun lien démontré avec l’entrevue de Longhi à 11 h 45.',
    'Chapter_412',
  )
  return { ben }
}
