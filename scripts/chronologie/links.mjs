import { afterSignal } from './passages.mjs'
import assert from 'node:assert/strict'

// Keep the previous simulations available even when a shorter route is tested.
export function links(rows) {
  const get = (id) => rows.get(id),
    time = (id) => get(id).model ?? get(id)
  const batch = [...rows.values()].filter((r) => time(r.id).hi - time(r.id).lo > 3600)
  assert.equal(batch.length, 48)
  function note(id, text) {
    const r = get(id),
      m = time(id)
    assert(batch.includes(r) && !r.linkup, id)
    r.linkup = { previous: [m.lo, m.hi], text }
  }
  function fit(id, [lo, hi], { anchor, detail }) {
    const r = get(id),
      old = time(id)
    const m = (r.model = {
      lo: Math.max(lo, old.lo),
      hi: Math.min(hi, old.hi),
      anchor,
      steps: [detail],
    })
    assert(m.lo <= m.hi, id)
    if (m.hi - m.lo <= 3600) r.audit.example = Math.floor((m.lo + m.hi) / 2)
    if (r.reading && m.hi + r.reading.max < 86400)
      r.reading.clock = r.reading.offsets.map(([l, u, , b]) => [
        m.lo + Math.floor(l),
        m.hi + Math.ceil(u + b),
      ])
    return m
  }
  note(
    '371.1',
    'Le défi et le bilan de Buor encadrent un combat élidé. Le panorama de foule qui suit ne donne ni relève ni durée minimale du combat.',
  )
  note(
    '371.2',
    'La coupe de la foule au visage de Momoze ne suit aucun porteur. Les condoléances datent la contemplation du corps, sans mesurer le trajet depuis la 1012.',
  )
  note(
    '373.0',
    'Le premier tir utilisable comme repère commun est celui de Musse. La sortie de Camilla et la sommation le précèdent, sans lien avec une heure de relève.',
  )
  note(
    '373.1',
    'Tome 36, p. 52–53. La matérialisation du chat interrompt la scène de tir. On compte une seule action de capture, même si le cadrage change.',
  )
  note(
    '373.2',
    'Tome 36, p. 60–63. La riposte dans la suite puis les échanges après la maîtrise de Camilla imposent un ordre. Aucun appel horodaté ne remonte jusqu’au tir de Musse.',
  )
  note(
    '375.0',
    'La réponse collective dans la 1006 constitue un seul tour de parole. Le montage des bêtes ne montre aucun participant qui se rendrait ensuite au cours de Kurapika.',
  )
  note(
    '377.0',
    'Le signal à Keeney impose une antériorité sur la préparation musicale. Le délai depuis le passage nocturne de Fugetsu reste libre, même si la discussion est brève.',
  )
  note(
    '377.1',
    'Tome 36, p. 134–135. Les réactions autour des tables se chevauchent. Le rassemblement ne peut être daté par la seule présence de convives au réfectoire.',
  )
  note(
    '377.2',
    'Tome 36, p. 146–147. Les trois personnages poursuivent leur conversation en marchant. Ajouter la durée complète du trajet au dialogue compterait deux fois ce passage.',
  )
  note(
    '378.0',
    'Tome 36, p. 154–159. Le montage change de point de vue. Les contacts avec Morena et la première action individuelle ne constituent pas une marche continue depuis la 302.',
  )
  note(
    '382.0',
    'Le contrôle et le face-à-face avec Nasubi se déroulent dans des espaces distincts. Remonter depuis la manifestation en 1014 exige aussi le temps de retour de l’audience.',
  )
  note(
    '382.1',
    'Le geste de la bête est une réaction au tir dans le salon. Les réponses de Nasubi suivent ce geste et ne peuvent pas servir de temps de vol de la balle.',
  )
  note(
    '382.2',
    'Le silence de Shikaku au téléphone recouvre le rappel des ordres. Seule la confrontation présente précède directement la flèche.',
  )
  note(
    '382.3',
    'On peut synchroniser le dégagement d’aura avec la perception en 1014. Attendre la réponse dans le corps de Shikaku décalerait artificiellement Kurapika.',
  )
  note(
    '382.4',
    'Tome 37, p. 44–45. Le ciel de nuit sépare le lit du banquet. Les convives sont déjà réunis à 20 h et aucun déplacement continu ne relie les deux plans.',
  )
  note(
    '382.6',
    'La séance en 1014 borne la perception. La décision de noter l’heure est intérieure et ne prouve pas qu’une inscription a été faite avant la fin du cours.',
  )
  note(
    '386.1',
    'Tome 37, p. 106–108. Le sommeil évoqué au Bureau et les constantes du patient au plan suivant concernent deux personnes différentes. Aucun réveil commun ne les synchronise.',
  )
  note(
    '386.7',
    'Tome 37, p. 122–123. Le cartouche 1004 change le lieu. Le début du chronométrage demandé à Salkov ne suit pas nécessairement la dernière réplique en 1014.',
  )
  note(
    '389.3',
    'Les pétarades au seuil synchronisent les participants à la surprise. Aucun indice ne les relie à l’heure de la réunion des autres gardes.',
  )
  note(
    '389.4',
    'Tome 37, p. 178–183. Les affectations sont discutées avant une éventuelle participation aux cours. L’autorisation et le trajet vers la 1014 restent hors champ.',
  )
  note(
    '392.0',
    'Le contrôle de Hanal doit laisser au moins 32 s avant le second signal. Le calcul déduit ce minimum de la limite des gouttes, sans supposer que la recherche a duré 40 min.',
  )
  note(
    '392.1',
    'La première réplique de Zakuro date le signal. La marche et le dessin évoqué par Lynch retardent le coup au-delà de cette réplique.',
  )
  note(
    '405.2',
    'Le souvenir recoupe uniquement le coup en galerie du tome 38, p. 37. Le meurtre reste postérieur au coup et antérieur au réveil de Zakuro.',
  )
  const escort = 300,
    call = 70 + 120,
    stairs = 300
  const saved = 1200 - escort + (600 - call) + (600 - stairs)
  const route =
    'Tome 37, p. 186–192. Depuis le rapport de 13 h 30, escorte déjà disponible (30 s à 5 min), Onior assis et Hinrigh en marche au téléphone (environ 135 à 140 mots à 2–3 mots/s, soit 45–70 s, plus 0–2 min de liaison), puis 1–5 min vers l’escalier. Ces plafonds supposent un trajet direct. Même projection de sang pendant 40 min au plus, sans renouvellement. Toute attente supplémentaire décale la limite.'
  get('391.0').audit.direct = [time('391.0').lo + 45 - 15, time('391.0').hi - saved]
  const expiry = get('391.1').reading.clock[2][1] - saved + 2400
  for (const [id, end] of [
    ['392.0', expiry - get('392.0').reading.min],
    ['392.1', expiry],
  ]) {
    fit(id, [time(id).lo + 45 - 15, end], { anchor: 'Trajet direct des Xi-Yu', detail: route })
  }
  const punch = get('392.1').reading.clock[6]
  get('405.2').recheck.shared = punch
  fit('405.2', punch, { anchor: 'Coup de Lynch en 392.1', detail: route })
  note(
    '392.2',
    'Wang évoque ensuite le départ de la Brigade. Si le départ suit la mort de Luini, leur rencontre a commencé au moins 81 + 72 secondes avant le compte rendu, hors marche.',
  )
  note(
    '393.0',
    'La consigne de prévenir Hinrigh arrive après le réveil. La durée du déguisement de Bonolenov ne donne pas celle de la perte de connaissance de Zakuro.',
  )
  note(
    '393.1',
    'Tome 38, p. 56–61. Le comptoir et la galerie précèdent le siège de la salle 8. La remise du billet VIP intervient pendant la projection, sans horaire de séance.',
  )
  note(
    '393.2',
    'La frappe de Nobunaga précède le départ rapporté par Wang. La discussion des Cha-R peut se dérouler pendant la recherche du faux Hisoka, sans signal commun.',
  )
  note(
    '393.3',
    'Tome 38, p. 62–67. Maizan reproche son retard à Hinrigh. La négociation déjà engagée avec Wang peut recouvrir la fin du déplacement de Hinrigh. La jonction seule exige sa présence.',
  )
  note(
    '394.0',
    'Tome 38, p. 70–71. Après le premier échange avec le vieil homme, environ 100 mots jusqu’au départ de Tassi, dont la proposition de Wang. À 2–3 mots/s, avec 3–12 s pour le lancer et la disparition, compter environ 36–62 s sans pause hors champ.',
  )
  note(
    '394.1',
    'Tome 38, p. 72–73. Au délai du seuil, ajouter 2–9 s pour le franchissement et 0–1 s si le transfert est immédiat. Le coup de Bille vient ensuite.',
  )
  const hall = get('393.3').reading,
    door = get('394.0').reading
  get('394.0').audit.note = get('394.0').linkup.text
  for (const [id, extraLo, extraHi] of [
    ['394.0', 0, 0],
    ['394.1', door.min, door.max + 1],
  ]) {
    const o = get(id).audit.offset
    o.lo = hall.min + 36 + extraLo
    o.hi = hall.max + 62 + extraHi
  }
  for (const [id, lo] of afterSignal(rows)) {
    const old = time(id)
    fit(id, [lo, 86399], {
      anchor: old.anchor,
      detail:
        old.steps[0] + ' Minimum recalculé avec l’appel de 45 s au moins entre Onior et Hinrigh.',
    })
  }
  note(
    '400.1',
    'Tome 38, p. 194–199. Melody demande à croiser Fugetsu avant son rendez-vous. Remonter du croisement en retirant 400 à 1 487 s pour les échanges, la séparation et les escortes.',
  )
  note(
    '400.2',
    'Le départ de la suite précède le croisement. Retrancher 82–140 s de scène et 30–600 s de transition. Les essais antérieurs de Fugetsu ne sont pas à reproduire.',
  )
  note(
    '400.3',
    'Tome 38, p. 203–205. La première question de Zhang Lei suit le croisement, les consignes et l’installation. Retrancher ces gestes de l’heure de la rencontre. Les dix minutes accordées commencent en salle.',
  )
  const visit = get('390.1'),
    [beforeMin, beforeMax] = get('400.3').reading.offsets[6]
  const meetLo = visit.model.lo + visit.reading.min + 120 - Math.ceil(beforeMax)
  const meetHi = visit.model.hi - (1200 - escort) + visit.reading.max + 1200 - Math.floor(beforeMin)
  const judicial =
    'J10 seulement. Si Zhang Lei part avec son escorte sous 30 s à 5 min après l’examen de la pièce, termine la visite chez Onior (127–229 s) et gagne directement le Bureau du niveau 2 en 2–20 min, sans attente avant la première question. Trajet supposé, sans distance mesurée. Une autre visite, un rendez-vous différé ou la variante J9 annulent ce calcul.'
  for (const [id, min, max] of [
    ['400.3', 0, 0],
    ['400.2', get('400.2').reading.min + 30, get('400.2').reading.max + 600],
    ['400.1', get('400.3').audit.offset.lo, get('400.3').audit.offset.hi],
  ]) {
    fit(id, [meetLo - max, meetHi - min], {
      anchor: 'Trajet direct de Zhang Lei',
      detail: judicial,
    })
  }
  note(
    '402.0',
    'La demande aux gardes peut commencer pendant les ordres de Benjamin. La remise en 1001 ne date pas le départ de Fugetsu pour la tournée.',
  )
  note(
    '404.0',
    'La production de la pièce à 13 h donne un terminus pour son observation. Le délai entre la collecte, la remise et l’analyse de Kurapika manque.',
  )
  note(
    '404.2',
    'Le sédatif et le premier symptôme déclenchent des décomptes différents. L’appel de 8 h confirme le décès après coup. Il ne garantit pas une annonce immédiate.',
  )
  note(
    '405.4',
    'La préparation de Dogman peut commencer dès l’annonce. Le départ du cortège à midi borne la préparation sans indiquer le temps passé à chercher une cible.',
  )
  note(
    '395.0',
    'Tome 38, p. 89–95 et 149. L’avance rapide ne dure pas le temps filmé. Seule la fin au mur se raccorde au chapitre 398. Le souvenir intercalé ne consomme aucun temps à bord.',
  )
  const tail = get('395.0').reading.offsets.slice(7)
  const last = time('398.0')
  get('395.0').linkup.segment = [
    last.lo - Math.ceil(tail.reduce((s, z) => s + z[3], 0)),
    last.hi - Math.floor(tail.reduce((s, z) => s + z[2], 0)),
  ]
  note(
    '405.0',
    'Le joueur est déjà au casino quand Bonolenov le repère. La scène de la salle 8 au J10 date la remise du billet au double et ne mesure aucune partie du J12.',
  )
  note(
    '405.1',
    'Le regard de Bonolenov est commun aux deux plans du casino. Même en les superposant, aucune horloge ne relie ce regard au briefing près de la 3101.',
  )
  note(
    '405.3',
    'La discussion suppose que le signal a déjà faibli. L’heure de sa disparition définitive avant le cortège ne mesure pas le temps passé à interpréter cet affaiblissement.',
  )
  note(
    '406.0',
    'Le trajet guidé et la séparation du groupe précèdent la suite des recherches. Le contrôle avant midi suit un autre groupe et ne fixe pas la vitesse de Tajao.',
  )
  note(
    '412.2',
    'Le seul enchaînement nécessaire est demande à Kanzai puis présence du juge. Le temps de convocation empêche de reporter sur Beyond l’heure du débat en 1014.',
  )
  note(
    '394.2',
    'Le tir de formation précède le récit des soldats. La brièveté du geste ne permet pas de le placer pendant un exercice chronométré à bord.',
  )
  note(
    '395.1',
    'La découverte à la décharge précède la séance avec Paku. Le changement de jour interdit de retrancher uniquement la durée de lecture de la cassette.',
  )
  note(
    '396.0',
    'Tome 38, p. 126–129. La préparation du doublage et le rendez-vous où manque Sarasa sont séparés. Son absence depuis la veille ne donne pas l’heure de la représentation.',
  )
  note(
    '397.0',
    'Tome 38, p. 129–133. Le constat de l’absence de Sarasa précède la prise de parole de Chrollo. La recherche extérieure peut déjà être engagée pendant cette intervention.',
  )
  note(
    '397.1',
    'Tome 38, p. 142–147. La découverte près de l’arbre et les décisions après la mort de Sarasa sont séparées par une ellipse. Les années du projet ne datent pas la découverte.',
  )
  for (const r of batch) assert(r.linkup, r.id)
}
