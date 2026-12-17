import assert from 'node:assert/strict'

// Second pass over the unresolved cohort of 37af087f1. All times are seconds.
// Intervals derived from travel or dialogue stay outside the reference clock.
const links = {
  402: '2024/10/13/hxh-402-letter',
  404: '2024/10/26/hxh-404-intent',
  405: '2024/11/01/hxh-405-charade',
  411: '2026/06/26/hxh-411-announcement',
  412: '2026/07/03/hxh-412-questions',
  413: '2026/07/10/hxh-413-fealty',
  418: '2026/08/21/hxh-418-supposition',
  419: '2026/08/27/hxh-419-practice',
  420: '2026/09/03/hxh-420-encounter',
  chronology:
    '2024/10/30/the-unofficial-complete-timeline-of-occurrences-in-the-blackwhales-royal-expedition',
}
function url(key) {
  if (links[key]) return 'https://voraciousdrake.wordpress.com/' + links[key] + '/'
  return 'https://hunterxhunter.fandom.com/wiki/' + (Number.isInteger(key) ? 'Chapter_' + key : key)
}
export function crosscheck(rows) {
  const h = (a, b = 0) => 3600 * a + 60 * b
  const get = (id) => {
    assert(rows.has(id), id)
    return rows.get(id)
  }
  const effective = (r) => r.model ?? r
  const cohort = [...rows.values()].filter((r) => effective(r).hi - effective(r).lo > 3600)
  assert.equal(cohort.length, 70)
  const ids = new Set(cohort.map((r) => r.id))
  function mark(id, note, ...sources) {
    const r = get(id)
    assert(ids.has(id) && !r.recheck, id)
    const { lo, hi } = effective(r)
    r.recheck = { note, previous: [lo, hi], sources: sources.map(url) }
    return r
  }
  function extra(id, note, ...sources) {
    const r = get(id)
    r.supplement = { note, sources: sources.map(url) }
    return r
  }
  function sim(id, lo, hi, anchor, detail, clock = false) {
    const r = get(id),
      a = r.audit
    const m = { anchor, lo: Math.max(lo, r.lo), hi: Math.min(hi, r.hi), steps: [detail] }
    assert(m.lo <= m.hi, id)
    r.model = m
    if (a) {
      a.kind = 'scenario'
      a.example = Math.floor((m.lo + m.hi) / 2)
    }
    if (clock)
      r.reading.clock = r.reading.offsets.map(([l, u, x, y]) => [
        m.lo + Math.floor(l),
        m.hi + Math.ceil(u + y),
      ])
    return m
  }
  // J1. The end of the banquet is linked by Benjamin, not by Camilla’s dinner.
  mark(
    '363.1',
    'Benjamin intervient auprès de sa sœur et de Nasubi, sort de la fête et réclame Balsamilco. Le premier geste de 363.2 est déjà dans le couloir. Retrancher la question de Camilla et la dispute, pas le trajet complet jusqu’à la 1001.',
    363,
  )
  const ben = effective(get('363.2')),
    cam = get('363.1').reading
  sim(
    '363.1',
    ben.lo - cam.max - 300,
    ben.hi - cam.min - 30,
    '363.2 · sortie de Benjamin',
    '63 à 95 s pour Camilla et Nasubi. Ajouter 30 s à 5 min pour l’intervention de Benjamin, sa promesse et la sortie. Le scénario dépend du panorama de 16 h retenu pour le déploiement.',
    true,
  )
  mark(
    '362.2',
    'Salé-Salé est encore en fête à 16 h (366.5). L’apparition de sa bête n’est ni une réponse à la radio ni un arrêt de la musique. Le plan de 9 à 17 s pourrait se trouver n’importe où dans cette fête.',
    362,
  )
  const sleep = mark(
    '362.4',
    'Halkenburg rentre de la cérémonie puis s’effondre lui aussi. Le récit de ses gardes indique plusieurs heures avant le réveil de 16 h. La borne de 14 h supposait sans preuve que son retour suivait le bilan de Kurapika.',
    'Shedule',
    366,
  )
  sleep.lo = h(12)
  sleep.hi = h(16) - 2
  sleep.why =
    'Entre le départ et le réveil de 16 h. Ni l’appel de la 1014 ni le bilan de 14 h ne datent le retour.'
  sim(
    '362.4',
    h(12),
    h(14),
    '366.4 · réveil',
    'Si « plusieurs heures » désigne au moins deux heures de perte de connaissance. Aucune durée plus précise n’est donnée.',
  )
  mark(
    '368.4',
    'Le prince cite le message de Zhang Lei sur les deux semaines. Le repère pertinent est la proposition de cours faite en 367.1, puis le retour de Bill au téléphone avant le malaise. Les deux appels ne sont pas forcément simultanés.',
    368,
    367,
  )
  const call = effective(get('367.1'))
  sim(
    '368.4',
    call.lo + 130,
    h(21) + 15 * 60,
    '367.1 → appel de Zhang Lei → 368.4',
    'Hypothèse d’une retransmission pendant la tournée d’appels, suivie de la question dans le quart d’heure. Le temps de la démonstration précède la proposition.',
  )
  // J2 and J3.
  mark(
    '371.1',
    'Le couloir du réfectoire relie Franklin et les trois combattants à la réunion de 377.1. La réunion est située le lendemain et le combat est coupé. Ni le repas de Franklin ni la circulation dans le couloir ne donnent un horaire de service.',
    371,
    377,
  )
  mark(
    '371.2',
    'Nasubi et Nugui sont dans la chambre funéraire avec la dépouille. Le recueillement du groupe de Halkenburg en 1009 provoque une poussée d’aura distincte au J3. Il ne date pas la visite du roi.',
    'Timeline',
    371,
  )
  mark(
    '373.0',
    'Furykov, qui a assisté au cours du matin, ne rejoint la confrontation qu’en 1001. La version « après-midi » de la fiche de Musse et la soirée de la chronologie divergent. Pas de raccord au cadran de 10 h 01 de Hanzo.',
    'Musse',
    'Timeline',
  )
  mark(
    '373.1',
    'La chute de Musse et le retour de Camilla relient les deux points de vue. Le transfert de sa technique à Benjamin confirme la mort sans fournir une seconde horloge.',
    373,
  )
  mark(
    '373.2',
    'Le ch. 376 confirme que la détention suit cette confrontation. La levée de séance du lendemain ne donne pas sa durée. Les premières secondes du relevé se passent encore en 1002, avant la 1001.',
    373,
    376,
  )
  get('373.2').place = 'Tier 1 - Room 1002 → couloir → Room 1001'
  const morning = mark(
    '375.0',
    'Le salut de Tyson est présenté comme un sermon du matin. Izunavi reste en 1006. Aucun des participants ne doit aller au cours de 9 h. Le petit déjeuner de Zhang Lei n’est pas un repas commun.',
    'Tyson_Hui_Guo_Rou',
    375,
  )
  morning.hi = h(12) - 1
  morning.basis = 'Matin · limite conventionnelle à midi'
  mark(
    '375.1',
    'Belerainte vérifie le seuil en partant pour le deuxième cours. La sortie le relie à la 1014. Il faut distinguer ce test du réveil de Hanzo, dont on ignore la distance temporelle au départ.',
    'Belerainte',
    'Timeline',
  )
  const guard = get('375.1')
  guard.recheck.part =
    'Essai du seuil uniquement · départ possible entre 8 h 45 et 8 h 59 si Belerainte rejoint le cours de 9 h en 1 à 15 min, sans avance.'
  sim(
    '375.1',
    h(8, 45) - guard.reading.max,
    h(8, 59) - guard.reading.min,
    'Départ de Belerainte pour la 1014',
    'Si le réveil, la conversation et le test forment un passage continu de 202 à 317 s, puis que le trajet et l’entrée en classe prennent 1 à 15 min. Une ellipse au réveil annule ce calcul.',
    true,
  )
  for (const span of guard.reading.clock) span[1] = Math.min(span[1], h(8, 59))
  mark(
    '377.0',
    'Kacho emploie le signal convenu avec Melody et Keeney discute du tunnel. La porte de 1 h 27 a donc déjà été expérimentée. La date du concert demandé ne correspond pas à celle des préparatifs.',
    374,
    377,
  )
  get('377.0').lo = h(1, 27) + 11
  get('377.0').people.push('melody')
  mark(
    '377.1',
    'La réunion précède la récupération des armes par Phinks, Feitan et Nobunaga. Le premier horaire exploitable de leur fil est le lendemain, avec le dispositif des Cha-R à 10 h. Le temps de recherche de la nuit manque.',
    377,
    'Timeline',
  )
  mark(
    '377.2',
    'La présence des trois compagnons dans le passage central à 10 h au J4 (380.7) confirme la composition du groupe. Seule leur sortie commune après les 202 à 318 s au réfectoire est calculable.',
    377,
    380,
  )
  mark(
    '378.0',
    'Les victimes de Luini doivent précéder son pouvoir spatial et la fuite de 379.0. Les vingt crimes ne sont pas vingt trajets connus. Le décompte de la cabine est de 23 personnes avec Morena, donc 22 bénéficiaires.',
    'Timeline',
    378,
  )
  get('378.0').title = 'Morena transmet Contagion à 22 membres des Heil-Ly dans la chambre 302.'
  // The Nen lesson provides a shared clock only if the usual hours were kept.
  for (const [id, note] of [
    [
      '382.0',
      'La lettre remise après le recueillement du J3 et les jours d’attente ne fixent pas la minute de l’audience. On remonte depuis la réaction de la 1014, en conservant le désaccord J6 ou J8.',
    ],
    [
      '382.1',
      'Le premier tir est bloqué dans le salon du roi. Les 73 à 135 s du contrôle et de la confrontation sont comptées avant cet instant.',
    ],
    [
      '382.2',
      'Shikaku surveille le groupe revenu dans le secteur de la 1009. L’appel et son souvenir de l’approche ne doivent pas être chronométrés deux fois.',
    ],
    [
      '382.3',
      'Deuxième secousse perçue au niveau 1. Le transfert de Sumidori précède le troisième signal et le suicide du J9. Le rapport du J9 ne dit pas combien de temps Sumidori est resté inerte.',
    ],
    [
      '382.6',
      'Kurapika interrompt une leçon en cours au moment de la deuxième secousse. Les horaires du premier cours permettent un essai, sans garantir le maintien des mêmes horaires.',
    ],
  ]) {
    mark(id, note, 'Timeline', 382)
    const observed = get('382.6').audit.offset
    const [lo, hi] =
      id === '382.6'
        ? [0, 0]
        : id === '382.3'
          ? [-14, 6]
          : id === '382.2'
            ? [-48, 0]
            : id === '382.1'
              ? [-103 - 900 - 34 - 14, -62 - 60]
              : [-observed.hi, -observed.lo]
    sim(
      id,
      h(9) + lo,
      h(12, 30) + hi,
      '382.6 · hypothèse d’un cours de 9 h à 12 h 30',
      'Hypothèse valable pour le jour choisi par le catalogue uniquement. Les décalages du contrôle, de la sortie et du tir sont remontés depuis la 1014. Une pause chez le roi ou une leçon décalée invaliderait cette plage.',
    )
  }
  mark(
    '382.4',
    'Tubeppa relève ensuite que Salé-Salé n’aurait pas manqué sa prestation au banquet. Cela appuie son indisponibilité avant la fête, sans distinguer le décès de l’incapacité. Yushohi a pris le relais de Rihan au J5.',
    'Timeline',
    388,
  )
  // J9. The conversation, the alarm and the class are not one uninterrupted take.
  mark(
    '386.1',
    'L’arrivée des deux sœurs au Bureau judiciaire précède cet échange. La garde de 72 h imposée au J5 concernait l’incident précédent, pas la nouvelle audition après la fuite. Le rapport de 10 h est chez Benjamin.',
    386,
    'Timeline',
  )
  mark(
    '386.2',
    'Halkenburg demande le consentement avant l’essai. Si la dernière discussion de 1009 précède immédiatement la mobilisation perçue par Basho, on peut remonter depuis 386.4. Les expériences antérieures peuvent dater du J7.',
    386,
    'Timeline',
  )
  const aura = effective(get('386.4'))
  sim(
    '386.2',
    aura.lo - 161 - 600,
    aura.hi - 107,
    '386.4 · troisième secousse',
    'Scénario J9 seulement. Retrancher 107 à 161 s de discussion et 0 à 10 min de préparation. Une interruption entre le consentement et l’essai est possible.',
  )
  mark(
    '386.7',
    'Danjin représente la 1004 au cours de Nen et parle à Salkov dans une autre pièce. On ne peut pas compter sa présence en classe et sa conversation comme simultanées. Son retour et son éventuelle relève ne sont pas montrés.',
    386,
    'Timeline',
  )
  mark(
    '388.2',
    'Ladiolus puis Maor passent chez Kurapika, avant Yuri et Satobi. Le retour de Maor en 1005 est une meilleure référence pour Rihan que la quatrième secousse du lendemain. Le temps nécessaire au deuxième test reste estimé.',
    'Kurapika',
    388,
  )
  get('388.2').audit.note =
    'Maor doit achever son test puis retourner auprès de Tubeppa. La quatrième secousse date le plan suivant au J10.'
  const test = effective(get('388.0')),
    t = get('388.0').reading
  sim(
    '388.2',
    test.lo + 2 * t.min + 30,
    test.hi + 2 * t.max + 600,
    '388.0 · Ladiolus puis Maor',
    'Si les deux tests ont la durée de la démonstration et si Maor revient directement, ajouter deux fois 162 à 256 s puis 30 s à 10 min pour la relève, la marche et le rapport.',
    true,
  )
  // J10. The arrest is not an inspection of the Seventh Prince's suite.
  const arrest = extra(
    '389.2',
    'Après l’appel à Vict, l’équipe de Steiner et Peuckert emmène Halkenburg. La décision et l’exécution sont séparées par une coupe. Le scénario suppose un groupe déjà mobilisé.',
    389,
  )
  arrest.title = 'Steiner et Peuckert interviennent pour arrêter Halkenburg.'
  arrest.people = ['steiner', 'peuckert', 'prince-halkenburg']
  arrest.place = 'Tier 1 - couloir royal · lieu exact de l’interpellation à confirmer'
  arrest.reading.source =
    'Tome 37 · p. 172 · passage des enquêteurs puis bilan à Benjamin. L’acheminement de l’équipe est hors champ.'
  arrest.reading.lines = arrest.reading.lines.map((l) =>
    l.replace('Réponse en 1007', 'Réponse après l’intervention'),
  )
  sim(
    '389.2',
    get('389.1').lo + 111,
    get('389.1').hi + 59 + 172 + 900,
    '389.1 · appel à Vict',
    'Si les agents arrivent dans les quinze minutes suivant les 111 à 172 s de discussion. Le départ du service judiciaire n’est pas montré.',
  )
  delete arrest.reading.clock
  mark(
    '389.3',
    'Izunavi vient relever Giuliano. La surprise est organisée à l’avance du véritable anniversaire. Le changement de quart donne un repère local, mais aucun tableau de service ne le relie au changement de garde de la 1012 du J1.',
    389,
  )
  const surprise = get('389.3')
  surprise.reading.lines[0] = surprise.reading.lines[0].replace(
    'Tyson ouvre le livre',
    'Giuliano lit le livre de Tyson',
  )
  surprise.reading.lines[1] = surprise.reading.lines[1].replace(
    'Izunavi est abordé',
    'Izunavi signale la relève',
  )
  surprise.recheck.part =
    'Surprise au salon environ 1 min 42 s à 2 min 41 s après le début du relevé de relève.'
  mark(
    '389.4',
    'Sarahell connaît déjà la mort de Shikaku (J9). Les cibles comprennent deux princes décédés. Sa préparation en 411.3 est antérieure au cours du J12. Ces deux éléments ne permettent pas de choisir entre le J9 et le J10.',
    389,
    411,
  )
  get('389.4').alternative =
    'Le ch. 389 montre la détention de Camilla et la réunion des gardes dans des plans distincts. La chronologie alternative de VoraciousDrake place la réunion au J9.'
  // The expiry bounds detection, not the whole operation or the length of a search.
  const blood = get('391.1'),
    signal = blood.reading.clock[2],
    search = effective(blood)
  mark(
    '392.0',
    'Les gouttes de Zakuro ne restent actives que 30 à 40 min. Si le signal de Hanal vient de la projection vue au ch. 391, il arrive au plus tard 40 min après elle. Aucune attente minimale de 30 min. Un renouvellement du sang annulerait cette limite.',
    391,
    392,
  )
  const hanal = sim(
    '392.0',
    search.lo + blood.reading.min,
    signal[1] + 2400,
    '391.1 · projection de sang',
    'Le duo doit avoir fini le premier échange. La fin de vie de la goutte limite l’instant du signal, pas la fin de l’interrogatoire. Les marges des déplacements depuis Onior restent incluses.',
    true,
  )
  mark(
    '392.1',
    'Lynch atteint bien sa cible. Le ch. 405 révèle la réponse perçue par elle et Bonolenov, avant le contre. La durée du sang ne borne plus leur marche après le signal de Hanal.',
    392,
    405,
  )
  get('392.1').title =
    'Lynch frappe Bonolenov déguisé en Hisoka et perçoit son mensonge avant le contre.'
  sim(
    '392.1',
    hanal.lo + 32,
    hanal.hi + 185,
    '392.0 · après Hanal',
    '32 à 65 s de contrôle, puis 0 à 120 s de marche si la silhouette est à proximité.',
    true,
  )
  mark(
    '405.2',
    'Le souvenir rejoue la question de Lynch au ch. 392. Il montre ensuite la fausse apparence de Zakuro, la confirmation du mensonge et le meurtre. Ces événements tiennent dans la perte de conscience de Zakuro, de durée inconnue.',
    405,
    392,
  )
  const punch =
    get('392.1').reading.clock.find((_, i) =>
      get('392.1').reading.lines[i].includes('Lynch tente'),
    ) ?? get('392.1').reading.clock[6]
  get('392.1').reading.lines = get('392.1').reading.lines.map((l) =>
    l.replace('Lynch tente de frapper', 'Lynch frappe et perçoit la réponse'),
  )
  get('405.2').recheck.part =
    'Le coup partagé avec 392.1 est repérable dans la simulation. Les quelques répliques avant le meurtre ajoutent une quinzaine de secondes de parole, sans mesurer le temps du réveil.'
  get('405.2').recheck.shared = punch
  mark(
    '393.0',
    'Le premier échange après le réveil vient du faux visage de Lynch. L’information sur le cinéma est postérieure au meurtre, pas au seul coup reçu par Zakuro. La marche vers Hanal ne borne donc pas le réveil.',
    405,
    393,
  )
  mark(
    '393.1',
    'Deux branches se rejoignent. Hinrigh doit finir son combat et traiter avec Maizan. Zakuro doit se réveiller puis communiquer le cinéma. On retient la plus tardive des deux disponibilités, sans additionner les combats.',
    393,
    'Timeline',
  )
  mark(
    '392.2',
    'Le niveau 5 n’entend pas le signal de Zakuro. Seul le départ de Wang pour la rencontre du niveau 3 lie son bureau à 393.3. Sa présence lors du dialogue ne permet pas de reporter l’heure du combat de C31.',
    392,
    394,
  )
  mark(
    '393.2',
    'Wang sait déjà que Luini est tué quand il en parle à Hinrigh après la disparition de Tassi. Le délai jusqu’à cette annonce et le trajet de Wang rendent impossible un compte à rebours complet.',
    393,
    394,
  )
  mark(
    '393.3',
    'Wang et Maizan peuvent être en route pendant le cinéma. C’est l’arrivée de Hinrigh, sixième étape du relevé, qui suit la fin de son entretien. Le temps de déplacement depuis la salle est inconnu.',
    393,
  )
  mark(
    '394.0',
    'Le couteau de Hinrigh est encore sur place. Tassi le cherche après la disparition de Maizan. Le déplacement dans le couloir est distinct de la première traversée. Wang confirme ensuite que Luini est déjà mort.',
    394,
  )
  mark(
    '394.1',
    'La question de Tassi et la main sur son épaule précèdent le coup de Bille. Le dépôt du corps et les essais de divination viennent ensuite. Le niveau du repaire est déduit du signal, pas de la durée du transfert.',
    394,
  )
  get('394.1').recheck.part =
    'Depuis l’apparition devant la porte, environ 6 à 14 s jusqu’au coup au cou, bien avant la fin des 22 à 41 s du relevé.'
  mark(
    '400.1',
    'Kaiser doit organiser le croisement des deux escortes. Le rendez-vous de Zhang Lei impose un ordre local. Sa disponibilité après la visite à Onior n’est pas une heure de convocation. Une autre reconstruction place cet entretien au J9.',
    400,
    'chronology',
  )
  mark(
    '400.2',
    'Le constat de Kacho sur les essais de Fugetsu est rappelé le lendemain lors de l’examen de 6 h. Le récit rétrospectif des essais ne chronomètre pas la sieste.',
    400,
    402,
  )
  mark(
    '400.3',
    'La remise d’une pièce à Melody intervient après que Tenftory se croit le premier bénéficiaire. Sous cette lecture au J10, le rapport en 1003 à 13 h 30 est un terminus possible. Le créneau de dix minutes mesure l’entretien autorisé, pas le trajet.',
    400,
    402,
    'Coventoba',
  )
  get('400.3').people = ['melody', 'prince-fugetsu', 'prince-zhanglei']
  const meeting = get('400.3').audit.offset
  for (const id of ['400.1', '400.2', '400.3']) {
    const o = get(id).audit.offset
    sim(
      id,
      h(13, 30) - 110 - (meeting.hi - o.hi),
      86399 - (meeting.lo - o.lo),
      '389.5 · attribution de la première pièce',
      'Si le parcours se termine le même jour et si la remise à Melody vient après celle de Tenftory au J10. On retranche au plus 110 s jusqu’à l’offre et les délais du parcours judiciaire. Le J9 alternatif n’est pas exclu.',
    )
  }
  // The 48 h caption introduces a conversation, not the later line of dialogue.
  mark(
    '412.1',
    'Le chapitre 412 situe le début de la conversation environ 48 h avant la proclamation de 14 h 15 au J12. Les soupçons apparaissent après la discussion de la prononciation du nom de Shimanu. La page passe ensuite au récit d’Oito devant les gardes.',
    412,
    413,
  )
  const origin = get('413.5').lo // same time of day, two days earlier
  assert.equal(get('413.5').day - get('412.1').day, 2)
  sim(
    '412.1',
    origin - 1800,
    origin + 1799,
    '413.5 − environ 48 h',
    'Repère du début du souvenir au J10. Marge d’arrondi à l’heure la plus proche choisie pour tester le mot « environ ». Elle ne borne pas la durée réelle du décalage.',
  )
  get('412.1').title = 'Bill soulève le doute sur le bébé en 1014. Kurapika interroge Oito.'
  get('412.1').recheck.part =
    'Si la discussion débute à 14 h 15 pile, environ 400 mots anglais avant la question décisive donnent 14 h 17 à 14 h 18. Avec les 210 mots suivants, le récit de la substitution commence vers 14 h 18 à 14 h 20, hors pauses et chuchotements. Le raccord vers le présent ne date pas la réponse privée à la seconde.'
  // J11. A tour may span more than an hour, even if an individual stop is short.
  const letters = mark(
    '402.0',
    'À 6 h, la marque est examinée. L’escorte profite de l’absence de Balsamilco, déjà au tribunal à 6 h 45. La visite à Benjamin précède, dans sa chronologie, l’appel de 7 h 50. À 8 h 50, Fugetsu est revenue. La scène de 8 h en 1004 n’est pas une visite.',
    402,
    'Benjamin_Hui_Guo_Rou',
    403,
  )
  letters.people = ['prince-fugetsu', 'kaiser']
  letters.recheck.part =
    'Si les échanges suivent sans ellipse, les quelque 1 280 mots précédant le départ représentent déjà 7 à 11 min. Chez Benjamin, la demande d’accès et la remise occupent environ deux à trois minutes de dialogue. Le contrôle des lettres et les trajets restent inconnus.'
  letters.recheck.stops = [
    ['Préparation au Bureau', h(6), h(6) + 59],
    ['Visite de Benjamin, si Balsamilco a déjà atteint le tribunal', h(6, 45), h(7, 50)],
    ['Retour déjà effectué, discussion sans Fugetsu', h(8, 50), h(8, 50) + 59],
  ]
  mark(
    '404.0',
    'La production quotidienne de 13 h est un repère pour vérifier le registre des gardes. Kurapika connaît déjà l’évolution sur dix jours. La pièce étudiée n’a pas à tomber pendant la visite. La garde de Coventoba ne donne pas l’heure d’arrivée du groupe.',
    404,
    'Kurapika',
  )
  mark(
    '404.2',
    'La prise du somnifère précède le décès. Halkenburg espère garder le contrôle une dizaine d’heures. Son activité à 13 h 45 puis le corps inconscient en 417.2 permettent de tester cette durée en sens inverse, sans affirmer la cause de l’inconscience.',
    404,
    411,
    413,
  )
  const down = effective(get('417.2'))
  sim(
    '404.2',
    get('413.1').lo - h(10) - 1800,
    down.hi - h(10) + 1800,
    '413.1 et 417.2 · essai à dix heures ± 30 min',
    'Seulement si la perte de contrôle se situe entre la dernière action et la découverte du corps et si le délai est de dix heures à une demi-heure près depuis le décès. La durée annoncée est approximative et la cause de l’inconscience reste incertaine.',
  )
  get('404.2').recheck.part =
    'Sensibilité du calcul · à dix heures fixes, la plage se réduit à 3 h 45 – 4 h 20. L’appel de 8 h ne mesure pas directement le décès.'
  mark(
    '405.4',
    'Morena a entendu l’annonce des funérailles avant de donner leurs consignes à Dogman et Sodom. Le contact avec la cible précède sa disparition. Le coup de fil de 8 h organise la cérémonie, sans dater la diffusion publique.',
    405,
    407,
  )
  mark(
    '395.0',
    'Les heures séparant les passages filmés mesurent l’intervalle entre deux apparitions, pas le visionnage par Hinrigh. Seule la fin de l’inspection de la paroi rejoint le début de 398.0. Une lecture alternative place la recherche dès la veille.',
    395,
    'chronology',
  )
  mark(
    '398.0',
    'L’arrivée d’Hinrigh raccorde la salle de bains au palier. Le récit de l’enfance de la Brigade intercalé avant la reprise de l’inspection ne consomme aucun temps mesurable à bord.',
    398,
    395,
  )
  mark(
    '398.1',
    'Le délai d’environ deux heures court dès la transformation de l’émetteur, avant les consignes à Phinks et les deux passages. Le retour à la forme initiale au chapitre 406 fournit une seconde horloge relative. Son heure civile n’est pas donnée.',
    398,
    406,
    'Hinrigh_Biganduffno',
  )
  const tail = get('398.1').reading.offsets
  const elapsed = (i) => [
    Math.floor(tail.slice(i).reduce((s, x) => s + x[2], 0)),
    Math.ceil(tail.slice(i).reduce((s, x) => s + x[3], 0)),
  ]
  const [early, late] = elapsed(11)
  const [first, last] = elapsed(5)
  get('398.1').recheck.part =
    'Transformation achevée ' +
    first +
    ' à ' +
    last +
    ' s avant l’entrée de Nobunaga. Le calculateur permet de tester un délai de deux heures fixes.'
  get('398.1').recheck.reversion = [7200 - last, 7200 - first]
  const inside = mark(
    '398.2',
    'Pendant qu’Hinrigh se retourne et examine les portes, Phinks et Nobunaga vérifient le signal. Les deux gestes visibles à l’intérieur occupent 2 à 15 s. Le dialogue extérieur impose un délai plus long si les téléportations sont instantanées.',
    398,
  )
  Object.assign(inside.audit.offset, { lo: -late, hi: -early })
  inside.audit.note =
    'Hinrigh arrive ' +
    early +
    ' à ' +
    late +
    ' s avant Nobunaga. Il reste ' +
    (early - 15) +
    ' à ' +
    (late - 2) +
    ' s non décrites dans la pièce. Les gestes peuvent se prolonger ou laisser place à une attente.'
  const watch = mark(
    '398.3',
    'L’hypothèse de surveillance est formulée juste après les entailles et avant le choix des portes. C’est la réplique de la page 165, déjà comprise dans la scène précédente.',
    398,
  )
  const [start, end, , duration] = inside.reading.offsets[11]
  Object.assign(watch.audit.offset, {
    lo: Math.floor(start - inside.reading.offsets[2][0]),
    hi: Math.ceil(end + duration - inside.reading.offsets[2][1]),
  })
  mark(
    '399.0',
    'Hinrigh ouvre la dernière porte avant la traversée. Les essais, la découverte du groupe et la confrontation doivent tenir dans le temps d’absence rapporté par Phinks. La veille au palier se déroule en parallèle.',
    399,
    400,
  )
  mark(
    '399.1',
    'Les gardes expulsent Nobunaga le premier. Le temps de cacher l’émetteur appartient au parcours d’Hinrigh seul. Il ne faut pas le retrancher des dix minutes rapportées pour Nobunaga.',
    399,
    400,
  )
  mark(
    '400.0',
    'Les premières lectures du signal précèdent les retrouvailles de 40 à 61 s. La vérification à l’étage inférieur les suit. Les deux heures du dispositif comprennent déjà la reconnaissance et la descente.',
    400,
    406,
  )
  mark(
    '405.0',
    'Hisoka se trouve aussi au casino au chapitre 420, cette fois au Swamp Ball. Rien ne garantit une partie continue. L’arrivée de son double relie uniquement les deux plans du chapitre 405.',
    405,
    420,
  )
  mark(
    '405.1',
    'Bonolenov se souvient du coup porté à Lynch au niveau 3. La montée avec le billet suit ce coup, sans durée connue. Le J12 retenu par Hunterpedia est contesté par une lecture au J10 après 393.1.',
    405,
    'Timeline',
    'chronology',
  )
  mark(
    '405.3',
    'Nobunaga a retrouvé ses compagnons. L’annonce entendue par les Araignées précède leur visite à Tajao. La diffusion annonçant un départ imminent à Chrollo peut être une répétition.',
    405,
    406,
  )
  mark(
    '406.0',
    'Tajao reçoit le groupe au niveau 5. Les conduits et la recherche du signal relient les niveaux 4 et 5. Si le signal est toujours celui de l’huître, la recherche doit intégrer le temps déjà passé depuis la transformation.',
    406,
    398,
  )
  const lynch = mark(
    '406.1',
    'Hinrigh et Zakuro se rejoignent au niveau 3. La patrouille a déjà trouvé les corps en préparant le passage du cortège. Distinguer découverte, annonce et identification. Midi date le cortège et non la mort de Lynch.',
    406,
    'Timeline',
  )
  lynch.place = 'Tier 3 · rencontre de Hinrigh et Zakuro → identification de Lynch au niveau 4'
  lynch.tiers = ['3', '4']
  const debate = extra(
    '412.0',
    'Cinq heures avant la proclamation de 14 h 15, les objections sont déjà soulevées en 1014. Environ 119 mots anglais avant la décision représentent 39 à 60 s à 2–3 mots/s. La reprise annoncée à 10 h borne le report.',
    412,
    413,
  )
  debate.lo = get('413.5').lo - h(5)
  debate.hi = h(10) - 1
  debate.why =
    'Le débat commence à 9 h 15 au J12. Kurapika reporte le cours avant la reprise de 10 h.'
  debate.basis = 'Repères du chapitre 412'
  sim(
    '412.0',
    debate.lo + 39,
    debate.lo + 119,
    'Débat à 9 h 15',
    'Si les interventions se suivent sans pause et que le cartouche couvre la minute de 9 h 15.',
  )
  mark(
    '412.2',
    'Le cartouche de 10 h accompagne la reprise en 1014. Aucun participant ne relie celle-ci à la visite de Cleapatro. Environ 650 mots anglais avec Kanzai et Saiyu prennent 3 min 37 à 5 min 25, hors examen des dossiers. Les 1 047 cas ont déjà été étudiés.',
    412,
  )
  const deadline =
    'Si Benjamin respecte les quinze minutes annoncées à 14 h 15 pour les visites et si la fuite se poursuit sans ellipse. Un retard décale la borne haute.'
  const orders = mark(
    '419.3',
    'Les repères 2, 5, 6, 7, 8 et 10 s sont cumulatifs. Après les dix secondes, environ 138 mots avec U puis 125 mots entre soldats précèdent le verrouillage. À 2–3 mots/s avec 5 à 60 s de réactions, le total atteint 102 à 202 s.',
    419,
    413,
  )
  orders.audit.note =
    'Ordre après le témoignage des soldats, si la transmission est immédiate. Le prince n’est pas au poste de commandement.'
  mark(
    '419.4',
    'La voie A est déjà retirée quand le prince change de trajet. Les 36 m indiquent une portée. Les 30 à 45 min sont un objectif pour atteindre sa destination, pas la durée de la marche jusqu’au casino.',
    419,
    413,
  )
  mark(
    '420.0',
    'La découverte des patrouilles suit l’entrée dans le casino. L’absence de coups de feu ne permet pas de synchroniser leur mort avec les attaques du couloir.',
    420,
    419,
  )
  mark(
    '420.1',
    'La partie de Swamp Ball et l’approche du prince coïncident. Aucun échange ne donne le temps passé par Hisoka au casino depuis que Bonolenov l’a vu.',
    420,
    405,
  )
  mark(
    '420.2',
    'Le coup mortel survient en moins d’une seconde dans la vision. La fenêtre prédite de dix secondes recouvre l’action esquivée. Elle ne s’ajoute pas au temps de la rencontre.',
    420,
  )
  mark(
    '420.3',
    'L’escalier donne sur le pont extérieur du même niveau. La réserve d’aura de 3 h 48 et les rapports de consommation ne mesurent pas la durée écoulée. Une pause pendant la préparation du cercueil décale toute la fuite.',
    418,
    420,
  )
  let lo = get('413.5').lo + 120,
    hi = get('413.5').lo + 900
  for (const [id, min, max] of [
    ['418.2', 15, 300],
    ['418.3', 120, 900],
    ['419.0', 10, 180],
    ['419.1', 10, 180],
    ['419.2', 2, 90],
    ['419.3', 102, 202],
    ['419.4', 20, 420],
    ['420.0', 0, 60],
    ['420.1', 5, 180],
    ['420.2', 0, 60],
    ['420.3', 15, 300],
  ]) {
    const r = get(id)
    if (!r.recheck) extra(id, deadline, 413, 418, 419)
    lo += min
    hi += max
    sim(id, lo, hi, 'Tir en 1004 supposé entre 14 h 17 et 14 h 30', deadline + ' ' + r.audit.note)
    for (const edge of r.audit.routes ?? [])
      if (edge.left === '419.2' && edge.right === '419.3')
        Object.assign(edge, { min: 102, max: 202, detail: orders.recheck.note })
  }
  mark(
    '394.2',
    'Le tir appartient à la formation du prince. Les soldats en parlent à bord. Les 4 à 10 s du souvenir ne datent ni l’exercice ni le début de leur conversation.',
    394,
  )
  mark(
    '395.1',
    'Les enfants avancent la bande de dix minutes. Cette durée appartient à l’enregistrement. La récupération et le visionnage de la cassette restent séparés par une ellipse.',
    395,
  )
  mark(
    '396.0',
    'La répétition et la représentation ont un public différent. Le temps de doublage visible ne couvre ni les préparatifs ni l’attente avant le spectacle.',
    396,
  )
  mark(
    '397.0',
    'Le rendez-vous manqué déclenche des recherches dans plusieurs directions. Les groupes cherchent en parallèle. Leurs déplacements ne s’additionnent pas pour dater la découverte.',
    397,
  )
  mark(
    '397.1',
    'La découverte, le deuil puis la décision de Chrollo sont distincts. Le délai annoncé pour grandir concerne le projet de Brigade. Il ne mesure pas la pause entre les échanges.',
    397,
  )
  for (const r of cohort) assert(r.recheck && r.recheck.sources.length, r.id)
  for (const r of rows.values()) {
    const m = effective(r)
    assert(r.lo <= m.lo && m.lo <= m.hi && m.hi <= r.hi, r.id)
    if (r.audit?.example != null) r.audit.example = Math.floor((m.lo + m.hi) / 2)
    if (r.audit?.routes) {
      const seen = new Set()
      r.audit.routes = r.audit.routes.filter((edge) => {
        const key = [edge.left, edge.right, edge.min, edge.max].join('/')
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
    }
  }
  for (const r of [...rows.values()].filter((r) => r.audit)) {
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
}
