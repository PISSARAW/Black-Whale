import assert from 'node:assert/strict'

// Minutage des passages continus. Les décomptes anglais excluent les pensées,
// les noms des locuteurs et les notes de traduction.
export function intervals(rows) {
  const get = (id) => rows.get(id)
  const batch = [...rows.values()].filter((r) => {
    const m = r.model ?? r
    return m.hi - m.lo > 3600
  })
  assert.equal(batch.length, 32)
  function note(id, text, lines) {
    const r = get(id),
      m = r.model ?? r
    assert(batch.includes(r) && !r.interval, id)
    r.interval = { text, previous: [m.lo, m.hi] }
    if (lines) r.interval.cue = { title: lines[0][0], lines }
    return r
  }
  note(
    '371.1',
    'T. 36, p. 18–23. Le péage se trouve dans le couloir du niveau 5. Après les questions sur l’accès au niveau 2, la foule reconnaît le groupe. La recherche d’un passeur est encore un ordre à exécuter. Le temps de cette recherche ne fait pas partie du combat.',
  )
  note(
    '371.2',
    'T. 36, p. 23–24. La dernière vue de la foule et la première vue du lit sont séparées par une bande noire. Aucun des hommes du couloir ne rejoint Nasubi. Le passage au lit ne permet donc pas de prolonger les secondes de l’interrogatoire.',
  )
  note(
    '373.0',
    'T. 36, p. 48. Les avertissements de Musse précèdent la salve. Sa visée se déroule pendant le dernier échange. Le corps est déjà au sol au contrôle suivant, dans la même pièce. Ne pas ajouter un trajet pour aller constater le décès.',
  )
  note(
    '373.1',
    'T. 36, p. 51–52. Musse regarde Camilla au sol avant que la bête ne le domine. Son constat est intérieur. Le compter à voix haute retarderait la saisie et le départ de Camilla.',
  )
  note(
    '373.2',
    'T. 36, p. 57–58. Le garde se tient le visage pendant que Camilla passe. Le gros plan ne suspend pas sa marche. Depuis le début de la confrontation en 1002, le franchissement de la 1001 se termine entre +108 et +320 s, trajet direct seulement.',
  )
  note(
    '375.0',
    'T. 36, p. 88. Le numéro 1006 et le salut collectif situent Tyson. Les gardes répondent ensemble. Ni sortie en direction de la 1014 ni appel du professeur ne permettent d’aligner cette réponse sur le début du cours.',
  )
  note(
    '377.0',
    'T. 36, p. 129–130. Melody interprète le geste de Kacho avant de s’adresser à Keeney. Le changement d’interlocuteur intervient après la proposition. Les deux conversations ne sont donc pas simultanées, mais l’intervalle entre elles reste inconnu.',
  )
  note(
    '377.1',
    'T. 36, p. 137–138 et 143–144. La vue de la table montre que les hommes du clan sont déjà proches pendant le discours d’Illumi. Si leur approche se fait entièrement pendant ce discours, retrancher les 2 à 9 s de marche à la durée cumulée de la réunion.',
  )
  const trio = note(
    '377.2',
    'T. 36, p. 145–146 et ch. 405. Le souvenir de Bonolenov développe la consigne de transformation. Environ 243 mots anglais donnent 81–122 s. Si cet échange remplace la consigne résumée de 21 mots, il faut retrancher celle-ci avant de recalculer la marche. Le souvenir peut aussi venir d’un entretien ultérieur.',
  )
  const parts = trio.reading.offsets.filter((_, i) => i !== 4)
  trio.interval.variant = [2, 3].map((k, i) =>
    (i ? Math.ceil : Math.floor)(parts.reduce((s, z) => s + z[k], 0) + 243 / (3 - i)),
  )
  trio.recheck.sources = [
    ...new Set([
      ...trio.recheck.sources,
      ...get('405.0').recheck.sources.filter((s) => s.includes('hxh-405')),
    ]),
  ]
  note(
    '378.0',
    'T. 36, p. 155–156. Morena donne ses consignes au groupe. Un seul contact est visible. Selon sa place dans la file, Luini peut déjà être contaminé avant les adieux. La fin des 22 passages ne constitue pas un préalable certain à son départ.',
  )
  note(
    '382.0',
    'T. 37, p. 27–28. Le coup au poste précède la vue du salon. La porte et la position des gardes séparent les deux visées. Le tir au contrôle ne doit pas servir de repère pour la réaction de la bête de Nasubi.',
  )
  note(
    '382.1',
    'T. 37, p. 31–32. La discussion continue entre les deux tentatives. Si le contrôle est pris pour origine, le départ après la réponse du roi tombe à +135–238 s. Le temps du retour en 1009 commence ensuite.',
  )
  note(
    '382.2',
    'T. 37, p. 37–38. La radio montre le défaut de réponse, puis le récit revient à la formation dans le couloir. L’absence de réponse peut déjà résulter du transfert. Elle ne mesure pas le temps de préparation de l’arc.',
  )
  note(
    '382.3',
    'T. 37, p. 41–42. Le salut dans le corps emprunté suit la chute. En remontant de ce salut, la chute se situe 1 à 9 s plus tôt. Les explications sur la capacité recouvrent le mouvement.',
  )
  note(
    '382.4',
    'T. 37, p. 44–45. Une femme se détourne du lit avant le plan du téléphone. La vue du ciel puis les visages des invités séparent cet appel du cartouche de 20 h. Soustraire les seules secondes au chevet à 20 h supposerait toutes ces coupes instantanées.',
  )
  note(
    '382.6',
    'T. 37, p. 42–43. Le raccord de la 1009 à la 1014 passe par la perception de l’aura. Le salut de Sumidori n’est pas audible chez Kurapika. Sa réflexion peut donc commencer avant la fin du salut.',
  )
  note(
    '386.1',
    'T. 37, p. 105–106. Kaiser salue Melody, demande son récit puis répond sur les deux sœurs. Le décompte révisé exclut les pensées. Sur le mur du Bureau, le carré à quatre repères ne présente pas deux aiguilles lisibles. Impossible de choisir une minute sur ce dessin.',
  )
  note(
    '386.7',
    'T. 37, p. 122–124. La demande faite à Salkov finit avant un retour explicite au J8 à 19 h 35. Cet exercice antérieur de Theta ne démarre donc pas le chronomètre de Salkov au J9.',
  )
  const party = note(
    '389.3',
    'T. 37, p. 172–174. Izunavi annonce le début du tour de Giuliano, qui avance ensuite vers le salon. Les pétarades coïncident avec son entrée. Si les plans suivent l’arrestation et précèdent le rapport de 13 h 30, midi et 13 h conviennent tous deux à une relève à heure ronde. Aucun tableau de service ne les départage.',
  )
  const [, low, high] = party.witness.cue.lines[1]
  party.interval.bells = [12, 13].map((h) => [h * 3600 - high, h * 3600 - low])
  const guards = note(
    '389.4',
    'T. 37, p. 176–182. Les pensées sur Shikaku en 1007 précèdent une vue de Camilla sous surveillance, puis la réunion. La réflexion de Basho ne transite pas par un appel aux gardes de la 1002. Les deux raisonnements sur la mort ne sont pas un échange en direct.',
  )
  // Alternative only: consecutive scenes in chapter 389, including the
  // dialogue in 1007 as a gap of unknown length. No common room assumed.
  const arrest = get('389.2').model,
    report = get('389.5')
  party.interval.sequence = [arrest.lo, report.hi - party.reading.min - guards.reading.min]
  guards.interval.sequence = [arrest.lo + party.reading.min, report.hi - guards.reading.min]
  note(
    '394.2',
    'T. 38, p. 81–82. Le groupe commente le tir longtemps après le fait. Le contrechamp du militaire à terre termine le souvenir. Les questions des soldats du navire ne mesurent pas la durée de sa chute.',
  )
  note(
    '395.1',
    'T. 38, p. 103–104. Chrollo et Paku disposent déjà du lecteur et du téléviseur lors de la répartition des rôles. La poursuite de la cassette et son visionnage ne sont pas raccordés par un déplacement visible.',
  )
  note(
    '396.0',
    'T. 38, p. 119–120. La réponse du public intervient pendant le doublage collectif. Les plans successifs des spectateurs ne sont pas des répétitions de la réplique. Le rassemblement avant la séance annulée est distinct.',
  )
  note(
    '397.0',
    'T. 38, p. 128–131. Le public est invité à patienter, puis Chrollo annonce la disparition depuis la veille. Les quinze minutes concernent le début prévu du spectacle. Ni la montée sur scène ni le départ des recherches ne sont fixés à cette échéance.',
  )
  note(
    '397.1',
    'T. 38, p. 145–146. Le dialogue avec Uvo précède le plan du groupe devant les ruines. Le changement de lieu coupe le décompte. Les trois années demandées concernent le projet de Chrollo et ne datent pas ce rassemblement.',
  )
  // 402 and 403 overlap. At the door 99 words precede Butch, then 53
  // involve him. Inside, 47 precede the report and 25 complete the exchange.
  const letters = note(
    '402.0',
    'Ch. 402–403. Kaiser vise l’absence de Balsamilco. Les 99 premiers mots au seuil peuvent coïncider avec les ordres dans la suite. Les 53 suivants impliquent Butch. S’il termine d’abord au seuil, il peut ensuite répondre à Benjamin. S’il répond d’abord, les gardes peuvent déjà avoir entendu la demande. Les 152 mots ne sont jamais ajoutés à la durée des deux versions à la fois.',
    [
      ['Début des ordres en 1001, pensées exclues', 0, 0],
      ['Fin des ordres à Butch, 47 mots', 15, 24],
      ['Demande si Butch termine au seuil juste avant les ordres', -76, -50],
      ['Demande si les 99 premiers mots finissent avec les ordres', -34, -9],
      ['Autorisation si les 53 derniers mots suivent les ordres', 41, 63],
      ['Présentation après 10 à 60 s de marche dans ce cas', 51, 123],
      ['Demande si tous les échanges au seuil suivent les ordres', 15, 24],
      ['Présentation si les 152 mots suivent les ordres', 84, 172],
    ],
  )
  const base = letters.recheck.stops[1][1] - 24
  letters.interval.door = [base - 76, base + 59 + 24]
  letters.interval.handover = [base + 34, base + 59 + 96 + 76]
  letters.interval.detail =
    'Troisième possibilité, toute la demande suit les ordres. Compter alors 152 mots supplémentaires. Les bornes réunissent les trois versions à 2–3 mots/s, sans attente. Elles datent la première porte de la tournée seulement si Benjamin est servi en premier.'
  // Preserve the full tour in the reference layer and the earlier visit in stops.
  letters.connection.visit.hi = letters.interval.handover[1]
  letters.interval.request = {
    terms: ['butch', 'kaiser au seuil', 'demande en 1001'],
    lo: letters.interval.door[0],
    hi: letters.interval.door[1],
  }
  letters.model = {
    lo: letters.lo + Math.floor(1280 / 3),
    hi: letters.interval.door[1],
    anchor: 'Début de la tournée, première demande à une porte',
    steps: [
      'Après la préparation commencée à 6 h (environ 1 280 mots à 2–3 mots/s), la première demande doit précéder ou coïncider avec celle de la 1001. Sans pause prolongée à cette porte. Le retour reste attesté à 8 h 50. La visite en 1001 se recherche séparément avec Benjamin.',
    ],
  }
  letters.audit.kind = 'scenario'
  note(
    '404.0',
    'Ch. 404. La première offre porte sur la pièce de valeur 10. Environ 169 mots la précèdent. Plus tard, Zhang Lei propose la pièce du jour après une autre explication. La production de 13 h contraint cette dernière offre et ne date pas la première.',
    [
      ['Début de la comparaison commentée par Kurapika', 0, 0],
      ['Intervention de Tenftory après environ 106 mots', 35, 53],
      ['Proposition de la pièce de valeur 10 après environ 169 mots', 56, 85],
    ],
  )
  note(
    '404.2',
    'Ch. 404, 413 et 417. Le point de départ des dix heures est la mort du corps initial. On peut inverser le calcul depuis une perte de contrôle supposée et vérifier la compatibilité avec la dernière action et la découverte du corps. Le sédatif ne donne pas une heure indépendante.',
    [
      ['Perte de contrôle supposée du corps de Balsamilco', 0, 0],
      ['Décès si le contrôle dure exactement dix heures', -36000, -36000],
      ['Décès si le contrôle dure de 9 h 30 à 10 h 30', -37800, -34200],
    ],
  )
  note(
    '405.0',
    'Ch. 405. Les deux demandes du joueur précèdent les 93 mots des spectateurs puis sa décision. En lecture continue, les 97 mots prennent 32–49 s. Les pensées sur le combat ne sont pas un second dialogue à ajouter au jeu.',
    [
      ['Première demande de carte de Hisoka', 0, 0],
      ['Question de la spectatrice', 1, 2],
      ['Réponse du spectateur', 4, 7],
      ['Décision de Hisoka si le dialogue est continu', 32, 49],
    ],
  )
  note(
    '405.1',
    'Ch. 405. Si Bonolenov reconnaît le joueur pendant l’explication des règles, on peut dater le regard depuis le début de la donne montrée. Le souvenir des consignes de Chrollo explique sa réaction et ne fait pas avancer l’horloge du casino.',
    [
      ['Première demande de carte du joueur', 0, 0],
      ['Regard si la reconnaissance survient pendant les répliques des spectateurs', 1, 49],
      ['Fin de la réaction si elle dure au plus cinq secondes', 1, 54],
    ],
  )
  const guide = note(
    '406.0',
    'Ch. 406. Phinks commente déjà le passage étroit quand Tajao parle du sabre. Les quelque 112 premiers mots situent la trappe, puis environ 162 mots mènent à la décision de revenir. Si le groupe continue à marcher, on ne cumule pas la marche et les paroles.',
    [
      ['Première remarque de Phinks dans le dédale', 0, 0],
      ['Tajao signale la trappe, marche continue', 37, 56],
      ['Nobunaga annonce son retour, sans pause', 91, 137],
    ],
  )
  guide.tiers = ['4', '5']
  guide.place = 'Tier 4 - passage vers la station entre les niveaux 4 et 5'
  guide.people = [...new Set([...guide.people, 'phinks-magcub', 'feitan-portor'])]
  const start = get('405.3').audit.example
  guide.interval.walk = [start + 220 + 60, start + 330 + 600]
  note(
    '412.2',
    'Ch. 412. La demande d’entretien privé et le refus précèdent les décisions du juge. Les quelque 358 mots jusqu’à la présentation du dossier donnent 119–179 s hors silences. Les mois de travail du juge et la lecture accélérée par Beyond sont exclus.',
    [
      ['Accueil du juge par Beyond', 0, 0],
      ['Présentation du dossier après la discussion des recours', 119, 179],
      ['Dernière réplique avant la pause de lecture, environ 506 mots cumulés', 168, 253],
    ],
  )
  for (const r of batch) assert(r.interval && !!r.interval.cue !== !!r.reading, r.id)
}
