export function crosscheckDayTen({ extra, sim, get, mark, effective, h, assert }) {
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
  sim('389.2', [get('389.1').lo + 111, get('389.1').hi + 59 + 172 + 900], {
    anchor: '389.1 · appel à Vict',
    detail:
      'Si les agents arrivent dans les quinze minutes suivant les 111 à 172 s de discussion. Le départ du service judiciaire n’est pas montré.',
  })
  delete arrest.reading.clock
  mark(
    '389.3',
    'Izunavi annonce à Giuliano que son tour commence. La surprise est organisée à l’avance du véritable anniversaire. Le changement de quart donne un repère local, mais aucun tableau de service ne le relie au changement de garde de la 1012 du J1.',
    389,
  )
  const surprise = get('389.3')
  const [before, after, , burstDuration] = surprise.reading.offsets[8]
  surprise.recheck.part = `Surprise au seuil entre +${Math.floor(before)} et +${Math.ceil(after + burstDuration)} s depuis le premier plan de lecture.`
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
  const hanal = sim('392.0', [search.lo + blood.reading.min, signal[1] + 2400], {
    anchor: '391.1 · projection de sang',
    detail:
      'Le duo doit avoir fini le premier échange. La fin de vie de la goutte limite l’instant du signal, pas la fin de l’interrogatoire. Les marges des déplacements depuis Onior restent incluses.',
    clock: true,
  })
  mark(
    '392.1',
    'Lynch atteint bien sa cible. Le ch. 405 révèle la réponse perçue par elle et Bonolenov, avant le contre. La durée du sang ne borne plus leur marche après le signal de Hanal.',
    392,
    405,
  )
  get('392.1').title =
    'Lynch frappe Bonolenov déguisé en Hisoka et perçoit son mensonge avant le contre.'
  sim('392.1', [hanal.lo + 32, hanal.hi + 185], {
    anchor: '392.0 · après Hanal',
    detail: '32 à 65 s de contrôle, puis 0 à 120 s de marche si la silhouette est à proximité.',
    clock: true,
  })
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
    sim(id, [h(13, 30) - 110 - (meeting.hi - o.hi), 86399 - (meeting.lo - o.lo)], {
      anchor: '389.5 · attribution de la première pièce',
      detail:
        'Si le parcours se termine le même jour et si la remise à Melody vient après celle de Tenftory au J10. On retranche au plus 110 s jusqu’à l’offre et les délais du parcours judiciaire. Le J9 alternatif n’est pas exclu.',
    })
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
  sim('412.1', [origin - 1800, origin + 1799], {
    anchor: '413.5 − environ 48 h',
    detail:
      'Repère du début du souvenir au J10. Marge d’arrondi à l’heure la plus proche choisie pour tester le mot « environ ». Elle ne borne pas la durée réelle du décalage.',
  })
  get('412.1').title = 'Bill soulève le doute sur le bébé en 1014. Kurapika interroge Oito.'
  get('412.1').recheck.part =
    'Si la discussion débute à 14 h 15 pile, environ 400 mots anglais avant la question décisive donnent 14 h 17 à 14 h 18. Avec les 210 mots suivants, le récit de la substitution commence vers 14 h 18 à 14 h 20, hors pauses et chuchotements. Le raccord vers le présent ne date pas la réponse privée à la seconde.'
}
